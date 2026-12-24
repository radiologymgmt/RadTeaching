import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  LogOut,
  Moon,
  Share,
  ShieldCheck,
  Sun,
  UserCircle2,
  WifiOff,
  X,
} from 'lucide-react';
import { DEFAULT_NATIONAL_HOLIDAYS } from '../components/AdminHolidaysPanel';
import { RadManagementLogo } from '../components/RadManagementLogo';
import {
  EmailPasswordAuthForm,
  ProvisioningBlockedCard,
} from '../components/EmailPasswordAuthForm';
import { SendNotificationPayload } from '../components/PortalNotificationsPanel';
import {
  CLINICAL_SITES,
  DEMO_USERS,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_AUDIT_LOG,
  INITIAL_DOSIMETRY_READINGS,
  INITIAL_INCIDENT_REPORTS,
  INITIAL_LAB_CLEARED_REGIONS,
  INITIAL_LOGS,
  INITIAL_MAKEUP_SHIFT_REQUESTS,
  INITIAL_ONBOARDING_CREDENTIALS,
  INITIAL_PARTNER_JOBS,
  INITIAL_PRACTICE_CASES,
  INITIAL_PROCTOR_NOTIFICATIONS,
  INITIAL_ROTATION_ASSIGNMENTS,
  INITIAL_SCHEDULE_EVENTS,
  INITIAL_SCHEDULED_EVAL_ALERTS,
  INITIAL_SHARED_DOCUMENTS,
  INITIAL_SURVEY_ASSIGNMENTS,
  PROCTORS_DIRECTORY,
  RADIOLOGY_EXAMS,
  STUDENTS_DIRECTORY,
} from '../data/clinicalData';
import {
  evaluateJrcertSupervision,
  evaluatePracticeCaseGate,
  getExamCreditBucket,
  getExamRequirementType,
  resolveEffectiveLabClearedRegions,
} from '../data/arrtStandards';
import { INITIAL_ARRT_QUIZ_QUESTIONS } from '../data/arrtQuizQuestions';
import {
  appendAuditEventToCloud,
  ensureCloudUserAccount,
  loadCloudClinicalDocuments,
  loadQuizAttemptsFromCloud,
  loadQuizQuestionsFromCloud,
  loadWorkspaceModules,
  ProvisioningError,
  registerFcmTokenToCloud,
  removeFcmTokenFromCloud,
  saveQuizAttemptToCloud,
  saveWorkspaceModule,
  syncCompetencyLogToCloud,
  uploadClinicalDocumentToCloud,
  WorkspaceModuleKey,
} from '../lib/clinicalPersistence';
import { auth, isBootstrappedAdminEmail, ORG_BASE_URL, ORG_NAME } from '../lib/firebase';
import {
  AuditEvent,
  ClinicalIncidentReport,
  ClinicalSite,
  CompetencyLog,
  DemoUser,
  DosimetryReading,
  EndOfSiteSurveyAssignment,
  IncidentCategory,
  MakeUpShiftRequest,
  OnboardingCredential,
  PartnerJobPosting,
  PracticeCaseEntry,
  PracticeGateOverride,
  PracticeCaseRole,
  QuizAttempt,
  QuizQuestion,
  ProctorInAppNotification,
  ProctorProfile,
  ProgramHoliday,
  RadiologyExam,
  RepeatReasonCategory,
  RoleKey,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  SharedDocumentItem,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  StudentProfile,
  StudentStats,
  ViewTechniqueRow,
} from '../types';
import {
  calculateHaversineMeters,
  calculateShiftDeficitHours,
  computeClinicalHourBank,
  evaluateAttendanceFlags,
  getCurrentHHMM,
  getWeekdayFromDate,
} from '../utils/geofence';
import { projectRotationsIntoScheduleEvents } from '../utils/scheduleProjection';
import {
  completePendingMobileRedirect,
  getCurrentGpsPosition,
  hideSplashScreenSafe,
  initPushNotifications,
  isNativeMobile,
  listenAndroidBackButton,
  signInWithGoogleMobile,
  signOutMobile,
  syncNativeChrome,
} from './native/capacitorServices';
import { AdminMobileShell } from './views/AdminMobileShell';
import { ProctorMobileShell } from './views/ProctorMobileShell';
import { StudentMobileShell } from './views/StudentMobileShell';

export const MobileApp: React.FC = () => {
  // Theme (Clinical Light & Dark Mode preserved)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('radteaching-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem('radteaching-theme', theme);
    } catch {
      // Ignore
    }
    void syncNativeChrome(theme);
  }, [theme]);

  useEffect(() => {
    void hideSplashScreenSafe();
    void completePendingMobileRedirect();
  }, []);

  // Offline status indicator (shielded lead-lined radiology suites)
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  // Show subtle iOS Safari "Add to Home Screen" banner only when in mobile Safari (not standalone/native)
  const [showIosInstallTip, setShowIosInstallTip] = useState<boolean>(() => {
    if (typeof window === 'undefined' || isNativeMobile()) return false;
    const ua = window.navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone =
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      window.matchMedia?.('(display-mode: standalone)').matches;
    if (!isIos || isStandalone) return false;
    try {
      return window.localStorage.getItem('radteaching-ios-pwa-tip-dismissed') !== '1';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Auth & workspace sync state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [isAdminAccount, setIsAdminAccount] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [cloudHydrated, setCloudHydrated] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [provisioningBlock, setProvisioningBlock] = useState<{
    email: string;
    reason: 'not_provisioned' | 'archived' | 'not_verified';
  } | null>(null);
  const [authRefreshTick, setAuthRefreshTick] = useState(0);
  const adminOwnProfileRef = useRef<DemoUser | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [studentDrawerOpen, setStudentDrawerOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: 'info' | 'error' } | null>(null);
  const fcmTokenRef = useRef<string>('');
  const existingModuleKeysRef = useRef<Set<WorkspaceModuleKey>>(new Set());
  const lastSavedHashesRef = useRef<Record<string, string>>({});

  // Shared clinical state
  const [students, setStudents] = useState<StudentProfile[]>(STUDENTS_DIRECTORY);
  const [proctors, setProctors] = useState<ProctorProfile[]>(PROCTORS_DIRECTORY);
  const [clinicalSites, setClinicalSites] = useState<ClinicalSite[]>(CLINICAL_SITES);
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>(INITIAL_SCHEDULE_EVENTS);
  const [rotationAssignments, setRotationAssignments] = useState<SiteRotationAssignment[]>(
    INITIAL_ROTATION_ASSIGNMENTS
  );
  const [attendanceRecords, setAttendanceRecords] = useState<ShiftAttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS
  );
  const [makeUpRequests, setMakeUpRequests] = useState<MakeUpShiftRequest[]>(
    INITIAL_MAKEUP_SHIFT_REQUESTS
  );
  const [logs, setLogs] = useState<CompetencyLog[]>(INITIAL_LOGS);
  const [practiceCases, setPracticeCases] = useState<PracticeCaseEntry[]>(INITIAL_PRACTICE_CASES);
  const [dosimetryReadings, setDosimetryReadings] = useState<DosimetryReading[]>(
    INITIAL_DOSIMETRY_READINGS
  );
  const [onboardingCredentials, setOnboardingCredentials] = useState<OnboardingCredential[]>(
    INITIAL_ONBOARDING_CREDENTIALS
  );
  const [incidentReports, setIncidentReports] = useState<ClinicalIncidentReport[]>(
    INITIAL_INCIDENT_REPORTS
  );
  const [surveyAssignments, setSurveyAssignments] = useState<EndOfSiteSurveyAssignment[]>(
    INITIAL_SURVEY_ASSIGNMENTS
  );
  const [sharedDocuments, setSharedDocuments] = useState<SharedDocumentItem[]>(
    INITIAL_SHARED_DOCUMENTS
  );
  const [scheduledEvalAlerts, setScheduledEvalAlerts] = useState<ScheduledEvaluationAlert[]>(
    INITIAL_SCHEDULED_EVAL_ALERTS
  );
  const [partnerJobs, setPartnerJobs] = useState<PartnerJobPosting[]>(INITIAL_PARTNER_JOBS);
  const [notifications, setNotifications] = useState<ProctorInAppNotification[]>(
    INITIAL_PROCTOR_NOTIFICATIONS
  );
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOG);
  const [labClearedRegions, setLabClearedRegions] = useState<Record<string, boolean>>(
    INITIAL_LAB_CLEARED_REGIONS
  );
  const [cohortLabOverrides, setCohortLabOverrides] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [studentLabOverrides, setStudentLabOverrides] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [practiceGateOverrides, setPracticeGateOverrides] = useState<PracticeGateOverride[]>([]);
  const [programHolidays, setProgramHolidays] = useState<ProgramHoliday[]>(
    DEFAULT_NATIONAL_HOLIDAYS
  );
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(INITIAL_ARRT_QUIZ_QUESTIONS);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);

  const showToast = (msg: string, tone: 'info' | 'error' = 'info') => {
    setToast({ msg, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3500);
  };

  // Android hardware back button closes open drawer
  useEffect(() => {
    return listenAndroidBackButton(() => {
      if (studentDrawerOpen) {
        setStudentDrawerOpen(false);
        return true;
      }
      return false;
    });
  }, [studentDrawerOpen]);

  const appendAudit = (
    actor: string,
    role: 'Student' | 'Proctor' | 'Admin',
    action: string,
    target: string,
    details: string
  ) => {
    const ev: AuditEvent = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      actor,
      role,
      action,
      target,
      details,
    };
    setAuditLogs((prev) => [ev, ...prev]);
    if (firebaseUser && cloudHydrated) {
      void appendAuditEventToCloud(firebaseUser.uid, ev).catch((err) =>
        console.error('Audit sync error:', err)
      );
    }
  };

  // Firebase Auth & Firestore offline-ready workspace hydration
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      if (!user) {
        setFirebaseUser(null);
        setCurrentUser(null);
        setIsAdminAccount(false);
        setCloudHydrated(false);
        existingModuleKeysRef.current = new Set();
        lastSavedHashesRef.current = {};
        setAuthReady(true);
        return;
      }

      setFirebaseUser(user);
      setProvisioningBlock(null);
      try {
        const { profile, isAdminAccount: adminFlag } = await ensureCloudUserAccount(user);
        if (!active) return;
        setIsAdminAccount(adminFlag);

        const { modules, existingKeys } = await loadWorkspaceModules(user.uid, adminFlag);
        if (!active) return;
        existingModuleKeysRef.current = existingKeys;

        const roster = modules.roster as
          | { students?: StudentProfile[]; proctors?: ProctorProfile[]; clinicalSites?: ClinicalSite[] }
          | undefined;
        if (roster?.students) setStudents(roster.students);
        if (roster?.proctors) setProctors(roster.proctors);
        if (roster?.clinicalSites) setClinicalSites(roster.clinicalSites);

        const schedulesMod = modules.schedules as
          | { scheduleEvents?: ScheduleEvent[]; rotationAssignments?: SiteRotationAssignment[] }
          | undefined;
        if (schedulesMod?.scheduleEvents) setScheduleEvents(schedulesMod.scheduleEvents);
        if (schedulesMod?.rotationAssignments) setRotationAssignments(schedulesMod.rotationAssignments);

        const attendanceMod = modules.attendance as
          | { attendanceRecords?: ShiftAttendanceRecord[]; makeUpRequests?: MakeUpShiftRequest[] }
          | undefined;
        if (attendanceMod?.attendanceRecords) setAttendanceRecords(attendanceMod.attendanceRecords);
        if (attendanceMod?.makeUpRequests) setMakeUpRequests(attendanceMod.makeUpRequests);

        const assessmentsMod = modules.assessments as
          | { logs?: CompetencyLog[]; practiceCases?: PracticeCaseEntry[] }
          | undefined;
        if (assessmentsMod?.logs) setLogs(assessmentsMod.logs);
        if (assessmentsMod?.practiceCases) setPracticeCases(assessmentsMod.practiceCases);

        const complianceMod = modules.compliance as
          | {
              dosimetryReadings?: DosimetryReading[];
              onboardingCredentials?: OnboardingCredential[];
              labClearedRegions?: Record<string, boolean>;
              cohortLabOverrides?: Record<string, Record<string, boolean>>;
              studentLabOverrides?: Record<string, Record<string, boolean>>;
              practiceGateOverrides?: PracticeGateOverride[];
              incidentReports?: ClinicalIncidentReport[];
              surveyAssignments?: EndOfSiteSurveyAssignment[];
            }
          | undefined;
        if (complianceMod?.dosimetryReadings) setDosimetryReadings(complianceMod.dosimetryReadings);
        if (complianceMod?.onboardingCredentials) setOnboardingCredentials(complianceMod.onboardingCredentials);
        if (complianceMod?.labClearedRegions) setLabClearedRegions(complianceMod.labClearedRegions);
        if (complianceMod?.cohortLabOverrides) setCohortLabOverrides(complianceMod.cohortLabOverrides);
        if (complianceMod?.studentLabOverrides) setStudentLabOverrides(complianceMod.studentLabOverrides);
        if (complianceMod?.practiceGateOverrides) setPracticeGateOverrides(complianceMod.practiceGateOverrides);
        if (complianceMod?.incidentReports) setIncidentReports(complianceMod.incidentReports);
        if (complianceMod?.surveyAssignments) setSurveyAssignments(complianceMod.surveyAssignments);

        const configMod = modules.config as
          | {
              sharedDocuments?: SharedDocumentItem[];
              scheduledEvalAlerts?: ScheduledEvaluationAlert[];
              partnerJobs?: PartnerJobPosting[];
              programHolidays?: ProgramHoliday[];
              deletedBaselineQuizIds?: string[];
            }
          | undefined;
        if (configMod?.sharedDocuments) setSharedDocuments(configMod.sharedDocuments);
        if (configMod?.scheduledEvalAlerts) setScheduledEvalAlerts(configMod.scheduledEvalAlerts);
        if (configMod?.partnerJobs) setPartnerJobs(configMod.partnerJobs);
        if (configMod?.programHolidays) setProgramHolidays(configMod.programHolidays);

        try {
          const deletedQuizSet = new Set<string>(configMod?.deletedBaselineQuizIds || []);
          const [cloudQuizQs, cloudAttempts] = await Promise.all([
            loadQuizQuestionsFromCloud(),
            loadQuizAttemptsFromCloud(user.uid, adminFlag),
          ]);
          if (active) {
            const qMap = new Map<string, QuizQuestion>();
            INITIAL_ARRT_QUIZ_QUESTIONS.forEach((q) => {
              if (!deletedQuizSet.has(q.id)) qMap.set(q.id, q);
            });
            cloudQuizQs.forEach((q) => {
              if (!deletedQuizSet.has(q.id)) qMap.set(q.id, q);
            });
            setQuizQuestions(
              Array.from(qMap.values()).sort(
                (a, b) => (a.questionNumber ?? 9999) - (b.questionNumber ?? 9999)
              )
            );
            if (cloudAttempts.length > 0) setQuizAttempts(cloudAttempts);
          }
        } catch {
          // Offline or fallback to local question bank
        }

        const notifMod = modules.notifications as
          | { proctorInAppAlerts?: ProctorInAppNotification[]; auditLogs?: AuditEvent[] }
          | undefined;
        if (notifMod?.proctorInAppAlerts) setNotifications(notifMod.proctorInAppAlerts);
        if (notifMod?.auditLogs) setAuditLogs(notifMod.auditLogs);

        try {
          const cloudDocs = await loadCloudClinicalDocuments(user.uid);
          if (active && cloudDocs.length > 0) {
            setSharedDocuments((prev) => {
              const map = new Map<string, SharedDocumentItem>();
              cloudDocs.forEach((d) => map.set(d.id, d));
              prev.forEach((d) => {
                if (!map.has(d.id)) map.set(d.id, d);
              });
              return Array.from(map.values());
            });
          }
        } catch {
          // Offline or empty storage metadata
        }

        Object.entries(modules).forEach(([k, val]) => {
          if (val) lastSavedHashesRef.current[k] = JSON.stringify(val);
        });

        const resolvedStudents = roster?.students || students;
        const resolvedProctors = roster?.proctors || proctors;
        const normalizedEmail = (user.email || '').trim().toLowerCase();
        const matchedStudent = resolvedStudents.find(
          (s) =>
            (s.email && s.email.trim().toLowerCase() === normalizedEmail) ||
            s.id === profile.portalRecordId
        );
        const matchedProctor = resolvedProctors.find(
          (p) =>
            (p.email && p.email.trim().toLowerCase() === normalizedEmail) ||
            p.id === profile.portalRecordId
        );

        // User role is strictly determined by the verified Firebase login & org profile
        // (Admin > Proctor > Student); role switching is disabled.
        const effectiveRole: 'Admin' | 'Proctor' | 'Student' =
          adminFlag || profile.role === 'Admin'
            ? 'Admin'
            : profile.role === 'Proctor' || Boolean(matchedProctor)
            ? 'Proctor'
            : 'Student';

        const baseKey: RoleKey =
          effectiveRole === 'Admin'
            ? 'admin'
            : effectiveRole === 'Proctor'
            ? 'proctor'
            : 'student';
        const base = DEMO_USERS[baseKey];
        const resolvedId =
          effectiveRole === 'Student'
            ? matchedStudent?.id || profile.portalRecordId || user.uid
            : effectiveRole === 'Proctor'
            ? matchedProctor?.id || profile.portalRecordId || user.uid
            : profile.portalRecordId || user.uid;
        const resolvedName =
          (effectiveRole === 'Student' ? matchedStudent?.name : matchedProctor?.name) ||
          profile.displayName ||
          user.displayName ||
          base.name;

        const hydratedMobileUser: DemoUser = {
          ...base,
          id: resolvedId,
          name: resolvedName,
          shortName: resolvedName.split(' ')[0],
          email: user.email || base.email,
          role: effectiveRole,
          cohort: matchedStudent?.cohort || profile.cohort || base.cohort,
          assignedSiteCode: effectiveRole === 'Admin' ? 'ALL' : profile.assignedSiteCode,
        };
        if (adminFlag) {
          adminOwnProfileRef.current = {
            ...hydratedMobileUser,
            role: 'Admin',
            clinicalRole: 'ADMIN',
            assignedSiteCode: 'ALL',
          };
        } else {
          adminOwnProfileRef.current = null;
        }
        setCurrentUser(hydratedMobileUser);
        setCloudHydrated(true);
      } catch (err) {
        if (err instanceof ProvisioningError) {
          if (active) {
            setProvisioningBlock({ email: err.email, reason: err.reason });
            setCurrentUser(null);
            setIsAdminAccount(false);
            setCloudHydrated(false);
          }
          return;
        }
        console.error('Mobile workspace hydration error:', err);
        if (active) {
          const fallbackAdmin = Boolean(user.emailVerified) && isBootstrappedAdminEmail(user.email);
          setIsAdminAccount(fallbackAdmin);
          const fallbackKey: RoleKey = fallbackAdmin ? 'admin' : 'student';
          const base = DEMO_USERS[fallbackKey];
          setCurrentUser({
            ...base,
            name: user.displayName || base.name,
            shortName: (user.displayName || base.name).split(' ')[0],
            email: user.email || base.email,
            role: fallbackAdmin ? 'Admin' : 'Student',
          });
          showToast('Signed in offline — using cached workspace until reconnected.', 'info');
        }
      } finally {
        if (active) setAuthReady(true);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [authRefreshTick]);

  // Register FCM Push Notifications once signed in
  useEffect(() => {
    if (!firebaseUser || !cloudHydrated || !currentUser) return;
    let cleanup = () => {};
    void initPushNotifications({
      onToken: (token) => {
        fcmTokenRef.current = token;
        void registerFcmTokenToCloud(firebaseUser.uid, token, currentUser.role, 'android', '1.0.0');
      },
      onNotificationReceived: (notif) => {
        showToast(notif.title ? `${notif.title}: ${notif.body || ''}` : 'New clinical notification');
      },
      onNotificationAction: () => {
        showToast('Opened clinical notification');
      },
    }).then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, [firebaseUser, currentUser?.role]);

  // Debounced Firestore persistence (queues automatically offline via persistentLocalCache)
  useEffect(() => {
    if (!authReady || !firebaseUser || !cloudHydrated) return;
    const uid = firebaseUser.uid;
    const snapshots: Record<WorkspaceModuleKey, Record<string, unknown>> = {
      roster: { students, proctors, clinicalSites },
      schedules: { scheduleEvents, rotationAssignments },
      attendance: { attendanceRecords, makeUpRequests },
      assessments: { logs, practiceCases },
      compliance: {
        dosimetryReadings,
        onboardingCredentials,
        labClearedRegions,
        incidentReports,
        surveyAssignments,
      },
      config: { sharedDocuments, scheduledEvalAlerts, partnerJobs },
      notifications: { proctorInAppAlerts: notifications, auditLogs },
    };

    const timer = window.setTimeout(() => {
      const effectiveAccountRole: 'Student' | 'Proctor' | 'Admin' = isAdminAccount
        ? 'Admin'
        : currentUser?.role || 'Student';
      // Mobile never overwrites full Admin-managed `roster` or `config` modules
      (['schedules', 'attendance', 'assessments', 'compliance', 'notifications'] as WorkspaceModuleKey[]).forEach(
        (key) => {
          const serialized = JSON.stringify(snapshots[key]);
          if (lastSavedHashesRef.current[key] === serialized) return;
          lastSavedHashesRef.current[key] = serialized;
          void saveWorkspaceModule(
            uid,
            key,
            snapshots[key],
            existingModuleKeysRef.current,
            effectiveAccountRole
          ).catch((err) => console.error(`Offline/cloud sync queued for ${key}:`, err));
        }
      );
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [
    authReady,
    firebaseUser,
    cloudHydrated,
    students,
    proctors,
    clinicalSites,
    scheduleEvents,
    rotationAssignments,
    attendanceRecords,
    makeUpRequests,
    logs,
    practiceCases,
    dosimetryReadings,
    onboardingCredentials,
    labClearedRegions,
    incidentReports,
    surveyAssignments,
    sharedDocuments,
    scheduledEvalAlerts,
    partnerJobs,
    notifications,
    auditLogs,
  ]);

  // Project active rotations into mobile schedule views so newly added sites & rotations appear live
  const effectiveScheduleEvents = useMemo(
    () =>
      projectRotationsIntoScheduleEvents(
        scheduleEvents,
        rotationAssignments,
        clinicalSites,
        students,
        proctors,
        programHolidays
      ),
    [scheduleEvents, rotationAssignments, clinicalSites, students, proctors, programHolidays]
  );

  // Derived student context strictly tied to signed-in user profile
  const activeStudentId =
    currentUser?.role === 'Student' ? currentUser.id : students[0]?.id || DEMO_USERS.student.id;
  const studentAssignment = useMemo(
    () => rotationAssignments.find((a) => a.studentId === activeStudentId && a.active),
    [rotationAssignments, activeStudentId]
  );
  const assignedSite = useMemo(
    () =>
      clinicalSites.find((s) => s.id === studentAssignment?.siteId) ||
      clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT') ||
      clinicalSites[0],
    [clinicalSites, studentAssignment]
  );
  const studentShifts = useMemo(
    () => attendanceRecords.filter((r) => r.studentId === activeStudentId),
    [attendanceRecords, activeStudentId]
  );
  const activeShift = useMemo(
    () => studentShifts.find((s) => s.status === 'Active'),
    [studentShifts]
  );
  const studentLogs = useMemo(
    () => logs.filter((l) => l.studentId === activeStudentId),
    [logs, activeStudentId]
  );
  const studentStats: StudentStats = useMemo(() => {
    const mandatoryIds = new Set(
      RADIOLOGY_EXAMS.filter((e) => e.type === 'Mandatory').map((e) => e.id)
    );
    const verified = studentLogs.filter((l) => l.status === 'Verified');
    const repeatCount = studentLogs.filter((l) => l.repeatRequired).length;
    return {
      verifiedCount: verified.length,
      pendingCount: studentLogs.filter((l) => l.status === 'Pending Proctor').length,
      rejectedCount: studentLogs.filter((l) => l.status === 'Rejected').length,
      mandatoryImgCount: verified.filter((l) => mandatoryIds.has(l.procedureId)).length,
      certCount: 0,
      electiveImgCount: verified.filter((l) => !mandatoryIds.has(l.procedureId)).length,
      headElectives: verified.filter((l) => l.region === 'Head').length,
      verifiedFluoro: verified.filter((l) => l.region === 'Fluoroscopy Studies').length,
      simCount: verified.filter((l) => l.mode === 'Simulated').length,
      repeatCount,
      repeatRatePercent: studentLogs.length
        ? Math.round((repeatCount / studentLogs.length) * 100)
        : 0,
    };
  }, [studentLogs]);

  const hourBank = useMemo(
    () => computeClinicalHourBank(studentShifts, 240),
    [studentShifts]
  );

  // Actions
  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogleMobile();
      showToast('Signed in with Google.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast(msg, 'error');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (firebaseUser && fcmTokenRef.current) {
      await removeFcmTokenFromCloud(firebaseUser.uid, fcmTokenRef.current);
      fcmTokenRef.current = '';
    }
    await signOutMobile();
    setCurrentUser(null);
    setStudentDrawerOpen(false);
  };

  const handleSwitchAdminPreview = (roleKey: RoleKey, personaId?: string) => {
    if (!firebaseUser || !isAdminAccount) return;
    const adminBase: DemoUser = adminOwnProfileRef.current || {
      ...DEMO_USERS.admin,
      name: firebaseUser.displayName || DEMO_USERS.admin.name,
      shortName: (firebaseUser.displayName || DEMO_USERS.admin.name).split(' ')[0],
      email: firebaseUser.email || DEMO_USERS.admin.email,
      role: 'Admin',
      clinicalRole: 'ADMIN',
      assignedSiteCode: 'ALL',
    };

    if (roleKey === 'admin') {
      setCurrentUser({ ...adminBase, role: 'Admin', clinicalRole: 'ADMIN', assignedSiteCode: 'ALL' });
      showToast(`Returned to Admin portal (${adminBase.name}).`);
      return;
    }

    if (roleKey === 'proctor') {
      const activeProctors = proctors.filter((p) => !p.archived);
      const picked = personaId && personaId !== 'ALL' ? activeProctors.find((p) => p.id === personaId) : undefined;
      if (picked) {
        const siteObj = clinicalSites.find((s) => s.id === picked.assignedSiteId);
        setCurrentUser({
          ...DEMO_USERS.proctor,
          id: picked.id,
          name: picked.name,
          shortName: picked.shortName || picked.name.split(' ')[0],
          email: picked.email,
          role: 'Proctor',
          clinicalRole: picked.role || 'SITE_PROCTOR',
          assignedSite: picked.assignedSite,
          assignedSiteCode: siteObj?.code || picked.assignedSiteId,
        });
        showToast(`Acting as Proctor: ${picked.name}.`);
      } else {
        setCurrentUser({
          ...DEMO_USERS.proctor,
          id: adminBase.id,
          name: adminBase.name,
          shortName: adminBase.shortName || adminBase.name.split(' ')[0],
          email: adminBase.email,
          role: 'Proctor',
          clinicalRole: 'ADMIN',
          assignedSite: 'All Clinical Sites',
          assignedSiteCode: 'ALL',
        });
        showToast('Acting as Proctor (All Sites).');
      }
      return;
    }

    // Student role
    const activeStudents = students.filter((s) => !s.archived);
    const pickedStudent =
      (personaId && personaId !== 'ADMIN_SELF_STUDENT'
        ? activeStudents.find((s) => s.id === personaId)
        : undefined) ||
      (personaId !== 'ADMIN_SELF_STUDENT'
        ? activeStudents.find((s) =>
            rotationAssignments.some((r) => r.studentId === s.id && r.active)
          ) || activeStudents[0]
        : undefined);

    if (pickedStudent) {
      setCurrentUser({
        ...DEMO_USERS.student,
        id: pickedStudent.id,
        name: pickedStudent.name,
        shortName: pickedStudent.shortName || pickedStudent.name.split(' ')[0],
        email: pickedStudent.email,
        role: 'Student',
        clinicalRole: 'STUDENT',
        cohort: pickedStudent.cohort,
        assignedProctorId: pickedStudent.assignedProctorId,
        assignedSite: pickedStudent.assignedSite,
      });
      showToast(`Acting as Student: ${pickedStudent.name}.`);
    } else {
      setCurrentUser({
        ...DEMO_USERS.student,
        id: `STU-ADMIN-${adminBase.id}`,
        name: `${adminBase.name} (Student View)`,
        shortName: adminBase.shortName || adminBase.name.split(' ')[0],
        email: adminBase.email,
        role: 'Student',
        clinicalRole: 'STUDENT',
      });
      showToast('Acting as Student (Admin Test Student).');
    }
  };

  const handleGpsCheckIn = async () => {
    if (!assignedSite || !currentUser) return;
    setGpsBusy(true);
    try {
      const pos = await getCurrentGpsPosition();
      const distMeters = Math.round(
        calculateHaversineMeters(pos.lat, pos.lng, assignedSite.lat, assignedSite.lng)
      );
      const inside = distMeters <= assignedSite.geofenceRadiusMeters;
      const nowTime = getCurrentHHMM();
      const todayIso = new Date().toISOString().slice(0, 10);
      const scheduledStart = studentAssignment?.shiftStart || '07:30';
      const scheduledEnd = studentAssignment?.shiftEnd || '16:00';
      const flags = evaluateAttendanceFlags({
        scheduledStart,
        scheduledEnd,
        checkInTime: nowTime,
        checkOutTime: null,
        checkInDistanceMeters: distMeters,
        geofenceRadiusMeters: assignedSite.geofenceRadiusMeters,
        status: 'Active',
      });

      const newShift: ShiftAttendanceRecord = {
        id: `ATT-${Date.now()}`,
        assignmentId: studentAssignment?.id || 'ROT-MOBILE',
        studentId: activeStudentId,
        studentName: currentUser.name,
        cohort: currentUser.cohort || 'Class of 2027 - Cohort A',
        proctorId: studentAssignment?.proctorId || proctors[0]?.id || 'PRC-109',
        proctorName: studentAssignment?.proctorName || proctors[0]?.name || 'Assigned Proctor',
        siteId: assignedSite.id,
        siteName: assignedSite.name,
        date: todayIso,
        dayOfWeek: getWeekdayFromDate(new Date()),
        scheduledStart,
        scheduledEnd,
        checkInTime: nowTime,
        checkOutTime: null,
        checkInLat: pos.lat,
        checkInLng: pos.lng,
        checkInDistanceMeters: distMeters,
        checkOutDistanceMeters: null,
        gpsStatus: inside ? 'Verified Onsite' : 'Out of Bounds',
        gpsSource: 'Live Browser GPS',
        flags,
        status: 'Active',
        proctorVerified: false,
        proctorVerifiedBy: '',
        proctorVerifiedAt: '',
      };
      setAttendanceRecords((prev) => [newShift, ...prev]);
      appendAudit(
        currentUser.name,
        'Student',
        'SHIFT_GPS_CHECK_IN',
        assignedSite.name,
        `Checked in via ${pos.sourceLabel} (${distMeters}m from geofence center; ${inside ? 'Onsite' : 'Out of Bounds'}).`
      );
      showToast(
        inside
          ? `Checked in onsite at ${assignedSite.code} (${distMeters}m).`
          : `Checked in (${distMeters}m outside geofence — flagged for proctor).`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'GPS check-in failed.', 'error');
    } finally {
      setGpsBusy(false);
    }
  };

  const handleGpsCheckOut = async (shiftId: string) => {
    const target = attendanceRecords.find((r) => r.id === shiftId);
    if (!target || !currentUser) return;
    setGpsBusy(true);
    try {
      let distMeters = target.checkInDistanceMeters ?? 0;
      try {
        const pos = await getCurrentGpsPosition();
        const site = clinicalSites.find((s) => s.id === target.siteId);
        if (site) {
          distMeters = Math.round(calculateHaversineMeters(pos.lat, pos.lng, site.lat, site.lng));
        }
      } catch {
        // Allow check-out even inside shielded suite
      }
      const nowTime = getCurrentHHMM();
      const targetSite = clinicalSites.find((s) => s.id === target.siteId);
      const flags = evaluateAttendanceFlags({
        scheduledStart: target.scheduledStart,
        scheduledEnd: target.scheduledEnd,
        checkInTime: target.checkInTime,
        checkOutTime: nowTime,
        checkInDistanceMeters: target.checkInDistanceMeters,
        geofenceRadiusMeters: targetSite?.geofenceRadiusMeters ?? 250,
        status: 'Completed',
      });
      setAttendanceRecords((prev) =>
        prev.map((r) =>
          r.id === shiftId
            ? {
                ...r,
                checkOutTime: nowTime,
                checkOutDistanceMeters: distMeters,
                status: 'Completed',
                flags,
              }
            : r
        )
      );
      appendAudit(
        currentUser.name,
        'Student',
        'SHIFT_GPS_CHECK_OUT',
        target.siteName,
        `Checked out at ${nowTime}.`
      );
      showToast(`Checked out at ${nowTime}.`);
    } finally {
      setGpsBusy(false);
    }
  };

  const handleLogCompetency = async (payload: {
    exam: RadiologyExam;
    siteId: string;
    mode: 'Live Patient' | 'Simulated';
    views: ViewTechniqueRow[];
    repeatRequired: boolean;
    repeatReason: RepeatReasonCategory | '';
    studentNotes: string;
    photoFile?: File | null;
  }): Promise<CompetencyLog> => {
    const site = clinicalSites.find((s) => s.id === payload.siteId) || clinicalSites[0];
    const nowIso = new Date().toISOString().slice(0, 10);
    const logId = `LOG-${Date.now()}`;
    const activeStuProfile = students.find((s) => s.id === activeStudentId);
    const stdVersion = activeStuProfile?.arrtStandardVersion || '2027';
    const effectiveLabMap = resolveEffectiveLabClearedRegions({
      programDefaults: labClearedRegions,
      cohortOverrides: cohortLabOverrides,
      studentOverrides: studentLabOverrides,
      studentId: activeStudentId,
      cohort: activeStuProfile?.cohort || currentUser?.cohort,
    });
    if (effectiveLabMap[payload.exam.region] === false) {
      const errMsg = `Faculty Anatomy Approval required for "${payload.exam.region}" before requesting a competency. Log a Practice Case instead.`;
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    }
    const gate = evaluatePracticeCaseGate({
      studentId: activeStudentId,
      exam: payload.exam,
      standardVersion: stdVersion,
      practiceCases,
      overrides: practiceGateOverrides,
    });
    if (!gate.isUnlocked) {
      const errMsg = `${getExamRequirementType(payload.exam, stdVersion)} exams require ${gate.requiredCount} verified practice cases before competency submission (${gate.verifiedCount}/${gate.requiredCount} verified).`;
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    }
    if (payload.mode === 'Simulated' && !payload.exam.simEligible) {
      const errMsg = `ARRT Rule: "${payload.exam.name}" requires a Live Patient and cannot be simulated.`;
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    }
    if (payload.mode === 'Simulated' && studentStats.simCount >= 10) {
      const errMsg = 'ARRT Rule: Maximum of 10 simulated imaging procedures reached.';
      showToast(errMsg, 'error');
      throw new Error(errMsg);
    }
    const supervision = evaluateJrcertSupervision({
      exam: payload.exam,
      repeatRequired: payload.repeatRequired,
      hasPriorVerifiedCompetency: logs.some(
        (l) =>
          l.studentId === activeStudentId &&
          l.procedureId === payload.exam.id &&
          l.status === 'Verified'
      ),
    });

    let attachmentRef = '';
    if (payload.photoFile && firebaseUser) {
      try {
        const uploaded = await uploadClinicalDocumentToCloud(
          firebaseUser.uid,
          currentUser?.name || 'Student',
          isAdminAccount,
          payload.photoFile,
          {
            title: `${payload.exam.name} Critique (${nowIso})`,
            category: 'De-Identified Critique',
            audience: 'Private',
            siteId: site?.id || 'SITE-NYU',
            visibility: 'private',
          }
        );
        attachmentRef = uploaded.docItem.fileName || payload.photoFile.name;
      } catch {
        attachmentRef = payload.photoFile.name;
      }
    }

    const newLog: CompetencyLog = {
      id: logId,
      studentId: activeStudentId,
      studentName: currentUser?.name || DEMO_USERS.student.name,
      assignedProctorId: studentAssignment?.proctorId || proctors[0]?.id || 'PRC-109',
      procedureId: payload.exam.id,
      procedureName: payload.exam.name,
      region: payload.exam.region,
      reqType: getExamRequirementType(payload.exam, stdVersion),
      siteId: site?.id || 'SITE-NYU',
      siteCode: site?.code || 'NYU',
      siteName: site?.name || 'Clinical Site',
      datePerformed: nowIso,
      patientRef: `DEID-${String(Date.now()).slice(-4)}`,
      clinicalCaseId: `DEID-${String(Date.now()).slice(-4)}`,
      creditBucket: getExamCreditBucket(payload.exam),
      supervisionMode: supervision.supervisionMode,
      physicalCoPresenceAttested: true,
      arrtStandardVersion: stdVersion,
      practiceOverrideId: gate.override?.id,
      mode: payload.mode,
      viewsTaken: payload.views.map((v) => v.viewName).join(', '),
      viewBreakdown: payload.views,
      technique: {
        kVp: payload.views[0]?.kvp || '70',
        mAs: payload.views[0]?.mas || '4.0',
        sid: payload.views[0]?.sid || '40"',
        grid: 'Standard',
      },
      repeatRequired: payload.repeatRequired,
      repeatReason: payload.repeatReason,
      deIdCritiqueRef: attachmentRef,
      studentNotes: payload.studentNotes,
      studentAttested: true,
      studentAttestTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Pending Proctor',
      proctorId: '',
      proctorName: '',
      competencyLevel: '',
      proctorNotes: '',
      proctorAttested: false,
      proctorAttestTime: '',
      adminNotes: '',
      isNewNotification: true,
    };

    setLogs((prev) => [newLog, ...prev]);
    if (firebaseUser && cloudHydrated) {
      void syncCompetencyLogToCloud(firebaseUser.uid, newLog).catch((err) =>
        console.error('Competency cloud sync queued:', err)
      );
    }
    appendAudit(
      currentUser?.name || 'Student',
      'Student',
      'COMPETENCY_SUBMITTED',
      `${newLog.id} (${newLog.procedureName})`,
      `Logged via Mobile Wizard at ${newLog.siteName}.${isOffline ? ' Queued offline.' : ''}`
    );
    showToast(
      isOffline
        ? 'Saved offline — QR Fast-Pass ready & will sync when online.'
        : 'Competency submitted — show QR Fast-Pass to Proctor.'
    );
    return newLog;
  };

  // Notification lifecycle handlers (preserve send / view / delete dates in Audit Trail)
  const handleMarkNotificationRead = (notificationId: string) => {
    if (!currentUser) return;
    const viewedAt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              unread: false,
              readByUserIds: { ...(n.readByUserIds || {}), [currentUser.id]: viewedAt },
            }
          : n
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_VIEWED',
      notificationId,
      `Notification viewed on ${viewedAt}.`
    );
  };

  const handleReplyNotification = (notificationId: string, body: string) => {
    if (!currentUser) return;
    const sentAt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              replies: [
                ...(n.replies || []),
                {
                  id: `RPL-${Date.now()}`,
                  senderRole: currentUser.role,
                  senderId: currentUser.id,
                  senderName: currentUser.name,
                  body,
                  sentAt,
                },
              ],
            }
          : n
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_REPLIED',
      notificationId,
      `Replied on ${sentAt}: "${body.slice(0, 120)}"`
    );
  };

  const handleDeleteNotification = (notificationId: string) => {
    if (!currentUser) return;
    const deletedAt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              deletedByUserIds: { ...(n.deletedByUserIds || {}), [currentUser.id]: deletedAt },
            }
          : n
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_DELETED',
      notificationId,
      `Notification deleted individually on ${deletedAt}.`
    );
  };

  const handleSendNotification = (payload: SendNotificationPayload) => {
    if (!currentUser || currentUser.role === 'Student') return;
    const effectiveScope = currentUser.role === 'Proctor' ? 'individual' : payload.recipientScope;
    const sentAt = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const created: ProctorInAppNotification = {
      id: `NTF-${Date.now()}`,
      type: payload.type,
      title: payload.title,
      detail: payload.detail,
      siteCode: payload.siteCode || 'ALL',
      time: 'Just now',
      sentAt,
      unread: true,
      senderRole: currentUser.role,
      senderId: currentUser.id,
      senderName: currentUser.name,
      recipientRole: payload.recipientRole,
      recipientScope: effectiveScope,
      recipientId: payload.recipientId,
      recipientIds: payload.recipientIds,
      recipientCohort: payload.recipientCohort,
      recipientLabel: payload.recipientLabel,
      replies: [],
    };
    setNotifications((prev) => [created, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_SENT',
      created.id,
      `Sent (${effectiveScope}) to ${payload.recipientLabel} on ${sentAt}: ${payload.title}`
    );
    showToast('Notification dispatched.');
  };

  // LOGIN SCREEN (Native Android Google Sign-In — zero demo bypass)
  if (!firebaseUser || !currentUser) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-between px-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)] bg-slate-50 dark:bg-[#041434] text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between">
          <RadManagementLogo size="sm" />
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="w-12 h-12 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 flex items-center justify-center cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-300" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>
        </div>

        <div className="max-w-sm w-full mx-auto space-y-6 my-auto">
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-500/15 border border-sky-300/60 dark:border-sky-400/30 text-sky-800 dark:text-sky-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{ORG_NAME} · Clinical Mobile</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              RadTeaching Mobile
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Offline-ready hospital geofencing, bedside QR Fast-Pass verification, and ARRT competency tracking.
            </p>
          </div>

          {provisioningBlock ? (
            <ProvisioningBlockedCard
              email={provisioningBlock.email}
              reason={provisioningBlock.reason}
              onSignOut={() => setProvisioningBlock(null)}
              onVerifiedRefresh={() => setAuthRefreshTick((t) => t + 1)}
            />
          ) : (
            <>
              <button
                type="button"
                disabled={!authReady || authBusy}
                onClick={() => void handleSignIn()}
                className="w-full min-h-[54px] px-4 rounded-2xl bg-white hover:bg-slate-50 dark:bg-[#071c46] border-2 border-sky-500/70 text-slate-900 dark:text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                </svg>
                <span>
                  {!authReady
                    ? 'Checking Session...'
                    : authBusy
                    ? 'Signing In...'
                    : 'Continue with Google Account'}
                </span>
              </button>

              <EmailPasswordAuthForm
                compact
                disabled={!authReady || authBusy}
                onSuccessMessage={(msg) => showToast(msg)}
                onVerifiedRefresh={() => setAuthRefreshTick((t) => t + 1)}
              />
            </>
          )}

          {toast && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-semibold text-center ${
                toast.tone === 'error'
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                  : 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200'
              }`}
            >
              {toast.msg}
            </div>
          )}
        </div>

        <footer className="text-center text-xs text-slate-500 dark:text-slate-400 space-y-3 pb-[env(safe-area-inset-bottom)]">
          {showIosInstallTip && (
            <div className="max-w-sm mx-auto p-3 rounded-2xl bg-sky-50 dark:bg-[#071c46] border border-sky-200 dark:border-sky-400/35 text-left flex items-start justify-between gap-2 text-[11px] text-slate-700 dark:text-sky-100">
              <div className="flex items-start gap-2">
                <Share className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Install on iPhone:</strong> tap Safari&apos;s <strong>Share</strong> button, then{' '}
                  <strong>Add to Home Screen</strong> for the full-screen RadTeaching app.
                </span>
              </div>
              <button
                type="button"
                aria-label="Dismiss install tip"
                onClick={() => {
                  setShowIosInstallTip(false);
                  try {
                    window.localStorage.setItem('radteaching-ios-pwa-tip-dismissed', '1');
                  } catch {
                    // ignore
                  }
                }}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="space-x-3">
            <a href={`${ORG_BASE_URL}/privacy`} target="_blank" rel="noreferrer" className="underline">
              Privacy Policy
            </a>
            <span>·</span>
            <a href={`${ORG_BASE_URL}/delete-account`} target="_blank" rel="noreferrer" className="underline">
              Delete Account
            </a>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 dark:bg-[#041434] text-slate-900 dark:text-slate-100 max-w-lg mx-auto">
      {/* COMPACT MOBILE TOP BAR */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#071c46]/95 backdrop-blur border-b border-slate-200 dark:border-sky-500/25 pt-[env(safe-area-inset-top)]">
        <div className="min-h-[64px] px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <RadManagementLogo size="sm" />
            <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 text-[10px] font-extrabold uppercase shrink-0">
              {currentUser.role}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isAdminAccount && (
              <select
                aria-label="Admin role switcher"
                value={currentUser.role.toLowerCase()}
                onChange={(e) => handleSwitchAdminPreview(e.target.value as RoleKey)}
                className="min-h-[36px] px-2 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-[11px] font-extrabold text-slate-900 dark:text-sky-200 cursor-pointer"
              >
                <option value="admin">Admin</option>
                <option value="proctor">Proctor</option>
                <option value="student">Student</option>
              </select>
            )}

            <button
              type="button"
              aria-label="Toggle Light/Dark Mode"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-amber-300 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {currentUser.role === 'Student' ? (
              <button
                type="button"
                aria-label="Profile & Wallet Drawer"
                onClick={() => setStudentDrawerOpen(true)}
                className="w-11 h-11 rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 flex items-center justify-center cursor-pointer"
              >
                <UserCircle2 className="w-6 h-6" />
              </button>
            ) : (
              <button
                type="button"
                aria-label="Sign Out"
                onClick={() => void handleSignOut()}
                className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
        {isAdminAccount && currentUser.role !== 'Admin' && (
          <div className="px-4 pb-2.5 flex items-center gap-2 border-t border-slate-100 dark:border-sky-500/15 pt-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300 shrink-0">
              Acting As:
            </span>
            {currentUser.role === 'Proctor' ? (
              <select
                aria-label="Act as specific Proctor"
                value={currentUser.assignedSiteCode === 'ALL' ? 'ALL' : currentUser.id}
                onChange={(e) => handleSwitchAdminPreview('proctor', e.target.value)}
                className="flex-1 min-h-[34px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-900 dark:text-sky-100"
              >
                <option value="ALL">All Sites (Admin as Proctor)</option>
                {proctors.filter((p) => !p.archived).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Act as specific Student"
                value={
                  students.some((s) => !s.archived && s.id === currentUser.id)
                    ? currentUser.id
                    : 'ADMIN_SELF_STUDENT'
                }
                onChange={(e) => handleSwitchAdminPreview('student', e.target.value)}
                className="flex-1 min-h-[34px] px-2.5 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-900 dark:text-sky-100"
              >
                {students.filter((s) => !s.archived).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
                <option value="ADMIN_SELF_STUDENT">Admin Test Student</option>
              </select>
            )}
          </div>
        )}
      </header>

      {/* OFFLINE RADIOLOGY SUITE BANNER */}
      {isOffline && (
        <div className="px-4 py-2 bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Offline Mode — Check-ins &amp; logs cached locally and will sync automatically</span>
        </div>
      )}

      {/* TOAST BANNER */}
      {toast && (
        <div className="fixed top-[calc(env(safe-area-inset-top)+74px)] inset-x-4 z-50 max-w-md mx-auto">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg text-xs font-bold text-center ${
              toast.tone === 'error'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-900 dark:bg-sky-400 text-white dark:text-[#041434]'
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}

      {/* ROLE SHELLS */}
      {currentUser.role === 'Student' && (
        <StudentMobileShell
          currentUser={currentUser}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          scheduleEvents={effectiveScheduleEvents}
          assignment={studentAssignment}
          assignedSite={assignedSite}
          activeShift={activeShift}
          latestShift={studentShifts[0]}
          shifts={studentShifts}
          makeUpRequests={makeUpRequests.filter((m) => m.studentId === activeStudentId)}
          logs={studentLogs}
          practiceCases={practiceCases.filter((p) => p.studentId === activeStudentId)}
          dosimetryReadings={dosimetryReadings.filter((d) => d.studentId === activeStudentId)}
          onboardingCredentials={onboardingCredentials.filter((c) => c.studentId === activeStudentId)}
          assignedSurveys={surveyAssignments.filter((s) => s.studentId === activeStudentId)}
          sharedDocuments={sharedDocuments}
          partnerJobs={partnerJobs}
          notifications={notifications}
          quizQuestions={quizQuestions}
          quizAttempts={quizAttempts}
          onCompleteQuizAttempt={(attempt) => {
            const enriched: QuizAttempt = {
              ...attempt,
              ownerUid: firebaseUser?.uid || attempt.ownerUid,
              cohort: currentUser.cohort || 'Class of 2026',
            };
            setQuizAttempts((prev) => [enriched, ...prev]);
            if (firebaseUser) {
              void saveQuizAttemptToCloud(firebaseUser.uid, enriched).catch(() => {});
            }
            appendAudit(
              currentUser.name,
              currentUser.role,
              'QUIZ_COMPLETED',
              `${enriched.mode} (${enriched.categoryFilter})`,
              `Scored ${enriched.scorePercent}% (${enriched.correctCount}/${enriched.totalQuestions}).`
            );
            showToast(`Quiz saved: ${enriched.scorePercent}%`);
          }}
          studentStats={studentStats}
          hourBank={hourBank}
          labClearedRegions={resolveEffectiveLabClearedRegions({
            programDefaults: labClearedRegions,
            cohortOverrides: cohortLabOverrides,
            studentOverrides: studentLabOverrides,
            studentId: activeStudentId,
            cohort: students.find((s) => s.id === activeStudentId)?.cohort || currentUser.cohort,
          })}
          gpsBusy={gpsBusy}
          drawerOpen={studentDrawerOpen}
          setDrawerOpen={setStudentDrawerOpen}
          onCheckIn={handleGpsCheckIn}
          onCheckOut={handleGpsCheckOut}
          onReportUnableToAttend={(reason) => {
            const todayIso = new Date().toISOString().slice(0, 10);
            const missed: ShiftAttendanceRecord = {
              id: `ATT-ABS-${Date.now()}`,
              assignmentId: studentAssignment?.id || 'ROT-MOBILE',
              studentId: activeStudentId,
              studentName: currentUser.name,
              cohort: currentUser.cohort || 'Class of 2027 - Cohort A',
              proctorId: studentAssignment?.proctorId || proctors[0]?.id || 'PRC-109',
              proctorName: studentAssignment?.proctorName || proctors[0]?.name || 'Assigned Proctor',
              siteId: assignedSite?.id || 'SITE-NYU',
              siteName: assignedSite?.name || 'Clinical Site',
              date: todayIso,
              dayOfWeek: getWeekdayFromDate(new Date()),
              scheduledStart: studentAssignment?.shiftStart || '07:30',
              scheduledEnd: studentAssignment?.shiftEnd || '16:00',
              checkInTime: null,
              checkOutTime: null,
              checkInLat: null,
              checkInLng: null,
              checkInDistanceMeters: null,
              checkOutDistanceMeters: null,
              gpsStatus: 'No Check-In',
              gpsSource: 'None',
              flags: ['Missed Assigned Day'],
              status: 'Missed',
              proctorVerified: false,
              proctorVerifiedBy: '',
              proctorVerifiedAt: '',
            };
            setAttendanceRecords((prev) => [missed, ...prev]);
            appendAudit(currentUser.name, 'Student', 'STUDENT_ABSENCE_REPORTED', missed.siteName, reason);
            showToast('Absence logged — you can now submit a Make-Up Shift request.');
          }}
          onRequestMakeUpShift={(payload) => {
            const source = attendanceRecords.find((r) => r.id === payload.sourceShiftId);
            const site = clinicalSites.find((s) => s.id === payload.proposedSiteId) || clinicalSites[0];
            const req: MakeUpShiftRequest = {
              id: `MKP-${Date.now()}`,
              studentId: activeStudentId,
              studentName: currentUser.name,
              cohort: currentUser.cohort || 'Class of 2027 - Cohort A',
              proctorId: source?.proctorId || proctors[0]?.id || 'PRC-109',
              sourceShiftId: payload.sourceShiftId,
              sourceDate: source?.date || payload.proposedDate,
              sourceFlag: source?.flags.join(', ') || 'Missed Assigned Day',
              deficitHours: source ? calculateShiftDeficitHours(source) : 7.5,
              proposedDate: payload.proposedDate,
              proposedSiteId: site?.id || 'SITE-NYU',
              proposedSiteName: site?.name || 'Clinical Site',
              proposedShiftStart: payload.proposedShiftStart,
              proposedShiftEnd: payload.proposedShiftEnd,
              reason: payload.reason,
              status: 'Pending Approval',
              submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              reviewedBy: '',
              reviewedAt: '',
            };
            setMakeUpRequests((prev) => [req, ...prev]);
            appendAudit(currentUser.name, 'Student', 'MAKEUP_SHIFT_REQUESTED', req.id, req.reason);
            showToast('Make-Up Shift request submitted.');
          }}
          onLogCompetency={handleLogCompetency}
          onAddPracticeCase={(payload) => {
            const matched = RADIOLOGY_EXAMS.find(
              (ex) => ex.name.toLowerCase() === payload.examPerformed.trim().toLowerCase()
            );
            const entry: PracticeCaseEntry = {
              id: `PRC-CASE-${Date.now()}`,
              studentId: activeStudentId,
              studentName: currentUser.name,
              procedureId: matched?.id,
              verified: false,
              verificationStatus: 'Pending Verification',
              ...payload,
            };
            setPracticeCases((prev) => [entry, ...prev]);
            showToast('Practice case logged (pending Proctor/Tech verification).');
          }}
          onResubmitRejected={(logId) => {
            setLogs((prev) =>
              prev.map((l) => (l.id === logId ? { ...l, status: 'Pending Proctor' } : l))
            );
            showToast('Resubmitted to Proctor for review.');
          }}
          onUploadVaultDocument={async (file, meta) => {
            if (!firebaseUser) return;
            const res = await uploadClinicalDocumentToCloud(
              firebaseUser.uid,
              currentUser.name,
              isAdminAccount,
              file,
              {
                title: meta.title,
                category: meta.category,
                audience: 'Private',
                siteId: assignedSite?.id || 'SITE-NYU',
                visibility: 'private',
              }
            );
            setSharedDocuments((prev) => [res.docItem, ...prev]);
            showToast(
              res.storageUploaded
                ? 'Document uploaded to Firebase Cloud Vault!'
                : 'Metadata saved (verify Firebase Storage rules to enable binary upload).'
            );
          }}
          onSubmitSurvey={(surveyId, score, comment) => {
            setSurveyAssignments((prev) =>
              prev.map((s) =>
                s.id === surveyId
                  ? { ...s, completed: true, score, comment, submittedAt: new Date().toISOString().slice(0, 16) }
                  : s
              )
            );
            showToast('End-of-Site survey submitted.');
          }}
          onSubmitIncident={(payload) => {
            const site = clinicalSites.find((s) => s.id === payload.siteId) || clinicalSites[0];
            const rep: ClinicalIncidentReport = {
              id: `INC-${Date.now()}`,
              category: payload.category,
              severity: payload.severity,
              reportedByRole: 'Student',
              reportedById: activeStudentId,
              reportedByName: currentUser.name,
              siteId: site?.id || 'SITE-NYU',
              siteCode: site?.code || 'NYU',
              siteName: site?.name || 'Clinical Site',
              incidentDate: new Date().toISOString().slice(0, 10),
              involvedPreceptor: proctors[0]?.name || 'Assigned Preceptor',
              immediateActionTaken: payload.immediateActionTaken,
              description: payload.description,
              confidential: true,
              status: 'Open — Urgent Review',
              submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            };
            setIncidentReports((prev) => [rep, ...prev]);
            appendAudit(currentUser.name, 'Student', 'INCIDENT_REPORTED', rep.id, `${rep.category} (${rep.severity})`);
            showToast('Confidential incident report submitted to Admin.');
          }}
          onMarkNotificationRead={handleMarkNotificationRead}
          onReplyNotification={handleReplyNotification}
          onDeleteNotification={handleDeleteNotification}
          onSignOut={() => void handleSignOut()}
        />
      )}

      {currentUser.role === 'Proctor' && (
        <ProctorMobileShell
          currentUser={currentUser}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          scheduleEvents={effectiveScheduleEvents}
          pendingLogs={logs.filter((l) => l.status === 'Pending Proctor')}
          allLogs={logs}
          attendanceRecords={attendanceRecords}
          scheduledEvalAlerts={scheduledEvalAlerts}
          notifications={notifications}
          onAcknowledgeEvalAlert={(alertId) => {
            setScheduledEvalAlerts((prev) =>
              prev.map((a) =>
                a.id === alertId
                  ? { ...a, acknowledgedByProctorIds: [...a.acknowledgedByProctorIds, currentUser.id] }
                  : a
              )
            );
            showToast('Evaluation window acknowledged.');
          }}
          onApproveOrReturnLog={({ logId, decision, notes, token, viaBiometric }) => {
            const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
            setLogs((prev) =>
              prev.map((l) => {
                if (l.id !== logId) return l;
                const updated: CompetencyLog = {
                  ...l,
                  status: decision,
                  proctorId: currentUser.id,
                  proctorName: currentUser.name,
                  proctorNotes: notes,
                  proctorAttested: decision === 'Verified',
                  proctorAttestTime: nowStr,
                };
                if (firebaseUser && cloudHydrated) {
                  void syncCompetencyLogToCloud(firebaseUser.uid, updated).catch(() => {});
                }
                return updated;
              })
            );
            appendAudit(
              currentUser.name,
              'Proctor',
              token ? 'QR_FASTPASS_SIGN_OFF' : decision === 'Verified' ? 'PROCTOR_VERIFICATION_SIGNED' : 'COMPETENCY_RETURNED',
              logId,
              `${decision}${viaBiometric ? ' via BiometricPrompt' : ''}${token ? ` (Token: ${token})` : ''}. ${notes}`
            );
            showToast(decision === 'Verified' ? 'Competency verified & locked!' : 'Competency returned to student.');
          }}
          onVerifyShift={(recordId) => {
            const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
            setAttendanceRecords((prev) =>
              prev.map((r) =>
                r.id === recordId
                  ? { ...r, proctorVerified: true, proctorVerifiedBy: currentUser.name, proctorVerifiedAt: nowStr }
                  : r
              )
            );
            showToast('Shift verified.');
          }}
          onBatchVerifyCleanShifts={(recordIds) => {
            const idSet = new Set(recordIds);
            const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
            setAttendanceRecords((prev) =>
              prev.map((r) =>
                idSet.has(r.id)
                  ? { ...r, proctorVerified: true, proctorVerifiedBy: currentUser.name, proctorVerifiedAt: nowStr }
                  : r
              )
            );
            appendAudit(currentUser.name, 'Proctor', 'SHIFT_BATCH_VERIFIED', `${recordIds.length} shifts`, 'Batch verified clean geofenced shifts.');
            showToast(`Verified ${recordIds.length} clean shift(s).`);
          }}
          onMarkNotificationRead={handleMarkNotificationRead}
          onReplyNotification={handleReplyNotification}
          onDeleteNotification={handleDeleteNotification}
          onSendIndividualNotification={handleSendNotification}
          onToast={showToast}
        />
      )}

      {currentUser.role === 'Admin' && (
        <AdminMobileShell
          currentUserId={currentUser.id}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          scheduleEvents={effectiveScheduleEvents}
          incidentReports={incidentReports}
          makeUpRequests={makeUpRequests}
          notifications={notifications}
          auditLogs={auditLogs}
          onResolveIncident={(incidentId, notes) => {
            setIncidentReports((prev) =>
              prev.map((i) =>
                i.id === incidentId
                  ? { ...i, status: 'Resolved & Closed', adminReviewNotes: notes }
                  : i
              )
            );
            appendAudit(currentUser.name, 'Admin', 'INCIDENT_RESOLVED', incidentId, notes);
            showToast('Incident marked resolved & closed.');
          }}
          onAssignProctorToShift={(eventId, proctorId) => {
            const prc = proctors.find((p) => p.id === proctorId);
            if (!prc) return;
            setScheduleEvents((prev) =>
              prev.map((ev) =>
                ev.id === eventId
                  ? {
                      ...ev,
                      proctorId: prc.id,
                      proctorName: prc.name,
                      proctorShortName: prc.shortName || prc.name,
                      proctorRole: prc.role || 'SITE_PROCTOR',
                      status: ev.students.length > 4 ? 'Ratio Alert' : 'Covered',
                    }
                  : ev
              )
            );
            appendAudit(currentUser.name, 'Admin', 'PROCTOR_ASSIGNED', eventId, `Assigned ${prc.name}.`);
            showToast(`Assigned ${prc.name} to shift.`);
          }}
          onReviewMakeUpShift={(requestId, decision) => {
            const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
            setMakeUpRequests((prev) =>
              prev.map((m) =>
                m.id === requestId
                  ? { ...m, status: decision, reviewedBy: currentUser.name, reviewedAt: nowStr }
                  : m
              )
            );
            appendAudit(currentUser.name, 'Admin', `MAKEUP_SHIFT_${decision.toUpperCase()}`, requestId, `${decision} via Admin Mobile Triage.`);
            showToast(`Make-Up Shift ${decision.toLowerCase()}.`);
          }}
          onMarkNotificationRead={handleMarkNotificationRead}
          onReplyNotification={handleReplyNotification}
          onDeleteNotification={handleDeleteNotification}
          onSendNotification={handleSendNotification}
        />
      )}
    </div>
  );
};
