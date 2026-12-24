import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  LogOut,
  Monitor,
  Moon,
  PlayCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Sun,
  UserCheck,
} from 'lucide-react';
import { AdHocSchedulePayload } from './components/AdminSchedulingToolsPanels';
import { examMatchesRegionFilter } from './components/AnatomicalBodyMapFilter';
import { AssignProctorModal } from './components/AssignProctorModal';
import {
  calculateProfessionalismGpa,
  getGpaPerformanceTier,
} from './components/LikertEvaluationRubric';
import { AdminDesktopView } from './components/desktop/AdminDesktopView';
import { ProctorDesktopView } from './components/desktop/ProctorDesktopView';
import { StudentDesktopView } from './components/desktop/StudentDesktopView';
import { AdminMobileView } from './components/mobile/AdminMobileView';
import { ProctorMobileView } from './components/mobile/ProctorMobileView';
import { StudentMobileView } from './components/mobile/StudentMobileView';
import { SendNotificationPayload } from './components/PortalNotificationsPanel';
import { QrFastPassModal } from './components/QrFastPassModal';
import { RadManagementLogo } from './components/RadManagementLogo';
import { StudentAbsenceModal } from './components/StudentAbsenceModal';
import { TrainingVideosModal } from './components/TrainingVideosModal';
import {
  EmailPasswordAuthForm,
  ProvisioningBlockedCard,
} from './components/EmailPasswordAuthForm';
import {
  ALARA_LEVEL_1_THRESHOLD_MREM,
  CLINICAL_SITES,
  COVERING_TECHNOLOGISTS,
  DEFAULT_LIKERT_SCORES,
  DEFAULT_VIEW_ENTRIES,
  DEMO_USERS,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_AUDIT_LOG,
  INITIAL_CERT_RECORDS,
  INITIAL_CLINICAL_RULES,
  INITIAL_COHORT_OUTCOMES,
  INITIAL_CUSTOM_FORMS,
  INITIAL_CUSTOM_FORM_SUBMISSIONS,
  INITIAL_DIDACTIC_COURSES,
  INITIAL_DISPATCHED_EMAILS,
  INITIAL_DOSIMETRY_READINGS,
  INITIAL_EMAIL_TEMPLATES,
  INITIAL_INCIDENT_REPORTS,
  INITIAL_LAB_CLEARED_REGIONS,
  INITIAL_LOGS,
  INITIAL_MAKEUP_SHIFT_REQUESTS,
  INITIAL_ONBOARDING_CREDENTIALS,
  INITIAL_PARTNER_JOBS,
  INITIAL_PRACTICE_CASES,
  INITIAL_PROCTOR_NOTIFICATIONS,
  INITIAL_REMEDIATION_PLANS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_ROTATION_ASSIGNMENTS,
  INITIAL_SCHEDULED_EVAL_ALERTS,
  INITIAL_SCHEDULE_EVENTS,
  INITIAL_SHARED_DOCUMENTS,
  INITIAL_SLOT_REQUEST_LINKS,
  INITIAL_SLOT_RESPONSES,
  INITIAL_STUDENT_ASSESSMENTS,
  INITIAL_STUDENT_SELF_EVALUATIONS,
  INITIAL_STUDENT_WISHLISTS,
  INITIAL_SURVEY_ASSIGNMENTS,
  LEAD_PROCTOR_FASTPASS_PIN,
  PATIENT_CARE_CERTS,
  PROCTORS_DIRECTORY,
  RADIOLOGY_EXAMS,
  STUDENTS_DIRECTORY,
} from './data/clinicalData';
import {
  ARRT_STANDARD_TARGETS,
  evaluateJrcertSupervision,
  evaluatePracticeCaseGate,
  findCArmFluoroOverlapConflict,
  getExamCreditBucket,
  getExamsForStandard,
  getRequiredPracticeCaseCount,
  resolveEffectiveLabClearedRegions,
} from './data/arrtStandards';
import { INITIAL_ARRT_QUIZ_QUESTIONS } from './data/arrtQuizQuestions';
import { listStudentCredentialsApi } from './lib/credentialsApi';
import {
  AdminUserProfile,
  ArrtStandardVersion,
  QuizAttempt,
  QuizQuestion,
  AuditEvent,
  CertRecord,
  ClinicalAppRule,
  ClinicalIncidentReport,
  ClinicalInstructorProfile,
  ClinicalRoleCode,
  ClinicalSite,
  CohortOutcomeRecord,
  CompetencyLog,
  CoveringTechnologist,
  CustomClinicalForm,
  CustomFormField,
  CustomFormSubmission,
  DemoUser,
  DidacticCourseMapping,
  DispatchedEmailRecord,
  DosimetryReading,
  EmailTemplateRule,
  EndOfSiteSurveyAssignment,
  FacilityTag,
  GpsSimMode,
  IncidentCategory,
  LikertRubricScores,
  MakeUpShiftRequest,
  NotificationReply,
  PracticeGateOverride,
  StudentCredentialRecord,
  OnboardingCredential,
  PartnerJobPosting,
  PracticeCaseEntry,
  PracticeCaseRole,
  ProctorInAppNotification,
  ProctorProfile,
  ProgramHoliday,
  RemediationPlan,
  RepeatReasonCategory,
  RoleKey,
  RolePermissionConfig,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  SharedDocumentItem,
  ShiftAttendanceRecord,
  SiteHonorariumConfig,
  SiteRotationAssignment,
  SiteSlotRequestLink,
  SiteSlotResponse,
  StudentAssessment,
  StudentProfile,
  StudentSelfEvaluation,
  StudentSiteWishlist,
  ViewTechniqueRow,
  Weekday,
  WishlistSpecialtyFocus,
} from './types';
import {
  calculateHaversineMeters,
  calculateShiftDeficitHours,
  computeClinicalHourBank,
  evaluateAttendanceFlags,
  feetToMeters,
  formatDistanceLabel,
  getCurrentHHMM,
  getSimulatedCoordsForDistance,
  getWeekdayFromDate,
  isCleanOnTimeShiftForBatch,
  metersToFeet,
  resolveAddressToCoords,
} from './utils/geofence';
import { projectRotationsIntoScheduleEvents } from './utils/scheduleProjection';
import { DEFAULT_NATIONAL_HOLIDAYS } from './components/AdminHolidaysPanel';
import {
  CreateAdminUserPayload,
  CreateClinicalInstructorPayload,
  CreateProctorFullPayload,
  CreateSiteStaffTechPayload,
  CreateStudentFullPayload,
  UserCreationCategory,
} from './components/AdminUserCreationPanel';
import {
  auth,
  buildSyntheticTestEmail,
  formatDisplayLogin,
  googleProvider,
  provisionDirectPasswordAuthAccount,
} from './lib/firebase';
import {
  appendAuditEventToCloud,
  deleteQuizQuestionFromCloud,
  ensureCloudUserAccount,
  loadCloudClinicalDocuments,
  loadQuizAttemptsFromCloud,
  loadQuizQuestionsFromCloud,
  loadWorkspaceModules,
  ProvisioningError,
  saveQuizAttemptToCloud,
  saveQuizQuestionToCloud,
  saveWorkspaceModule,
  syncCompetencyLogToCloud,
  syncProvisionedUsersFromRoster,
  uploadClinicalDocumentToCloud,
  upsertProvisionedUserImmediate,
  WorkspaceModuleKey,
} from './lib/clinicalPersistence';

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export default function App() {
  const isMobileViewport = useIsMobileViewport();
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [mobileRoleSheetOpen, setMobileRoleSheetOpen] = useState(false);

  // Theme State — Default is Dark Mode
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('radteaching-theme');
        if (saved === 'light' || saved === 'dark') return saved;
      } catch {
        // Ignore storage restrictions in sandboxed iframes
      }
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('radteaching-theme', theme);
    } catch {
      // Ignore storage restrictions in sandboxed iframes
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  // Authentication & Navigation State
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isLocalDemoVideo, setIsLocalDemoVideo] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminAccount, setIsAdminAccount] = useState(false);
  const [cloudHydrated, setCloudHydrated] = useState(false);
  const [isGoogleAuthBusy, setIsGoogleAuthBusy] = useState(false);
  const [provisioningBlock, setProvisioningBlock] = useState<{
    email: string;
    reason: 'not_provisioned' | 'archived' | 'not_verified';
  } | null>(null);
  const [authRefreshTick, setAuthRefreshTick] = useState(0);
  const adminOwnProfileRef = useRef<DemoUser | null>(null);
  const existingModuleKeysRef = useRef<Set<WorkspaceModuleKey>>(new Set());
  const lastSavedHashesRef = useRef<Record<string, string>>({});

  const [activeTab, setActiveTab] = useState('schedule');
  const [adminSubTab, setAdminSubTab] = useState('schedule');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Core Application State
  const [students, setStudents] = useState<StudentProfile[]>(STUDENTS_DIRECTORY);
  const [proctors, setProctors] = useState<ProctorProfile[]>(PROCTORS_DIRECTORY);
  const [adminUsers, setAdminUsers] = useState<AdminUserProfile[]>([
    {
      id: 'ADM-001',
      name: 'Program Director (RADMANAGEMENT LLC)',
      email: 'radiologymgmt@gmail.com',
      title: 'Program Director',
      department: 'Radiologic Technology Program',
      role: 'ADMIN',
      createdAt: '2026-09-01',
    },
    {
      id: 'ADM-002',
      name: 'Mayeline Griffin',
      email: 'mayeline.griffin@gmail.com',
      title: 'Clinical Coordinator',
      department: 'Radiologic Technology Program',
      role: 'ADMIN',
      createdAt: '2026-09-01',
    },
  ]);
  const [clinicalInstructors, setClinicalInstructors] = useState<ClinicalInstructorProfile[]>([]);
  const [siteStaffTechs, setSiteStaffTechs] =
    useState<CoveringTechnologist[]>(COVERING_TECHNOLOGISTS);
  const [clinicalSites, setClinicalSites] = useState<ClinicalSite[]>(CLINICAL_SITES);
  const [logs, setLogs] = useState<CompetencyLog[]>(INITIAL_LOGS);
  const [certRecords, setCertRecords] = useState<CertRecord[]>(INITIAL_CERT_RECORDS);
  const [assessments, setAssessments] = useState<StudentAssessment[]>(INITIAL_STUDENT_ASSESSMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOG);
  const [rotationAssignments, setRotationAssignments] = useState<SiteRotationAssignment[]>(
    INITIAL_ROTATION_ASSIGNMENTS
  );
  const [attendanceRecords, setAttendanceRecords] = useState<ShiftAttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS
  );
  const [practiceCases, setPracticeCases] = useState<PracticeCaseEntry[]>(INITIAL_PRACTICE_CASES);
  const [dosimetryReadings, setDosimetryReadings] = useState<DosimetryReading[]>(
    INITIAL_DOSIMETRY_READINGS
  );
  const [onboardingCredentials, setOnboardingCredentials] = useState<OnboardingCredential[]>(
    INITIAL_ONBOARDING_CREDENTIALS
  );
  const [remediationPlans, setRemediationPlans] = useState<RemediationPlan[]>(
    INITIAL_REMEDIATION_PLANS
  );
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
  const [studentCredentials, setStudentCredentials] = useState<StudentCredentialRecord[]>([]);
  const [aiPreScreeningEnabled, setAiPreScreeningEnabled] = useState<boolean>(true);
  const [makeUpRequests, setMakeUpRequests] = useState<MakeUpShiftRequest[]>(
    INITIAL_MAKEUP_SHIFT_REQUESTS
  );

  // Streamlined Clinical Scheduling, Comms, Surveys, Alerts & Shared Docs State
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>(INITIAL_SCHEDULE_EVENTS);
  const [scheduleSiteFilter, setScheduleSiteFilter] = useState<string>('ALL');
  const [proctorInAppAlerts, setProctorInAppAlerts] = useState<ProctorInAppNotification[]>(
    INITIAL_PROCTOR_NOTIFICATIONS
  );
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplateRule[]>(INITIAL_EMAIL_TEMPLATES);
  const [dispatchedEmails, setDispatchedEmails] = useState<DispatchedEmailRecord[]>(
    INITIAL_DISPATCHED_EMAILS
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
  const [clinicalRules, setClinicalRules] = useState<ClinicalAppRule[]>(INITIAL_CLINICAL_RULES);
  const [programHolidays, setProgramHolidays] = useState<ProgramHoliday[]>(
    DEFAULT_NATIONAL_HOLIDAYS
  );
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(
    INITIAL_ARRT_QUIZ_QUESTIONS
  );
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [deletedBaselineQuizIds, setDeletedBaselineQuizIds] = useState<string[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermissionConfig[]>(
    INITIAL_ROLE_PERMISSIONS
  );

  // Core Higher Ed & Exxat Clinical Management State
  const [slotRequests, setSlotRequests] = useState<SiteSlotRequestLink[]>(
    INITIAL_SLOT_REQUEST_LINKS
  );
  const [slotResponses, setSlotResponses] = useState<SiteSlotResponse[]>(INITIAL_SLOT_RESPONSES);
  const [studentWishlists, setStudentWishlists] = useState<StudentSiteWishlist[]>(
    INITIAL_STUDENT_WISHLISTS
  );
  const [incidentReports, setIncidentReports] = useState<ClinicalIncidentReport[]>(
    INITIAL_INCIDENT_REPORTS
  );
  const [studentSelfEvaluations, setStudentSelfEvaluations] = useState<StudentSelfEvaluation[]>(
    INITIAL_STUDENT_SELF_EVALUATIONS
  );
  const [didacticCourses, setDidacticCourses] = useState<DidacticCourseMapping[]>(
    INITIAL_DIDACTIC_COURSES
  );
  const [customForms, setCustomForms] = useState<CustomClinicalForm[]>(INITIAL_CUSTOM_FORMS);
  const [customFormSubmissions, setCustomFormSubmissions] = useState<CustomFormSubmission[]>(
    INITIAL_CUSTOM_FORM_SUBMISSIONS
  );
  const [cohortOutcomes, setCohortOutcomes] = useState<CohortOutcomeRecord[]>(
    INITIAL_COHORT_OUTCOMES
  );
  const [partnerJobs, setPartnerJobs] = useState<PartnerJobPosting[]>(INITIAL_PARTNER_JOBS);

  const [absenceModalEvent, setAbsenceModalEvent] = useState<ScheduleEvent | null>(null);
  const [assignProctorModalEvent, setAssignProctorModalEvent] = useState<ScheduleEvent | null>(null);

  const [qrFastPassOpen, setQrFastPassOpen] = useState(false);
  const [trainingVideosOpen, setTrainingVideosOpen] = useState(false);
  const [gpsSimMode, setGpsSimMode] = useState<GpsSimMode>('onsite');
  const [toastMessage, setToastMessage] = useState<{ msg: string; type: string } | null>(null);

  // Student Radiology Exam Search, Region Filter & Form State (with Per-View Technique & Case List toggle)
  const [logMode, setLogMode] = useState<'competency' | 'quick_case'>('competency');
  const [viewEntries, setViewEntries] = useState<ViewTechniqueRow[]>(DEFAULT_VIEW_ENTRIES);
  const [quickCaseRole, setQuickCaseRole] = useState<PracticeCaseRole>(
    'Performed Under Direct Supervision'
  );
  const [quickCaseTakeaways, setQuickCaseTakeaways] = useState('');
  const [examSearchQuery, setExamSearchQuery] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('ALL');
  const [selectedProcId, setSelectedProcId] = useState('IMG-06');
  const [selectedSiteId, setSelectedSiteId] = useState('SITE-NYU');
  const [datePerformed, setDatePerformed] = useState('2026-12-06');
  const [patientRef, setPatientRef] = useState('PT-9540');
  const [execMode, setExecMode] = useState('Live Patient');
  const [viewsTaken, setViewsTaken] = useState('PA, PA Oblique (45° Lateral Rotation), Lateral');
  const [kvp, setKvp] = useState('60');
  const [mas, setMas] = useState('3.2');
  const [sid, setSid] = useState('40"');
  const [gridMode, setGridMode] = useState('Tabletop / Non-Grid');
  const [studentNotes, setStudentNotes] = useState('');
  const [repeatRequired, setRepeatRequired] = useState(false);
  const [repeatReason, setRepeatReason] = useState<RepeatReasonCategory>('Positioning Error');
  const [deIdCritiqueRef, setDeIdCritiqueRef] = useState('');
  const [studentAttestChecked, setStudentAttestChecked] = useState(false);

  // Student BLS/ACLS & Patient Care Cert Form State
  const [selectedCertId, setSelectedCertId] = useState('CERT-02');
  const [certCredentialNum, setCertCredentialNum] = useState('AHA-ACLS-773190');
  const [certIssueDate, setCertIssueDate] = useState('2026-12-01');
  const [certExpDate, setCertExpDate] = useState('2028-12-01');
  const [certSiteId, setCertSiteId] = useState('SITE-NYU');

  // Proctor Review State (Approve OR Reject & Send Back + Covering Tech + 5-Point Likert Rubric)
  const [reviewingLog, setReviewingLog] = useState<CompetencyLog | null>(null);
  const [proctorDecision, setProctorDecision] = useState('approve');
  const [proctorRating, setProctorRating] = useState('4 - Independent & Consistent');
  const [proctorNotes, setProctorNotes] = useState('');
  const [proctorAttestChecked, setProctorAttestChecked] = useState(false);
  const [coveringTechId, setCoveringTechId] = useState('');
  const [evaluationWeek, setEvaluationWeek] = useState('Week 12 · Dec 2026');
  const [likertScores, setLikertScores] = useState<LikertRubricScores>(DEFAULT_LIKERT_SCORES);

  // Overall Assessment Form State (Proctor & Admin)
  const [selectedAssessmentStudentId, setSelectedAssessmentStudentId] = useState('STU-2027-04');
  const [overallRating, setOverallRating] = useState('Exceeds Expectations (4.5 / 5.0)');
  const [overallSummary, setOverallSummary] = useState('');

  // Proctor & Admin Filter & Note State
  const [proctorStudentSearch, setProctorStudentSearch] = useState('');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminSiteFilter, setAdminSiteFilter] = useState('ALL');
  const [adminNoteDrafts, setAdminNoteDrafts] = useState<Record<string, string>>({});

  const triggerToast = (msg: string, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const appendAudit = (
    actor: string,
    role: string,
    action: string,
    target: string,
    details: string
  ) => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const now = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}:${pad(d.getSeconds())} EST`;
    const createdEvent: AuditEvent = {
      id: `AUD-${Date.now()}`,
      timestamp: now,
      actor,
      role,
      action,
      target,
      details,
    };
    setAuditLogs((prev) => [createdEvent, ...prev]);
    if (firebaseUser && cloudHydrated) {
      void appendAuditEventToCloud(firebaseUser.uid, createdEvent).catch((err) => {
        console.error('Audit Firestore sync error:', err);
      });
    }
  };

  // Firebase Auth Readiness Gate & Cloud Workspace Hydration
  useEffect(() => {
    let active = true;

    // Isolated local-dev-only synthetic demo mode for automated walkthrough recording.
    // Completely dead-code-stripped in production builds (import.meta.env.DEV === false)
    // and keeps firebaseUser === null so ZERO production Firestore reads/writes ever occur.
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      const demoParam = new URLSearchParams(window.location.search).get('demoVideoRole');
      if (demoParam === 'student' || demoParam === 'proctor' || demoParam === 'admin') {
        const themeParam = new URLSearchParams(window.location.search).get('demoTheme');
        if (themeParam === 'dark' || themeParam === 'light') {
          setTheme(themeParam);
        }
        const tpl = DEMO_USERS[demoParam];
        setIsLocalDemoVideo(true);
        setIsAdminAccount(demoParam === 'admin');
        setCurrentUser({ ...tpl });
        setActiveTab(getDefaultTabForRole(tpl.role));

        // Seed rich synthetic non-PHI clinical records strictly in local-dev demo mode
        const isoDaysOffset = (deltaDays: number) => {
          const dt = new Date(Date.now() + deltaDays * 86400000);
          return dt.toISOString().slice(0, 10);
        };
        const weekdayForOffset = (deltaDays: number): Weekday => {
          const map: Weekday[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          return map[new Date(Date.now() + deltaDays * 86400000).getDay()];
        };
        const demoStudent = DEMO_USERS.student;
        const demoProctor = DEMO_USERS.proctor;
        const todayIso = isoDaysOffset(0);
        const yesterdayIso = isoDaysOffset(-1);
        const twoDaysAgoIso = isoDaysOffset(-2);

        setRotationAssignments([
          {
            id: 'ROT-DEMO-01',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            cohort: demoStudent.cohort || 'Class of 2027 - Cohort A',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            siteId: 'SITE-NYU',
            siteName: 'NYU Langone Clinical Center',
            startDate: isoDaysOffset(-14),
            endDate: isoDaysOffset(45),
            assignedDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            shiftStart: '07:30',
            shiftEnd: '15:30',
            active: true,
          },
        ]);

        setSiteStaffTechs([
          {
            id: 'TECH-DEMO-01',
            name: 'Elena Rostova, R.T.(R)',
            email: 'e.rostova@nyulangone-demo.org',
            phone: '(212) 555-0194',
            credentials: 'R.T.(R)(ARRT), NYS DOH #RT-88412',
            siteId: 'SITE-NYU',
            siteIds: ['SITE-NYU'],
            siteName: 'NYU Langone Clinical Center',
            role: 'Senior Staff Radiologic Technologist',
            canSignOffStudies: true,
          },
        ]);

        setLogs([
          {
            id: 'LOG-DEMO-01',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            assignedProctorId: demoProctor.id,
            procedureId: 'IMG-01',
            procedureName: 'Chest Routine (PA & Lateral)',
            region: 'Chest & Thorax',
            reqType: 'Mandatory',
            siteId: 'SITE-NYU',
            siteCode: 'NYU',
            siteName: 'NYU Langone Clinical Center',
            datePerformed: todayIso,
            patientRef: 'PT-SYN-4810',
            mode: 'Live Patient',
            viewsTaken: 'PA Upright, Left Lateral',
            viewBreakdown: [
              { id: 'VW-D1', viewName: 'PA Upright', kvp: '110', mas: '2.8', sid: '72"' },
              { id: 'VW-D2', viewName: 'Left Lateral', kvp: '115', mas: '6.4', sid: '72"' },
            ],
            technique: { kVp: '110', mAs: '2.8', sid: '72"', grid: 'Wall Bucky 12:1 Grid' },
            repeatRequired: false,
            repeatReason: '',
            deIdCritiqueRef: 'DEID-CHEST-4810',
            studentNotes:
              'Full inspiration demonstrated (10 posterior ribs), symmetric SC joints, sharp costophrenic angles, left marker clearly visible.',
            studentAttested: true,
            studentAttestTime: `${todayIso} 09:42 EST`,
            status: 'Pending Proctor',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            competencyLevel: '',
            proctorNotes: '',
            proctorAttested: false,
            proctorAttestTime: '',
            adminNotes: '',
            isNewNotification: true,
          },
          {
            id: 'LOG-DEMO-02',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            assignedProctorId: demoProctor.id,
            procedureId: 'IMG-05',
            procedureName: 'Hand',
            region: 'Upper Extremity',
            reqType: 'Mandatory',
            siteId: 'SITE-NYU',
            siteCode: 'NYU',
            siteName: 'NYU Langone Clinical Center',
            datePerformed: yesterdayIso,
            patientRef: 'PT-SYN-4722',
            mode: 'Live Patient',
            viewsTaken: 'PA, PA Oblique (45°), Fan Lateral',
            technique: { kVp: '56', mAs: '2.5', sid: '40"', grid: 'Tabletop / Non-Grid' },
            repeatRequired: false,
            repeatReason: '',
            deIdCritiqueRef: 'DEID-HAND-4722',
            studentNotes: 'Clean interphalangeal joint visualization, tight collimation to all digits.',
            studentAttested: true,
            studentAttestTime: `${yesterdayIso} 11:15 EST`,
            status: 'Verified',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            competencyLevel: '4 - Independent & Consistent',
            proctorNotes: 'Excellent positioning, patient communication, and ALARA collimation.',
            proctorAttested: true,
            proctorAttestTime: `${yesterdayIso} 11:28 EST`,
            adminNotes: '',
            isNewNotification: false,
          },
          {
            id: 'LOG-DEMO-03',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            assignedProctorId: demoProctor.id,
            procedureId: 'IMG-12',
            procedureName: 'Knee',
            region: 'Lower Extremity',
            reqType: 'Mandatory',
            siteId: 'SITE-NYU',
            siteCode: 'NYU',
            siteName: 'NYU Langone Clinical Center',
            datePerformed: twoDaysAgoIso,
            patientRef: 'PT-SYN-4619',
            mode: 'Live Patient',
            viewsTaken: 'AP, Medial Oblique, Lateral (25° Flexion)',
            technique: { kVp: '66', mAs: '6.0', sid: '40"', grid: 'Tabletop / Non-Grid' },
            repeatRequired: false,
            repeatReason: '',
            deIdCritiqueRef: 'DEID-KNEE-4619',
            studentNotes: 'Superimposed femoral condyles on lateral; open patellofemoral joint space.',
            studentAttested: true,
            studentAttestTime: `${twoDaysAgoIso} 13:05 EST`,
            status: 'Verified',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            competencyLevel: '4 - Independent & Consistent',
            proctorNotes: 'Accurate 5° cephalad angulation on lateral projection.',
            proctorAttested: true,
            proctorAttestTime: `${twoDaysAgoIso} 13:20 EST`,
            adminNotes: '',
            isNewNotification: false,
          },
          {
            id: 'LOG-DEMO-04',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            assignedProctorId: demoProctor.id,
            procedureId: 'IMG-19',
            procedureName: 'Cervical Spine',
            region: 'Spine & Pelvis',
            reqType: 'Mandatory',
            siteId: 'SITE-NYU',
            siteCode: 'NYU',
            siteName: 'NYU Langone Clinical Center',
            datePerformed: isoDaysOffset(-4),
            patientRef: 'PT-SYN-4501',
            mode: 'Live Patient',
            viewsTaken: 'AP Axial, AP Open-Mouth Odontoid, Lateral',
            technique: { kVp: '76', mAs: '12.0', sid: '72"', grid: 'Wall Bucky 12:1 Grid' },
            repeatRequired: true,
            repeatReason: 'Positioning Error',
            deIdCritiqueRef: 'DEID-CSPINE-4501',
            studentNotes: 'Repeated open-mouth odontoid to clear upper incisors from dens.',
            studentAttested: true,
            studentAttestTime: `${isoDaysOffset(-4)} 10:18 EST`,
            status: 'Verified',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            competencyLevel: '3 - Proficient w/ Minor Coaching',
            proctorNotes: 'Good self-critique and correction on repeat view; C7-T1 cleanly visualized.',
            proctorAttested: true,
            proctorAttestTime: `${isoDaysOffset(-4)} 10:35 EST`,
            adminNotes: '',
            isNewNotification: false,
          },
        ]);

        setAttendanceRecords([
          {
            id: 'ATT-DEMO-01',
            assignmentId: 'ROT-DEMO-01',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            cohort: demoStudent.cohort || 'Class of 2027 - Cohort A',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            siteId: 'SITE-NYU',
            siteName: 'NYU Langone Clinical Center',
            date: yesterdayIso,
            dayOfWeek: weekdayForOffset(-1),
            scheduledStart: '07:30',
            scheduledEnd: '15:30',
            checkInTime: '07:24',
            checkOutTime: '15:33',
            checkInLat: 40.7421,
            checkInLng: -73.974,
            checkInDistanceMeters: 28,
            checkOutDistanceMeters: 31,
            gpsStatus: 'Verified Onsite',
            gpsSource: 'Live Browser GPS',
            flags: [],
            status: 'Completed',
            proctorVerified: false,
            proctorVerifiedBy: '',
            proctorVerifiedAt: '',
          },
          {
            id: 'ATT-DEMO-02',
            assignmentId: 'ROT-DEMO-01',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            cohort: demoStudent.cohort || 'Class of 2027 - Cohort A',
            proctorId: demoProctor.id,
            proctorName: demoProctor.name,
            siteId: 'SITE-NYU',
            siteName: 'NYU Langone Clinical Center',
            date: twoDaysAgoIso,
            dayOfWeek: weekdayForOffset(-2),
            scheduledStart: '07:30',
            scheduledEnd: '15:30',
            checkInTime: '07:26',
            checkOutTime: '15:32',
            checkInLat: 40.7421,
            checkInLng: -73.974,
            checkInDistanceMeters: 19,
            checkOutDistanceMeters: 24,
            gpsStatus: 'Verified Onsite',
            gpsSource: 'Live Browser GPS',
            flags: [],
            status: 'Completed',
            proctorVerified: true,
            proctorVerifiedBy: demoProctor.name,
            proctorVerifiedAt: `${twoDaysAgoIso} 16:05 EST`,
          },
        ]);

        setScheduledEvalAlerts([
          {
            id: 'EVAL-DEMO-01',
            title: 'Mid-Rotation Clinical Competency Rubric Evaluation',
            startDate: isoDaysOffset(-2),
            endDate: isoDaysOffset(7),
            siteId: 'SITE-NYU',
            siteCode: 'NYU',
            cohort: 'Class of 2027 - Cohort A',
            targetProctorId: demoProctor.id,
            instructions:
              'Complete the 5-domain Likert professionalism & positioning rubric for assigned Cohort A students before the window closes.',
            createdBy: 'Program Director',
            createdAt: `${twoDaysAgoIso} 08:30 EST`,
            active: true,
            acknowledgedByProctorIds: [],
          },
        ]);

        setProctorInAppAlerts([
          {
            id: 'NTF-DEMO-01',
            type: 'evaluation',
            title: 'Mid-Rotation Evaluation Window Now Open',
            detail:
              'Please ensure all pending competencies at NYU Langone Clinical Center are reviewed and your self-evaluation is submitted by Friday at 5:00 PM.',
            siteCode: 'NYU',
            time: 'Today · 08:15 AM',
            sentAt: new Date(Date.now() - 2 * 3600000).toISOString(),
            unread: true,
            senderRole: 'Admin',
            senderId: 'ADM-001',
            senderName: 'Program Director',
            recipientRole: 'All',
            recipientScope: 'site',
            recipientLabel: 'NYU Langone Clinical Center',
          },
          {
            id: 'NTF-DEMO-02',
            type: 'competency',
            title: 'Pending Sign-Off: Maya Lin — Chest Routine (PA & Lateral)',
            detail:
              'Maya Lin submitted a live-patient Chest PA & Lateral competency (PT-SYN-4810) ready for proctor review or QR Fast-Pass verification.',
            siteCode: 'NYU',
            time: 'Today · 09:42 AM',
            sentAt: new Date(Date.now() - 3600000).toISOString(),
            unread: true,
            senderRole: 'System',
            senderId: 'SYS',
            senderName: 'RadTeaching Clinical Engine',
            recipientRole: 'Proctor',
            recipientScope: 'individual',
            recipientId: demoProctor.id,
            recipientLabel: demoProctor.name,
          },
        ]);

        setDosimetryReadings([
          {
            id: 'DOS-DEMO-01',
            studentId: demoStudent.id,
            studentName: demoStudent.name,
            cohort: demoStudent.cohort || 'Class of 2027 - Cohort A',
            badgeSerial: 'LUX-2026-4418',
            quarter: 'Q4 2026',
            recordedDate: isoDaysOffset(-10),
            deepMrem: 18,
            lensMrem: 22,
            shallowMrem: 34,
            alaraLevel1Flag: false,
            siteName: 'NYU Langone Clinical Center',
          },
        ]);

        setOnboardingCredentials([
          {
            id: 'ONB-DEMO-01',
            studentId: demoStudent.id,
            category: 'Site Safety',
            title: 'AHA BLS Healthcare Provider Certification',
            providerOrSite: 'American Heart Association',
            completedDate: '2026-08-15',
            expirationDate: '2028-08-15',
            credentialRef: 'AHA-BLS-904218',
          },
          {
            id: 'ONB-DEMO-02',
            studentId: demoStudent.id,
            category: 'TB Screening',
            title: 'Annual QuantiFERON-TB Gold Clearance',
            providerOrSite: 'NYU Employee Health',
            completedDate: '2026-09-02',
            expirationDate: '2027-09-02',
            credentialRef: 'QFT-2026-812',
          },
        ]);

        setAuditLogs([
          {
            id: 'AUD-DEMO-01',
            timestamp: `${todayIso} 09:42:11 EST`,
            actor: demoStudent.name,
            role: 'Student',
            action: 'COMPETENCY_SUBMITTED',
            target: 'LOG-DEMO-01',
            details: 'Logged Chest Routine (PA & Lateral) at NYU Langone Clinical Center (Pending Proctor).',
          },
          {
            id: 'AUD-DEMO-02',
            timestamp: `${yesterdayIso} 15:33:04 EST`,
            actor: demoStudent.name,
            role: 'Student',
            action: 'SHIFT_GPS_CHECKOUT',
            target: 'ATT-DEMO-01',
            details: 'Verified onsite GPS checkout (31m from NYU geofence center).',
          },
          {
            id: 'AUD-DEMO-03',
            timestamp: `${yesterdayIso} 11:28:40 EST`,
            actor: demoProctor.name,
            role: 'Proctor',
            action: 'COMPETENCY_VERIFIED',
            target: 'LOG-DEMO-02',
            details: 'Verified Hand competency for Maya Lin (Level 4 - Independent & Consistent).',
          },
        ]);

        setQuizAttempts([
          {
            id: 'QZ-DEMO-01',
            studentId: DEMO_USERS.student.id,
            studentName: DEMO_USERS.student.name,
            cohort: DEMO_USERS.student.cohort || 'Class of 2027 - Cohort A',
            mode: 'Mock Exam',
            categoryFilter: 'All',
            totalQuestions: 20,
            correctCount: 17,
            scorePercent: 85,
            passed: true,
            durationSeconds: 742,
            domainBreakdown: [
              { category: 'Patient Care', correct: 5, total: 5, percentage: 100 },
              { category: 'Safety', correct: 4, total: 5, percentage: 80 },
              { category: 'Image Production', correct: 4, total: 5, percentage: 80 },
              { category: 'Procedures', correct: 4, total: 5, percentage: 80 },
            ],
            answers: [
              {
                questionId: 'ARRT-Q001',
                category: 'Patient Care',
                selectedAnswer:
                  'Proceed with standard low-osmolar iodinated contrast without corticosteroid premedication.',
                correctAnswer:
                  'Proceed with standard low-osmolar iodinated contrast without corticosteroid premedication.',
                isCorrect: true,
              },
              {
                questionId: 'ARRT-Q036',
                category: 'Safety',
                selectedAnswer: '176 mGya/min (20 R/min)',
                correctAnswer: '88 mGya/min (10 R/min)',
                isCorrect: false,
              },
              {
                questionId: 'ARRT-Q048',
                category: 'Image Production',
                selectedAnswer: '30 mAs',
                correctAnswer: '45 mAs',
                isCorrect: false,
              },
              {
                questionId: 'ARRT-Q069',
                category: 'Procedures',
                selectedAnswer: '10° caudad for the sacrum; 15° cephalad for the coccyx',
                correctAnswer: '15° cephalad for the sacrum; 10° caudad for the coccyx',
                isCorrect: false,
              },
            ],
            completedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
          },
          {
            id: 'QZ-DEMO-02',
            studentId: DEMO_USERS.student.id,
            studentName: DEMO_USERS.student.name,
            cohort: DEMO_USERS.student.cohort || 'Class of 2027 - Cohort A',
            mode: 'Domain Focus',
            categoryFilter: 'Safety',
            totalQuestions: 10,
            correctCount: 7,
            scorePercent: 70,
            passed: false,
            durationSeconds: 410,
            domainBreakdown: [{ category: 'Safety', correct: 7, total: 10, percentage: 70 }],
            answers: [
              {
                questionId: 'ARRT-Q036',
                category: 'Safety',
                selectedAnswer: '176 mGya/min (20 R/min)',
                correctAnswer: '88 mGya/min (10 R/min)',
                isCorrect: false,
              },
            ],
            completedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
          },
        ]);
        setAuthReady(true);
        return;
      }
    }

    void getRedirectResult(auth).catch(() => {});
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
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

        // Hydrate saved modules if present in Firestore
        const roster = modules.roster as
          | {
              students?: StudentProfile[];
              proctors?: ProctorProfile[];
              adminUsers?: AdminUserProfile[];
              clinicalInstructors?: ClinicalInstructorProfile[];
              siteStaffTechs?: CoveringTechnologist[];
              clinicalSites?: ClinicalSite[];
            }
          | undefined;
        if (roster?.students) setStudents(roster.students);
        if (roster?.proctors) setProctors(roster.proctors);
        if (roster?.adminUsers) setAdminUsers(roster.adminUsers);
        if (roster?.clinicalInstructors) setClinicalInstructors(roster.clinicalInstructors);
        if (roster?.siteStaffTechs) setSiteStaffTechs(roster.siteStaffTechs);
        if (roster?.clinicalSites) setClinicalSites(roster.clinicalSites);

        // When an Admin signs in, guarantee the authoritative /provisionedUsers directory
        // mirrors all current Students, Proctors, Admins, Clinical Instructors & Site Techs
        if (adminFlag) {
          void syncProvisionedUsersFromRoster(user.uid, {
            students: roster?.students || students,
            proctors: roster?.proctors || proctors,
            adminUsers: roster?.adminUsers || adminUsers,
            clinicalInstructors: roster?.clinicalInstructors || clinicalInstructors,
            siteStaffTechs: roster?.siteStaffTechs || siteStaffTechs,
          });
        }

        const schedulesMod = modules.schedules as
          | {
              scheduleEvents?: ScheduleEvent[];
              rotationAssignments?: SiteRotationAssignment[];
              slotRequests?: SiteSlotRequestLink[];
              slotResponses?: SiteSlotResponse[];
              studentWishlists?: StudentSiteWishlist[];
            }
          | undefined;
        if (schedulesMod?.scheduleEvents) setScheduleEvents(schedulesMod.scheduleEvents);
        if (schedulesMod?.rotationAssignments) {
          setRotationAssignments(schedulesMod.rotationAssignments);
        }
        if (schedulesMod?.slotRequests) setSlotRequests(schedulesMod.slotRequests);
        if (schedulesMod?.slotResponses) setSlotResponses(schedulesMod.slotResponses);
        if (schedulesMod?.studentWishlists) setStudentWishlists(schedulesMod.studentWishlists);

        const attendanceMod = modules.attendance as
          | {
              attendanceRecords?: ShiftAttendanceRecord[];
              makeUpRequests?: MakeUpShiftRequest[];
            }
          | undefined;
        if (attendanceMod?.attendanceRecords) {
          setAttendanceRecords(attendanceMod.attendanceRecords);
        }
        if (attendanceMod?.makeUpRequests) setMakeUpRequests(attendanceMod.makeUpRequests);

        const assessmentsMod = modules.assessments as
          | {
              logs?: CompetencyLog[];
              certRecords?: CertRecord[];
              assessments?: StudentAssessment[];
              practiceCases?: PracticeCaseEntry[];
              studentSelfEvaluations?: StudentSelfEvaluation[];
            }
          | undefined;
        if (assessmentsMod?.logs) setLogs(assessmentsMod.logs);
        if (assessmentsMod?.certRecords) setCertRecords(assessmentsMod.certRecords);
        if (assessmentsMod?.assessments) setAssessments(assessmentsMod.assessments);
        if (assessmentsMod?.practiceCases) setPracticeCases(assessmentsMod.practiceCases);
        if (assessmentsMod?.studentSelfEvaluations) {
          setStudentSelfEvaluations(assessmentsMod.studentSelfEvaluations);
        }

        const complianceMod = modules.compliance as
          | {
              dosimetryReadings?: DosimetryReading[];
              onboardingCredentials?: OnboardingCredential[];
              remediationPlans?: RemediationPlan[];
              labClearedRegions?: Record<string, boolean>;
              cohortLabOverrides?: Record<string, Record<string, boolean>>;
              studentLabOverrides?: Record<string, Record<string, boolean>>;
              practiceGateOverrides?: PracticeGateOverride[];
              incidentReports?: ClinicalIncidentReport[];
              didacticCourses?: DidacticCourseMapping[];
              surveyAssignments?: EndOfSiteSurveyAssignment[];
            }
          | undefined;
        if (complianceMod?.dosimetryReadings) {
          setDosimetryReadings(complianceMod.dosimetryReadings);
        }
        if (complianceMod?.onboardingCredentials) {
          setOnboardingCredentials(complianceMod.onboardingCredentials);
        }
        if (complianceMod?.remediationPlans) {
          setRemediationPlans(complianceMod.remediationPlans);
        }
        if (complianceMod?.labClearedRegions) {
          setLabClearedRegions(complianceMod.labClearedRegions);
        }
        if (complianceMod?.cohortLabOverrides) {
          setCohortLabOverrides(complianceMod.cohortLabOverrides);
        }
        if (complianceMod?.studentLabOverrides) {
          setStudentLabOverrides(complianceMod.studentLabOverrides);
        }
        if (complianceMod?.practiceGateOverrides) {
          setPracticeGateOverrides(complianceMod.practiceGateOverrides);
        }
        if (complianceMod?.incidentReports) setIncidentReports(complianceMod.incidentReports);
        if (complianceMod?.didacticCourses) setDidacticCourses(complianceMod.didacticCourses);
        if (complianceMod?.surveyAssignments) {
          setSurveyAssignments(complianceMod.surveyAssignments);
        }

        const configMod = modules.config as
          | {
              emailTemplates?: EmailTemplateRule[];
              dispatchedEmails?: DispatchedEmailRecord[];
              sharedDocuments?: SharedDocumentItem[];
              scheduledEvalAlerts?: ScheduledEvaluationAlert[];
              clinicalRules?: ClinicalAppRule[];
              programHolidays?: ProgramHoliday[];
              deletedBaselineQuizIds?: string[];
              rolePermissions?: RolePermissionConfig[];
              customForms?: CustomClinicalForm[];
              customFormSubmissions?: CustomFormSubmission[];
              cohortOutcomes?: CohortOutcomeRecord[];
              partnerJobs?: PartnerJobPosting[];
              aiPreScreeningEnabled?: boolean;
            }
          | undefined;
        if (typeof configMod?.aiPreScreeningEnabled === 'boolean') {
          setAiPreScreeningEnabled(configMod.aiPreScreeningEnabled);
        }
        if (configMod?.emailTemplates) setEmailTemplates(configMod.emailTemplates);
        if (configMod?.dispatchedEmails) setDispatchedEmails(configMod.dispatchedEmails);
        if (configMod?.sharedDocuments) setSharedDocuments(configMod.sharedDocuments);
        if (configMod?.scheduledEvalAlerts) {
          setScheduledEvalAlerts(configMod.scheduledEvalAlerts);
        }
        if (configMod?.clinicalRules) setClinicalRules(configMod.clinicalRules);
        if (configMod?.programHolidays) setProgramHolidays(configMod.programHolidays);
        const deletedQuizSet = new Set<string>(configMod?.deletedBaselineQuizIds || []);
        if (configMod?.deletedBaselineQuizIds) {
          setDeletedBaselineQuizIds(configMod.deletedBaselineQuizIds);
        }

        // Load shared ARRT Quiz question bank and student quiz attempts from Firestore
        try {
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
            if (cloudAttempts.length > 0) {
              setQuizAttempts(cloudAttempts);
            }
          }
        } catch (quizErr) {
          console.warn('Quiz Firestore hydration warning:', quizErr);
        }
        if (configMod?.rolePermissions) setRolePermissions(configMod.rolePermissions);
        if (configMod?.customForms) setCustomForms(configMod.customForms);
        if (configMod?.customFormSubmissions) {
          setCustomFormSubmissions(configMod.customFormSubmissions);
        }
        if (configMod?.cohortOutcomes) setCohortOutcomes(configMod.cohortOutcomes);
        if (configMod?.partnerJobs) setPartnerJobs(configMod.partnerJobs);

        const notifMod = modules.notifications as
          | {
              proctorInAppAlerts?: ProctorInAppNotification[];
              auditLogs?: AuditEvent[];
            }
          | undefined;
        if (notifMod?.proctorInAppAlerts) setProctorInAppAlerts(notifMod.proctorInAppAlerts);
        if (notifMod?.auditLogs) setAuditLogs(notifMod.auditLogs);

        // Merge Cloud Storage uploaded PDFs/images from Firestore /clinicalDocuments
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
        } catch (docErr) {
          console.error('Failed to load cloud clinical documents:', docErr);
        }

        // Record hydrated hashes so we skip redundant initial writes
        Object.entries(modules).forEach(([k, val]) => {
          if (val) lastSavedHashesRef.current[k] = JSON.stringify(val);
        });

        const baseDemoRoleKey: RoleKey =
          profile.role === 'Admin'
            ? 'admin'
            : profile.role === 'Proctor'
            ? 'proctor'
            : 'student';
        const baseTemplate = DEMO_USERS[baseDemoRoleKey];
        const normalizedEmail = (user.email || '').trim().toLowerCase();
        const hydratedStudents = roster?.students || students;
        const hydratedProctors = roster?.proctors || proctors;
        const matchedStudent = hydratedStudents.find(
          (s) =>
            (s.email && s.email.trim().toLowerCase() === normalizedEmail) ||
            s.id === profile.portalRecordId
        );
        const matchedProctor = hydratedProctors.find(
          (p) =>
            (p.email && p.email.trim().toLowerCase() === normalizedEmail) ||
            p.id === profile.portalRecordId
        );
        const resolvedId =
          profile.role === 'Student'
            ? matchedStudent?.id || profile.portalRecordId || user.uid
            : profile.role === 'Proctor'
            ? matchedProctor?.id || profile.portalRecordId || user.uid
            : profile.portalRecordId || baseTemplate.id;
        const resolvedDisplayName =
          (profile.role === 'Student' ? matchedStudent?.name : matchedProctor?.name) ||
          profile.displayName ||
          user.displayName ||
          baseTemplate.name;

        const hydratedUser: DemoUser = {
          ...baseTemplate,
          id: resolvedId,
          name: resolvedDisplayName,
          shortName: resolvedDisplayName.split(' ')[0],
          email: user.email || baseTemplate.email,
          role: profile.role,
          clinicalRole: (profile.clinicalRole as ClinicalRoleCode) || baseTemplate.clinicalRole,
          cohort: matchedStudent?.cohort || profile.cohort || baseTemplate.cohort,
          assignedSiteCode:
            profile.assignedSiteCode ||
            matchedStudent?.assignedSiteId ||
            matchedProctor?.assignedSiteId ||
            baseTemplate.assignedSiteCode,
        };
        if (adminFlag) {
          adminOwnProfileRef.current = {
            ...hydratedUser,
            role: 'Admin',
            clinicalRole: 'ADMIN',
            assignedSiteCode: 'ALL',
          };
        } else {
          adminOwnProfileRef.current = null;
        }
        setCurrentUser(hydratedUser);
        setActiveTab(getDefaultTabForRole(profile.role));
        setCloudHydrated(true);
      } catch (err) {
        if (err instanceof ProvisioningError) {
          setProvisioningBlock({ email: err.email, reason: err.reason });
          setCurrentUser(null);
          setIsAdminAccount(false);
          setCloudHydrated(false);
          return;
        }
        console.error('Firebase hydration error:', err);
        triggerToast('Signed in, but could not sync cloud workspace. Please refresh.', 'error');
      } finally {
        if (active) setAuthReady(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authRefreshTick]);

  // Debounced Firestore Persistence (only writes modules whose content changed, >= 1.5s debounce)
  useEffect(() => {
    if (!authReady || !firebaseUser || !cloudHydrated) return;

    const uid = firebaseUser.uid;
    const snapshots: Record<WorkspaceModuleKey, Record<string, unknown>> = {
      roster: {
        students,
        proctors,
        adminUsers,
        clinicalInstructors,
        siteStaffTechs,
        clinicalSites,
      },
      schedules: {
        scheduleEvents,
        rotationAssignments,
        slotRequests,
        slotResponses,
        studentWishlists,
      },
      attendance: { attendanceRecords, makeUpRequests },
      assessments: { logs, certRecords, assessments, practiceCases, studentSelfEvaluations },
      compliance: {
        dosimetryReadings,
        onboardingCredentials,
        remediationPlans,
        labClearedRegions,
        cohortLabOverrides,
        studentLabOverrides,
        practiceGateOverrides,
        incidentReports,
        didacticCourses,
        surveyAssignments,
      },
      config: {
        emailTemplates,
        dispatchedEmails,
        sharedDocuments,
        scheduledEvalAlerts,
        clinicalRules,
        programHolidays,
        deletedBaselineQuizIds,
        rolePermissions,
        customForms,
        customFormSubmissions,
        cohortOutcomes,
        partnerJobs,
        aiPreScreeningEnabled,
      },
      notifications: { proctorInAppAlerts, auditLogs },
    };

    const timer = window.setTimeout(() => {
      const effectiveAccountRole: 'Student' | 'Proctor' | 'Admin' = isAdminAccount
        ? 'Admin'
        : currentUser?.role || 'Student';
      (Object.keys(snapshots) as WorkspaceModuleKey[]).forEach((modKey) => {
        const serialized = JSON.stringify(snapshots[modKey]);
        if (lastSavedHashesRef.current[modKey] === serialized) return;
        lastSavedHashesRef.current[modKey] = serialized;
        void saveWorkspaceModule(
          uid,
          modKey,
          snapshots[modKey],
          existingModuleKeysRef.current,
          effectiveAccountRole
        ).catch((err) => {
          console.error(`Firestore save failed for module "${modKey}":`, err);
        });
        if (modKey === 'roster' && isAdminAccount) {
          void syncProvisionedUsersFromRoster(uid, {
            students,
            proctors,
            adminUsers,
            clinicalInstructors,
            siteStaffTechs,
          });
        }
      });
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [
    authReady,
    firebaseUser,
    cloudHydrated,
    students,
    proctors,
    adminUsers,
    clinicalInstructors,
    siteStaffTechs,
    clinicalSites,
    scheduleEvents,
    rotationAssignments,
    slotRequests,
    slotResponses,
    studentWishlists,
    attendanceRecords,
    makeUpRequests,
    logs,
    certRecords,
    assessments,
    practiceCases,
    studentSelfEvaluations,
    dosimetryReadings,
    onboardingCredentials,
    remediationPlans,
    labClearedRegions,
    cohortLabOverrides,
    studentLabOverrides,
    practiceGateOverrides,
    incidentReports,
    didacticCourses,
    surveyAssignments,
    emailTemplates,
    dispatchedEmails,
    sharedDocuments,
    scheduledEvalAlerts,
    clinicalRules,
    programHolidays,
    deletedBaselineQuizIds,
    rolePermissions,
    customForms,
    customFormSubmissions,
    cohortOutcomes,
    partnerJobs,
    aiPreScreeningEnabled,
    proctorInAppAlerts,
    auditLogs,
  ]);

  // Hydrate server-backed uploaded student compliance credentials (/api/credentials)
  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setStudentCredentials([]);
      return;
    }
    let cancelled = false;
    void listStudentCredentialsApi()
      .then((list) => {
        if (!cancelled) setStudentCredentials(list);
      })
      .catch((err) => {
        console.warn('Credentials API unavailable in current environment:', err?.message);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, currentUser?.id, currentUser?.role]);

  const handleGoogleSignIn = async () => {
    setIsGoogleAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      triggerToast('Signed in with Google. Your clinical database is now syncing live.');
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        triggerToast(`Google sign-in failed: ${msg}`, 'error');
      }
    } finally {
      setIsGoogleAuthBusy(false);
    }
  };

  const getDefaultTabForRole = (role: DemoUser['role']) => {
    if (role === 'Proctor') return 'shifts';
    if (role === 'Admin') return 'assignments';
    return 'schedule';
  };

  const handleSwitchRole = (rKey: RoleKey, personaId?: string) => {
    if (!isAdminAccount) {
      triggerToast('Your role is strictly assigned by your organization login and cannot be switched.', 'error');
      setMobileRoleSheetOpen(false);
      return;
    }

    const adminBase: DemoUser = adminOwnProfileRef.current || {
      ...DEMO_USERS.admin,
      name: firebaseUser?.displayName || DEMO_USERS.admin.name,
      shortName: (firebaseUser?.displayName || DEMO_USERS.admin.name).split(' ')[0],
      email: firebaseUser?.email || DEMO_USERS.admin.email,
      role: 'Admin',
      clinicalRole: 'ADMIN',
      assignedSiteCode: 'ALL',
    };

    let nextUser: DemoUser;

    if (rKey === 'admin') {
      nextUser = { ...adminBase, role: 'Admin', clinicalRole: 'ADMIN', assignedSiteCode: 'ALL' };
    } else if (rKey === 'proctor') {
      const activeProctors = proctors.filter((p) => !p.archived);
      const activeInstructors = clinicalInstructors.filter((ci) => !ci.archived);
      const activeTechs = siteStaffTechs.filter((t) => !t.archived);

      if (!personaId || personaId === 'ALL') {
        nextUser = {
          ...DEMO_USERS.proctor,
          id: adminBase.id,
          name: adminBase.name,
          shortName: adminBase.shortName || adminBase.name.split(' ')[0],
          email: adminBase.email,
          role: 'Proctor',
          clinicalRole: 'ADMIN',
          title: 'Program Admin (Acting as Proctor · All Sites)',
          assignedSite: 'All Clinical Sites',
          assignedSiteCode: 'ALL',
        };
      } else {
        const pickedProctor = activeProctors.find((p) => p.id === personaId);
        const pickedInstructor = activeInstructors.find((ci) => ci.id === personaId);
        const pickedTech = activeTechs.find((t) => t.id === personaId);
        if (pickedProctor) {
          const siteObj = clinicalSites.find((s) => s.id === pickedProctor.assignedSiteId);
          nextUser = {
            ...DEMO_USERS.proctor,
            id: pickedProctor.id,
            name: pickedProctor.name,
            shortName: pickedProctor.shortName || pickedProctor.name.split(' ')[0],
            email: pickedProctor.email,
            role: 'Proctor',
            clinicalRole: pickedProctor.role || 'SITE_PROCTOR',
            title: pickedProctor.title,
            assignedSite: pickedProctor.assignedSite,
            assignedSiteCode: siteObj?.code || pickedProctor.assignedSiteId,
          };
        } else if (pickedInstructor) {
          nextUser = {
            ...DEMO_USERS.proctor,
            id: pickedInstructor.id,
            name: pickedInstructor.name,
            shortName: pickedInstructor.name.split(' ')[0],
            email: pickedInstructor.email,
            role: 'Proctor',
            clinicalRole: 'CLINICAL_INSTRUCTOR',
            title: pickedInstructor.title || 'Clinical Instructor',
            assignedSite: 'All Clinical Sites',
            assignedSiteCode: 'ALL',
          };
        } else if (pickedTech) {
          const siteObj = clinicalSites.find((s) => s.id === pickedTech.siteId);
          nextUser = {
            ...DEMO_USERS.proctor,
            id: pickedTech.id,
            name: pickedTech.name,
            shortName: pickedTech.name.split(' ')[0],
            email: pickedTech.email || adminBase.email,
            role: 'Proctor',
            clinicalRole: 'STAFF_TECH',
            title: pickedTech.role || 'Site Staff Technologist',
            assignedSite: pickedTech.siteName,
            assignedSiteCode: siteObj?.code || pickedTech.siteId,
          };
        } else {
          nextUser = {
            ...DEMO_USERS.proctor,
            id: adminBase.id,
            name: adminBase.name,
            shortName: adminBase.shortName || adminBase.name.split(' ')[0],
            email: adminBase.email,
            role: 'Proctor',
            clinicalRole: 'ADMIN',
            title: 'Program Admin (Acting as Proctor · All Sites)',
            assignedSite: 'All Clinical Sites',
            assignedSiteCode: 'ALL',
          };
        }
      }
    } else {
      // Student role: pick requested active student, or first student with an active rotation, or first active student, or Admin test student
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
        const siteObj = clinicalSites.find((s) => s.id === pickedStudent.assignedSiteId);
        nextUser = {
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
          assignedSiteCode: siteObj?.code || pickedStudent.assignedSiteId,
        };
      } else {
        const defaultSite =
          clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT') || clinicalSites[0];
        nextUser = {
          ...DEMO_USERS.student,
          id: `STU-ADMIN-${adminBase.id}`,
          name: `${adminBase.name} (Student View)`,
          shortName: adminBase.shortName || adminBase.name.split(' ')[0],
          email: adminBase.email,
          role: 'Student',
          clinicalRole: 'STUDENT',
          cohort: 'Class of 2027 - Cohort A',
          assignedProctorId: proctors[0]?.id || DEMO_USERS.proctor.id,
          assignedSite: defaultSite?.name || DEMO_USERS.student.assignedSite,
          assignedSiteCode: defaultSite?.code || DEMO_USERS.student.assignedSiteCode,
        };
      }
    }

    setCurrentUser(nextUser);
    setActiveTab(getDefaultTabForRole(nextUser.role));
    setMobileRoleSheetOpen(false);
    triggerToast(
      rKey === 'admin'
        ? `Returned to Program Admin portal (${nextUser.name}).`
        : `Acting as ${nextUser.role}: ${nextUser.name}${
            nextUser.assignedSiteCode === 'ALL' ? ' (All Sites)' : ''
          }.`
    );
  };

  const handleLogout = async () => {
    if (currentUser) {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'USER_SESSION_LOGOUT',
        `${currentUser.role} Portal`,
        'Session terminated.'
      );
    }
    if (firebaseUser) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error('Firebase signOut error:', err);
      }
    }
    setCurrentUser(null);
    setReviewingLog(null);
    setMobileRoleSheetOpen(false);
  };

  // Live projected schedule combining base/ad-hoc scheduleEvents with all active rotationAssignments
  // (ensures newly saved sites like MSK & rotations like Nick Hopkins always appear on Schedule)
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

  // Active Student & Proctor identities (strictly tied to signed-in user or Admin View-As selection)
  const activeStudentId =
    currentUser?.role === 'Student' ? currentUser.id : DEMO_USERS.student.id;
  const activeStudentProfile = useMemo(
    () => students.find((s) => s.id === activeStudentId),
    [students, activeStudentId]
  );
  const activeStudentStandardVersion: ArrtStandardVersion =
    activeStudentProfile?.arrtStandardVersion ||
    currentUser?.arrtStandardVersion ||
    '2027';
  const activeStudentName =
    currentUser?.role === 'Student' ? currentUser.name : DEMO_USERS.student.name;
  const activeStudentShort =
    currentUser?.role === 'Student'
      ? currentUser.shortName || currentUser.name.split(' ')[0]
      : DEMO_USERS.student.shortName || 'Maya L.';
  const activeStudentCohort =
    currentUser?.role === 'Student'
      ? currentUser.cohort || activeStudentProfile?.cohort || 'Class of 2027 - Cohort A'
      : DEMO_USERS.student.cohort || 'Class of 2027 - Cohort A';

  // Filtered Radiology Exams for Student Search + Interactive Anatomical Body-Map (versioned per student)
  const filteredRadiologyExams = useMemo(() => {
    const standardExams = getExamsForStandard(activeStudentStandardVersion);
    return standardExams.filter((exam) => {
      const matchesRegion = examMatchesRegionFilter(exam.region, selectedRegionFilter);
      const matchesQuery =
        exam.name.toLowerCase().includes(examSearchQuery.toLowerCase()) ||
        exam.region.toLowerCase().includes(examSearchQuery.toLowerCase());
      return matchesRegion && matchesQuery;
    });
  }, [examSearchQuery, selectedRegionFilter, activeStudentStandardVersion]);
  const activeStudentProctorId =
    currentUser?.role === 'Student'
      ? currentUser.assignedProctorId || proctors[0]?.id || DEMO_USERS.proctor.id
      : DEMO_USERS.student.assignedProctorId || proctors[0]?.id || DEMO_USERS.proctor.id;
  const activeProctorId =
    currentUser?.role === 'Proctor' ? currentUser.id : DEMO_USERS.proctor.id;
  const isAdminActingAllProctors =
    isAdminAccount && currentUser?.role === 'Proctor' && currentUser?.assignedSiteCode === 'ALL';

  // Primary Student's Own Logs & Assessments
  const primaryStudentLogs = useMemo(
    () => logs.filter((l) => l.studentId === activeStudentId),
    [logs, activeStudentId]
  );

  const primaryStudentAssessments = useMemo(
    () => assessments.filter((a) => a.studentId === activeStudentId),
    [assessments, activeStudentId]
  );

  // Computed Clinical Compliance Metrics (versioned per active student's ARRT 2022/2027 enrollment)
  const studentStats = useMemo(() => {
    const verified = primaryStudentLogs.filter((l) => l.status === 'Verified');
    const targets = ARRT_STANDARD_TARGETS[activeStudentStandardVersion];
    const repeatCount = primaryStudentLogs.filter((l) => l.repeatRequired).length;
    const repeatRatePercent =
      primaryStudentLogs.length > 0
        ? Number(((repeatCount / primaryStudentLogs.length) * 100).toFixed(1))
        : 0;
    return {
      verifiedCount: verified.length,
      pendingCount: primaryStudentLogs.filter((l) => l.status === 'Pending Proctor').length,
      rejectedCount: primaryStudentLogs.filter((l) => l.status === 'Rejected').length,
      mandatoryImgCount: verified.filter((l) => l.reqType === 'Mandatory').length,
      certCount: certRecords.length,
      electiveImgCount: verified.filter((l) => l.reqType === 'Elective').length,
      headElectives: verified.filter((l) => l.region === 'Head').length,
      verifiedFluoro: verified.filter((l) => l.region === 'Fluoroscopy Studies').length,
      verifiedCArm: verified.filter((l) => l.region === 'Mobile C-Arm Studies').length,
      simCount: primaryStudentLogs.filter(
        (l) => l.mode === 'Simulated' && l.status !== 'Rejected'
      ).length,
      repeatCount,
      repeatRatePercent,
      arrtStandardVersion: activeStudentStandardVersion,
      mandatoryTarget: targets.mandatoryTarget,
      electiveTarget: targets.electiveTarget,
    };
  }, [primaryStudentLogs, certRecords, activeStudentStandardVersion]);

  // Site Analytics Matrix
  const siteAnalytics = useMemo(() => {
    return clinicalSites.map((site) => {
      const siteLogs = logs.filter((l) => l.siteId === site.id);
      return {
        ...site,
        totalExams: siteLogs.length,
        verifiedExams: siteLogs.filter((l) => l.status === 'Verified').length,
        pendingExams: siteLogs.filter((l) => l.status === 'Pending Proctor').length,
        procedures: siteLogs.map((l) => l.procedureName),
      };
    });
  }, [logs, clinicalSites]);

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const standardCatalog = getExamsForStandard(activeStudentStandardVersion);
    const proc =
      standardCatalog.find((p) => p.id === selectedProcId) ||
      RADIOLOGY_EXAMS.find((p) => p.id === selectedProcId);
    // Strict Active Check-In Site Lock: if checked in via geofence, enforce checked-in site
    const activeStudentShift = attendanceRecords.find(
      (r) => r.studentId === activeStudentId && r.status === 'Active'
    );
    const effectiveSiteId = activeStudentShift ? activeStudentShift.siteId : selectedSiteId;
    const site = clinicalSites.find((s) => s.id === effectiveSiteId);

    if (!proc || !site) {
      triggerToast('Please select a valid radiology exam and clinical site.', 'error');
      return;
    }

    // 1. 3-Tier Faculty Anatomy Approval Gate (Individual -> Cohort -> Program Default)
    const effectiveStudentLabMap = resolveEffectiveLabClearedRegions({
      programDefaults: labClearedRegions,
      cohortOverrides: cohortLabOverrides,
      studentOverrides: studentLabOverrides,
      studentId: activeStudentId,
      cohort: activeStudentCohort,
    });
    if (effectiveStudentLabMap[proc.region] === false) {
      triggerToast(
        `Faculty Anatomy Approval Gate: "${proc.region}" is currently Practice Only. Log Practice Cases until an Admin or Clinical Instructor approves this anatomy.`,
        'error'
      );
      return;
    }

    // 2. Verified Pre-Competency Practice Case Prerequisite Gate (3 Mandatory / 2 Elective or Signed Faculty Override)
    const practiceGate = evaluatePracticeCaseGate({
      studentId: activeStudentId,
      exam: proc,
      standardVersion: activeStudentStandardVersion,
      practiceCases,
      overrides: practiceGateOverrides,
    });
    if (!practiceGate.isUnlocked) {
      triggerToast(
        `Practice Case Prerequisite: "${proc.name}" (${proc.type}) requires ${practiceGate.requiredCount} proctor/faculty-verified practice cases before competency submission (${practiceGate.verifiedCount}/${practiceGate.requiredCount} verified).`,
        'error'
      );
      return;
    }

    // 3. Strict Live vs. Simulation Compliance & 10-Imaging Cap (General Patient Care excluded)
    if (execMode === 'Simulated' && !proc.simEligible) {
      triggerToast(
        `ARRT Compliance Block: "${proc.name}" requires a Live Patient and is NOT eligible for simulation.`,
        'error'
      );
      return;
    }
    if (execMode === 'Simulated' && studentStats.simCount >= 10) {
      triggerToast(
        'ARRT Compliance Block: Maximum of 10 simulated imaging procedures reached (General Patient Care excluded).',
        'error'
      );
      return;
    }

    // 4. Explicit ARRT C-Arm vs. Fluoroscopy Single-Credit Non-Overlap Guard
    const creditBucket = getExamCreditBucket(proc);
    const overlapConflict = findCArmFluoroOverlapConflict({
      logs,
      studentId: activeStudentId,
      clinicalCaseId: patientRef,
      targetBucket: creditBucket,
    });
    if (overlapConflict) {
      triggerToast(
        `ARRT Non-Overlap Block: Case ID "${patientRef}" was already credited under ${overlapConflict.region} (${overlapConflict.procedureName}). One clinical event cannot count for both Fluoroscopy and Mobile C-Arm.`,
        'error'
      );
      return;
    }

    const samePatientSameDay = logs.filter(
      (l) =>
        l.patientRef.trim().toUpperCase() === patientRef.trim().toUpperCase() &&
        l.datePerformed === datePerformed
    );
    if (samePatientSameDay.length >= 3) {
      triggerToast(
        'Compliance Violation: Candidate cannot perform >3 competencies per day on the same patient.',
        'error'
      );
      return;
    }

    if (!studentAttestChecked) {
      triggerToast(
        'You must sign the Student Truthfulness & JRCERT Physical Co-Presence Attestation before submitting.',
        'error'
      );
      return;
    }

    const hasPriorVerifiedComp = primaryStudentLogs.some(
      (l) => l.procedureId === proc.id && l.status === 'Verified'
    );
    const supervision = evaluateJrcertSupervision({
      exam: proc,
      repeatRequired,
      hasPriorVerifiedCompetency: hasPriorVerifiedComp,
    });

    const sanitizedViews = viewEntries.filter((v) => v.viewName.trim());
    const derivedViewsSummary =
      sanitizedViews.length > 0
        ? sanitizedViews.map((v) => v.viewName.trim()).join(', ')
        : viewsTaken;
    const firstView = sanitizedViews[0];
    const resolvedKvp = firstView?.kvp || kvp;
    const resolvedMas = firstView?.mas || mas;
    const resolvedSid = firstView?.sid || sid;

    const newLog: CompetencyLog = {
      id: `LOG-${1000 + logs.length + 1}`,
      studentId: activeStudentId,
      studentName: activeStudentName,
      assignedProctorId: activeStudentProctorId || 'PRC-109',
      procedureId: proc.id,
      procedureName: proc.name,
      region: proc.region,
      reqType: proc.type,
      siteId: site.id,
      siteCode: site.code,
      siteName: site.name,
      datePerformed,
      patientRef,
      clinicalCaseId: patientRef.trim(),
      creditBucket,
      supervisionMode: supervision.supervisionMode,
      physicalCoPresenceAttested: true,
      arrtStandardVersion: activeStudentStandardVersion,
      practiceOverrideId: practiceGate.override?.id,
      mode: execMode,
      viewsTaken: derivedViewsSummary,
      viewBreakdown: sanitizedViews.length > 0 ? sanitizedViews : undefined,
      technique: { kVp: resolvedKvp, mAs: resolvedMas, sid: resolvedSid, grid: gridMode },
      studentNotes,
      repeatRequired,
      repeatReason: repeatRequired ? repeatReason : '',
      deIdCritiqueRef: deIdCritiqueRef.trim(),
      studentAttested: true,
      studentAttestTime: new Date().toLocaleString() + ' EST',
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

    setLogs([newLog, ...logs]);
    if (firebaseUser && cloudHydrated) {
      void syncCompetencyLogToCloud(firebaseUser.uid, newLog).catch((err) => {
        console.error('Competency Firestore sync error:', err);
      });
    }
    setProctorInAppAlerts((prev) => [
      {
        id: `PN-${Date.now()}`,
        type: 'competency',
        title: `New Competency Sign-Off: ${proc.name}`,
        detail: `${currentUser.shortName || currentUser.name} logged ${sanitizedViews.length || 1} view(s) at ${site.code} (${site.name}).`,
        siteCode: site.code,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    appendAudit(
      currentUser.name,
      'Student',
      'COMPETENCY_LOGGED',
      `${newLog.id} (${proc.name})`,
      `Site: ${site.code} (${site.name})${
        activeStudentShift ? ' [Geofence Locked]' : ''
      } | Region: ${proc.region} | Mode: ${execMode} | Repeat: ${
        repeatRequired ? `YES (${repeatReason})` : 'No (First-Time)'
      } | Views (${sanitizedViews.length || 1}): ${derivedViewsSummary} | Tech: ${resolvedKvp}kVp/${resolvedMas}mAs/${resolvedSid}`
    );

    setStudentAttestChecked(false);
    setStudentNotes('');
    setRepeatRequired(false);
    setRepeatReason('Positioning Error');
    setDeIdCritiqueRef('');
    setActiveTab('progress');
    triggerToast(`Exam "${proc.name}" submitted at ${site.code}! In-app alert sent to your Proctor.`);
  };

  const handleCertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const certItem = PATIENT_CARE_CERTS.find((c) => c.id === selectedCertId);
    const siteItem = clinicalSites.find((s) => s.id === certSiteId);
    if (!certItem || !siteItem) return;

    const newCert: CertRecord = {
      id: `CRT-${500 + certRecords.length + 1}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      certId: certItem.id,
      certName: certItem.name,
      credentialNumber: certCredentialNum || 'Clinical Sign-off',
      issueDate: certIssueDate,
      expirationDate: certExpDate || 'N/A',
      siteName: siteItem.name,
      status: 'Pending Verification',
      verifiedBy: 'Awaiting Proctor',
    };

    setCertRecords([newCert, ...certRecords]);
    appendAudit(
      currentUser.name,
      'Student',
      'CERTIFICATION_LOGGED',
      `${newCert.id} (${certItem.name})`,
      `Credential: ${newCert.credentialNumber} | Site: ${siteItem.name}`
    );
    triggerToast(`${certItem.name} recorded under Certifications & Patient Care.`);
  };

  const handleResubmitRejected = (logId: string) => {
    if (!currentUser) return;
    setLogs((prev) =>
      prev.map((l) =>
        l.id === logId
          ? {
              ...l,
              status: 'Pending Proctor',
              isNewNotification: true,
              studentAttestTime: new Date().toLocaleString() + ' EST',
            }
          : l
      )
    );
    appendAudit(
      currentUser.name,
      'Student',
      'COMPETENCY_RESUBMITTED',
      logId,
      'Student revised and resubmitted rejected competency to Proctor queue.'
    );
    triggerToast(`Competency ${logId} resubmitted to your Proctor for review.`);
  };

  const handleProctorDecisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingLog || !currentUser) return;

    if (proctorDecision === 'reject') {
      if (!proctorNotes.trim()) {
        triggerToast('Please provide clear remediation/rejection feedback for the student.', 'error');
        return;
      }

      setLogs((prev) =>
        prev.map((item) =>
          item.id === reviewingLog.id
            ? {
                ...item,
                status: 'Rejected',
                proctorId: currentUser.id,
                proctorName: currentUser.name,
                competencyLevel: 'Returned for Revision / Repeat',
                proctorNotes,
                proctorAttested: false,
                proctorAttestTime: new Date().toLocaleString() + ' EST',
                isNewNotification: false,
              }
            : item
        )
      );

      appendAudit(
        currentUser.name,
        'Proctor',
        'COMPETENCY_REJECTED_RETURNED',
        `${reviewingLog.id} (${reviewingLog.procedureName})`,
        `Rejected & sent back to ${reviewingLog.studentName}. Reason: "${proctorNotes}"`
      );

      setReviewingLog(null);
      setProctorNotes('');
      setProctorAttestChecked(false);
      triggerToast(
        `Competency ${reviewingLog.id} rejected and sent back to ${reviewingLog.studentName}.`,
        'error'
      );
      return;
    }

    if (!proctorAttestChecked) {
      triggerToast('Proctor Attestation confirming direct physical observation is required.', 'error');
      return;
    }

    const coveringTech = coveringTechId
      ? siteStaffTechs.find(
          (t) =>
            t.id === coveringTechId &&
            (t.siteId === reviewingLog.siteId || (t.siteIds || []).includes(reviewingLog.siteId))
        )
      : undefined;

    setLogs((prev) =>
      prev.map((item) =>
        item.id === reviewingLog.id
          ? {
              ...item,
              status: 'Verified',
              proctorId: currentUser.id,
              proctorName: currentUser.name,
              coveringTechId: coveringTech?.id,
              coveringTechName: coveringTech
                ? `${coveringTech.name}, ${coveringTech.credentials}`
                : undefined,
              competencyLevel: proctorRating,
              proctorNotes:
                proctorNotes || 'Performed independently and effectively per clinical standards.',
              proctorAttested: true,
              proctorAttestTime: new Date().toLocaleString() + ' EST',
              isNewNotification: false,
            }
          : item
      )
    );

    if (coveringTech) {
      appendAudit(
        `${coveringTech.name}, ${coveringTech.credentials}`,
        'Covering Technologist',
        'COVERING_TECH_COMPETENCY_SIGN_OFF',
        `${reviewingLog.id} (${reviewingLog.procedureName})`,
        `Primary Assigned Lead Proctor: ${currentUser.name} (${currentUser.id}) | Covering Technologist: ${coveringTech.name}, ${coveringTech.credentials} (${coveringTech.id}) at ${reviewingLog.siteName} | Level: ${proctorRating} | Physical observation attested. Record LOCKED.`
      );
    } else {
      appendAudit(
        currentUser.name,
        'Proctor',
        'PROCTOR_ATTESTATION_VERIFIED',
        `${reviewingLog.id} (${reviewingLog.procedureName})`,
        `Competency Level: ${proctorRating} | Physical observation attested. Record LOCKED.`
      );
    }

    setReviewingLog(null);
    setProctorNotes('');
    setProctorAttestChecked(false);
    setCoveringTechId('');
    triggerToast(
      coveringTech
        ? `Verified & locked ${reviewingLog.id} via Covering Technologist ${coveringTech.name} (for ${currentUser.name}).`
        : `Verified & locked ${reviewingLog.id} (${reviewingLog.procedureName}).`
    );
  };

  const handleAcknowledgeNotifications = () => {
    setLogs((prev) => prev.map((l) => ({ ...l, isNewNotification: false })));
  };

  const handleAddOverallAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overallSummary.trim() || !currentUser) return;
    const targetStudent =
      students.find((s) => s.id === selectedAssessmentStudentId) || students[0];
    if (!targetStudent) return;

    const isProctorLikert = currentUser.role === 'Proctor';
    const computedGpa = isProctorLikert ? calculateProfessionalismGpa(likertScores) : undefined;
    const resolvedRating =
      isProctorLikert && computedGpa !== undefined
        ? `${getGpaPerformanceTier(computedGpa)} (${computedGpa.toFixed(2)} / 5.00)`
        : overallRating;

    const newAsm: StudentAssessment = {
      id: `ASM-0${assessments.length + 1}`,
      studentId: targetStudent.id,
      studentName: targetStudent.name,
      authorRole: currentUser.role,
      authorName: currentUser.name,
      date: '2026-12-06',
      evaluationWeek: isProctorLikert ? evaluationWeek : undefined,
      rating: resolvedRating,
      summary: overallSummary,
      rubricScores: isProctorLikert ? { ...likertScores } : undefined,
      professionalismGpa: computedGpa,
    };
    setAssessments([newAsm, ...assessments]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      isProctorLikert ? 'WEEKLY_LIKERT_EVALUATION_ADDED' : 'OVERALL_ASSESSMENT_ADDED',
      `${targetStudent.name} (${targetStudent.id})`,
      isProctorLikert && computedGpa !== undefined
        ? `${evaluationWeek} | Professionalism GPA: ${computedGpa.toFixed(2)} / 5.00 (${resolvedRating}) — "${overallSummary.slice(0, 60)}..."`
        : `Rating: ${resolvedRating} — "${overallSummary.slice(0, 60)}..."`
    );
    setOverallSummary('');
    triggerToast(
      isProctorLikert && computedGpa !== undefined
        ? `Weekly 5-Point Likert evaluation saved for ${targetStudent.name} (GPA ${computedGpa.toFixed(2)} / 5.00).`
        : `Overall clinical evaluation saved to ${targetStudent.name}'s record.`
    );
  };

  const handleSaveAdminNote = (logId: string) => {
    const note = adminNoteDrafts[logId];
    if (!note || !currentUser) return;
    setLogs((prev) => prev.map((l) => (l.id === logId ? { ...l, adminNotes: note } : l)));
    appendAudit(currentUser.name, 'Admin', 'ADMIN_REVIEW_NOTE_ADDED', logId, `Admin Note: "${note}"`);
    triggerToast(`Administrative review note saved on ${logId}.`);
  };

  // Helper: Resolve GPS coordinates based on selected simulation or live browser geolocation mode
  const resolveGpsPosition = async (
    site: ClinicalSite,
    mode: GpsSimMode
  ): Promise<{
    lat: number;
    lng: number;
    source: 'Simulated Onsite' | 'Simulated Offsite' | 'Live Browser GPS';
  }> => {
    if (mode === 'onsite') {
      const coords = getSimulatedCoordsForDistance(site, 42);
      return { ...coords, source: 'Simulated Onsite' };
    }
    if (mode === 'offsite') {
      const coords = getSimulatedCoordsForDistance(site, 1800);
      return { ...coords, source: 'Simulated Offsite' };
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      throw new Error(
        'Browser geolocation is unavailable here. Switch GPS mode to Simulate Onsite (42m) or Simulate Offsite (1.8km).'
      );
    }
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            source: 'Live Browser GPS',
          }),
        () =>
          reject(
            new Error(
              'Live location permission denied or unavailable. Switch GPS mode to Simulate Onsite (42m) or Simulate Offsite (1.8km).'
            )
          ),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    });
  };

  // Auto-Assign End-of-Site Surveys whenever a rotation reaches its end date (<= 2026-12-08)
  const ensureEndOfRotationSurvey = (
    student: StudentProfile,
    site: ClinicalSite,
    endDate?: string
  ): boolean => {
    if (!endDate || endDate > '2026-12-08') return false;
    let addedOrEnabled = false;
    setSurveyAssignments((prev) => {
      const existing = prev.find((s) => s.studentId === student.id && s.siteId === site.id);
      if (existing) {
        if (existing.assigned && existing.autoAssigned && existing.rotationEndDate === endDate) {
          return prev;
        }
        addedOrEnabled = true;
        return prev.map((s) =>
          s.id === existing.id
            ? { ...s, assigned: true, autoAssigned: true, rotationEndDate: endDate }
            : s
        );
      }
      addedOrEnabled = true;
      return [
        {
          id: `SRV-AUTO-${Date.now()}-${student.id.slice(-2)}`,
          studentId: student.id,
          studentName: student.name,
          studentShort: student.shortName || student.name.split(' ')[0],
          siteId: site.id,
          siteCode: site.code,
          siteName: site.name,
          assigned: true,
          completed: false,
          autoAssigned: true,
          rotationEndDate: endDate,
        },
        ...prev,
      ];
    });
    return addedOrEnabled;
  };

  const handleSyncAutoSurveys = () => {
    if (!currentUser) return;
    const todayIso = '2026-12-08';
    const endedRotations = rotationAssignments.filter(
      (r) => r.endDate && r.endDate <= todayIso
    );
    let newlyAssigned = 0;

    setSurveyAssignments((prev) => {
      const next = [...prev];
      endedRotations.forEach((rot) => {
        const site = clinicalSites.find((s) => s.id === rot.siteId);
        const student = students.find((st) => st.id === rot.studentId);
        if (!site || !student) return;
        const idx = next.findIndex(
          (sv) => sv.studentId === student.id && sv.siteId === site.id
        );
        if (idx >= 0) {
          if (!next[idx].assigned || !next[idx].autoAssigned) {
            next[idx] = {
              ...next[idx],
              assigned: true,
              autoAssigned: true,
              rotationEndDate: rot.endDate,
            };
            newlyAssigned += 1;
          }
        } else {
          next.unshift({
            id: `SRV-AUTO-${Date.now()}-${newlyAssigned}`,
            studentId: student.id,
            studentName: student.name,
            studentShort: student.shortName || student.name.split(' ')[0],
            siteId: site.id,
            siteCode: site.code,
            siteName: site.name,
            assigned: true,
            completed: false,
            autoAssigned: true,
            rotationEndDate: rot.endDate,
          });
          newlyAssigned += 1;
        }
      });
      return next;
    });

    appendAudit(
      currentUser.name,
      currentUser.role,
      'AUTO_SURVEY_SYNC_EXECUTED',
      `${endedRotations.length} Ended Rotation(s)`,
      `Evaluated ${rotationAssignments.length} rotation date ranges against ${todayIso}; auto-assigned/updated ${newlyAssigned} end-of-site survey(s).`
    );
    triggerToast(
      newlyAssigned > 0
        ? `Auto-assigned ${newlyAssigned} end-of-rotation site survey(s).`
        : `All ${endedRotations.length} completed rotation(s) already have active site surveys assigned.`
    );
  };

  const handleSaveRotationAssignment = (payload: {
    studentId: string;
    proctorId: string;
    siteId: string;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate?: string;
    endDate?: string;
  }) => {
    if (!currentUser) return;
    const student = students.find((s) => s.id === payload.studentId);
    const proctor = proctors.find((p) => p.id === payload.proctorId);
    const site = clinicalSites.find((s) => s.id === payload.siteId);
    if (!student || !proctor || !site) {
      triggerToast('Select a valid student, proctor, and clinical site.', 'error');
      return;
    }

    setStudents((prev) =>
      prev.map((s) =>
        s.id === student.id
          ? {
              ...s,
              assignedSiteId: site.id,
              assignedSite: site.name,
              assignedProctorId: proctor.id,
            }
          : s
      )
    );

    const existing = rotationAssignments.find((a) => a.studentId === student.id);
    const resolvedStartDate = payload.startDate || existing?.startDate || '2026-11-02';
    const resolvedEndDate = payload.endDate || existing?.endDate || '2026-12-18';
    if (existing) {
      setRotationAssignments((prev) =>
        prev.map((a) =>
          a.studentId === student.id
            ? {
                ...a,
                proctorId: proctor.id,
                proctorName: proctor.name,
                siteId: site.id,
                siteName: site.name,
                assignedDays: payload.assignedDays,
                shiftStart: payload.shiftStart,
                shiftEnd: payload.shiftEnd,
                startDate: resolvedStartDate,
                endDate: resolvedEndDate,
                active: true,
              }
            : a
        )
      );
    } else {
      const created: SiteRotationAssignment = {
        id: `ROT-${201 + rotationAssignments.length}`,
        studentId: student.id,
        studentName: student.name,
        cohort: student.cohort,
        proctorId: proctor.id,
        proctorName: proctor.name,
        siteId: site.id,
        siteName: site.name,
        assignedDays: payload.assignedDays,
        shiftStart: payload.shiftStart,
        shiftEnd: payload.shiftEnd,
        startDate: resolvedStartDate,
        endDate: resolvedEndDate,
        active: true,
      };
      setRotationAssignments((prev) => [created, ...prev]);
    }

    const autoAssigned = ensureEndOfRotationSurvey(student, site, resolvedEndDate);
    const radiusFt = site.geofenceRadiusFeet ?? metersToFeet(site.geofenceRadiusMeters);

    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_ROTATION_ASSIGNED',
      `${student.name} (${student.id}) → ${site.name}`,
      `Lead Proctor: ${proctor.name} | Dates: ${resolvedStartDate} → ${resolvedEndDate} | Days: ${payload.assignedDays.join(', ')} | Shift: ${payload.shiftStart}–${payload.shiftEnd} | Geofence: ${radiusFt} ft.${
        autoAssigned ? ' | Auto-assigned End-of-Site Survey.' : ''
      }`
    );
    triggerToast(
      `Saved rotation for ${student.name} at ${site.name} (${resolvedStartDate} → ${resolvedEndDate}).${
        autoAssigned ? ' End-of-site survey auto-assigned.' : ''
      }`
    );
  };

  const handleRemoveRotationAssignment = (assignmentId: string) => {
    if (!currentUser) return;
    const target = rotationAssignments.find((a) => a.id === assignmentId);
    if (!target) return;
    setRotationAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_ROTATION_REMOVED',
      `${target.studentName} (${target.siteName})`,
      `Removed clinical rotation schedule (${target.assignedDays.join(', ')} · ${target.shiftStart}–${target.shiftEnd}).`
    );
    triggerToast(`Removed clinical rotation for ${target.studentName}.`);
  };

  const handleGeofenceCheckIn = async () => {
    if (!currentUser) return;
    const assignment = rotationAssignments.find(
      (a) => a.studentId === activeStudentId && a.active
    );
    const fallbackSite =
      isAdminAccount
        ? clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT') || clinicalSites[0]
        : undefined;
    const site = clinicalSites.find((s) => s.id === assignment?.siteId) || fallbackSite;
    if (!site || (!assignment && !isAdminAccount)) {
      triggerToast('No active clinical site rotation is assigned for check-in.', 'error');
      return;
    }

    const effectiveAssignment = assignment || {
      id: `ROT-ADMIN-ACT-${Date.now()}`,
      studentId: activeStudentId,
      studentName: activeStudentName,
      cohort: activeStudentCohort,
      proctorId: activeStudentProctorId,
      proctorName:
        proctors.find((p) => p.id === activeStudentProctorId)?.name || 'Assigned Proctor',
      shiftStart: '07:30',
      shiftEnd: '15:30',
    };

    try {
      const coords = await resolveGpsPosition(site, gpsSimMode);
      const distanceMeters = calculateHaversineMeters(coords.lat, coords.lng, site.lat, site.lng);
      const isOnsite = distanceMeters <= site.geofenceRadiusMeters;
      const checkInTime = getCurrentHHMM();
      const todayIso = new Date().toISOString().slice(0, 10);
      const dayOfWeek = getWeekdayFromDate();
      const flags = evaluateAttendanceFlags({
        scheduledStart: effectiveAssignment.shiftStart,
        scheduledEnd: effectiveAssignment.shiftEnd,
        checkInTime,
        checkOutTime: null,
        checkInDistanceMeters: distanceMeters,
        geofenceRadiusMeters: site.geofenceRadiusMeters,
        status: 'Active',
      });

      const newShift: ShiftAttendanceRecord = {
        id: `ATT-${501 + attendanceRecords.length}`,
        assignmentId: effectiveAssignment.id,
        studentId: effectiveAssignment.studentId,
        studentName: effectiveAssignment.studentName,
        cohort: effectiveAssignment.cohort,
        proctorId: effectiveAssignment.proctorId,
        proctorName: effectiveAssignment.proctorName,
        siteId: site.id,
        siteName: site.name,
        date: todayIso,
        dayOfWeek,
        scheduledStart: effectiveAssignment.shiftStart,
        scheduledEnd: effectiveAssignment.shiftEnd,
        checkInTime,
        checkOutTime: null,
        checkInLat: coords.lat,
        checkInLng: coords.lng,
        checkInDistanceMeters: distanceMeters,
        checkOutDistanceMeters: null,
        gpsStatus: isOnsite ? 'Verified Onsite' : 'Out of Bounds',
        gpsSource: coords.source,
        flags,
        status: 'Active',
        proctorVerified: false,
        proctorVerifiedBy: '',
        proctorVerifiedAt: '',
      };

      setAttendanceRecords((prev) => [newShift, ...prev]);
      // Active Check-In Site Lock: automatically lock exam/case site selector to checked-in site
      setSelectedSiteId(site.id);
      appendAudit(
        currentUser.name,
        'Student',
        'GEOFENCE_SHIFT_CHECK_IN',
        `${newShift.id} · ${site.name}`,
        `Checked in at ${checkInTime} (${coords.source}) | Distance: ${formatDistanceLabel(
          distanceMeters
        )} (Radius ${site.geofenceRadiusMeters}m) | GPS: ${newShift.gpsStatus}${
          flags.length > 0 ? ` | Flags: ${flags.join(', ')}` : ' | Punctuality: On-Time'
        }`
      );

      if (!isOnsite) {
        triggerToast(
          `Checked in Out of Bounds (${formatDistanceLabel(distanceMeters)} away). Offsite GPS flag logged.`,
          'error'
        );
      } else {
        triggerToast(
          `Geofence Check-In Verified Onsite (${formatDistanceLabel(distanceMeters)}) at ${site.name}.`
        );
      }
    } catch (err) {
      triggerToast(
        err instanceof Error ? err.message : 'Unable to acquire GPS location for check-in.',
        'error'
      );
    }
  };

  const handleGeofenceCheckOut = async (shiftId: string) => {
    if (!currentUser) return;
    const shift = attendanceRecords.find((r) => r.id === shiftId);
    const site = clinicalSites.find((s) => s.id === shift?.siteId);
    if (!shift || !site) return;

    try {
      const coords = await resolveGpsPosition(site, gpsSimMode);
      const checkOutDistanceMeters = calculateHaversineMeters(
        coords.lat,
        coords.lng,
        site.lat,
        site.lng
      );
      const checkOutTime = getCurrentHHMM();
      const updatedFlags = evaluateAttendanceFlags({
        scheduledStart: shift.scheduledStart,
        scheduledEnd: shift.scheduledEnd,
        checkInTime: shift.checkInTime,
        checkOutTime,
        checkInDistanceMeters: shift.checkInDistanceMeters,
        geofenceRadiusMeters: site.geofenceRadiusMeters,
        status: 'Completed',
      });

      setAttendanceRecords((prev) =>
        prev.map((r) =>
          r.id === shiftId
            ? {
                ...r,
                checkOutTime,
                checkOutDistanceMeters,
                flags: updatedFlags,
                status: 'Completed',
              }
            : r
        )
      );

      appendAudit(
        currentUser.name,
        'Student',
        'GEOFENCE_SHIFT_CHECK_OUT',
        `${shift.id} · ${site.name}`,
        `Checked out at ${checkOutTime} (${coords.source}, ${formatDistanceLabel(
          checkOutDistanceMeters
        )})${
          updatedFlags.length > 0
            ? ` | Flags: ${updatedFlags.join(', ')}`
            : ' | Completed On-Time'
        }`
      );

      triggerToast(
        updatedFlags.some((f) => f.includes('Left Early'))
          ? `Shift checked out at ${checkOutTime}. Early departure flag recorded for Proctor review.`
          : `Shift checked out at ${checkOutTime} and queued for Proctor verification.`
      );
    } catch (err) {
      triggerToast(
        err instanceof Error ? err.message : 'Unable to acquire GPS location for check-out.',
        'error'
      );
    }
  };

  const handleProctorVerifyShift = (recordId: string, delegatedCoveringTechId?: string) => {
    if (!currentUser) return;
    const target = attendanceRecords.find((r) => r.id === recordId);
    if (!target) return;
    const verifiedAt = new Date().toLocaleString() + ' EST';
    const coveringTech = delegatedCoveringTechId
      ? siteStaffTechs.find(
          (t) =>
            t.id === delegatedCoveringTechId &&
            (t.siteId === target.siteId || (t.siteIds || []).includes(target.siteId))
        )
      : undefined;

    setAttendanceRecords((prev) =>
      prev.map((r) =>
        r.id === recordId
          ? {
              ...r,
              proctorVerified: true,
              proctorVerifiedBy: coveringTech
                ? `${coveringTech.name}, ${coveringTech.credentials} (Covering for ${currentUser.name})`
                : currentUser.name,
              proctorVerifiedAt: verifiedAt,
              coveringTechId: coveringTech?.id,
              coveringTechName: coveringTech
                ? `${coveringTech.name}, ${coveringTech.credentials}`
                : undefined,
            }
          : r
      )
    );

    if (coveringTech) {
      appendAudit(
        `${coveringTech.name}, ${coveringTech.credentials}`,
        'Covering Technologist',
        'COVERING_TECH_SHIFT_VERIFIED',
        `${target.id} · ${target.studentName} (${target.date})`,
        `Primary Proctor: ${currentUser.name} (${currentUser.id}) | Covering Technologist: ${coveringTech.name}, ${coveringTech.credentials} (${coveringTech.id}) at ${target.siteName} | In: ${
          target.checkInTime || '—'
        } / Out: ${target.checkOutTime || 'Active'} | GPS: ${target.gpsStatus} (${formatDistanceLabel(
          target.checkInDistanceMeters
        )})${target.flags.length > 0 ? ` | Flags Reviewed: ${target.flags.join(', ')}` : ' | On-Time'}`
      );
      triggerToast(
        `Shift verified for ${target.studentName} by Covering Tech ${coveringTech.name} (for ${currentUser.name}).`
      );
    } else {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'PROCTOR_SHIFT_ATTENDANCE_VERIFIED',
        `${target.id} · ${target.studentName} (${target.date})`,
        `Site: ${target.siteName} | In: ${target.checkInTime || '—'} / Out: ${
          target.checkOutTime || 'Active'
        } | GPS: ${target.gpsStatus} (${formatDistanceLabel(target.checkInDistanceMeters)})${
          target.flags.length > 0 ? ` | Flags Reviewed: ${target.flags.join(', ')}` : ' | On-Time'
        }`
      );
      triggerToast(`Shift attendance verified & signed for ${target.studentName} (${target.date}).`);
    }
  };

  // Batch Shift Verification for Clean, Geofence-Verified On-Time Shifts
  const handleBatchVerifyShifts = (recordIds: string[], delegatedCoveringTechId?: string) => {
    if (!currentUser || recordIds.length === 0) return;
    const eligibleRecords = attendanceRecords.filter(
      (r) => recordIds.includes(r.id) && isCleanOnTimeShiftForBatch(r)
    );
    if (eligibleRecords.length === 0) {
      triggerToast(
        'No clean on-time geofenced shifts selected. Flagged shifts require individual review.',
        'error'
      );
      return;
    }

    const eligibleIdSet = new Set(eligibleRecords.map((r) => r.id));
    const verifiedAt = new Date().toLocaleString() + ' EST';
    const coveringTech = delegatedCoveringTechId
      ? siteStaffTechs.find((t) => t.id === delegatedCoveringTechId)
      : undefined;

    setAttendanceRecords((prev) =>
      prev.map((r) => {
        if (!eligibleIdSet.has(r.id)) return r;
        const matchedCover =
          coveringTech && coveringTech.siteId === r.siteId ? coveringTech : undefined;
        return {
          ...r,
          proctorVerified: true,
          proctorVerifiedBy: matchedCover
            ? `${matchedCover.name}, ${matchedCover.credentials} (Covering for ${currentUser.name})`
            : currentUser.name,
          proctorVerifiedAt: verifiedAt,
          coveringTechId: matchedCover?.id,
          coveringTechName: matchedCover
            ? `${matchedCover.name}, ${matchedCover.credentials}`
            : undefined,
        };
      })
    );

    const summaryIds = eligibleRecords.map((r) => `${r.id} (${r.studentName})`).join(', ');
    if (coveringTech) {
      appendAudit(
        `${coveringTech.name}, ${coveringTech.credentials}`,
        'Covering Technologist',
        'COVERING_TECH_BATCH_SHIFT_VERIFIED',
        `${eligibleRecords.length} On-Time Shift(s)`,
        `Primary Proctor: ${currentUser.name} (${currentUser.id}) | Covering Technologist: ${coveringTech.name}, ${coveringTech.credentials} (${coveringTech.id}) | Batch-verified clean geofenced shifts: ${summaryIds}`
      );
    } else {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'PROCTOR_BATCH_SHIFT_VERIFIED',
        `${eligibleRecords.length} On-Time Shift(s)`,
        `Batch-verified clean geofence-confirmed on-time shifts: ${summaryIds}`
      );
    }

    triggerToast(
      `Batch verified ${eligibleRecords.length} clean on-time shift${
        eligibleRecords.length === 1 ? '' : 's'
      }${coveringTech ? ` via Covering Tech ${coveringTech.name}` : ''}.`
    );
  };

  // Faculty (Admins & Clinical Instructors): 3-Tier Anatomy Approval Gate (Program Default -> Cohort -> Student)
  const handleToggleLabRegion = (region: string, studentId?: string, cohortName?: string) => {
    if (!currentUser) return;
    const isFacultyActor =
      isAdminAccount ||
      currentUser.role === 'Admin' ||
      currentUser.clinicalRole === 'CLINICAL_INSTRUCTOR';
    if (!isFacultyActor) {
      triggerToast('Only Admins and Clinical Instructors can modify Faculty Anatomy Approvals.', 'error');
      return;
    }

    if (studentId) {
      const targetStudent = students.find((s) => s.id === studentId);
      const effectiveMap = resolveEffectiveLabClearedRegions({
        programDefaults: labClearedRegions,
        cohortOverrides: cohortLabOverrides,
        studentOverrides: studentLabOverrides,
        studentId,
        cohort: targetStudent?.cohort,
      });
      const nextVal = effectiveMap[region] === false;

      setStudentLabOverrides((prev) => ({
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          [region]: nextVal,
        },
      }));

      appendAudit(
        currentUser.name,
        currentUser.role,
        'STUDENT_ANATOMY_APPROVAL_OVERRIDE',
        `${targetStudent?.name || studentId} · ${region}`,
        `Faculty set individual student anatomy approval to ${
          nextVal ? 'Approved (Competencies Open)' : 'Practice Cases Only'
        }.`
      );
      triggerToast(
        `${targetStudent?.shortName || studentId} · ${region} set to ${
          nextVal ? 'Faculty Approved' : 'Practice Cases Only'
        }.`
      );
      return;
    }

    if (cohortName) {
      const currentCohortVal = cohortLabOverrides[cohortName]?.[region];
      const currentVal =
        currentCohortVal !== undefined ? currentCohortVal : labClearedRegions[region] !== false;
      const nextVal = !currentVal;

      setCohortLabOverrides((prev) => ({
        ...prev,
        [cohortName]: {
          ...(prev[cohortName] || {}),
          [region]: nextVal,
        },
      }));

      appendAudit(
        currentUser.name,
        currentUser.role,
        'COHORT_ANATOMY_APPROVAL_UPDATED',
        `${cohortName} · ${region}`,
        `Faculty set cohort anatomy approval to ${
          nextVal ? 'Approved (Competencies Open)' : 'Practice Cases Only'
        }.`
      );
      triggerToast(
        `${cohortName} · ${region} set to ${
          nextVal ? 'Faculty Approved' : 'Practice Cases Only'
        }.`
      );
      return;
    }

    const currentlyCleared = labClearedRegions[region] !== false;
    const nextCleared = !currentlyCleared;
    setLabClearedRegions((prev) => ({ ...prev, [region]: nextCleared }));
    appendAudit(
      currentUser.name,
      currentUser.role,
      'FACULTY_ANATOMY_DEFAULT_UPDATED',
      `${region} Procedures (Program Default)`,
      `Program default anatomy gate changed to ${
        nextCleared ? 'Approved (Competencies Open)' : 'Practice Cases Only'
      }.`
    );
    triggerToast(
      `${region} Program Default set to ${
        nextCleared ? 'Faculty Approved' : 'Practice Cases Only'
      }.`
    );
  };

  const handleResetCohortLabOverrides = (cohortName: string) => {
    if (!currentUser) return;
    setCohortLabOverrides((prev) => {
      const copy = { ...prev };
      delete copy[cohortName];
      return copy;
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'COHORT_ANATOMY_OVERRIDES_RESET',
      cohortName,
      'Cleared cohort-level anatomy overrides; restored Program Default approvals.'
    );
    triggerToast(`Restored Program Default anatomy approvals for ${cohortName}.`);
  };

  const handleResetStudentLabOverrides = (studentId: string) => {
    if (!currentUser) return;
    const targetStudent = students.find((s) => s.id === studentId);
    setStudentLabOverrides((prev) => {
      const copy = { ...prev };
      delete copy[studentId];
      return copy;
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_LAB_OVERRIDES_RESET',
      `${targetStudent?.name || studentId}`,
      'Cleared individual student lab readiness overrides; restored inherited Cohort/Program approval.'
    );
    triggerToast(
      `Restored inherited anatomy approvals for ${targetStudent?.shortName || studentId}.`
    );
  };

  // Faculty-Signed Auditable Override for Pre-Comp Practice Case Prerequisite
  const handleCreatePracticeOverride = (payload: {
    studentId: string;
    procedureId: string;
    reason: string;
  }) => {
    if (!currentUser) return;
    const isFacultyActor =
      isAdminAccount ||
      currentUser.role === 'Admin' ||
      currentUser.clinicalRole === 'CLINICAL_INSTRUCTOR';
    if (!isFacultyActor) {
      triggerToast('Only Admins and Clinical Instructors can issue Faculty Overrides.', 'error');
      return;
    }
    const targetStudent = students.find((s) => s.id === payload.studentId);
    const version = targetStudent?.arrtStandardVersion || '2027';
    const exam = getExamsForStandard(version).find((e) => e.id === payload.procedureId);
    if (!targetStudent || !exam) return;

    const requiredCount = getRequiredPracticeCaseCount(exam, version);
    const verifiedCountAtOverride = practiceCases.filter(
      (c) =>
        c.studentId === targetStudent.id &&
        (c.procedureId === exam.id || c.examPerformed === exam.name) &&
        (c.verified === true || c.verificationStatus === 'Verified')
    ).length;

    const overrideRec: PracticeGateOverride = {
      id: `OVRD-${Date.now().toString().slice(-6)}`,
      studentId: targetStudent.id,
      studentName: targetStudent.name,
      procedureId: exam.id,
      procedureName: exam.name,
      requiredCount,
      verifiedCountAtOverride,
      reason: payload.reason,
      signedByName: currentUser.name,
      signedByRole:
        currentUser.clinicalRole === 'CLINICAL_INSTRUCTOR' && currentUser.role !== 'Admin'
          ? 'CLINICAL_INSTRUCTOR'
          : 'ADMIN',
      signedById: currentUser.id,
      signedAt: new Date().toLocaleString() + ' EST',
    };

    setPracticeGateOverrides((prev) => [
      overrideRec,
      ...prev.filter(
        (ov) => !(ov.studentId === overrideRec.studentId && ov.procedureId === overrideRec.procedureId)
      ),
    ]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'FACULTY_PRACTICE_GATE_OVERRIDE',
      `${targetStudent.name} · ${exam.name} (${overrideRec.id})`,
      `Signed override (${verifiedCountAtOverride}/${requiredCount} verified) | Justification: ${payload.reason}`
    );
    triggerToast(`Signed Faculty Override recorded for ${targetStudent.name} · ${exam.name}.`);
  };

  // Proctor / Site Staff Tech / Clinical Instructor / Admin: Verify Student Practice Case
  const handleVerifyPracticeCase = (practiceCaseId: string) => {
    if (!currentUser) return;
    const target = practiceCases.find((p) => p.id === practiceCaseId);
    if (!target) return;
    const verifiedAt = new Date().toLocaleString() + ' EST';
    setPracticeCases((prev) =>
      prev.map((pc) =>
        pc.id === practiceCaseId
          ? {
              ...pc,
              verified: true,
              verificationStatus: 'Verified',
              verifiedBy: currentUser.name,
              verifiedByRole: currentUser.clinicalRole || currentUser.role,
              verifiedAt,
            }
          : pc
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'PRACTICE_CASE_VERIFIED',
      `${target.id} (${target.examPerformed})`,
      `Verified practice case for ${target.studentName} at ${target.siteName} (counts toward 3/2 pre-comp prerequisite).`
    );
    triggerToast(`Verified practice case "${target.examPerformed}" for ${target.studentName}.`);
  };

  const handleCredentialUploaded = (record: StudentCredentialRecord) => {
    setStudentCredentials((prev) => [record, ...prev.filter((c) => c.id !== record.id)]);
    if (currentUser) {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'STUDENT_CREDENTIAL_UPLOADED',
        `${record.id} (${record.title})`,
        `Category: ${record.category} | File: ${record.fileName} | Status: ${record.status}`
      );
    }
  };

  const handleCredentialUpdated = (updated: StudentCredentialRecord) => {
    setStudentCredentials((prev) => [updated, ...prev.filter((c) => c.id !== updated.id)]);
    if (currentUser) {
      appendAudit(
        currentUser.name,
        currentUser.role,
        updated.status === 'APPROVED'
          ? 'STUDENT_CREDENTIAL_APPROVED_LOCKED'
          : 'STUDENT_CREDENTIAL_REVIEWED',
        `${updated.id} (${updated.title})`,
        `Student: ${updated.studentName} | Status: ${updated.status} | Notes: ${
          updated.facultyNotes || 'None'
        }`
      );
    }
  };

  const handleCredentialDeleted = (credId: string) => {
    const existing = studentCredentials.find((c) => c.id === credId);
    setStudentCredentials((prev) => prev.filter((c) => c.id !== credId));
    if (currentUser && existing) {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'STUDENT_CREDENTIAL_DELETED',
        `${credId} (${existing.title})`,
        `Deleted unapproved compliance upload for ${existing.studentName}.`
      );
    }
  };

  // Student: Submit Make-Up Shift Request for Missed or Left-Early Attendance Flag
  const handleRequestMakeUpShift = (payload: {
    sourceShiftId: string;
    proposedDate: string;
    proposedSiteId: string;
    proposedShiftStart: string;
    proposedShiftEnd: string;
    reason: string;
  }) => {
    if (!currentUser) return;
    const sourceShift = attendanceRecords.find((r) => r.id === payload.sourceShiftId);
    const site = clinicalSites.find((s) => s.id === payload.proposedSiteId) || clinicalSites[0];
    if (!sourceShift || !site) {
      triggerToast('Select a valid flagged shift and clinical site for make-up scheduling.', 'error');
      return;
    }

    const deficitHours = calculateShiftDeficitHours(sourceShift);
    const sourceFlag =
      sourceShift.flags.find(
        (f) => f.includes('Missed Assigned Day') || f.includes('Left Early')
      ) ||
      sourceShift.flags[0] ||
      'Attendance Deficit';

    const newRequest: MakeUpShiftRequest = {
      id: `MKP-${301 + makeUpRequests.length}`,
      studentId: activeStudentId,
      studentName: activeStudentName,
      cohort: activeStudentCohort,
      proctorId: sourceShift.proctorId || activeStudentProctorId,
      sourceShiftId: sourceShift.id,
      sourceDate: sourceShift.date,
      sourceFlag,
      deficitHours: Number(deficitHours.toFixed(1)),
      proposedDate: payload.proposedDate,
      proposedSiteId: site.id,
      proposedSiteName: site.name,
      proposedShiftStart: payload.proposedShiftStart,
      proposedShiftEnd: payload.proposedShiftEnd,
      reason: payload.reason.trim() || `Make-up hours for ${sourceFlag} on ${sourceShift.date}.`,
      status: 'Pending Approval',
      submittedAt: new Date().toLocaleString() + ' EST',
      reviewedBy: '',
      reviewedAt: '',
    };

    setMakeUpRequests((prev) => [newRequest, ...prev]);
    appendAudit(
      currentUser.name,
      'Student',
      'MAKEUP_SHIFT_REQUESTED',
      `${newRequest.id} · ${site.name} (${payload.proposedDate})`,
      `Recovering ${newRequest.deficitHours}h deficit from ${sourceShift.id} (${sourceFlag}) | Proposed: ${payload.proposedDate} ${payload.proposedShiftStart}–${payload.proposedShiftEnd} at ${site.name}.`
    );
    triggerToast(
      `Make-Up Shift Request ${newRequest.id} submitted for ${payload.proposedDate} at ${site.name}.`
    );
  };

  // Proctor / Admin: Approve or Decline Student Make-Up Shift Request
  const handleReviewMakeUpShift = (requestId: string, decision: 'Approved' | 'Declined') => {
    if (!currentUser) return;
    const target = makeUpRequests.find((m) => m.id === requestId);
    if (!target) return;
    const reviewedAt = new Date().toLocaleString() + ' EST';

    setMakeUpRequests((prev) =>
      prev.map((m) =>
        m.id === requestId
          ? {
              ...m,
              status: decision,
              reviewedBy: currentUser.name,
              reviewedAt,
            }
          : m
      )
    );

    appendAudit(
      currentUser.name,
      currentUser.role,
      decision === 'Approved' ? 'MAKEUP_SHIFT_APPROVED' : 'MAKEUP_SHIFT_DECLINED',
      `${target.id} · ${target.studentName} (${target.proposedDate})`,
      `${decision} make-up shift at ${target.proposedSiteName} (${target.proposedShiftStart}–${target.proposedShiftEnd}) for ${target.deficitHours}h deficit (${target.sourceFlag}).`
    );
    triggerToast(
      `Make-up shift ${target.id} for ${target.studentName} marked ${decision}.`,
      decision === 'Approved' ? 'success' : 'error'
    );
  };

  const handleAuditReportGenerated = (reportTitle: string, scopeSummary: string) => {
    if (!currentUser) return;
    appendAudit(
      currentUser.name,
      currentUser.role,
      'PDF_REPORT_GENERATED',
      reportTitle,
      `Generated printable compliance report (${scopeSummary}).`
    );
    triggerToast(`Prepared "${reportTitle}" for print / PDF export.`);
  };

  // Bedside QR Fast-Pass Proctor PIN Sign-Off
  const handleQrFastPassVerify = (logId: string, token: string, pin: string): boolean => {
    if (pin.trim() !== LEAD_PROCTOR_FASTPASS_PIN) {
      return false;
    }
    const target = logs.find((l) => l.id === logId);
    if (!target) return false;
    const verifiedAt = new Date().toLocaleString() + ' EST';
    const leadProctorName = 'Marcus Vance, BSRS, R.T.(R)(CT)';

    setLogs((prev) =>
      prev.map((item) =>
        item.id === logId
          ? {
              ...item,
              status: 'Verified',
              proctorId: 'PRC-109',
              proctorName: leadProctorName,
              competencyLevel: '4 - Independent & Consistent (Bedside QR Fast-Pass)',
              proctorNotes: `Verified bedside via QR Fast-Pass token ${token} with Lead Proctor PIN.`,
              proctorAttested: true,
              proctorAttestTime: verifiedAt,
              isNewNotification: false,
            }
          : item
      )
    );

    appendAudit(
      leadProctorName,
      'Proctor',
      'QR_FASTPASS_SIGN_OFF',
      `${target.id} (${target.procedureName})`,
      `Bedside QR Fast-Pass verified with token ${token} & Lead Proctor PIN for ${target.studentName} at ${target.siteName}. Record LOCKED.`
    );
    triggerToast(`Bedside QR Fast-Pass verified & locked ${target.procedureName} (${token}).`);
    return true;
  };

  // Student Practice / Assisted Clinical Case Log (Starts Pending Verification; Proctor/Tech/Faculty verifies for 3/2 gate)
  const handleAddPracticeCase = (payload: {
    procedureId?: string;
    examPerformed: string;
    region: string;
    siteName: string;
    date: string;
    studentRole: PracticeCaseRole;
    learningTakeaways: string;
  }) => {
    if (!currentUser) return;
    const matchedProc =
      RADIOLOGY_EXAMS.find((e) => e.id === payload.procedureId) ||
      RADIOLOGY_EXAMS.find(
        (e) => e.name.toLowerCase() === payload.examPerformed.trim().toLowerCase()
      );
    const entry: PracticeCaseEntry = {
      id: `PRAC-${200 + practiceCases.length + 1}`,
      studentId: activeStudentId,
      studentName: activeStudentName,
      procedureId: payload.procedureId || matchedProc?.id,
      examPerformed: payload.examPerformed,
      region: payload.region,
      siteName: payload.siteName,
      date: payload.date,
      studentRole: payload.studentRole,
      learningTakeaways: payload.learningTakeaways,
      verified: false,
      verificationStatus: 'Pending Verification',
    };
    setPracticeCases((prev) => [entry, ...prev]);
    appendAudit(
      currentUser.name,
      'Student',
      'PRACTICE_CASE_LOGGED',
      `${entry.id} (${entry.examPerformed})`,
      `Role: ${entry.studentRole} | Site: ${entry.siteName} | Date: ${entry.date} | Status: Pending Proctor Verification`
    );
    triggerToast(
      `Practice case "${entry.examPerformed}" logged (awaiting Proctor/Tech verification toward pre-comp prerequisite).`
    );
  };

  // Student Radiation Dosimetry (TLD / Luxel Badge) & Automatic ALARA Level I Flag
  const handleAddDosimetryReading = (payload: {
    quarter: string;
    badgeSerial: string;
    recordedDate: string;
    deepMrem: number;
    lensMrem: number;
    shallowMrem: number;
    siteName: string;
  }) => {
    if (!currentUser) return;
    const alaraLevel1Flag = payload.deepMrem >= ALARA_LEVEL_1_THRESHOLD_MREM;
    const entry: DosimetryReading = {
      id: `TLD-${300 + dosimetryReadings.length + 1}`,
      studentId: activeStudentId,
      studentName: activeStudentName,
      cohort: activeStudentCohort,
      ...payload,
      alaraLevel1Flag,
    };
    setDosimetryReadings((prev) => [entry, ...prev]);

    if (alaraLevel1Flag) {
      appendAudit(
        currentUser.name,
        'Student',
        'ALARA_LEVEL_1_NOTICE',
        `${entry.id} (${entry.quarter} · ${entry.deepMrem} mrem)`,
        `ALARA Level I Alert (>125 mrem): Quarterly deep dose of ${entry.deepMrem} mrem (Lens ${entry.lensMrem}, Shallow ${entry.shallowMrem}) on badge ${entry.badgeSerial} at ${entry.siteName}. Surfaced to Admin Oversight.`
      );
      triggerToast(
        `ALARA Level I Alert (>125 mrem): ${entry.deepMrem} mrem recorded for ${entry.quarter}. Admin & RSO notified.`,
        'error'
      );
    } else {
      appendAudit(
        currentUser.name,
        'Student',
        'DOSIMETRY_READING_LOGGED',
        `${entry.id} (${entry.quarter})`,
        `Badge ${entry.badgeSerial}: Deep ${entry.deepMrem} mrem, Lens ${entry.lensMrem} mrem, Shallow ${entry.shallowMrem} mrem (Within ALARA limits).`
      );
      triggerToast(`Quarterly Luxel dosimetry reading (${entry.quarter}) saved.`);
    }
  };

  // Student Clinical Onboarding & Immunization Wallet
  const handleAddOnboardingCredential = (payload: {
    category: OnboardingCredential['category'];
    title: string;
    providerOrSite: string;
    completedDate: string;
    expirationDate: string;
    credentialRef: string;
  }) => {
    if (!currentUser) return;
    const entry: OnboardingCredential = {
      id: `ONB-${400 + onboardingCredentials.length + 1}`,
      studentId: activeStudentId,
      ...payload,
    };
    setOnboardingCredentials((prev) => [entry, ...prev]);
    appendAudit(
      currentUser.name,
      'Student',
      'ONBOARDING_CREDENTIAL_SAVED',
      `${entry.id} (${entry.title})`,
      `Category: ${entry.category} | Provider/Site: ${entry.providerOrSite} | Expires: ${entry.expirationDate}`
    );
    triggerToast(`Onboarding credential "${entry.title}" saved to your compliance wallet.`);
  };

  // Admin Remediation Action Plans
  const handleCreateRemediationPlan = (payload: {
    studentId: string;
    triggerMetric: string;
    coachingSteps: string;
    targetCompletionDate: string;
  }) => {
    if (!currentUser) return;
    const student = students.find((s) => s.id === payload.studentId) || students[0];
    if (!student) return;
    const plan: RemediationPlan = {
      id: `REM-${100 + remediationPlans.length + 1}`,
      studentId: student.id,
      studentName: student.name,
      cohort: student.cohort,
      triggerMetric: payload.triggerMetric,
      coachingSteps: payload.coachingSteps,
      targetCompletionDate: payload.targetCompletionDate,
      status: 'Active',
      createdDate: '2026-12-06',
      createdBy: currentUser.name,
    };
    setRemediationPlans((prev) => [plan, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'REMEDIATION_PLAN_CREATED',
      `${plan.id} · ${student.name} (${student.id})`,
      `Trigger: ${plan.triggerMetric} | Target: ${plan.targetCompletionDate} | Coaching: "${plan.coachingSteps.slice(
        0,
        80
      )}"`
    );
    triggerToast(`Clinical Improvement Plan opened for ${student.name}.`);
  };

  const handleUpdateRemediationStatus = (planId: string, status: RemediationPlan['status']) => {
    if (!currentUser) return;
    const target = remediationPlans.find((p) => p.id === planId);
    if (!target) return;
    setRemediationPlans((prev) => prev.map((p) => (p.id === planId ? { ...p, status } : p)));
    appendAudit(
      currentUser.name,
      currentUser.role,
      'REMEDIATION_PLAN_UPDATED',
      `${target.id} · ${target.studentName}`,
      `Status changed from ${target.status} to ${status}.`
    );
    triggerToast(`Remediation plan ${target.id} marked as ${status}.`);
  };

  // Admin: Create Student (+ optional initial geofenced rotation assignment with date range)
  const handleCreateStudent = (payload: {
    name: string;
    email: string;
    cohort: string;
    standing: StudentProfile['standing'];
    assignedSiteId: string;
    assignedProctorId: string;
    createRotation: boolean;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate: string;
    endDate: string;
  }) => {
    if (!currentUser) return;
    const site = clinicalSites.find((s) => s.id === payload.assignedSiteId) || clinicalSites[0];
    const proctor = proctors.find((p) => p.id === payload.assignedProctorId) || proctors[0];
    if (!site || !proctor) {
      triggerToast('A valid clinical site and proctor are required to enroll a student.', 'error');
      return;
    }

    const nextNum = 4 + students.length + 1;
    const newStudent: StudentProfile = {
      id: `STU-2027-${String(nextNum).padStart(2, '0')}`,
      name: payload.name,
      email: payload.email,
      cohort: payload.cohort,
      assignedSiteId: site.id,
      assignedSite: site.name,
      assignedProctorId: proctor.id,
      standing: payload.standing,
    };

    setStudents((prev) => [newStudent, ...prev]);

    let autoSurveyed = false;
    if (payload.createRotation && payload.assignedDays.length > 0) {
      const newRotation: SiteRotationAssignment = {
        id: `ROT-${201 + rotationAssignments.length}`,
        studentId: newStudent.id,
        studentName: newStudent.name,
        cohort: newStudent.cohort,
        proctorId: proctor.id,
        proctorName: proctor.name,
        siteId: site.id,
        siteName: site.name,
        assignedDays: payload.assignedDays,
        shiftStart: payload.shiftStart,
        shiftEnd: payload.shiftEnd,
        startDate: payload.startDate,
        endDate: payload.endDate,
        active: true,
      };
      setRotationAssignments((prev) => [newRotation, ...prev]);
      autoSurveyed = ensureEndOfRotationSurvey(newStudent, site, payload.endDate);
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_CREATED',
      `${newStudent.name} (${newStudent.id})`,
      `Cohort: ${newStudent.cohort} | Standing: ${newStudent.standing} | Site: ${site.name} | Proctor: ${proctor.name}${
        payload.createRotation
          ? ` | Rotation: ${payload.startDate} → ${payload.endDate} · ${payload.assignedDays.join(', ')} (${payload.shiftStart}–${payload.shiftEnd})`
          : ''
      }${autoSurveyed ? ' | Auto-assigned End-of-Site Survey.' : ''}`
    );
    triggerToast(`Student ${newStudent.name} (${newStudent.id}) created and assigned to ${site.name}.`);
  };

  // Admin: Create Proctor (Staff Proctor multi-site OR Site Proctor single-site)
  const handleCreateProctor = (payload: {
    name: string;
    email: string;
    title: string;
    role: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds: string[];
    shift: string;
    assignStudentIds: string[];
  }) => {
    if (!currentUser) return;
    const isStaff = payload.role === 'STAFF_PROCTOR';
    const resolvedSiteIds = isStaff
      ? payload.assignedSiteIds.length > 0
        ? payload.assignedSiteIds
        : [payload.assignedSiteId || clinicalSites[0]?.id].filter(Boolean)
      : [payload.assignedSiteId || payload.assignedSiteIds[0] || clinicalSites[0]?.id].filter(
          Boolean
        );

    const primarySite =
      clinicalSites.find((s) => s.id === resolvedSiteIds[0]) || clinicalSites[0];
    if (!primarySite) {
      triggerToast('Select at least one valid clinical site for the new proctor.', 'error');
      return;
    }

    const assignedSiteLabel =
      resolvedSiteIds.length > 1
        ? resolvedSiteIds
            .map((id) => clinicalSites.find((s) => s.id === id)?.code || id)
            .join(', ')
        : primarySite.name;

    const newProctor: ProctorProfile = {
      id: `PRC-${109 + proctors.length + 1}`,
      name: payload.name,
      email: payload.email,
      title: payload.title,
      role: payload.role,
      assignedSiteId: primarySite.id,
      assignedSiteIds: resolvedSiteIds,
      assignedSite: assignedSiteLabel,
      shift: payload.shift,
    };

    setProctors((prev) => [newProctor, ...prev]);

    if (payload.assignStudentIds.length > 0) {
      setStudents((prev) =>
        prev.map((s) =>
          payload.assignStudentIds.includes(s.id)
            ? { ...s, assignedProctorId: newProctor.id }
            : s
        )
      );
      setRotationAssignments((prev) =>
        prev.map((r) =>
          payload.assignStudentIds.includes(r.studentId)
            ? { ...r, proctorId: newProctor.id, proctorName: newProctor.name }
            : r
        )
      );
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_CREATED',
      `${newProctor.name} (${newProctor.id})`,
      `Role: ${payload.role} | Title: ${newProctor.title} | Site(s): ${assignedSiteLabel} | Shift: ${newProctor.shift}${
        payload.assignStudentIds.length > 0
          ? ` | Assigned ${payload.assignStudentIds.length} Student(s): ${payload.assignStudentIds.join(', ')}`
          : ''
      }`
    );
    triggerToast(`Proctor ${newProctor.name} (${newProctor.id}) created (${assignedSiteLabel}).`);
  };

  // Admin: Create Clinical Site (Street Address + Geofence in Feet + Discrete Facility Type & Modalities)
  const handleCreateSite = (payload: {
    name: string;
    code: string;
    type: string;
    facilityType?: string;
    modalities?: string[];
    address: string;
    geofenceRadiusFeet: number;
    studentCapacity: number;
  }) => {
    if (!currentUser) return;
    const derivedCode =
      payload.code.trim().toUpperCase() ||
      payload.name
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 6)
        .toUpperCase() ||
      `SITE${clinicalSites.length + 1}`;
    const coords = resolveAddressToCoords(payload.address);
    const radiusFeet = Math.max(100, Math.round(payload.geofenceRadiusFeet || 800));
    const radiusMeters = feetToMeters(radiusFeet);
    const cleanFacilityType = payload.facilityType?.trim() || payload.type;
    const cleanModalities =
      payload.modalities && payload.modalities.length > 0
        ? payload.modalities
        : ['General Radiography'];

    const newSite: ClinicalSite = {
      id: `SITE-${derivedCode}-${clinicalSites.length + 1}`,
      code: derivedCode,
      name: payload.name.trim(),
      address: payload.address.trim(),
      type: payload.type || `${cleanFacilityType} · ${cleanModalities.join(', ')}`,
      facilityType: cleanFacilityType,
      modalities: cleanModalities,
      lat: coords.lat,
      lng: coords.lng,
      geofenceRadiusMeters: radiusMeters,
      geofenceRadiusFeet: radiusFeet,
      requiresSiteProctor: true,
      studentCapacity: Math.max(1, payload.studentCapacity || 4),
      tags: ['Inpatient'],
      competencyStrengths: cleanModalities,
      distanceMiles: 5.0,
      contractEnd: '2027-12-31',
      terminationNoticeDays: 60,
      terminationRules: 'Standard 60-day written notice prior to semester start.',
      studentRequirements: ['Current BLS / CPR', 'NYS Immunization Clearance', 'Hospital ID Badge'],
    };

    setClinicalSites((prev) => [newSite, ...prev]);

    appendAudit(
      currentUser.name,
      currentUser.role,
      'CLINICAL_SITE_CREATED',
      `${newSite.name} (${newSite.code})`,
      `Address: ${newSite.address} | Geofence: ${radiusFeet} ft | Student Cap: ${newSite.studentCapacity} | Facility Type: ${cleanFacilityType} | Modalities: ${cleanModalities.join(', ')}`
    );
    triggerToast(`Clinical site "${newSite.name}" (${newSite.code}) created (${radiusFeet} ft geofence).`);
  };

  // Helper: Create direct Firebase Auth Email/Password login in-app (no verification email sent)
  // via secondary FirebaseApp so the Admin stays logged in, and bind authUid immediately in Firestore.
  const provisionDirectTestLogin = (opts: {
    email: string;
    initialPassword?: string;
    displayName: string;
    role: 'Student' | 'Proctor' | 'Admin';
    clinicalRole: string;
    portalRecordId: string;
    cohort?: string;
    assignedSiteCode?: string;
    assignedSiteIds?: string[];
    onAuthUidCreated: (uid: string) => void;
  }) => {
    const pwd = opts.initialPassword?.trim();
    if (!pwd || !firebaseUser) return;
    const displayLogin = formatDisplayLogin(opts.email);
    void provisionDirectPasswordAuthAccount(opts.email, pwd, opts.displayName)
      .then(async (createdUid) => {
        opts.onAuthUidCreated(createdUid);
        await upsertProvisionedUserImmediate(firebaseUser.uid, {
          email: opts.email,
          displayName: opts.displayName,
          role: opts.role,
          clinicalRole: opts.clinicalRole,
          portalRecordId: opts.portalRecordId,
          cohort: opts.cohort,
          assignedSiteCode: opts.assignedSiteCode,
          assignedSiteIds: opts.assignedSiteIds,
          authUid: createdUid,
        });
        triggerToast(
          `Direct password login ready for ${opts.displayName} (${displayLogin}) — no verification email required.`
        );
      })
      .catch((err: unknown) => {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/email-already-in-use') {
          triggerToast(
            `${displayLogin} already has a password login. Use a different username or keep the existing password.`,
            'error'
          );
        } else {
          const msg = err instanceof Error ? err.message : 'Unable to create in-app password.';
          triggerToast(`Password provisioning note: ${msg}`, 'error');
        }
      });
  };

  // App Configuration → User Creation: Full Student, Multi-Site Proctor, Admin, Instructor, Site Staff Tech
  const handleCreateStudentFull = (payload: CreateStudentFullPayload) => {
    if (!currentUser) return;
    const isPending = payload.pendingAssignment || !payload.assignedSiteId || payload.assignedSiteId === 'SITE-UNASSIGNED';
    const site = isPending ? undefined : clinicalSites.find((s) => s.id === payload.assignedSiteId);
    const proctor = isPending ? undefined : proctors.find((p) => p.id === payload.assignedProctorId);

    const nextNum = 4 + students.length + 1;
    const newId = `STU-2027-${String(nextNum).padStart(2, '0')}`;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, newId);
    const newStudent: StudentProfile = {
      id: newId,
      isNumber: payload.isNumber,
      name: payload.name,
      firstName: payload.firstName,
      middleName: payload.middleName,
      lastName: payload.lastName,
      shortName: `${payload.firstName} ${payload.lastName[0]?.toUpperCase() || ''}.`.trim(),
      email: resolvedEmail,
      loginUsername: payload.loginUsername || undefined,
      phone: payload.phone,
      address: payload.address,
      cohort: payload.cohort,
      arrtStandardVersion: payload.arrtStandardVersion || '2027',
      pendingAssignment: isPending,
      assignedSiteId: site ? site.id : 'SITE-UNASSIGNED',
      assignedSite: site ? site.name : 'Pending Assignment',
      assignedProctorId: proctor ? proctor.id : '',
      standing: payload.standing,
    };

    setStudents((prev) => [newStudent, ...prev]);

    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: newStudent.name,
      role: 'Student',
      clinicalRole: 'STUDENT',
      portalRecordId: newStudent.id,
      cohort: newStudent.cohort,
      assignedSiteCode: newStudent.assignedSiteId,
      assignedSiteIds: [newStudent.assignedSiteId],
      onAuthUidCreated: (uid) => {
        setStudents((prev) => prev.map((s) => (s.id === newStudent.id ? { ...s, authUid: uid } : s)));
      },
    });

    if (!isPending && site && payload.createRotation && payload.assignedDays.length > 0) {
      const newRotation: SiteRotationAssignment = {
        id: `ROT-${201 + rotationAssignments.length}`,
        studentId: newStudent.id,
        studentName: newStudent.name,
        cohort: newStudent.cohort,
        proctorId: proctor?.id || '',
        proctorName: proctor?.name || '',
        siteId: site.id,
        siteName: site.name,
        assignedDays: payload.assignedDays,
        shiftStart: payload.shiftStart,
        shiftEnd: payload.shiftEnd,
        startDate: payload.startDate,
        endDate: payload.endDate,
        active: true,
      };
      setRotationAssignments((prev) => [newRotation, ...prev]);
      ensureEndOfRotationSurvey(newStudent, site, payload.endDate);
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_CREATED',
      `${newStudent.name} (${newStudent.id} / Student ID: ${payload.isNumber})`,
      `Phone: ${payload.phone} | Address: ${payload.address} | Site: ${newStudent.assignedSite}`
    );
    triggerToast(
      isPending
        ? `Student ${newStudent.name} (ID #${payload.isNumber}) created — Pending Assignment.`
        : `Student ${newStudent.name} (ID #${payload.isNumber}) created & scheduled at ${site?.name}.`
    );
  };

  const handleCreateProctorFull = (payload: CreateProctorFullPayload) => {
    if (!currentUser) return;
    const resolvedSiteIds =
      payload.assignedSiteIds.length > 0
        ? payload.assignedSiteIds
        : [clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT')?.id || ''].filter(Boolean);
    const primarySite = clinicalSites.find((s) => s.id === resolvedSiteIds[0]) || clinicalSites[0];
    if (!primarySite) {
      triggerToast('Select at least one clinical site for the proctor.', 'error');
      return;
    }

    const siteLabel =
      resolvedSiteIds.length > 1
        ? resolvedSiteIds
            .map((id) => clinicalSites.find((s) => s.id === id)?.code || id)
            .join(', ')
        : primarySite.name;

    const roleCode: ClinicalRoleCode =
      payload.proctorCategory === 'Internal Proctor' ? 'STAFF_PROCTOR' : 'SITE_PROCTOR';

    const newId = `PRC-${109 + proctors.length + 1}`;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, newId);
    const newProctor: ProctorProfile = {
      id: newId,
      name: payload.name,
      firstName: payload.firstName,
      middleName: payload.middleName,
      lastName: payload.lastName,
      shortName: `${payload.firstName} ${payload.lastName[0]?.toUpperCase() || ''}.`.trim(),
      email: resolvedEmail,
      loginUsername: payload.loginUsername || undefined,
      phone: payload.phone || undefined,
      proctorCategory: payload.proctorCategory,
      role: roleCode,
      title: payload.title,
      assignedSiteId: primarySite.id,
      assignedSiteIds: resolvedSiteIds,
      assignedSite: siteLabel,
      shift: payload.shift,
    };

    setProctors((prev) => [newProctor, ...prev]);
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: newProctor.name,
      role: 'Proctor',
      clinicalRole: roleCode,
      portalRecordId: newProctor.id,
      assignedSiteCode: primarySite.id,
      assignedSiteIds: resolvedSiteIds,
      onAuthUidCreated: (uid) => {
        setProctors((prev) => prev.map((p) => (p.id === newProctor.id ? { ...p, authUid: uid } : p)));
      },
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_CREATED',
      `${newProctor.name} (${newProctor.id})`,
      `Classification: ${payload.proctorCategory} (${roleCode}) | Site(s): ${siteLabel} | Shift: ${payload.shift}`
    );
    triggerToast(`${payload.proctorCategory} ${newProctor.name} created (${siteLabel}).`);
  };

  const handleCreateAdminUser = (payload: CreateAdminUserPayload) => {
    if (!currentUser) return;
    const newId = `ADM-${String(adminUsers.length + 1).padStart(3, '0')}`;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, newId);
    const created: AdminUserProfile = {
      id: newId,
      name: payload.name,
      firstName: payload.firstName,
      middleName: payload.middleName,
      lastName: payload.lastName,
      email: resolvedEmail,
      loginUsername: payload.loginUsername || undefined,
      phone: payload.phone || undefined,
      title: payload.title,
      department: payload.department,
      role: 'ADMIN',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setAdminUsers((prev) => [created, ...prev]);
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: created.name,
      role: 'Admin',
      clinicalRole: 'ADMIN',
      portalRecordId: created.id,
      cohort: 'Administration',
      assignedSiteCode: 'ALL',
      onAuthUidCreated: (uid) => {
        setAdminUsers((prev) => prev.map((a) => (a.id === created.id ? { ...a, authUid: uid } : a)));
      },
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'ADMIN_USER_CREATED',
      `${created.name} (${created.id})`,
      `Login: ${formatDisplayLogin(created.email)} | Title: ${created.title} | Dept: ${created.department}`
    );
    triggerToast(`Admin account "${created.name}" (${formatDisplayLogin(created.email)}) created.`);
  };

  const handleCreateClinicalInstructor = (payload: CreateClinicalInstructorPayload) => {
    if (!currentUser) return;
    const newId = `INS-${String(clinicalInstructors.length + 101)}`;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, newId);
    const created: ClinicalInstructorProfile = {
      id: newId,
      name: payload.name,
      firstName: payload.firstName,
      middleName: payload.middleName,
      lastName: payload.lastName,
      email: resolvedEmail,
      loginUsername: payload.loginUsername || undefined,
      phone: payload.phone || undefined,
      title: payload.title,
      department: payload.department,
      assignedCohorts: payload.assignedCohorts,
      role: 'CLINICAL_INSTRUCTOR',
      canReviewProgress: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setClinicalInstructors((prev) => [created, ...prev]);
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: created.name,
      role: 'Proctor',
      clinicalRole: 'CLINICAL_INSTRUCTOR',
      portalRecordId: created.id,
      cohort: created.assignedCohorts[0],
      onAuthUidCreated: (uid) => {
        setClinicalInstructors((prev) =>
          prev.map((ins) => (ins.id === created.id ? { ...ins, authUid: uid } : ins))
        );
      },
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'CLINICAL_INSTRUCTOR_CREATED',
      `${created.name} (${created.id})`,
      `Login: ${formatDisplayLogin(created.email)} | Progress Review Cohorts: ${created.assignedCohorts.join(', ')}`
    );
    triggerToast(`Clinical Instructor "${created.name}" created with student progress review access.`);
  };

  const handleCreateSiteStaffTech = (payload: CreateSiteStaffTechPayload) => {
    if (!currentUser) return;
    const siteIds =
      payload.siteIds.length > 0
        ? payload.siteIds
        : [clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT')?.id || ''].filter(Boolean);
    const primarySite = clinicalSites.find((s) => s.id === siteIds[0]);
    const siteLabel =
      siteIds.length > 1
        ? siteIds.map((id) => clinicalSites.find((s) => s.id === id)?.code || id).join(', ')
        : primarySite?.name || 'Assigned Clinical Site';

    const newId = `TECH-${Date.now().toString().slice(-4)}`;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : payload.loginUsername || payload.initialPassword
      ? buildSyntheticTestEmail(payload.loginUsername || payload.name, newId)
      : undefined;
    const created: CoveringTechnologist = {
      id: newId,
      name: payload.name,
      firstName: payload.firstName,
      middleName: payload.middleName,
      lastName: payload.lastName,
      email: resolvedEmail,
      loginUsername: payload.loginUsername || undefined,
      phone: payload.phone || undefined,
      credentials: payload.credentials,
      siteId: primarySite?.id || siteIds[0] || 'SITE-NYU',
      siteIds,
      siteName: siteLabel,
      role: payload.roleTitle,
      canSignOffStudies: true,
    };
    setSiteStaffTechs((prev) => [created, ...prev]);
    if (resolvedEmail) {
      provisionDirectTestLogin({
        email: resolvedEmail,
        initialPassword: payload.initialPassword,
        displayName: created.name,
        role: 'Proctor',
        clinicalRole: 'STAFF_TECH',
        portalRecordId: created.id,
        assignedSiteIds: siteIds,
        onAuthUidCreated: (uid) => {
          setSiteStaffTechs((prev) =>
            prev.map((t) => (t.id === created.id ? { ...t, authUid: uid } : t))
          );
        },
      });
    }
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_STAFF_TECH_CREATED',
      `${created.name}, ${created.credentials} (${created.id})`,
      `Authorized Backup Study Sign-Off Site(s): ${siteLabel}`
    );
    triggerToast(
      `Site Staff Tech "${created.name}" added for backup study sign-off at ${siteLabel}.`
    );
  };

  // App Configuration → User Creation: Edit, Archive (Historical Record), and Delete for All User Types
  const handleUpdateStudentFull = (payload: CreateStudentFullPayload & { id: string }) => {
    if (!currentUser) return;
    const isPending =
      payload.pendingAssignment || !payload.assignedSiteId || payload.assignedSiteId === 'SITE-UNASSIGNED';
    const site = isPending ? undefined : clinicalSites.find((s) => s.id === payload.assignedSiteId);
    const proctor = isPending ? undefined : proctors.find((p) => p.id === payload.assignedProctorId);

    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, payload.id);

    setStudents((prev) =>
      prev.map((s) =>
        s.id === payload.id
          ? {
              ...s,
              name: payload.name,
              firstName: payload.firstName,
              middleName: payload.middleName,
              lastName: payload.lastName,
              shortName: `${payload.firstName} ${payload.lastName[0]?.toUpperCase() || ''}.`.trim(),
              email: resolvedEmail,
              loginUsername: payload.loginUsername || s.loginUsername,
              isNumber: payload.isNumber,
              phone: payload.phone,
              address: payload.address,
              cohort: payload.cohort,
              arrtStandardVersion: payload.arrtStandardVersion || s.arrtStandardVersion || '2027',
              standing: payload.standing,
              pendingAssignment: isPending,
              assignedSiteId: site ? site.id : 'SITE-UNASSIGNED',
              assignedSite: site ? site.name : 'Pending Assignment',
              assignedProctorId: proctor ? proctor.id : '',
            }
          : s
      )
    );
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: payload.name,
      role: 'Student',
      clinicalRole: 'STUDENT',
      portalRecordId: payload.id,
      cohort: payload.cohort,
      assignedSiteCode: site ? site.id : 'SITE-UNASSIGNED',
      assignedSiteIds: [site ? site.id : 'SITE-UNASSIGNED'],
      onAuthUidCreated: (uid) => {
        setStudents((prev) => prev.map((s) => (s.id === payload.id ? { ...s, authUid: uid } : s)));
      },
    });

    if (isPending) {
      setRotationAssignments((prev) => prev.filter((r) => r.studentId !== payload.id));
    } else if (site && payload.createRotation && payload.assignedDays.length > 0) {
      setRotationAssignments((prev) => {
        const exists = prev.some((r) => r.studentId === payload.id);
        if (exists) {
          return prev.map((r) =>
            r.studentId === payload.id
              ? {
                  ...r,
                  studentName: payload.name,
                  cohort: payload.cohort,
                  proctorId: proctor?.id || '',
                  proctorName: proctor?.name || '',
                  siteId: site.id,
                  siteName: site.name,
                  assignedDays: payload.assignedDays,
                  shiftStart: payload.shiftStart,
                  shiftEnd: payload.shiftEnd,
                  startDate: payload.startDate,
                  endDate: payload.endDate,
                  active: true,
                }
              : r
          );
        }
        return [
          {
            id: `ROT-${201 + prev.length}`,
            studentId: payload.id,
            studentName: payload.name,
            cohort: payload.cohort,
            proctorId: proctor?.id || '',
            proctorName: proctor?.name || '',
            siteId: site.id,
            siteName: site.name,
            assignedDays: payload.assignedDays,
            shiftStart: payload.shiftStart,
            shiftEnd: payload.shiftEnd,
            startDate: payload.startDate,
            endDate: payload.endDate,
            active: true,
          },
          ...prev,
        ];
      });
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_UPDATED',
      `${payload.name} (${payload.id})`,
      `Student ID: ${payload.isNumber} | Site: ${site ? site.name : 'Pending Assignment'}`
    );
    triggerToast(`Updated student "${payload.name}".`);
  };

  const handleUpdateProctorFull = (payload: CreateProctorFullPayload & { id: string }) => {
    if (!currentUser) return;
    const resolvedSiteIds =
      payload.assignedSiteIds.length > 0
        ? payload.assignedSiteIds
        : [clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT')?.id || ''].filter(Boolean);
    const primarySite = clinicalSites.find((s) => s.id === resolvedSiteIds[0]) || clinicalSites[0];
    const siteLabel =
      resolvedSiteIds.length > 1
        ? resolvedSiteIds
            .map((id) => clinicalSites.find((s) => s.id === id)?.code || id)
            .join(', ')
        : primarySite?.name || 'Assigned Clinical Site';
    const roleCode: ClinicalRoleCode =
      payload.proctorCategory === 'Internal Proctor' ? 'STAFF_PROCTOR' : 'SITE_PROCTOR';

    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, payload.id);

    setProctors((prev) =>
      prev.map((p) =>
        p.id === payload.id
          ? {
              ...p,
              name: payload.name,
              firstName: payload.firstName,
              middleName: payload.middleName,
              lastName: payload.lastName,
              shortName: `${payload.firstName} ${payload.lastName[0]?.toUpperCase() || ''}.`.trim(),
              email: resolvedEmail,
              loginUsername: payload.loginUsername || p.loginUsername,
              phone: payload.phone || undefined,
              title: payload.title,
              proctorCategory: payload.proctorCategory,
              role: roleCode,
              assignedSiteId: primarySite?.id || p.assignedSiteId,
              assignedSiteIds: resolvedSiteIds,
              assignedSite: siteLabel,
              shift: payload.shift,
            }
          : p
      )
    );
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: payload.name,
      role: 'Proctor',
      clinicalRole: roleCode,
      portalRecordId: payload.id,
      assignedSiteCode: primarySite?.id,
      assignedSiteIds: resolvedSiteIds,
      onAuthUidCreated: (uid) => {
        setProctors((prev) => prev.map((p) => (p.id === payload.id ? { ...p, authUid: uid } : p)));
      },
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_UPDATED',
      `${payload.name} (${payload.id})`,
      `${payload.proctorCategory} | Site(s): ${siteLabel}`
    );
    triggerToast(`Updated proctor "${payload.name}".`);
  };

  const handleUpdateAdminUser = (payload: CreateAdminUserPayload & { id: string }) => {
    if (!currentUser) return;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, payload.id);
    setAdminUsers((prev) =>
      prev.map((a) =>
        a.id === payload.id
          ? {
              ...a,
              name: payload.name,
              firstName: payload.firstName,
              middleName: payload.middleName,
              lastName: payload.lastName,
              email: resolvedEmail,
              loginUsername: payload.loginUsername || a.loginUsername,
              phone: payload.phone || undefined,
              title: payload.title,
              department: payload.department,
            }
          : a
      )
    );
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: payload.name,
      role: 'Admin',
      clinicalRole: 'ADMIN',
      portalRecordId: payload.id,
      cohort: 'Administration',
      assignedSiteCode: 'ALL',
      onAuthUidCreated: (uid) => {
        setAdminUsers((prev) => prev.map((a) => (a.id === payload.id ? { ...a, authUid: uid } : a)));
      },
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'ADMIN_USER_UPDATED',
      `${payload.name} (${payload.id})`,
      formatDisplayLogin(resolvedEmail)
    );
    triggerToast(`Updated admin "${payload.name}".`);
  };

  const handleUpdateClinicalInstructor = (
    payload: CreateClinicalInstructorPayload & { id: string }
  ) => {
    if (!currentUser) return;
    const resolvedEmail = payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : buildSyntheticTestEmail(payload.loginUsername || payload.name, payload.id);
    setClinicalInstructors((prev) =>
      prev.map((ins) =>
        ins.id === payload.id
          ? {
              ...ins,
              name: payload.name,
              firstName: payload.firstName,
              middleName: payload.middleName,
              lastName: payload.lastName,
              email: resolvedEmail,
              loginUsername: payload.loginUsername || ins.loginUsername,
              phone: payload.phone || undefined,
              title: payload.title,
              department: payload.department,
              assignedCohorts: payload.assignedCohorts,
            }
          : ins
      )
    );
    provisionDirectTestLogin({
      email: resolvedEmail,
      initialPassword: payload.initialPassword,
      displayName: payload.name,
      role: 'Proctor',
      clinicalRole: 'CLINICAL_INSTRUCTOR',
      portalRecordId: payload.id,
      cohort: payload.assignedCohorts[0],
      onAuthUidCreated: (uid) => {
        setClinicalInstructors((prev) =>
          prev.map((ins) => (ins.id === payload.id ? { ...ins, authUid: uid } : ins))
        );
      },
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'CLINICAL_INSTRUCTOR_UPDATED',
      `${payload.name} (${payload.id})`,
      `Cohorts: ${payload.assignedCohorts.join(', ')}`
    );
    triggerToast(`Updated clinical instructor "${payload.name}".`);
  };

  const handleUpdateSiteStaffTech = (payload: CreateSiteStaffTechPayload & { id: string }) => {
    if (!currentUser) return;
    const siteIds = payload.siteIds.length > 0 ? payload.siteIds : ['SITE-NYU'];
    const primarySite = clinicalSites.find((s) => s.id === siteIds[0]);
    const siteLabel =
      siteIds.length > 1
        ? siteIds.map((id) => clinicalSites.find((s) => s.id === id)?.code || id).join(', ')
        : primarySite?.name || 'Assigned Clinical Site';

    setSiteStaffTechs((prev) =>
      prev.map((t) =>
        t.id === payload.id
          ? {
              ...t,
              name: payload.name,
              firstName: payload.firstName,
              middleName: payload.middleName,
              lastName: payload.lastName,
              email: payload.email || undefined,
              phone: payload.phone || undefined,
              credentials: payload.credentials,
              role: payload.roleTitle,
              siteId: primarySite?.id || siteIds[0],
              siteIds,
              siteName: siteLabel,
            }
          : t
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_STAFF_TECH_UPDATED',
      `${payload.name} (${payload.id})`,
      `Site(s): ${siteLabel}`
    );
    triggerToast(`Updated site staff tech "${payload.name}".`);
  };

  const handleToggleArchiveUser = (category: UserCreationCategory, id: string) => {
    if (!currentUser) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    let label = id;
    let nextArchived = true;

    if (category === 'student') {
      const target = students.find((s) => s.id === id);
      if (!target) return;
      label = target.name;
      nextArchived = !target.archived;
      setStudents((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, archived: nextArchived, archivedAt: nextArchived ? todayIso : undefined }
            : s
        )
      );
    } else if (category === 'proctor') {
      const target = proctors.find((p) => p.id === id);
      if (!target) return;
      label = target.name;
      nextArchived = !target.archived;
      setProctors((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, archived: nextArchived, archivedAt: nextArchived ? todayIso : undefined }
            : p
        )
      );
    } else if (category === 'admin') {
      const target = adminUsers.find((a) => a.id === id);
      if (!target) return;
      label = target.name;
      nextArchived = !target.archived;
      setAdminUsers((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, archived: nextArchived, archivedAt: nextArchived ? todayIso : undefined }
            : a
        )
      );
    } else if (category === 'instructor') {
      const target = clinicalInstructors.find((i) => i.id === id);
      if (!target) return;
      label = target.name;
      nextArchived = !target.archived;
      setClinicalInstructors((prev) =>
        prev.map((i) =>
          i.id === id
            ? { ...i, archived: nextArchived, archivedAt: nextArchived ? todayIso : undefined }
            : i
        )
      );
    } else {
      const target = siteStaffTechs.find((t) => t.id === id);
      if (!target) return;
      label = target.name;
      nextArchived = !target.archived;
      setSiteStaffTechs((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, archived: nextArchived, archivedAt: nextArchived ? todayIso : undefined }
            : t
        )
      );
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      nextArchived ? 'USER_MARKED_HISTORICAL' : 'USER_RESTORED_ACTIVE',
      `${label} (${id})`,
      `Category: ${category} | Status: ${nextArchived ? 'Archived (Historical Record)' : 'Active'}`
    );
    triggerToast(
      nextArchived
        ? `"${label}" marked for historical records (archived).`
        : `"${label}" restored to active directory.`
    );
  };

  const handleDeleteUser = (category: UserCreationCategory, id: string) => {
    if (!currentUser) return;
    let label = id;
    if (category === 'student') {
      label = students.find((s) => s.id === id)?.name || id;
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setRotationAssignments((prev) => prev.filter((r) => r.studentId !== id));
    } else if (category === 'proctor') {
      label = proctors.find((p) => p.id === id)?.name || id;
      setProctors((prev) => prev.filter((p) => p.id !== id));
    } else if (category === 'admin') {
      label = adminUsers.find((a) => a.id === id)?.name || id;
      setAdminUsers((prev) => prev.filter((a) => a.id !== id));
    } else if (category === 'instructor') {
      label = clinicalInstructors.find((i) => i.id === id)?.name || id;
      setClinicalInstructors((prev) => prev.filter((i) => i.id !== id));
    } else {
      label = siteStaffTechs.find((t) => t.id === id)?.name || id;
      setSiteStaffTechs((prev) => prev.filter((t) => t.id !== id));
    }
    appendAudit(
      currentUser.name,
      currentUser.role,
      'USER_DELETED',
      `${label} (${id})`,
      `Removed ${category} account from directory.`
    );
    triggerToast(`Deleted ${category} "${label}".`);
  };

  // App Configuration → Holidays Handlers
  const handleCreateHoliday = (payload: {
    name: string;
    date: string;
    endDate?: string;
    category: ProgramHoliday['category'];
    notes?: string;
  }) => {
    if (!currentUser) return;
    const created: ProgramHoliday = {
      id: `HOL-CUST-${Date.now()}`,
      name: payload.name,
      date: payload.date,
      endDate: payload.endDate,
      category: payload.category,
      enabled: true,
      isNational: false,
      notes: payload.notes,
    };
    setProgramHolidays((prev) => [...prev, created]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'HOLIDAY_ADDED',
      `${created.name} (${created.date}${created.endDate ? ` → ${created.endDate}` : ''})`,
      `Category: ${created.category} | Excluded from clinical schedules.`
    );
    triggerToast(`Added "${created.name}" — excluded from scheduled clinical days.`);
  };

  const handleToggleHoliday = (holidayId: string) => {
    if (!currentUser) return;
    const target = programHolidays.find((h) => h.id === holidayId);
    if (!target) return;
    const nextEnabled = !target.enabled;
    setProgramHolidays((prev) =>
      prev.map((h) => (h.id === holidayId ? { ...h, enabled: nextEnabled } : h))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'HOLIDAY_TOGGLED',
      `${target.name} (${target.date})`,
      nextEnabled ? 'Excluded from clinical schedule.' : 'Included as regular clinical day.'
    );
    triggerToast(
      nextEnabled
        ? `"${target.name}" excluded from scheduled days.`
        : `"${target.name}" re-included on schedule.`
    );
  };

  const handleDeleteHoliday = (holidayId: string) => {
    if (!currentUser) return;
    const target = programHolidays.find((h) => h.id === holidayId);
    if (!target) return;
    setProgramHolidays((prev) => prev.filter((h) => h.id !== holidayId));
    appendAudit(
      currentUser.name,
      currentUser.role,
      'HOLIDAY_DELETED',
      `${target.name} (${target.date})`,
      'Removed custom holiday / day off.'
    );
    triggerToast(`Removed "${target.name}" from holidays.`);
  };

  // ARRT Registry Quiz: Student submission & Admin add/edit/delete
  const handleCompleteQuizAttempt = (attempt: QuizAttempt) => {
    if (!currentUser) return;
    const enrichedAttempt: QuizAttempt = {
      ...attempt,
      ownerUid: firebaseUser?.uid || attempt.ownerUid,
      cohort:
        attempt.cohort ||
        students.find((s) => s.id === currentUser.id)?.cohort ||
        'Class of 2026',
    };
    setQuizAttempts((prev) => [enrichedAttempt, ...prev]);
    if (firebaseUser) {
      void saveQuizAttemptToCloud(firebaseUser.uid, enrichedAttempt).catch((err) => {
        console.error('Failed to persist quiz attempt to Firestore:', err);
      });
    }
    appendAudit(
      currentUser.name,
      currentUser.role,
      'QUIZ_COMPLETED',
      `${enrichedAttempt.mode} (${enrichedAttempt.categoryFilter})`,
      `Scored ${enrichedAttempt.scorePercent}% (${enrichedAttempt.correctCount}/${enrichedAttempt.totalQuestions}) — ${enrichedAttempt.passed ? 'Pass' : 'Needs Review'}.`
    );
    triggerToast(
      `Quiz submitted: ${enrichedAttempt.scorePercent}% (${enrichedAttempt.correctCount}/${enrichedAttempt.totalQuestions}).`
    );
  };

  const handleSaveQuizQuestion = (question: QuizQuestion, isNew: boolean) => {
    if (!currentUser) return;
    setQuizQuestions((prev) => {
      const exists = prev.some((q) => q.id === question.id);
      if (exists) {
        return prev.map((q) => (q.id === question.id ? question : q));
      }
      return [...prev, question];
    });
    if (firebaseUser) {
      void saveQuizQuestionToCloud(firebaseUser.uid, currentUser.name, question).catch((err) => {
        console.error('Failed to persist quiz question to Firestore:', err);
      });
    }
    appendAudit(
      currentUser.name,
      currentUser.role,
      isNew ? 'QUIZ_QUESTION_ADDED' : 'QUIZ_QUESTION_UPDATED',
      `${question.id} (${question.category})`,
      question.question.slice(0, 120)
    );
    triggerToast(isNew ? 'Quiz question added and synced.' : 'Quiz question updated and synced.');
  };

  const handleDeleteQuizQuestion = (questionId: string) => {
    if (!currentUser) return;
    const target = quizQuestions.find((q) => q.id === questionId);
    if (!target) return;
    const isBaseline = INITIAL_ARRT_QUIZ_QUESTIONS.some((q) => q.id === questionId);
    setQuizQuestions((prev) => prev.filter((q) => q.id !== questionId));
    if (isBaseline) {
      setDeletedBaselineQuizIds((prev) => (prev.includes(questionId) ? prev : [...prev, questionId]));
      if (firebaseUser) {
        void saveQuizQuestionToCloud(firebaseUser.uid, currentUser.name, {
          ...target,
          active: false,
        }).catch((err) => {
          console.error('Failed to archive deleted baseline question:', err);
        });
      }
    } else if (firebaseUser) {
      void deleteQuizQuestionFromCloud(questionId).catch((err) => {
        console.error('Failed to delete custom quiz question:', err);
      });
    }
    appendAudit(
      currentUser.name,
      currentUser.role,
      'QUIZ_QUESTION_DELETED',
      `${target.id} (${target.category})`,
      `Removed question from active bank.`
    );
    triggerToast(`Removed quiz question ${target.id}.`);
  };

  // Admin: Assign / Reassign Student to Clinical Site, Lead Proctor & Rotation Date Range
  const handleAssignStudentRole = (payload: {
    studentId: string;
    assignedSiteId: string;
    assignedProctorId: string;
    syncRotation: boolean;
    assignedDays?: Weekday[];
    shiftStart?: string;
    shiftEnd?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    if (!currentUser) return;
    const student = students.find((s) => s.id === payload.studentId);
    const site = clinicalSites.find((s) => s.id === payload.assignedSiteId);
    const proctor = proctors.find((p) => p.id === payload.assignedProctorId);
    if (!student || !site || !proctor) {
      triggerToast('Select a valid student, clinical site, and lead proctor.', 'error');
      return;
    }

    setStudents((prev) =>
      prev.map((s) =>
        s.id === student.id
          ? {
              ...s,
              assignedSiteId: site.id,
              assignedSite: site.name,
              assignedProctorId: proctor.id,
            }
          : s
      )
    );

    let autoSurveyed = false;
    if (payload.syncRotation) {
      const existing = rotationAssignments.find((a) => a.studentId === student.id);
      const resolvedStart = payload.startDate || existing?.startDate || '2026-11-02';
      const resolvedEnd = payload.endDate || existing?.endDate || '2026-12-18';
      if (existing) {
        setRotationAssignments((prev) =>
          prev.map((a) =>
            a.studentId === student.id
              ? {
                  ...a,
                  siteId: site.id,
                  siteName: site.name,
                  proctorId: proctor.id,
                  proctorName: proctor.name,
                  ...(payload.assignedDays && payload.assignedDays.length > 0
                    ? { assignedDays: payload.assignedDays }
                    : {}),
                  ...(payload.shiftStart ? { shiftStart: payload.shiftStart } : {}),
                  ...(payload.shiftEnd ? { shiftEnd: payload.shiftEnd } : {}),
                  startDate: resolvedStart,
                  endDate: resolvedEnd,
                  active: true,
                }
              : a
          )
        );
      } else {
        const created: SiteRotationAssignment = {
          id: `ROT-${201 + rotationAssignments.length}`,
          studentId: student.id,
          studentName: student.name,
          cohort: student.cohort,
          proctorId: proctor.id,
          proctorName: proctor.name,
          siteId: site.id,
          siteName: site.name,
          assignedDays:
            payload.assignedDays && payload.assignedDays.length > 0
              ? payload.assignedDays
              : ['Mon', 'Wed', 'Fri'],
          shiftStart: payload.shiftStart || '07:00',
          shiftEnd: payload.shiftEnd || '15:30',
          startDate: resolvedStart,
          endDate: resolvedEnd,
          active: true,
        };
        setRotationAssignments((prev) => [created, ...prev]);
      }
      autoSurveyed = ensureEndOfRotationSurvey(student, site, resolvedEnd);
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_ROLE_ASSIGNED',
      `${student.name} (${student.id}) → ${site.name}`,
      `Assigned Site: ${site.name} | Lead Proctor: ${proctor.name} (${proctor.id})${
        payload.startDate && payload.endDate
          ? ` | Dates: ${payload.startDate} → ${payload.endDate}`
          : ''
      }${payload.syncRotation ? ' | Rotation schedule synced.' : ''}${
        autoSurveyed ? ' | Auto-assigned End-of-Site Survey.' : ''
      }`
    );
    triggerToast(
      `Assigned ${student.name} to ${site.name} under ${proctor.name.split(',')[0]}.${
        autoSurveyed ? ' End-of-site survey auto-assigned.' : ''
      }`
    );
  };

  // Admin: Assign / Reassign Proctor to Clinical Site(s) (Multi-site for Staff Proctor, 1 site for Site Proctor)
  const handleAssignProctorSite = (payload: {
    proctorId: string;
    role?: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds?: string[];
    shift: string;
    assignedStudentIds?: string[];
  }) => {
    if (!currentUser) return;
    const proctor = proctors.find((p) => p.id === payload.proctorId);
    if (!proctor) {
      triggerToast('Select a valid proctor.', 'error');
      return;
    }

    const effectiveRole = payload.role || proctor.role || 'SITE_PROCTOR';
    const isStaff = effectiveRole === 'STAFF_PROCTOR';
    const resolvedSiteIds = isStaff
      ? payload.assignedSiteIds && payload.assignedSiteIds.length > 0
        ? payload.assignedSiteIds
        : [payload.assignedSiteId || proctor.assignedSiteId].filter(Boolean)
      : [payload.assignedSiteId || payload.assignedSiteIds?.[0] || proctor.assignedSiteId].filter(
          Boolean
        );

    const primarySite = clinicalSites.find((s) => s.id === resolvedSiteIds[0]);
    if (!primarySite) {
      triggerToast('Select at least one valid clinical site.', 'error');
      return;
    }

    const assignedSiteLabel =
      resolvedSiteIds.length > 1
        ? resolvedSiteIds
            .map((id) => clinicalSites.find((s) => s.id === id)?.code || id)
            .join(', ')
        : primarySite.name;

    setProctors((prev) =>
      prev.map((p) =>
        p.id === proctor.id
          ? {
              ...p,
              role: effectiveRole,
              assignedSiteId: primarySite.id,
              assignedSiteIds: resolvedSiteIds,
              assignedSite: assignedSiteLabel,
              shift: payload.shift || p.shift,
            }
          : p
      )
    );

    if (payload.assignedStudentIds !== undefined) {
      const selectedIds = payload.assignedStudentIds;
      setStudents((prev) =>
        prev.map((s) => {
          if (selectedIds.includes(s.id)) {
            return { ...s, assignedProctorId: proctor.id };
          }
          if (s.assignedProctorId === proctor.id) {
            return { ...s, assignedProctorId: '' };
          }
          return s;
        })
      );
      setRotationAssignments((prev) =>
        prev.map((r) => {
          if (selectedIds.includes(r.studentId)) {
            return { ...r, proctorId: proctor.id, proctorName: proctor.name };
          }
          if (r.proctorId === proctor.id) {
            return { ...r, proctorId: '', proctorName: 'Unassigned' };
          }
          return r;
        })
      );
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_SITE_ASSIGNED',
      `${proctor.name} (${proctor.id}) → ${assignedSiteLabel}`,
      `Role: ${effectiveRole} | Assigned Site(s): ${assignedSiteLabel} | Shift: ${
        payload.shift || proctor.shift
      }${
        payload.assignedStudentIds !== undefined
          ? ` | Supervising ${payload.assignedStudentIds.length} selected student(s)`
          : ''
      }`
    );
    triggerToast(`Assigned ${proctor.name.split(',')[0]} to ${assignedSiteLabel}.`);
  };

  // Admin: Edit Student Profile, Assignments & Rotation Date Range
  const handleUpdateStudent = (payload: {
    id: string;
    name: string;
    email: string;
    cohort: string;
    standing: StudentProfile['standing'];
    assignedSiteId: string;
    assignedProctorId: string;
    syncRotation: boolean;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate: string;
    endDate: string;
  }) => {
    if (!currentUser) return;
    const site = clinicalSites.find((s) => s.id === payload.assignedSiteId);
    const proctor = proctors.find((p) => p.id === payload.assignedProctorId);
    const resolvedSiteId = site?.id || '';
    const resolvedSiteName = site?.name || 'Unassigned';
    const resolvedProctorId = proctor?.id || '';
    const resolvedProctorName = proctor?.name || 'Unassigned';

    setStudents((prev) =>
      prev.map((s) =>
        s.id === payload.id
          ? {
              ...s,
              name: payload.name,
              email: payload.email,
              cohort: payload.cohort,
              standing: payload.standing,
              assignedSiteId: resolvedSiteId,
              assignedSite: resolvedSiteName,
              assignedProctorId: resolvedProctorId,
            }
          : s
      )
    );

    setLogs((prev) =>
      prev.map((l) => (l.studentId === payload.id ? { ...l, studentName: payload.name } : l))
    );
    setAssessments((prev) =>
      prev.map((a) => (a.studentId === payload.id ? { ...a, studentName: payload.name } : a))
    );
    setRemediationPlans((prev) =>
      prev.map((p) =>
        p.studentId === payload.id
          ? { ...p, studentName: payload.name, cohort: payload.cohort }
          : p
      )
    );
    setDosimetryReadings((prev) =>
      prev.map((d) =>
        d.studentId === payload.id
          ? { ...d, studentName: payload.name, cohort: payload.cohort }
          : d
      )
    );
    setAttendanceRecords((prev) =>
      prev.map((r) =>
        r.studentId === payload.id
          ? { ...r, studentName: payload.name, cohort: payload.cohort }
          : r
      )
    );

    let autoSurveyed = false;
    if (payload.syncRotation && site) {
      const existing = rotationAssignments.find((a) => a.studentId === payload.id);
      if (existing) {
        setRotationAssignments((prev) =>
          prev.map((a) =>
            a.studentId === payload.id
              ? {
                  ...a,
                  studentName: payload.name,
                  cohort: payload.cohort,
                  siteId: site.id,
                  siteName: site.name,
                  proctorId: resolvedProctorId,
                  proctorName: resolvedProctorName,
                  assignedDays: payload.assignedDays.length > 0 ? payload.assignedDays : a.assignedDays,
                  shiftStart: payload.shiftStart || a.shiftStart,
                  shiftEnd: payload.shiftEnd || a.shiftEnd,
                  startDate: payload.startDate || a.startDate,
                  endDate: payload.endDate || a.endDate,
                  active: true,
                }
              : a
          )
        );
      } else {
        const created: SiteRotationAssignment = {
          id: `ROT-${201 + rotationAssignments.length}`,
          studentId: payload.id,
          studentName: payload.name,
          cohort: payload.cohort,
          proctorId: resolvedProctorId,
          proctorName: resolvedProctorName,
          siteId: site.id,
          siteName: site.name,
          assignedDays: payload.assignedDays.length > 0 ? payload.assignedDays : ['Mon', 'Wed', 'Fri'],
          shiftStart: payload.shiftStart || '07:30',
          shiftEnd: payload.shiftEnd || '16:00',
          startDate: payload.startDate || '2026-11-02',
          endDate: payload.endDate || '2026-12-18',
          active: true,
        };
        setRotationAssignments((prev) => [created, ...prev]);
      }
      const updatedStudent = students.find((s) => s.id === payload.id);
      if (updatedStudent) {
        autoSurveyed = ensureEndOfRotationSurvey(
          { ...updatedStudent, name: payload.name },
          site,
          payload.endDate
        );
      }
    } else {
      setRotationAssignments((prev) =>
        prev.map((a) =>
          a.studentId === payload.id
            ? { ...a, studentName: payload.name, cohort: payload.cohort }
            : a
        )
      );
    }

    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_UPDATED',
      `${payload.name} (${payload.id})`,
      `Cohort: ${payload.cohort} | Standing: ${payload.standing} | Site: ${resolvedSiteName} | Dates: ${payload.startDate} → ${payload.endDate} | Proctor: ${resolvedProctorName}${
        autoSurveyed ? ' | Auto-assigned End-of-Site Survey.' : ''
      }`
    );
    triggerToast(
      `Updated student ${payload.name} (${payload.id}).${
        autoSurveyed ? ' End-of-site survey auto-assigned.' : ''
      }`
    );
  };

  // Admin: Edit Proctor Profile, Role, Site(s) & Supervised Students
  const handleUpdateProctor = (payload: {
    id: string;
    name: string;
    email: string;
    title: string;
    role: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds: string[];
    shift: string;
    assignStudentIds: string[];
  }) => {
    if (!currentUser) return;
    const isStaff = payload.role === 'STAFF_PROCTOR';
    const resolvedSiteIds = isStaff
      ? payload.assignedSiteIds.length > 0
        ? payload.assignedSiteIds
        : [payload.assignedSiteId].filter(Boolean)
      : [payload.assignedSiteId || payload.assignedSiteIds[0]].filter(Boolean);

    const primarySite = clinicalSites.find((s) => s.id === resolvedSiteIds[0]);
    const resolvedSiteId = primarySite?.id || '';
    const resolvedSiteName =
      resolvedSiteIds.length > 1
        ? resolvedSiteIds
            .map((id) => clinicalSites.find((s) => s.id === id)?.code || id)
            .join(', ')
        : primarySite?.name || 'Unassigned';

    setProctors((prev) =>
      prev.map((p) =>
        p.id === payload.id
          ? {
              ...p,
              name: payload.name,
              email: payload.email,
              title: payload.title,
              role: payload.role,
              assignedSiteId: resolvedSiteId,
              assignedSiteIds: resolvedSiteIds,
              assignedSite: resolvedSiteName,
              shift: payload.shift,
            }
          : p
      )
    );

    setStudents((prev) =>
      prev.map((s) => {
        if (payload.assignStudentIds.includes(s.id)) {
          return { ...s, assignedProctorId: payload.id };
        }
        if (s.assignedProctorId === payload.id) {
          return { ...s, assignedProctorId: '' };
        }
        return s;
      })
    );

    setRotationAssignments((prev) =>
      prev.map((r) => {
        if (payload.assignStudentIds.includes(r.studentId)) {
          return { ...r, proctorId: payload.id, proctorName: payload.name };
        }
        if (r.proctorId === payload.id) {
          return { ...r, proctorId: '', proctorName: 'Unassigned' };
        }
        return r;
      })
    );

    setLogs((prev) =>
      prev.map((l) => (l.proctorId === payload.id ? { ...l, proctorName: payload.name } : l))
    );
    setAttendanceRecords((prev) =>
      prev.map((r) => (r.proctorId === payload.id ? { ...r, proctorName: payload.name } : r))
    );

    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_UPDATED',
      `${payload.name} (${payload.id})`,
      `Role: ${payload.role} | Title: ${payload.title} | Site(s): ${resolvedSiteName} | Shift: ${payload.shift} | Supervising ${payload.assignStudentIds.length} student(s)`
    );
    triggerToast(`Updated proctor ${payload.name} (${payload.id}).`);
  };

  // Admin: Edit Clinical Site (Street Address + Geofence in Feet + Discrete Facility Type & Modalities)
  const handleUpdateSite = (payload: {
    id: string;
    name: string;
    code: string;
    type: string;
    facilityType?: string;
    modalities?: string[];
    address: string;
    geofenceRadiusFeet: number;
    studentCapacity: number;
  }) => {
    if (!currentUser) return;
    const coords = resolveAddressToCoords(payload.address);
    const radiusFeet = Math.max(100, Math.round(payload.geofenceRadiusFeet || 800));
    const radiusMeters = feetToMeters(radiusFeet);
    const cleanCode = payload.code.trim().toUpperCase();
    const cleanFacilityType = payload.facilityType?.trim() || payload.type;
    const cleanModalities =
      payload.modalities && payload.modalities.length > 0 ? payload.modalities : undefined;

    setClinicalSites((prev) =>
      prev.map((site) =>
        site.id === payload.id
          ? {
              ...site,
              name: payload.name.trim(),
              code: cleanCode || site.code,
              type: payload.type,
              facilityType: cleanFacilityType,
              ...(cleanModalities
                ? { modalities: cleanModalities, competencyStrengths: cleanModalities }
                : {}),
              address: payload.address.trim(),
              lat: coords.lat,
              lng: coords.lng,
              geofenceRadiusFeet: radiusFeet,
              geofenceRadiusMeters: radiusMeters,
              studentCapacity: Math.max(1, payload.studentCapacity || site.studentCapacity || 4),
            }
          : site
      )
    );

    setStudents((prev) =>
      prev.map((s) => (s.assignedSiteId === payload.id ? { ...s, assignedSite: payload.name.trim() } : s))
    );
    setRotationAssignments((prev) =>
      prev.map((r) => (r.siteId === payload.id ? { ...r, siteName: payload.name.trim() } : r))
    );
    setLogs((prev) =>
      prev.map((l) => (l.siteId === payload.id ? { ...l, siteName: payload.name.trim() } : l))
    );
    setAttendanceRecords((prev) =>
      prev.map((r) => (r.siteId === payload.id ? { ...r, siteName: payload.name.trim() } : r))
    );

    appendAudit(
      currentUser.name,
      currentUser.role,
      'CLINICAL_SITE_UPDATED',
      `${payload.name.trim()} (${cleanCode})`,
      `Address: ${payload.address.trim()} | Geofence: ${radiusFeet} ft | Student Cap: ${payload.studentCapacity} | Type: ${payload.type}`
    );
    triggerToast(`Updated clinical site "${payload.name.trim()}" (${radiusFeet} ft geofence).`);
  };

  // ==========================================================================
  // NEW ADDITIVE CLINICAL SCHEDULING, ABSENCE, SURVEYS & COMMS HANDLERS
  // ==========================================================================

  // Student: Report "Unable to Attend" -> Sync Calendar + Proctor Alert + Email Rule + Missed Shift (Hour Bank / Make-Up)
  const handleConfirmStudentAbsence = (eventId: string, reason: string, notes: string) => {
    if (!currentUser) return;
    const ev = scheduleEvents.find((item) => item.id === eventId);
    if (!ev) return;

    const studentId = activeStudentId;
    const studentName = activeStudentName;
    const studentShort = activeStudentShort;
    const reportedAt = new Date().toLocaleString() + ' EST';

    // 1. Mark absent on rotation schedule event
    setScheduleEvents((prev) =>
      prev.map((item) => {
        if (item.id !== eventId) return item;
        const alreadyAbsent = (item.absentStudents || []).some((a) => a.studentId === studentId);
        if (alreadyAbsent) return item;
        return {
          ...item,
          absentStudents: [
            ...(item.absentStudents || []),
            {
              studentId,
              shortName: studentShort,
              reason: notes ? `${reason} — ${notes}` : reason,
              reportedAt,
            },
          ],
        };
      })
    );

    // 2. Push immediate unread Proctor in-app alert banner
    setProctorInAppAlerts((prev) => [
      {
        id: `PN-${Date.now()}`,
        type: 'absence',
        title: `Student Absence: ${studentShort} (${ev.siteCode})`,
        detail: `${studentName} reported Unable to Attend ${ev.dayLabel} (${ev.shiftTime}) at ${ev.siteCode}. Reason: ${reason}${
          notes ? ` — ${notes}` : ''
        }.`,
        siteCode: ev.siteCode,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);

    // 3. Auto-dispatch STUDENT_ABSENCE_ALERT email per Admin rules
    const recipient = ev.proctorName
      ? `${ev.proctorName} & Program Admin`
      : `Site ${ev.siteCode} Proctors & Program Admin`;
    setDispatchedEmails((prev) => [
      {
        id: `EML-${Date.now()}`,
        templateCode: 'STUDENT_ABSENCE_ALERT',
        recipient,
        subject: `Absence Notice: ${studentShort} unable to attend ${ev.siteCode} (${ev.dayLabel})`,
        bodyPreview: `${studentName} reported Unable to Attend for ${ev.dayLabel} (${ev.shiftTime}). Reason: ${reason}. Logged to Clinical Hour Bank for Make-Up Shift scheduling.`,
        sentAt: reportedAt,
        triggerSource: 'Auto-Rule',
        deliveryStatus: 'Delivered',
        deliveredAt: reportedAt,
      },
      ...prev,
    ]);

    // 4. Sync to Attendance Records as a Missed Shift -> updates Clinical Hour Bank Deficit & enables "Request Make-Up Shift"
    const [startRaw, endRaw] = ev.shiftTime.split(/[–-]/).map((s) => s.trim());
    const scheduledStart = startRaw && /^\d{2}:\d{2}$/.test(startRaw) ? startRaw : '07:00';
    const scheduledEnd = endRaw && /^\d{2}:\d{2}$/.test(endRaw) ? endRaw : '15:30';
    const weekdayMatch = ev.dayLabel.match(/^(Mon|Tue|Wed|Thu|Fri)/);
    const dayOfWeek = (weekdayMatch ? weekdayMatch[1] : 'Mon') as Weekday;
    const siteMeta = clinicalSites.find((s) => s.id === ev.siteId || s.code === ev.siteCode);

    const missedShift: ShiftAttendanceRecord = {
      id: `ATT-${501 + attendanceRecords.length}`,
      assignmentId: rotationAssignments.find((a) => a.studentId === studentId)?.id || 'ROT-201',
      studentId,
      studentName,
      cohort: activeStudentCohort,
      proctorId: ev.proctorId || activeStudentProctorId,
      proctorName: ev.proctorName || 'Marcus Vance, BSRS, R.T.(R)(CT)',
      siteId: siteMeta?.id || ev.siteId,
      siteName: siteMeta?.name || ev.siteName,
      date: ev.date,
      dayOfWeek,
      scheduledStart,
      scheduledEnd,
      checkInTime: null,
      checkOutTime: null,
      checkInLat: null,
      checkInLng: null,
      checkInDistanceMeters: null,
      checkOutDistanceMeters: null,
      gpsStatus: 'No Check-In',
      gpsSource: 'Simulated Onsite',
      flags: ['Missed Assigned Day'],
      status: 'Missed',
      proctorVerified: false,
      proctorVerifiedBy: '',
      proctorVerifiedAt: '',
    };
    setAttendanceRecords((prev) => [missedShift, ...prev]);

    // 5. Append to immutable System Audit Trail
    appendAudit(
      currentUser.name,
      'Student',
      'STUDENT_ABSENCE_REPORTED',
      `${ev.siteCode} · ${ev.dayLabel}`,
      `Reason: ${reason}${notes ? ` (${notes})` : ''} | Proctor in-app alert sent | STUDENT_ABSENCE_ALERT email dispatched | Synced Missed Assigned Day (${missedShift.id}) to Clinical Hour Bank.`
    );

    triggerToast(
      `Absence reported for ${ev.siteCode} (${ev.dayLabel}). Proctor alerted, email dispatched & deficit synced to your Clinical Hour Bank.`
    );
  };

  // Student: Trigger "Unable to Attend" directly from the Check-In screen
  const handleReportUnableToAttendFromCheckIn = () => {
    const studentId = activeStudentId;
    const studentAssignmentNow = rotationAssignments.find(
      (a) => a.studentId === studentId && a.active
    );
    const matchingEvent =
      scheduleEvents.find(
        (ev) =>
          ev.students.some((s) => s.id === studentId) &&
          !(ev.absentStudents || []).some((a) => a.studentId === studentId)
      ) || scheduleEvents.find((ev) => ev.students.some((s) => s.id === studentId));

    if (matchingEvent) {
      setAbsenceModalEvent(matchingEvent);
      return;
    }

    const site =
      clinicalSites.find((s) => s.id === studentAssignmentNow?.siteId) || clinicalSites[0];
    if (!site) return;

    const fallbackEvent: ScheduleEvent = {
      id: `SCH-CHK-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      dayLabel: new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      siteId: site.id,
      siteCode: site.code,
      siteName: site.name,
      siteAddress: site.address,
      shiftTime: studentAssignmentNow
        ? `${studentAssignmentNow.shiftStart} – ${studentAssignmentNow.shiftEnd}`
        : '07:00 – 15:30',
      students: [
        {
          id: activeStudentId,
          shortName: activeStudentShort,
          fullName: activeStudentName,
        },
      ],
      proctorId: studentAssignmentNow?.proctorId || 'PRC-109',
      proctorName: studentAssignmentNow?.proctorName || 'Marcus Vance, BSRS, R.T.(R)(CT)',
      proctorShortName: studentAssignmentNow?.proctorName?.split(',')[0] || 'Marcus Vance',
      proctorRole: 'SITE_PROCTOR',
      status: 'Covered',
      isAdHoc: false,
    };
    setScheduleEvents((prev) => [fallbackEvent, ...prev]);
    setAbsenceModalEvent(fallbackEvent);
  };

  const formatAuditTimestamp = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss} EST`;
  };

  // Role-Scoped Notifications (Admin: All/Site/Cohort/Multi-Select; Proctor: Individual Only; Student: Receive & Reply Only)
  const handleSendNotification = (payload: SendNotificationPayload) => {
    if (!currentUser) return;
    if (currentUser.role === 'Student') {
      triggerToast('Students can reply to existing notifications but cannot create new notifications.', 'error');
      return;
    }

    const senderRole = currentUser.role as 'Student' | 'Proctor' | 'Admin';
    const resolvedScope =
      senderRole === 'Proctor' ? 'individual' : payload.recipientScope || 'individual';
    const sentAt = formatAuditTimestamp();

    const created: ProctorInAppNotification = {
      id: `PN-${Date.now()}`,
      type: payload.type,
      title: payload.title,
      detail: payload.detail,
      siteCode: payload.siteCode || 'ALL',
      time: sentAt,
      sentAt,
      unread: true,
      senderRole,
      senderId: currentUser.id,
      senderName: currentUser.name,
      recipientRole: payload.recipientRole,
      recipientId: payload.recipientId,
      recipientLabel: payload.recipientLabel,
      recipientScope: resolvedScope,
      recipientIds: payload.recipientIds,
      recipientCohort: payload.recipientCohort,
      readByUserIds: {},
      deletedByUserIds: {},
      replies: [],
    };
    setProctorInAppAlerts((prev) => [created, ...prev]);

    const scopeAuditDetail =
      resolvedScope === 'multi'
        ? `MULTI-SELECT (${payload.recipientIds?.length || 0} users)`
        : resolvedScope === 'cohort'
        ? `COHORT (${payload.recipientCohort || 'Selected Cohort'})`
        : resolvedScope === 'site'
        ? `SITE (${payload.siteCode || 'ALL'})`
        : resolvedScope === 'all'
        ? 'ALL USERS'
        : `INDIVIDUAL (${payload.recipientLabel})`;

    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_SENT',
      `${payload.title} → ${payload.recipientLabel}`,
      `ID: ${created.id} | Sent: ${sentAt} | Scope: ${scopeAuditDetail} | Type: ${payload.type} | Message: "${payload.detail.slice(0, 90)}"`
    );
    triggerToast(`Notification sent to ${payload.recipientLabel}.`);
  };

  // Individual Notification Read/View (records view date in Audit Trail)
  const handleMarkNotificationRead = (notificationId: string) => {
    if (!currentUser) return;
    const target = proctorInAppAlerts.find((n) => n.id === notificationId);
    if (!target) return;
    if (target.readByUserIds?.[currentUser.id]) return;

    const viewedAt = formatAuditTimestamp();
    setProctorInAppAlerts((prev) =>
      prev.map((n) => {
        if (n.id !== notificationId) return n;
        const nextReadBy = { ...(n.readByUserIds || {}), [currentUser.id]: viewedAt };
        const isDirectIndividual =
          n.recipientScope === 'individual' && n.recipientId === currentUser.id;
        return {
          ...n,
          readByUserIds: nextReadBy,
          unread: isDirectIndividual ? false : n.unread,
        };
      })
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_VIEWED',
      `${target.title} (${target.id})`,
      `Sent: ${target.sentAt || target.time} | Viewed: ${viewedAt} | Viewed By: ${currentUser.name} (${currentUser.role}) | Sender: ${target.senderName || target.senderRole || 'System'}`
    );
    triggerToast('Notification marked as read (view date logged to audit trail).');
  };

  // Individual Notification Reply (All Roles including Students)
  const handleReplyNotification = (notificationId: string, body: string) => {
    if (!currentUser) return;
    const trimmed = body.trim();
    if (!trimmed) return;
    const target = proctorInAppAlerts.find((n) => n.id === notificationId);
    if (!target) return;

    const repliedAt = formatAuditTimestamp();
    const reply: NotificationReply = {
      id: `RPL-${Date.now()}`,
      senderRole: currentUser.role as 'Student' | 'Proctor' | 'Admin',
      senderId: currentUser.id,
      senderName: currentUser.name,
      body: trimmed,
      sentAt: repliedAt,
    };

    setProctorInAppAlerts((prev) =>
      prev.map((n) => {
        if (n.id !== notificationId) return n;
        return {
          ...n,
          unread: true,
          // Keep replier marked as read, re-surface unread indicator for other participants
          readByUserIds: { [currentUser.id]: repliedAt },
          replies: [...(n.replies || []), reply],
        };
      })
    );

    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_REPLY_SENT',
      `Re: ${target.title} (${target.id})`,
      `Original Sent: ${target.sentAt || target.time} | Reply Sent: ${repliedAt} | By: ${currentUser.name} (${currentUser.role}) | Reply: "${trimmed.slice(0, 90)}"`
    );
    triggerToast(`Reply sent on "${target.title}".`);
  };

  // Individual Notification Deletion (Soft-deletes from user's inbox; retains Send, View & Deletion dates in Audit Trail)
  const handleDeleteNotification = (notificationId: string) => {
    if (!currentUser) return;
    const target = proctorInAppAlerts.find((n) => n.id === notificationId);
    if (!target) return;

    const deletedAt = formatAuditTimestamp();
    const viewedAt = target.readByUserIds?.[currentUser.id] || 'Not Viewed';

    setProctorInAppAlerts((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              deletedByUserIds: {
                ...(n.deletedByUserIds || {}),
                [currentUser.id]: deletedAt,
              },
            }
          : n
      )
    );

    appendAudit(
      currentUser.name,
      currentUser.role,
      'NOTIFICATION_DELETED',
      `${target.title} (${target.id})`,
      `Sent: ${target.sentAt || target.time} | Viewed: ${viewedAt} | Deleted: ${deletedAt} | Deleted By: ${currentUser.name} (${currentUser.role}) | Record permanently retained in audit trail.`
    );
    triggerToast('Notification deleted. Send, view & deletion dates retained in Audit Trail.');
  };

  // Mark all visible in-app notifications read for current user
  const handleMarkAllInAppAlertsRead = () => {
    if (!currentUser) return;
    const viewedAt = formatAuditTimestamp();
    let markedCount = 0;

    setProctorInAppAlerts((prev) =>
      prev.map((a) => {
        if (a.deletedByUserIds?.[currentUser.id]) return a;
        const isSentByMe =
          a.senderId === currentUser.id || (a.senderRole === currentUser.role && !a.senderId);
        if (isSentByMe || a.readByUserIds?.[currentUser.id] || !a.unread) return a;
        markedCount += 1;
        return {
          ...a,
          readByUserIds: { ...(a.readByUserIds || {}), [currentUser.id]: viewedAt },
          unread:
            a.recipientScope === 'individual' && a.recipientId === currentUser.id
              ? false
              : a.unread,
        };
      })
    );

    if (currentUser.role === 'Proctor') {
      handleAcknowledgeNotifications();
    }
    if (markedCount > 0) {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'NOTIFICATION_BATCH_VIEWED',
        `${markedCount} Notification${markedCount === 1 ? '' : 's'} Marked Read`,
        `Viewed: ${viewedAt} | By: ${currentUser.name} (${currentUser.role}).`
      );
    }
    triggerToast('All notifications marked as read.');
  };

  // Admin: Assign Proctor to Schedule Event (resolves shortfall or 4:1 ratio alert across single shift or entire site rotation)
  const handleAssignProctorToScheduleEvent = (
    eventId: string,
    proctorId: string,
    applyToAllSiteShortfalls = true
  ) => {
    if (!currentUser) return;
    const ev = effectiveScheduleEvents.find((e) => e.id === eventId);
    const prc = proctors.find((p) => p.id === proctorId);
    if (!ev || !prc) {
      triggerToast('Select a valid proctor and schedule shift to resolve coverage.', 'error');
      return;
    }

    const assignedAt = new Date().toLocaleString() + ' EST';
    const applyProctor = (item: ScheduleEvent): ScheduleEvent => {
      const activeCount = item.students.filter(
        (st) => !(item.absentStudents || []).some((a) => a.studentId === st.id)
      ).length;
      return {
        ...item,
        proctorId: prc.id,
        proctorName: prc.name,
        proctorShortName: prc.shortName || prc.name.split(',')[0],
        proctorRole: prc.role || 'SITE_PROCTOR',
        status: activeCount > 4 ? ('Ratio Alert' as const) : ('Covered' as const),
      };
    };

    if (applyToAllSiteShortfalls) {
      const affectedStudentIds = new Set<string>(ev.students.map((s) => s.id));
      // Update all active rotations at this site missing a proctor (eliminates recurring projected shortfalls)
      setRotationAssignments((prev) =>
        prev.map((rot) => {
          if (
            rot.active &&
            rot.siteId === ev.siteId &&
            (!rot.proctorId || !rot.proctorName || affectedStudentIds.has(rot.studentId))
          ) {
            affectedStudentIds.add(rot.studentId);
            return {
              ...rot,
              proctorId: prc.id,
              proctorName: prc.name,
            };
          }
          return rot;
        })
      );
      // Sync student directory assignedProctorId for affected unassigned students at this site
      setStudents((prev) =>
        prev.map((s) =>
          (affectedStudentIds.has(s.id) || (s.assignedSiteId === ev.siteId && !s.assignedProctorId))
            ? { ...s, assignedProctorId: prc.id }
            : s
        )
      );
      // Update all matching base schedule events at this site lacking coverage
      setScheduleEvents((prev) => {
        const updated = prev.map((item) =>
          item.id === eventId || (item.siteId === ev.siteId && !item.proctorName)
            ? applyProctor(item)
            : item
        );
        if (!updated.some((item) => item.id === eventId)) {
          updated.unshift(applyProctor(ev));
        }
        return updated;
      });
    } else {
      setScheduleEvents((prev) => {
        const existsInBase = prev.some((item) => item.id === eventId);
        if (existsInBase) {
          return prev.map((item) => (item.id === eventId ? applyProctor(item) : item));
        }
        return [applyProctor(ev), ...prev];
      });
    }

    setDispatchedEmails((prev) => [
      {
        id: `EML-${Date.now()}`,
        templateCode: 'PROCTOR_SUPERVISION_ASSIGNED',
        recipient: `${prc.name} (${prc.email})`,
        subject: `Supervision Assigned: ${ev.siteCode} (${
          applyToAllSiteShortfalls ? 'Active Rotation Block' : ev.dayLabel
        })`,
        bodyPreview: `You have been assigned to supervise ${ev.students.length} student(s) at ${ev.siteName} (${ev.shiftTime}).`,
        sentAt: assignedAt,
        triggerSource: 'Manual Dispatch',
        deliveryStatus: 'Delivered',
        deliveredAt: assignedAt,
      },
      ...prev,
    ]);

    setProctorInAppAlerts((prev) => [
      {
        id: `PN-${Date.now()}`,
        type: 'shift',
        title: `Coverage Assigned: ${ev.siteCode} (${
          applyToAllSiteShortfalls ? 'All Unassigned Shifts' : ev.dayLabel
        })`,
        detail: `${prc.shortName || prc.name} assigned by Program Admin to cover ${ev.students.length} student(s) (${ev.shiftTime}).`,
        siteCode: ev.siteCode,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);

    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_SHORTFALL_ASSIGNED',
      `${ev.siteCode} · ${applyToAllSiteShortfalls ? 'All Site Shortfalls' : ev.dayLabel}`,
      `Assigned ${prc.name} (${prc.role || 'SITE_PROCTOR'}) to ${ev.siteName} (${ev.shiftTime}). Confirmation email dispatched.`
    );
    triggerToast(
      applyToAllSiteShortfalls
        ? `Assigned ${prc.shortName || prc.name} to cover all unassigned shifts at ${ev.siteCode}.`
        : `Assigned ${prc.shortName || prc.name} to cover ${ev.siteCode} (${ev.dayLabel}).`
    );
  };

  // Admin: Fair & Balanced Cohort Auto-Scheduler (with Wishlist Preference Matching)
  const handleRunAutoScheduler = (config: {
    cohortName: string;
    minHoursTarget: number;
    noRepeatSite: boolean;
    facilityDiversity: boolean;
    competencyMatching: boolean;
    balanceDistance: boolean;
    factorStudentWishlist: boolean;
  }) => {
    if (!currentUser) return;
    const cohortStudents = students.filter((s) => s.cohort === config.cohortName);
    const targetStudents = cohortStudents.length > 0 ? cohortStudents : students.slice(0, 3);
    const eligibleSites = clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT');
    const usedSiteIds = new Set(scheduleEvents.map((e) => e.siteId));

    // Score clinical sites using Student Wishlist rankings when factorStudentWishlist is enabled
    let wishlistPreferredSite: ClinicalSite | undefined;
    let wishlistMatchesCount = 0;
    if (config.factorStudentWishlist && studentWishlists.length > 0) {
      const targetStudentIds = new Set(targetStudents.map((s) => s.id));
      const cohortWishlists = studentWishlists.filter((w) => targetStudentIds.has(w.studentId));
      const siteScoreMap: Record<string, number> = {};
      cohortWishlists.forEach((w) => {
        w.rankedSiteIds.forEach((sid, idx) => {
          const weight = idx === 0 ? 5 : idx === 1 ? 3 : 1;
          siteScoreMap[sid] = (siteScoreMap[sid] || 0) + weight;
        });
      });

      const sortedByWishlist = [...eligibleSites].sort((a, b) => {
        const scoreDiff = (siteScoreMap[b.id] || 0) - (siteScoreMap[a.id] || 0);
        if (scoreDiff !== 0) return scoreDiff;
        if (config.noRepeatSite) {
          const aUsed = usedSiteIds.has(a.id) ? 1 : 0;
          const bUsed = usedSiteIds.has(b.id) ? 1 : 0;
          return aUsed - bUsed;
        }
        return 0;
      });
      if (sortedByWishlist[0] && (siteScoreMap[sortedByWishlist[0].id] || 0) > 0) {
        wishlistPreferredSite = sortedByWishlist[0];
        wishlistMatchesCount = cohortWishlists.filter((w) =>
          w.rankedSiteIds.includes(wishlistPreferredSite!.id)
        ).length;
      }
    }

    const chosenSite =
      wishlistPreferredSite ||
      (config.noRepeatSite
        ? eligibleSites.find((s) => !usedSiteIds.has(s.id))
        : undefined) ||
      eligibleSites.find((s) => (s.tags || []).includes('Inpatient')) ||
      eligibleSites[0];
    if (!chosenSite) return;

    const matchedProctor =
      proctors.find((p) => p.assignedSiteId === chosenSite.id) ||
      proctors.find((p) => p.role === 'STAFF_PROCTOR') ||
      proctors[0];

    const cappedStudents = targetStudents.slice(0, Math.min(4, chosenSite.studentCapacity || 4));
    const sentAt = new Date().toLocaleString() + ' EST';
    const newEvent: ScheduleEvent = {
      id: `SCH-${Date.now()}`,
      date: '2026-12-14',
      dayLabel: 'Mon, Dec 14',
      siteId: chosenSite.id,
      siteCode: chosenSite.code,
      siteName: chosenSite.name,
      shiftTime: '07:00 – 15:30',
      students: cappedStudents.map((s) => ({
        id: s.id,
        shortName: s.shortName || s.name.split(' ')[0],
        fullName: s.name,
      })),
      proctorId: matchedProctor?.id || '',
      proctorName: matchedProctor?.name || '',
      proctorShortName: matchedProctor?.shortName || matchedProctor?.name.split(',')[0] || '',
      proctorRole: matchedProctor?.role || 'SITE_PROCTOR',
      status: matchedProctor ? 'Covered' : 'Shortfall',
      isAdHoc: false,
      exceptionNote: `Auto-Balanced (${config.cohortName} · ${config.minHoursTarget}h target${
        config.factorStudentWishlist && wishlistMatchesCount > 0
          ? ` · ${wishlistMatchesCount} Wishlist Match`
          : ''
      })`,
    };

    setScheduleEvents((prev) => [newEvent, ...prev]);
    setDispatchedEmails((prev) => [
      {
        id: `EML-${Date.now()}`,
        templateCode: 'DAILY_ROTATION_DISPATCH',
        recipient: `${config.cohortName} & Site ${chosenSite.code}`,
        subject: `Rotation Published: ${chosenSite.code} (${newEvent.dayLabel})`,
        bodyPreview: `Fair Cohort Auto-Scheduler placed ${cappedStudents.length} student(s) at ${chosenSite.name} honoring no-repeat, facility diversity${
          config.factorStudentWishlist ? ', student wishlist bids' : ''
        } & 4:1 ratio cap.`,
        sentAt,
        triggerSource: 'Auto-Rule',
        deliveryStatus: 'Delivered',
        deliveredAt: sentAt,
      },
      ...prev,
    ]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'AUTO_SCHEDULER_ROTATION_CREATED',
      `${chosenSite.code} · ${newEvent.dayLabel}`,
      `Generated fair rotation for ${cappedStudents.length} student(s) (${config.cohortName}) | No-Repeat: ${config.noRepeatSite} | Diversity: ${config.facilityDiversity} | Wishlist Matching: ${config.factorStudentWishlist} (${wishlistMatchesCount} match) | Distance Balanced: ${config.balanceDistance}.`
    );
    triggerToast(
      `Generated balanced ${chosenSite.code} rotation for ${cappedStudents.length} student(s)${
        config.factorStudentWishlist && wishlistMatchesCount > 0
          ? ` (${wishlistMatchesCount} Wishlist preference match)`
          : ''
      } & dispatched rotation notice.`
    );
  };

  // Admin: Create Ad-Hoc Schedule Exception (Individual, Cohort, or All Students + GPS Site Address)
  const handleCreateAdHocSchedule = (payload: AdHocSchedulePayload) => {
    if (!currentUser) return;

    const targetStudents: StudentProfile[] =
      payload.targetScope === 'all'
        ? students
        : payload.targetScope === 'cohort'
        ? students.filter((s) => s.cohort === payload.cohortName)
        : students.filter((s) => s.id === payload.studentId);

    if (targetStudents.length === 0) return;

    const proctor = payload.proctorId
      ? proctors.find((p) => p.id === payload.proctorId)
      : undefined;

    let resolvedSite = clinicalSites.find((s) => s.id === payload.siteId);
    if (!resolvedSite || payload.siteId === 'CUSTOM_ADHOC') {
      const codeBase = (payload.siteName || 'ADHOC')
        .replace(/[^A-Za-z0-9]/g, '')
        .toUpperCase()
        .slice(0, 8) || 'ADHOC';
      const customSite: ClinicalSite = {
        id: `SITE-ADHOC-${Date.now()}`,
        code: `${codeBase}_ADHOC`,
        name: payload.siteName.trim() || 'Ad-Hoc Clinical Location',
        address: payload.siteAddress.trim(),
        type: 'Ad-Hoc Clinical Location',
        lat: Number.isFinite(payload.lat) ? payload.lat : 40.7421,
        lng: Number.isFinite(payload.lng) ? payload.lng : -73.974,
        geofenceRadiusMeters: payload.geofenceRadiusMeters || 250,
        geofenceRadiusFeet: payload.geofenceRadiusFeet || 800,
        studentCapacity: Math.max(targetStudents.length, 4),
        tags: ['Outpatient'],
        requiresSiteProctor: true,
      };
      setClinicalSites((prev) => [...prev, customSite]);
      resolvedSite = customSite;
    }

    const parsedDate = new Date(`${payload.date}T12:00:00`);
    const dayLabel = Number.isNaN(parsedDate.getTime())
      ? payload.date
      : parsedDate.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });

    const requiresProctor =
      resolvedSite.requiresSiteProctor !== undefined
        ? resolvedSite.requiresSiteProctor
        : resolvedSite.code !== 'NO_ASSIGNMENT';

    const resolvedAddress = payload.siteAddress.trim() || resolvedSite.address || resolvedSite.name;
    const resolvedLat = Number.isFinite(payload.lat) ? payload.lat : resolvedSite.lat;
    const resolvedLng = Number.isFinite(payload.lng) ? payload.lng : resolvedSite.lng;

    const created: ScheduleEvent = {
      id: `SCH-ADHOC-${Date.now()}`,
      date: payload.date,
      dayLabel,
      siteId: resolvedSite.id,
      siteCode: resolvedSite.code,
      siteName: payload.siteName.trim() || resolvedSite.name,
      siteAddress: resolvedAddress,
      lat: resolvedLat,
      lng: resolvedLng,
      geofenceRadiusMeters: payload.geofenceRadiusMeters || resolvedSite.geofenceRadiusMeters,
      shiftTime: payload.shiftTime,
      students: targetStudents.map((st) => ({
        id: st.id,
        shortName: st.shortName || st.name.split(' ')[0],
        fullName: st.name,
      })),
      proctorId: proctor?.id || '',
      proctorName: proctor?.name || '',
      proctorShortName: proctor?.shortName || proctor?.name.split(',')[0] || '',
      proctorRole: proctor?.role || '',
      status:
        resolvedSite.code === 'NO_ASSIGNMENT'
          ? 'Didactic'
          : requiresProctor && !proctor
          ? 'Shortfall'
          : 'Covered',
      isAdHoc: true,
      exceptionNote: payload.title,
    };

    setScheduleEvents((prev) => [created, ...prev]);

    const scopeLabel =
      payload.targetScope === 'all'
        ? `All Students (${targetStudents.length})`
        : payload.targetScope === 'cohort'
        ? `Cohort: ${payload.cohortName} (${targetStudents.length})`
        : targetStudents[0].name;

    appendAudit(
      currentUser.name,
      currentUser.role,
      'ADHOC_SCHEDULE_CREATED',
      `${created.siteCode} · ${dayLabel}`,
      `Exception: "${payload.title}" | Target: ${scopeLabel} | GPS Address: ${resolvedAddress} (${resolvedLat.toFixed(
        4
      )}, ${resolvedLng.toFixed(4)}, ${created.geofenceRadiusMeters}m) | Proctor: ${
        proctor ? proctor.name : 'Unassigned (Shortfall Alert Triggered)'
      }.`
    );
    triggerToast(
      `Ad-hoc GPS shift created for ${scopeLabel} at ${created.siteName} (${dayLabel}).`
    );
  };

  // Admin: Toggle Multi-Select Facility Tag on Clinical Site
  const handleToggleSiteTag = (siteId: string, tag: FacilityTag) => {
    if (!currentUser) return;
    setClinicalSites((prev) =>
      prev.map((s) => {
        if (s.id !== siteId) return s;
        const currentTags = s.tags || [];
        const exists = currentTags.includes(tag);
        return {
          ...s,
          tags: exists ? currentTags.filter((t) => t !== tag) : [...currentTags, tag],
        };
      })
    );
  };

  // Admin: Update Site Student Capacity Cap
  const handleUpdateSiteCapacity = (siteId: string, nextCapacity: number) => {
    if (!currentUser) return;
    setClinicalSites((prev) =>
      prev.map((s) => (s.id === siteId ? { ...s, studentCapacity: nextCapacity } : s))
    );
  };

  // Admin: Toggle End-of-Site Survey Assignment Visibility
  const handleToggleSurveyAssigned = (surveyId: string) => {
    if (!currentUser) return;
    const target = surveyAssignments.find((s) => s.id === surveyId);
    if (!target) return;
    const nextAssigned = !target.assigned;
    setSurveyAssignments((prev) =>
      prev.map((s) => (s.id === surveyId ? { ...s, assigned: nextAssigned } : s))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      nextAssigned ? 'SURVEY_ASSIGNED' : 'SURVEY_REVOKED',
      `${target.studentName} · ${target.siteCode}`,
      `${nextAssigned ? 'Assigned' : 'Revoked'} End-of-Site Evaluation Survey.`
    );
    triggerToast(
      `${nextAssigned ? 'Assigned' : 'Revoked'} ${target.siteCode} survey for ${target.studentName}.`
    );
  };

  // Admin: Add & Assign New End-of-Site Survey
  const handleAssignNewSurvey = (studentId: string, siteId: string) => {
    if (!currentUser) return;
    const st = students.find((s) => s.id === studentId);
    const site = clinicalSites.find((s) => s.id === siteId);
    if (!st || !site) return;

    const existing = surveyAssignments.find((s) => s.studentId === st.id && s.siteId === site.id);
    if (existing) {
      setSurveyAssignments((prev) =>
        prev.map((s) => (s.id === existing.id ? { ...s, assigned: true } : s))
      );
    } else {
      setSurveyAssignments((prev) => [
        {
          id: `SRV-${Date.now()}`,
          studentId: st.id,
          studentName: st.name,
          studentShort: st.shortName || st.name.split(' ')[0],
          siteId: site.id,
          siteCode: site.code,
          siteName: site.name,
          assigned: true,
          completed: false,
        },
        ...prev,
      ]);
    }
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SURVEY_ASSIGNED',
      `${st.name} · ${site.code}`,
      `Explicitly assigned End-of-Site Student Evaluation Survey for ${site.name}.`
    );
    triggerToast(`Assigned ${site.code} End-of-Site Survey to ${st.shortName || st.name}.`);
  };

  // Student: Submit Assigned End-of-Site Evaluation Survey
  const handleSubmitEndOfSiteSurvey = (surveyId: string, score: string, comment: string) => {
    if (!currentUser) return;
    const target = surveyAssignments.find((s) => s.id === surveyId);
    if (!target) return;
    setSurveyAssignments((prev) =>
      prev.map((s) =>
        s.id === surveyId
          ? { ...s, completed: true, score, comment, submittedAt: new Date().toLocaleString() + ' EST' }
          : s
      )
    );
    appendAudit(
      currentUser.name,
      'Student',
      'END_OF_SITE_SURVEY_SUBMITTED',
      `${target.siteCode} (${target.siteName})`,
      `Rating: ${score} | Feedback: "${comment.slice(0, 80)}"`
    );
    triggerToast(`Submitted ${target.siteCode} End-of-Site Evaluation Survey.`);
  };

  // Admin: Manual Email Dispatch
  const handleManualDispatchEmail = (recipientGroup: string, templateId: string) => {
    if (!currentUser) return;
    const tpl = emailTemplates.find((t) => t.id === templateId) || emailTemplates[0];
    if (!tpl) return;
    const sentAt = new Date().toLocaleString() + ' EST';
    setDispatchedEmails((prev) => [
      {
        id: `EML-${Date.now()}`,
        templateCode: tpl.code,
        recipient: recipientGroup,
        subject: tpl.subject,
        bodyPreview: tpl.body,
        sentAt,
        triggerSource: 'Manual Dispatch',
        deliveryStatus: 'Delivered',
        deliveredAt: sentAt,
      },
      ...prev,
    ]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'EMAIL_DISPATCHED',
      `${tpl.code} → ${recipientGroup}`,
      `Dispatched email template "${tpl.subject}" to ${recipientGroup}.`
    );
    triggerToast(`Dispatched ${tpl.code} to ${recipientGroup}.`);
  };

  // Admin: Share Document (Text, PDF, or Image) to Cohort / Site & Cloud Storage Vault
  const handleAddSharedDocument = async (payload: {
    name: string;
    audience: string;
    category: string;
    siteId?: string;
    file?: File;
  }) => {
    if (!currentUser) return;

    if (payload.file && firebaseUser && cloudHydrated) {
      try {
        const { docItem, storageUploaded } = await uploadClinicalDocumentToCloud(
          firebaseUser.uid,
          currentUser.name,
          isAdminAccount,
          payload.file,
          {
            title: payload.name,
            category: payload.category,
            audience: payload.audience,
            siteId: payload.siteId,
            visibility: isAdminAccount ? 'program' : 'private',
          }
        );
        setSharedDocuments((prev) => [docItem, ...prev]);
        appendAudit(
          currentUser.name,
          currentUser.role,
          'SHARED_DOCUMENT_UPLOADED',
          `${docItem.name} (${docItem.audience})`,
          `Uploaded ${docItem.mimeType} (${Math.round(
            (docItem.fileSizeBytes || 0) / 1024
          )} KB) to ${storageUploaded ? 'Firebase Cloud Storage + Firestore' : 'Firestore Metadata Vault'}.`
        );
        triggerToast(
          storageUploaded
            ? `Uploaded "${docItem.name}" to Firebase Cloud Storage & Firestore.`
            : `Saved "${docItem.name}" metadata to Firestore.`
        );
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed.';
        triggerToast(`Document upload error: ${msg}`, 'error');
        return;
      }
    }

    const localPreviewUrl = payload.file ? URL.createObjectURL(payload.file) : undefined;
    const docItem: SharedDocumentItem = {
      id: `DOC-${Date.now()}`,
      name: payload.name,
      audience: payload.audience,
      category: payload.category,
      siteId: payload.siteId,
      uploadedBy: currentUser.name,
      uploadedDate: new Date().toISOString().slice(0, 10),
      fileName: payload.file?.name,
      mimeType: payload.file?.type,
      fileSizeBytes: payload.file?.size,
      downloadUrl: localPreviewUrl,
    };
    setSharedDocuments((prev) => [docItem, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SHARED_DOCUMENT_PUBLISHED',
      `${docItem.name} (${docItem.audience})`,
      `Published ${docItem.category} to ${docItem.audience}.`
    );
    triggerToast(`Shared "${docItem.name}" with ${docItem.audience}.`);
  };

  // Admin: Update Proctor Role (8 Clinical Roles) & Regulatory Credentials (NYS DOH / ARRT / BLS)
  const handleUpdateProctorCredentials = (payload: {
    proctorId: string;
    role: ClinicalRoleCode;
    title: string;
    nysDohLicense: string;
    arrtId: string;
    blsExp: string;
  }) => {
    if (!currentUser) return;
    const target = proctors.find((p) => p.id === payload.proctorId);
    if (!target) return;
    setProctors((prev) =>
      prev.map((p) =>
        p.id === payload.proctorId
          ? {
              ...p,
              role: payload.role,
              title: payload.title,
              nysDohLicense: payload.nysDohLicense,
              arrtId: payload.arrtId,
              blsExp: payload.blsExp,
            }
          : p
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'PROCTOR_CREDENTIALS_UPDATED',
      `${target.name} (${payload.role})`,
      `Title: ${payload.title} | NYS DOH: ${payload.nysDohLicense} | ARRT: ${payload.arrtId} | BLS Exp: ${payload.blsExp}.`
    );
    triggerToast(`Saved role & regulatory credentials for ${target.shortName || target.name}.`);
  };

  // Admin: Update Student Demographics (Phone, Address, Title)
  const handleUpdateStudentDemographics = (payload: {
    studentId: string;
    phone: string;
    address: string;
    title: string;
  }) => {
    if (!currentUser) return;
    const target = students.find((s) => s.id === payload.studentId);
    if (!target) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === payload.studentId
          ? { ...s, phone: payload.phone, address: payload.address, title: payload.title }
          : s
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_DEMOGRAPHICS_UPDATED',
      `${target.name} (${target.id})`,
      `Title: ${payload.title} | Phone: ${payload.phone} | Address: ${payload.address}.`
    );
    triggerToast(`Updated demographics for ${target.shortName || target.name}.`);
  };

  // Admin: Create Custom Email Template
  const handleCreateEmailTemplate = (payload: {
    code: string;
    trigger: string;
    subject: string;
    body: string;
  }) => {
    if (!currentUser) return;
    const newTpl: EmailTemplateRule = {
      id: `ETPL-${Date.now()}`,
      code: payload.code,
      trigger: payload.trigger,
      subject: payload.subject,
      body: payload.body,
    };
    setEmailTemplates((prev) => [newTpl, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'EMAIL_TEMPLATE_CREATED',
      payload.code,
      `Created email notification template "${payload.subject}" (Trigger: ${payload.trigger}).`
    );
    triggerToast(`Created email template ${payload.code}.`);
  };

  // Admin: Schedule Proctor Clinical Evaluation Alert Window
  const handleCreateEvalAlert = (payload: {
    title: string;
    startDate: string;
    endDate: string;
    siteId: string;
    cohort: string;
    targetProctorId: string;
    instructions: string;
  }) => {
    if (!currentUser) return;
    const site = clinicalSites.find((s) => s.id === payload.siteId);
    const created: ScheduledEvaluationAlert = {
      id: `EVAL-ALERT-${Date.now()}`,
      title: payload.title,
      startDate: payload.startDate,
      endDate: payload.endDate,
      siteId: payload.siteId,
      siteCode: payload.siteId === 'ALL' ? 'ALL SITES' : site?.code || payload.siteId,
      cohort: payload.cohort,
      targetProctorId: payload.targetProctorId,
      instructions: payload.instructions,
      active: true,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString().slice(0, 10),
      acknowledgedByProctorIds: [],
    };
    setScheduledEvalAlerts((prev) => [created, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'EVALUATION_ALERT_SCHEDULED',
      `${created.title} (${created.startDate} → ${created.endDate})`,
      `Scheduled Proctor evaluation window for ${created.siteCode} · ${created.cohort}.`
    );
    triggerToast(`Scheduled Proctor evaluation alert: "${created.title}".`);
  };

  const handleToggleEvalAlert = (alertId: string) => {
    if (!currentUser) return;
    const target = scheduledEvalAlerts.find((a) => a.id === alertId);
    if (!target) return;
    setScheduledEvalAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, active: !a.active } : a))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'EVALUATION_ALERT_TOGGLED',
      target.title,
      `Set evaluation alert status to ${!target.active ? 'Active' : 'Paused'}.`
    );
  };

  const handleDeleteEvalAlert = (alertId: string) => {
    if (!currentUser) return;
    const target = scheduledEvalAlerts.find((a) => a.id === alertId);
    setScheduledEvalAlerts((prev) => prev.filter((a) => a.id !== alertId));
    if (target) {
      appendAudit(
        currentUser.name,
        currentUser.role,
        'EVALUATION_ALERT_REMOVED',
        target.title,
        `Removed scheduled Proctor evaluation alert.`
      );
      triggerToast(`Removed evaluation alert "${target.title}".`);
    }
  };

  const handleAcknowledgeEvalAlert = (alertId: string) => {
    if (!currentUser) return;
    const target = scheduledEvalAlerts.find((a) => a.id === alertId);
    if (!target) return;
    setScheduledEvalAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              acknowledgedByProctorIds: a.acknowledgedByProctorIds.includes(currentUser.id)
                ? a.acknowledgedByProctorIds
                : [...a.acknowledgedByProctorIds, currentUser.id],
            }
          : a
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'EVALUATION_ALERT_ACKNOWLEDGED',
      target.title,
      `Proctor acknowledged scheduled evaluation window (${target.startDate} → ${target.endDate}).`
    );
    triggerToast(`Acknowledged evaluation window: "${target.title}".`);
  };

  // Admin: Clinical App Rules Configuration
  const handleToggleClinicalRule = (ruleId: string) => {
    if (!currentUser) return;
    const target = clinicalRules.find((r) => r.id === ruleId);
    if (!target) return;
    setClinicalRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'CLINICAL_RULE_UPDATED',
      target.name,
      `${!target.enabled ? 'Enabled' : 'Disabled'} ${target.category} rule.`
    );
    triggerToast(`${!target.enabled ? 'Enabled' : 'Disabled'} rule: ${target.name}.`);
  };

  const handleCreateClinicalRule = (payload: {
    name: string;
    category: ClinicalAppRule['category'];
    condition: string;
    action: string;
  }) => {
    if (!currentUser) return;
    const newRule: ClinicalAppRule = {
      id: `RULE-${Date.now()}`,
      name: payload.name,
      category: payload.category,
      condition: payload.condition,
      action: payload.action,
      enabled: true,
      createdBy: currentUser.name,
    };
    setClinicalRules((prev) => [newRule, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'CLINICAL_RULE_CREATED',
      payload.name,
      `Added ${payload.category} rule: IF ${payload.condition} THEN ${payload.action}.`
    );
    triggerToast(`Added clinical rule "${payload.name}".`);
  };

  // Admin: Role Permission Matrix Toggle
  const handleToggleRolePermission = (
    roleCode: ClinicalRoleCode,
    field: keyof Omit<RolePermissionConfig, 'roleCode' | 'label'>
  ) => {
    if (!currentUser) return;
    setRolePermissions((prev) =>
      prev.map((rp) => (rp.roleCode === roleCode ? { ...rp, [field]: !rp[field] } : rp))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'ROLE_PERMISSION_UPDATED',
      `${roleCode} · ${field}`,
      `Toggled ${field} capability for role ${roleCode}.`
    );
    triggerToast(`Updated ${roleCode} role permissions.`);
  };

  // ==========================================================================
  // 8 CORE HIGHER ED & EXXAT CLINICAL MANAGEMENT MODULE HANDLERS
  // ==========================================================================

  // 1. Preceptor & Site Availability Collection ("No-Login" Slot Request Links)
  const handleCreateSlotRequest = (payload: {
    siteId: string;
    coordinatorName: string;
    coordinatorEmail: string;
    rotationBlock: string;
    expiresAt: string;
  }) => {
    if (!currentUser) return;
    const site = clinicalSites.find((s) => s.id === payload.siteId);
    if (!site) return;

    const randomPin = Math.floor(1000 + Math.random() * 9000);
    const token = `RAD-SLOT-${site.code}-${randomPin}`;
    const shareUrl = `https://radteaching.app/slots/${token}`;
    const nowStr = new Date().toLocaleString() + ' EST';

    const created: SiteSlotRequestLink = {
      id: `SLR-${Date.now()}`,
      siteId: site.id,
      siteCode: site.code,
      siteName: site.name,
      coordinatorName: payload.coordinatorName.trim(),
      coordinatorEmail: payload.coordinatorEmail.trim(),
      rotationBlock: payload.rotationBlock,
      token,
      shareUrl,
      createdAt: new Date().toISOString().slice(0, 10),
      expiresAt: payload.expiresAt,
      status: 'Awaiting Response',
    };

    setSlotRequests((prev) => [created, ...prev]);
    setDispatchedEmails((prev) => [
      {
        id: `EML-${Date.now()}`,
        templateCode: 'SITE_SLOT_REQUEST_LINK',
        recipient: `${created.coordinatorName} (${created.coordinatorEmail})`,
        subject: `Clinical Slot Availability Request — ${site.code} (${created.rotationBlock})`,
        bodyPreview: `No-Login Coordinator Link (${token}) generated for ${site.name}. Submit General Rad, Fluoro, Surgical OR & CT/MRI student slot capacity by ${created.expiresAt}.`,
        sentAt: nowStr,
        triggerSource: 'Auto-Rule',
        deliveryStatus: 'Delivered',
        deliveredAt: nowStr,
      },
      ...prev,
    ]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_SLOT_LINK_GENERATED',
      `${site.code} · ${token}`,
      `Generated token-authenticated No-Login slot link for ${created.coordinatorName} (${created.rotationBlock}, expires ${created.expiresAt}).`
    );
    triggerToast(`Generated No-Login Slot Link ${token} for ${site.code} & dispatched email.`);
  };

  const handleSimulateCoordinatorResponse = (payload: {
    requestId: string;
    submittedBy: string;
    startDate: string;
    endDate: string;
    generalRad: number;
    fluoroscopy: number;
    surgicalOr: number;
    ctMri: number;
    notes: string;
  }) => {
    if (!currentUser) return;
    const req = slotRequests.find((r) => r.id === payload.requestId);
    if (!req) return;

    const totalCapacity =
      Math.max(0, payload.generalRad) +
      Math.max(0, payload.fluoroscopy) +
      Math.max(0, payload.surgicalOr) +
      Math.max(0, payload.ctMri);
    const submittedAt = new Date().toLocaleString() + ' EST';

    const response: SiteSlotResponse = {
      id: `SLRES-${Date.now()}`,
      requestId: req.id,
      siteId: req.siteId,
      siteCode: req.siteCode,
      siteName: req.siteName,
      submittedBy: payload.submittedBy.trim() || req.coordinatorName,
      submittedAt,
      rotationBlock: req.rotationBlock,
      startDate: payload.startDate,
      endDate: payload.endDate,
      modalityBreakdown: {
        generalRad: Math.max(0, payload.generalRad),
        fluoroscopy: Math.max(0, payload.fluoroscopy),
        surgicalOr: Math.max(0, payload.surgicalOr),
        ctMri: Math.max(0, payload.ctMri),
      },
      totalCapacity,
      notes: payload.notes.trim(),
      appliedToScheduler: false,
    };

    setSlotResponses((prev) => [response, ...prev]);
    setSlotRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'Responded' } : r))
    );
    appendAudit(
      response.submittedBy,
      'Site Coordinator (No-Login Token)',
      'SITE_SLOT_RESPONSE_RECEIVED',
      `${req.siteCode} · ${totalCapacity} Slots`,
      `Submitted ${req.rotationBlock} capacity (${payload.startDate}–${payload.endDate}): Gen Rad ${payload.generalRad}, Fluoro ${payload.fluoroscopy}, OR ${payload.surgicalOr}, CT/MRI ${payload.ctMri}.`
    );
    triggerToast(`Received ${totalCapacity} clinical slots from ${req.siteCode} coordinator.`);
  };

  const handleApplySlotResponseToScheduler = (responseId: string) => {
    if (!currentUser) return;
    const resp = slotResponses.find((r) => r.id === responseId);
    if (!resp) return;

    setClinicalSites((prev) =>
      prev.map((s) =>
        s.id === resp.siteId ? { ...s, studentCapacity: Math.max(1, resp.totalCapacity) } : s
      )
    );
    setSlotResponses((prev) =>
      prev.map((r) => (r.id === responseId ? { ...r, appliedToScheduler: true } : r))
    );
    setSlotRequests((prev) =>
      prev.map((req) =>
        req.id === resp.requestId ? { ...req, status: 'Applied to Scheduler' } : req
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_CAPACITY_SYNCED_FROM_SLOTS',
      `${resp.siteCode} → Cap ${resp.totalCapacity}`,
      `Applied incoming coordinator slot response (${resp.rotationBlock}) to Auto-Scheduler studentCapacity limit.`
    );
    triggerToast(
      `Synced ${resp.siteCode} Auto-Scheduler capacity to ${resp.totalCapacity} student slots.`
    );
  };

  // 2. Student Clinical Wishlist / Site Preference Bidding
  const handleSaveStudentWishlist = (payload: {
    studentId: string;
    studentName: string;
    cohort: string;
    rotationBlock: string;
    rankedSiteIds: [string, string, string];
    specialtyFocuses: WishlistSpecialtyFocus[];
    notes: string;
  }) => {
    if (!currentUser) return;
    const submittedAt = new Date().toLocaleString() + ' EST';
    setStudentWishlists((prev) => {
      const existing = prev.find((w) => w.studentId === payload.studentId);
      if (existing) {
        return prev.map((w) =>
          w.studentId === payload.studentId ? { ...w, ...payload, submittedAt } : w
        );
      }
      return [
        {
          id: `WSH-${Date.now()}`,
          ...payload,
          submittedAt,
        },
        ...prev,
      ];
    });
    const rankedCodes = payload.rankedSiteIds
      .map((id) => clinicalSites.find((s) => s.id === id)?.code || id)
      .join(' > ');
    appendAudit(
      currentUser.name,
      currentUser.role,
      'STUDENT_WISHLIST_SUBMITTED',
      `${payload.studentName} (${payload.rotationBlock})`,
      `Ranked Sites: ${rankedCodes} | Specialties: ${payload.specialtyFocuses.join(', ') || 'None'}.`
    );
    triggerToast(`Saved Top-3 Clinical Site Wishlist (${rankedCodes}) for ${payload.rotationBlock}.`);
  };

  // 3. Confidential Clinical Incident, Needle-Stick & Radiation Exposure Reporting
  const handleSubmitIncident = (payload: {
    category: IncidentCategory;
    severity: 'Urgent' | 'High' | 'Moderate';
    reportedByRole: 'Student' | 'Proctor';
    reportedById: string;
    reportedByName: string;
    siteId: string;
    incidentDate: string;
    involvedPreceptor: string;
    immediateActionTaken: string;
    description: string;
  }) => {
    if (!currentUser) return;
    const site = clinicalSites.find((s) => s.id === payload.siteId) || clinicalSites[0];
    const submittedAt = new Date().toLocaleString() + ' EST';
    const created: ClinicalIncidentReport = {
      id: `INC-${300 + incidentReports.length + 1}`,
      category: payload.category,
      severity: payload.severity,
      reportedByRole: payload.reportedByRole,
      reportedById: payload.reportedById,
      reportedByName: payload.reportedByName,
      siteId: site?.id || payload.siteId,
      siteCode: site?.code || 'SITE',
      siteName: site?.name || 'Clinical Site',
      incidentDate: payload.incidentDate,
      involvedPreceptor: payload.involvedPreceptor.trim() || 'Not specified',
      immediateActionTaken: payload.immediateActionTaken.trim(),
      description: payload.description.trim(),
      confidential: true,
      status: 'Open — Urgent Review',
      submittedAt,
    };

    setIncidentReports((prev) => [created, ...prev]);
    setProctorInAppAlerts((prev) => [
      {
        id: `PN-INC-${Date.now()}`,
        type: 'alert',
        title: `URGENT CONFIDENTIAL INCIDENT: ${created.category}`,
        detail: `${created.reportedByRole} filed confidential safety report ${created.id} at ${created.siteCode} (${created.incidentDate}). Program Director review required.`,
        siteCode: created.siteCode,
        time: 'Just now',
        unread: true,
        senderRole: payload.reportedByRole,
        senderName: payload.reportedByName,
        recipientRole: 'Admin',
        recipientLabel: 'Program Admin & RSO',
      },
      ...prev,
    ]);
    appendAudit(
      payload.reportedByName,
      payload.reportedByRole,
      'CONFIDENTIAL_INCIDENT_REPORTED',
      `${created.id} · ${created.siteCode}`,
      `Category: ${created.category} | Severity: ${created.severity} | HIPAA-Scrubbed confidential queue routed directly to Program Director.`
    );
    triggerToast(
      `Confidential Incident ${created.id} filed & routed immediately to Program Director.`,
      'error'
    );
  };

  const handleUpdateIncidentStatus = (
    incidentId: string,
    status: ClinicalIncidentReport['status'],
    adminReviewNotes: string
  ) => {
    if (!currentUser) return;
    const target = incidentReports.find((i) => i.id === incidentId);
    if (!target) return;
    setIncidentReports((prev) =>
      prev.map((inc) =>
        inc.id === incidentId ? { ...inc, status, adminReviewNotes: adminReviewNotes.trim() } : inc
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'INCIDENT_REPORT_UPDATED',
      `${target.id} (${target.siteCode})`,
      `Status changed to "${status}". Follow-up note recorded.`
    );
    triggerToast(`Incident ${target.id} updated to "${status}".`);
  };

  // 4. Student Self-Evaluation & Reflective Clinical Journal
  const handleSubmitSelfEvaluation = (payload: {
    studentId: string;
    studentName: string;
    evaluationWeek: string;
    rubricScores: LikertRubricScores;
    professionalismGpa: number;
    reflectiveJournal: string;
    clinicalTakeaway: string;
  }) => {
    if (!currentUser) return;
    const created: StudentSelfEvaluation = {
      id: `SELF-${200 + studentSelfEvaluations.length + 1}`,
      studentId: payload.studentId,
      studentName: payload.studentName,
      evaluationWeek: payload.evaluationWeek,
      date: new Date().toISOString().slice(0, 10),
      rubricScores: { ...payload.rubricScores },
      professionalismGpa: payload.professionalismGpa,
      reflectiveJournal: payload.reflectiveJournal.trim(),
      clinicalTakeaway: payload.clinicalTakeaway.trim(),
    };
    setStudentSelfEvaluations((prev) => [created, ...prev]);
    appendAudit(
      currentUser.name,
      'Student',
      'STUDENT_SELF_EVAL_SUBMITTED',
      `${created.evaluationWeek} (Self Avg ${created.professionalismGpa.toFixed(2)})`,
      `Submitted 5-Point Likert Self-Evaluation & Reflective Clinical Journal entry for side-by-side Proctor review.`
    );
    triggerToast(
      `Self-Evaluation & Reflective Journal saved for ${created.evaluationWeek} (Avg ${created.professionalismGpa.toFixed(2)} / 5.00).`
    );
  };

  // 5. Didactic Course-to-Competency Curriculum Mapping (cascades to Lab Readiness Gate)
  const handleToggleDidacticCourse = (courseId: string, studentId?: string) => {
    if (!currentUser) return;
    const course = didacticCourses.find((c) => c.id === courseId);
    if (!course) return;

    if (studentId) {
      const student = students.find((s) => s.id === studentId);
      const currentVal =
        course.studentOverrides?.[studentId] !== undefined
          ? course.studentOverrides[studentId]
          : course.programCompleted;
      const nextVal = !currentVal;

      setDidacticCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? {
                ...c,
                studentOverrides: {
                  ...(c.studentOverrides || {}),
                  [studentId]: nextVal,
                },
              }
            : c
        )
      );
      setStudentLabOverrides((prev) => {
        const nextStudentMap = { ...(prev[studentId] || {}) };
        course.mappedRegions.forEach((reg) => {
          nextStudentMap[reg] = nextVal;
        });
        return { ...prev, [studentId]: nextStudentMap };
      });
      appendAudit(
        currentUser.name,
        currentUser.role,
        'DIDACTIC_COURSE_STUDENT_UPDATED',
        `${course.courseCode} · ${student?.name || studentId}`,
        `Marked ${nextVal ? 'Completed' : 'In Progress'} — synced ${course.mappedRegions.join(
          ', '
        )} to ${nextVal ? 'Lab Cleared' : 'Practice Only'}.`
      );
      triggerToast(
        `${course.courseCode} set to ${nextVal ? 'Completed' : 'In Progress'} for ${
          student?.shortName || studentId
        } (${course.mappedRegions.join(', ')} updated).`
      );
      return;
    }

    const nextProgramVal = !course.programCompleted;
    setDidacticCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, programCompleted: nextProgramVal } : c))
    );
    setLabClearedRegions((prev) => {
      const nextMap = { ...prev };
      course.mappedRegions.forEach((reg) => {
        nextMap[reg] = nextProgramVal;
      });
      return nextMap;
    });
    appendAudit(
      currentUser.name,
      currentUser.role,
      'DIDACTIC_COURSE_CURRICULUM_TOGGLED',
      `${course.courseCode} (${course.courseTitle})`,
      `Program completion set to ${nextProgramVal ? 'Completed' : 'In Progress'} — synced regions [${course.mappedRegions.join(
        ', '
      )}] to ${nextProgramVal ? 'Lab Cleared' : 'Practice Only'}.`
    );
    triggerToast(
      `${course.courseCode} marked ${nextProgramVal ? 'Completed' : 'In Progress'} — ${course.mappedRegions.join(
        ', '
      )} updated.`
    );
  };

  // 6. Custom Electronic Checklist/Form Builder & Email Read/Open Tracking
  const handleCreateCustomForm = (payload: {
    title: string;
    category: CustomClinicalForm['category'];
    targetAudience: CustomClinicalForm['targetAudience'];
    siteCode: string;
    description: string;
    fields: CustomFormField[];
  }) => {
    if (!currentUser) return;
    const created: CustomClinicalForm = {
      id: `FORM-${Date.now()}`,
      title: payload.title.trim(),
      category: payload.category,
      targetAudience: payload.targetAudience,
      siteCode: payload.siteCode,
      description: payload.description.trim(),
      fields: payload.fields,
      publishedAt: new Date().toISOString().slice(0, 10),
      createdBy: currentUser.name,
      active: true,
    };
    setCustomForms((prev) => [created, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'CUSTOM_FORM_PUBLISHED',
      `${created.title} (${created.targetAudience})`,
      `Published ${created.category} with ${created.fields.length} fields for ${created.siteCode}.`
    );
    triggerToast(
      `Published custom checklist "${created.title}" to ${created.targetAudience} portal(s).`
    );
  };

  const handleToggleCustomFormActive = (formId: string) => {
    if (!currentUser) return;
    const target = customForms.find((f) => f.id === formId);
    if (!target) return;
    const nextActive = !target.active;
    setCustomForms((prev) =>
      prev.map((f) => (f.id === formId ? { ...f, active: nextActive } : f))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'CUSTOM_FORM_STATUS_CHANGED',
      target.title,
      `Set electronic checklist status to ${nextActive ? 'Active' : 'Archived'}.`
    );
    triggerToast(`Custom form "${target.title}" is now ${nextActive ? 'Active' : 'Archived'}.`);
  };

  const handleSubmitCustomForm = (payload: {
    formId: string;
    formTitle: string;
    submittedByRole: 'Student' | 'Proctor';
    submittedById: string;
    submittedByName: string;
    responses: Record<string, string | boolean>;
  }) => {
    if (!currentUser) return;
    const submittedAt = new Date().toLocaleString() + ' EST';
    const created: CustomFormSubmission = {
      id: `FSUB-${Date.now()}`,
      ...payload,
      submittedAt,
    };
    setCustomFormSubmissions((prev) => [created, ...prev]);
    appendAudit(
      payload.submittedByName,
      payload.submittedByRole,
      'CUSTOM_FORM_SUBMITTED',
      `${payload.formTitle} (${created.id})`,
      `Completed electronic checklist (${Object.keys(payload.responses).length} fields signed).`
    );
    triggerToast(`Submitted signed electronic checklist "${payload.formTitle}".`);
  };

  const handleSimulateEmailOpen = (emailId: string) => {
    if (!currentUser) return;
    const target = dispatchedEmails.find((e) => e.id === emailId);
    if (!target) return;
    const openedAt = new Date().toLocaleString() + ' EST';
    setDispatchedEmails((prev) =>
      prev.map((e) =>
        e.id === emailId
          ? {
              ...e,
              deliveryStatus: 'Opened',
              deliveredAt: e.deliveredAt || e.sentAt,
              openedAt,
              openedBy: e.recipient.split('(')[0].trim() || 'Recipient',
            }
          : e
      )
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'EMAIL_READ_RECEIPT_RECORDED',
      `${target.templateCode} · ${target.recipient}`,
      `Confirmed recipient read receipt at ${openedAt}.`
    );
    triggerToast(`Logged recipient open receipt for ${target.templateCode}.`);
  };

  // 7. Clinical Site Honorarium / Placement Stipend Tracking
  const handleUpdateSiteHonorarium = (siteId: string, honorarium: SiteHonorariumConfig) => {
    if (!currentUser) return;
    const site = clinicalSites.find((s) => s.id === siteId);
    if (!site) return;
    setClinicalSites((prev) =>
      prev.map((s) => (s.id === siteId ? { ...s, honorarium } : s))
    );
    appendAudit(
      currentUser.name,
      currentUser.role,
      'SITE_HONORARIUM_UPDATED',
      `${site.code} · ${site.name}`,
      honorarium.enabled
        ? `Stipend: $${honorarium.ratePerStudent} (${honorarium.billingCycle}) | Status: ${honorarium.invoiceStatus} | Payee: ${honorarium.payeeContact}`
        : `Marked as Unpaid Clinical Affiliate (Honorarium Disabled).`
    );
    triggerToast(`Saved honorarium & stipend settings for ${site.code}.`);
  };

  // 8. JRCERT Graduate Outcomes, ARRT Registry Pass Rate & Partner Hospital Job Board
  const handleAddCohortOutcome = (payload: Omit<CohortOutcomeRecord, 'id'>) => {
    if (!currentUser) return;
    const created: CohortOutcomeRecord = {
      id: `OUT-${Date.now()}`,
      ...payload,
    };
    setCohortOutcomes((prev) => [created, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'JRCERT_COHORT_OUTCOME_RECORDED',
      `${created.cohortName} (${created.graduationYear})`,
      `ARRT 1st-Time Pass: ${created.arrtFirstTimePassRate}% | 12-Mo Placement: ${created.jobPlacement12MoRate}% | Site Hire: ${created.hiredByClinicalSiteRate}%.`
    );
    triggerToast(`Added JRCERT graduate outcome record for ${created.cohortName}.`);
  };

  const handleCreatePartnerJob = (
    payload: Omit<PartnerJobPosting, 'id' | 'postedDate' | 'applicantIds'>
  ) => {
    if (!currentUser) return;
    const created: PartnerJobPosting = {
      id: `JOB-${Date.now()}`,
      ...payload,
      postedDate: new Date().toISOString().slice(0, 10),
      applicantIds: [],
    };
    setPartnerJobs((prev) => [created, ...prev]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'PARTNER_JOB_POSTED',
      `${created.siteCode} · ${created.title}`,
      `Published ${created.employmentType} (${created.modality}) opportunity to graduating student Job Board.`
    );
    triggerToast(`Published "${created.title}" at ${created.siteCode} to the Student Job Board.`);
  };

  const handleExpressJobInterest = (jobId: string, studentId: string) => {
    if (!currentUser) return;
    const job = partnerJobs.find((j) => j.id === jobId);
    if (!job || job.applicantIds.includes(studentId)) return;
    setPartnerJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, applicantIds: [...j.applicantIds, studentId] } : j
      )
    );
    appendAudit(
      currentUser.name,
      'Student',
      'PARTNER_JOB_INTEREST_SUBMITTED',
      `${job.siteCode} · ${job.title}`,
      `Student expressed interest / applied for ${job.title} at ${job.siteName} (Contact: ${job.contactName}).`
    );
    triggerToast(`Interest sent to ${job.contactName} at ${job.siteName} for "${job.title}".`);
  };

  const handleExportCSV = () => {
    if (!currentUser) return;
    const headers = [
      'Log ID',
      'Student',
      'Procedure',
      'Anatomical Region',
      'Requirement Type',
      'Clinical Site',
      'Date',
      'Mode',
      'Views Taken',
      'kVp',
      'mAs',
      'Status',
      'Competency Level',
      'Proctor',
      'Student Attested',
      'Proctor Attested',
    ];
    const rows = logs.map((l) => [
      l.id,
      `"${l.studentName}"`,
      `"${l.procedureName}"`,
      `"${l.region}"`,
      l.reqType,
      `"${l.siteName}"`,
      l.datePerformed,
      l.mode,
      `"${l.viewsTaken}"`,
      l.technique.kVp,
      l.technique.mAs,
      l.status,
      `"${l.competencyLevel}"`,
      `"${l.proctorName}"`,
      l.studentAttested ? 'YES' : 'NO',
      l.proctorAttested ? 'YES' : 'NO',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `RadTeaching_ClinicalCompetency_Export_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    appendAudit(
      currentUser.name,
      currentUser.role,
      'DATA_EXPORT_CSV',
      'All Competency Records',
      `Exported ${logs.length} clinical competency records to CSV.`
    );
    triggerToast('Clinical Competency & Audit CSV exported.');
  };

  const studentFormState = {
    logMode,
    setLogMode,
    viewEntries,
    setViewEntries,
    quickCaseRole,
    setQuickCaseRole,
    quickCaseTakeaways,
    setQuickCaseTakeaways,
    examSearchQuery,
    setExamSearchQuery,
    selectedRegionFilter,
    setSelectedRegionFilter,
    selectedProcId,
    setSelectedProcId,
    selectedSiteId,
    setSelectedSiteId,
    datePerformed,
    setDatePerformed,
    patientRef,
    setPatientRef,
    execMode,
    setExecMode,
    viewsTaken,
    setViewsTaken,
    kvp,
    setKvp,
    mas,
    setMas,
    sid,
    setSid,
    gridMode,
    setGridMode,
    studentNotes,
    setStudentNotes,
    repeatRequired,
    setRepeatRequired,
    repeatReason,
    setRepeatReason,
    deIdCritiqueRef,
    setDeIdCritiqueRef,
    studentAttestChecked,
    setStudentAttestChecked,
    selectedCertId,
    setSelectedCertId,
    certCredentialNum,
    setCertCredentialNum,
    certIssueDate,
    setCertIssueDate,
    certExpDate,
    setCertExpDate,
    certSiteId,
    setCertSiteId,
  };

  const proctorReviewState = {
    reviewingLog,
    setReviewingLog,
    proctorDecision,
    setProctorDecision,
    proctorRating,
    setProctorRating,
    proctorNotes,
    setProctorNotes,
    proctorAttestChecked,
    setProctorAttestChecked,
    coveringTechId,
    setCoveringTechId,
    overallRating,
    setOverallRating,
    overallSummary,
    setOverallSummary,
    evaluationWeek,
    setEvaluationWeek,
    likertScores,
    setLikertScores,
  };

  // Reusable Theme Toggle Control
  const renderThemeToggle = (compact = false) => (
    <button
      type="button"
      onClick={toggleTheme}
      className={`${
        compact ? 'min-h-[38px] min-w-[38px] px-2.5' : 'px-3 py-1.5'
      } rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 dark:bg-[#071c46] dark:hover:bg-sky-950/70 dark:border-sky-500/25 dark:text-sky-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0`}
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-700" />}
      {!compact && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );

  // ==========================================================================
  // RENDER: FULL-SCREEN LOGIN PORTAL (DESKTOP SPLIT + MOBILE NATIVE)
  // ==========================================================================
  if ((!firebaseUser && !isLocalDemoVideo) || !currentUser) {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col lg:grid lg:grid-cols-12 rad-canvas-bg text-slate-900 dark:text-slate-100">
        {/* Left Full-Height Brand Showcase (Desktop Only) */}
        <section className="hidden lg:flex lg:col-span-7 flex-col justify-between p-12 border-r border-slate-200 dark:border-sky-500/20">
          <div className="flex items-center justify-between">
            <RadManagementLogo size="lg" />
          </div>

          <div className="max-w-2xl space-y-8">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
                Clinical Competency Compliance &amp; Verification Engine
              </p>
              <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                Unified Clinical Verification for Radiography Programs
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Real-time exam documentation, direct in-person proctor attestations, BLS/ACLS certification tracking, and multi-site compliance analytics.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              {[
                {
                  key: 'student' as RoleKey,
                  title: 'Student Portal',
                  desc: 'Log radiology exams, views, technical factors, and BLS/ACLS certs.',
                  icon: Stethoscope,
                },
                {
                  key: 'proctor' as RoleKey,
                  title: 'Proctor / Lead',
                  desc: 'Review assigned student exams, attest observation, or return for revision.',
                  icon: UserCheck,
                },
                {
                  key: 'admin' as RoleKey,
                  title: 'Program Admin',
                  desc: 'Monitor pacing alerts, site distributions, audit trails, and CSV exports.',
                  icon: ShieldCheck,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.key}
                    className="text-left p-5 rounded-xl border bg-white/80 dark:bg-[#071c46]/65 border-slate-200 dark:border-sky-500/25"
                  >
                    <Icon className="w-5 h-5 mb-3 text-sky-600 dark:text-sky-400" />
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{card.title}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            © 2026 RADMANAGEMENT LLC · RadTeaching Clinical Education Suite
          </div>
        </section>

        {/* Right Full-Height Sign-In Panel (Full-Screen on Mobile) */}
        <section className="flex-1 lg:col-span-5 flex flex-col justify-between bg-white/95 dark:bg-[#071c46]/85 backdrop-blur-xl p-6 sm:p-10 lg:p-12">
          <div className="flex items-center justify-between lg:justify-end gap-3 pb-4">
            <div className="lg:hidden">
              <RadManagementLogo size="sm" />
            </div>
            {renderThemeToggle()}
          </div>

          <div className="w-full max-w-md mx-auto my-auto space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sign In to Portal</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Sign in with Google or any provisioned organization email (hospital, college, Microsoft 365, or personal).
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
                {/* Live Firebase Google Account Sign-In */}
                <button
                  type="button"
                  disabled={!authReady || isGoogleAuthBusy}
                  onClick={handleGoogleSignIn}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-white hover:bg-slate-50 dark:bg-[#041434] dark:hover:bg-[#061d4a] border-2 border-sky-500/60 dark:border-sky-400/60 text-slate-900 dark:text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  <span>
                    {!authReady
                      ? 'Checking session...'
                      : isGoogleAuthBusy
                      ? 'Connecting to Firebase...'
                      : 'Continue with Google Account'}
                  </span>
                </button>

                {/* Universal Organization Email & Password Sign-In / First-Time Setup */}
                <EmailPasswordAuthForm
                  disabled={!authReady || isGoogleAuthBusy}
                  onSuccessMessage={(msg) => triggerToast(msg)}
                  onVerifiedRefresh={() => setAuthRefreshTick((t) => t + 1)}
                />
              </>
            )}

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-400/20 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Accounts provisioned under <strong>User Creation</strong> automatically load their assigned Student, Proctor, or Admin role upon verified sign-in.
            </div>
          </div>

          <footer className="lg:hidden pt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            © 2026 RADMANAGEMENT LLC · RadTeaching
          </footer>
        </section>
      </div>
    );
  }

  // ==========================================================================
  // SHARED COMPUTED PORTAL DATA
  // ==========================================================================
  const assignedPendingLogs = logs.filter(
    (l) =>
      l.status === 'Pending Proctor' &&
      (isAdminActingAllProctors || l.assignedProctorId === currentUser.id || currentUser.role !== 'Proctor')
  );
  const unreadProctorNotifications = assignedPendingLogs.filter((l) => l.isNewNotification);

  // Geolocation Rotation & Attendance Projections
  const studentAssignment = rotationAssignments.find(
    (a) => a.studentId === activeStudentId && a.active
  );
  const studentAssignedSite =
    clinicalSites.find((s) => s.id === studentAssignment?.siteId) ||
    (isAdminAccount && currentUser.role === 'Student'
      ? clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT') || clinicalSites[0]
      : undefined);
  const studentShifts = attendanceRecords.filter((r) => r.studentId === activeStudentId);
  const studentActiveShift = studentShifts.find((r) => r.status === 'Active');
  const studentLatestShift = studentShifts[0];
  const studentHourBank = computeClinicalHourBank(studentShifts);
  const primaryStudentMakeUpRequests = makeUpRequests.filter(
    (m) => m.studentId === activeStudentId
  );

  const proctorAttendanceRecords = isAdminActingAllProctors
    ? attendanceRecords
    : attendanceRecords.filter((r) => r.proctorId === currentUser.id);
  const proctorMakeUpRequests = isAdminActingAllProctors
    ? makeUpRequests
    : makeUpRequests.filter((m) => m.proctorId === currentUser.id);
  const unverifiedProctorShifts = proctorAttendanceRecords.filter(
    (r) => !r.proctorVerified && r.status !== 'Missed'
  ).length;

  // Student-Scoped Clinical Modules & Admin Alert Counters
  const primaryStudentPracticeCases = practiceCases.filter(
    (p) => p.studentId === activeStudentId
  );
  const primaryStudentDosimetry = dosimetryReadings.filter(
    (d) => d.studentId === activeStudentId
  );
  const primaryStudentOnboarding = onboardingCredentials.filter(
    (c) => c.studentId === activeStudentId
  );
  const primaryStudentAssignedSurveys = surveyAssignments.filter(
    (s) => s.studentId === activeStudentId && s.assigned
  );
  const primaryStudentWishlist = studentWishlists.find(
    (w) => w.studentId === activeStudentId
  );
  const primaryStudentIncidents = incidentReports.filter(
    (i) => i.reportedById === activeStudentId
  );
  const primaryStudentSelfEvaluations = studentSelfEvaluations.filter(
    (e) => e.studentId === activeStudentId
  );
  const unreadInAppProctorCount = proctorInAppAlerts.filter((a) => {
    if (a.deletedByUserIds?.[activeProctorId]) return false;
    if (a.readByUserIds?.[activeProctorId]) return false;
    const isSentByProctor =
      a.senderId === activeProctorId || (a.senderRole === 'Proctor' && !a.senderId);
    if (isSentByProctor) return false;
    return a.unread;
  }).length;
  const totalUnreadProctorBadge = Math.max(
    unreadProctorNotifications.length,
    unreadInAppProctorCount
  );
  const effectiveStudentLabRegions = resolveEffectiveLabClearedRegions({
    programDefaults: labClearedRegions,
    cohortOverrides: cohortLabOverrides,
    studentOverrides: studentLabOverrides,
    studentId: activeStudentId,
    cohort: activeStudentCohort,
  });
  const primaryStudentUploadedCredentials = studentCredentials.filter(
    (c) => c.studentId === activeStudentId || c.studentUid === firebaseUser?.uid
  );
  const topPendingStudentLog = primaryStudentLogs.find((l) => l.status === 'Pending Proctor');

  const filteredAdminLogs = logs.filter((l) => {
    const q = adminSearch.trim().toLowerCase();
    const matchesSite = adminSiteFilter === 'ALL' || l.siteId === adminSiteFilter;
    const matchesSearch =
      !q ||
      l.procedureName.toLowerCase().includes(q) ||
      l.siteName.toLowerCase().includes(q) ||
      l.region.toLowerCase().includes(q) ||
      l.studentName.toLowerCase().includes(q) ||
      l.studentId.toLowerCase().includes(q) ||
      l.patientRef.toLowerCase().includes(q);
    return matchesSite && matchesSearch;
  });

  const renderToast = toastMessage && (
    <div
      className={`no-print fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto z-50 sm:max-w-md px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-3 text-sm font-medium backdrop-blur-md ${
        toastMessage.type === 'error'
          ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/95 dark:border-rose-500 dark:text-rose-100'
          : 'bg-white border-sky-400 text-slate-900 dark:bg-[#072154]/95 dark:border-sky-400 dark:text-sky-100 shadow-lg dark:shadow-[0_0_25px_rgba(56,189,248,0.35)]'
      }`}
    >
      {toastMessage.type === 'error' ? (
        <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
      ) : (
        <CheckCircle2 className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
      )}
      <span>{toastMessage.msg}</span>
    </div>
  );

  // Mobile Role Switcher Bottom Sheet
  const renderMobileRoleSheet = mobileRoleSheetOpen && (
    <div
      className="fixed inset-0 z-50 bg-black/50 dark:bg-black/65 backdrop-blur-sm flex items-end justify-center"
      onClick={() => setMobileRoleSheetOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white dark:bg-[#071c46] border-t border-slate-200 dark:border-sky-400/35 p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 dark:bg-sky-400/30 rounded-full mx-auto" />
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-slate-900 dark:text-white">Account Profile</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Signed in as {currentUser.name} ({currentUser.role} · {currentUser.id})
            </p>
          </div>
          {renderThemeToggle()}
        </div>

        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 dark:bg-sky-500/15 dark:border-sky-400/30">
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            {currentUser.role} Portal {isAdminAccount ? '(Admin Test Mode Enabled)' : '(Locked to Login)'}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            {currentUser.email}
          </div>
        </div>

        {isAdminAccount && (
          <div className="space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Admin — View &amp; Perform As Role
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'admin' as RoleKey, label: 'Admin' },
                  { key: 'proctor' as RoleKey, label: 'Proctor' },
                  { key: 'student' as RoleKey, label: 'Student' },
                ]
              ).map((item) => {
                const active = currentUser.role.toLowerCase() === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSwitchRole(item.key)}
                    className={`min-h-[44px] rounded-xl border text-xs font-extrabold cursor-pointer transition ${
                      active
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-sky-500/30'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            {currentUser.role === 'Proctor' && (
              <select
                aria-label="Act as specific Proctor"
                value={currentUser.assignedSiteCode === 'ALL' ? 'ALL' : currentUser.id}
                onChange={(e) => handleSwitchRole('proctor', e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-800 dark:text-sky-200"
              >
                <option value="ALL">All Sites (Admin Acting as Proctor)</option>
                {proctors.filter((p) => !p.archived).map((p) => (
                  <option key={p.id} value={p.id}>
                    Proctor: {p.name} ({p.assignedSite})
                  </option>
                ))}
                {clinicalInstructors.filter((ci) => !ci.archived).map((ci) => (
                  <option key={ci.id} value={ci.id}>
                    Instructor: {ci.name}
                  </option>
                ))}
                {siteStaffTechs.filter((t) => !t.archived).map((t) => (
                  <option key={t.id} value={t.id}>
                    Site Tech: {t.name} ({t.siteName})
                  </option>
                ))}
              </select>
            )}
            {currentUser.role === 'Student' && (
              <select
                aria-label="Act as specific Student"
                value={
                  students.some((s) => !s.archived && s.id === currentUser.id)
                    ? currentUser.id
                    : 'ADMIN_SELF_STUDENT'
                }
                onChange={(e) => handleSwitchRole('student', e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-800 dark:text-sky-200"
              >
                {students.filter((s) => !s.archived).map((s) => (
                  <option key={s.id} value={s.id}>
                    Student: {s.name} ({s.assignedSite || 'Pending'})
                  </option>
                ))}
                <option value="ADMIN_SELF_STUDENT">Admin Test Student</option>
              </select>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[48px] rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 dark:bg-rose-950/70 dark:border-rose-500/40 dark:text-rose-200 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  // Reusable Mobile App Shell
  const renderMobilePortalBody = () => (
    <div className="flex flex-col h-full w-full rad-canvas-bg text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Compact 56px Mobile Top App Bar */}
      <header className="no-print sticky top-0 z-30 h-14 px-3.5 bg-white/95 dark:bg-[#041434]/95 backdrop-blur-md border-b border-slate-200 dark:border-sky-500/25 flex items-center justify-between gap-2 shrink-0">
        <RadManagementLogo size="sm" compact />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTrainingVideosOpen(true)}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-slate-100 border border-slate-300 text-sky-700 dark:bg-[#071c46] dark:border-sky-500/30 dark:text-sky-300 cursor-pointer"
            title="Training & Walkthrough Videos"
            aria-label="Training & Walkthrough Videos"
          >
            <PlayCircle className="w-4 h-4" />
          </button>
          {renderThemeToggle(true)}
          <button
            type="button"
            onClick={() => setMobileRoleSheetOpen(true)}
            className="min-h-[38px] px-3 rounded-lg bg-slate-100 border border-slate-300 text-sky-800 dark:bg-[#071c46] dark:border-sky-500/35 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>{currentUser.role}</span>
            {currentUser.role !== 'Proctor' && unreadProctorNotifications.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-slate-100 border border-slate-300 text-slate-700 dark:bg-[#071c46] dark:border-sky-500/25 dark:text-slate-300 cursor-pointer"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Role-Specific Separate Mobile Views */}
      {currentUser.role === 'Student' && (
        <StudentMobileView
          currentUser={currentUser}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          logs={primaryStudentLogs}
          certRecords={certRecords}
          assessments={primaryStudentAssessments}
          practiceCases={primaryStudentPracticeCases}
          dosimetryReadings={primaryStudentDosimetry}
          onboardingCredentials={primaryStudentOnboarding}
          clinicalSites={clinicalSites}
          proctors={proctors}
          scheduleEvents={effectiveScheduleEvents}
          siteFilter={scheduleSiteFilter}
          setSiteFilter={setScheduleSiteFilter}
          assignedSurveys={primaryStudentAssignedSurveys}
          sharedDocuments={sharedDocuments}
          notifications={proctorInAppAlerts}
          onMarkNotificationsRead={handleMarkAllInAppAlertsRead}
          onMarkNotificationRead={handleMarkNotificationRead}
          onReplyNotification={handleReplyNotification}
          onDeleteNotification={handleDeleteNotification}
          onSendNotification={handleSendNotification}
          studentStats={studentStats}
          hourBank={studentHourBank}
          makeUpRequests={primaryStudentMakeUpRequests}
          labClearedRegions={effectiveStudentLabRegions}
          filteredRadiologyExams={filteredRadiologyExams}
          assignment={studentAssignment}
          assignedSite={studentAssignedSite}
          activeShift={studentActiveShift}
          latestShift={studentLatestShift}
          gpsSimMode={gpsSimMode}
          setGpsSimMode={setGpsSimMode}
          onGeofenceCheckIn={handleGeofenceCheckIn}
          onGeofenceCheckOut={handleGeofenceCheckOut}
          onRequestMakeUpShift={handleRequestMakeUpShift}
          onReportUnableToAttend={(ev) => setAbsenceModalEvent(ev)}
          onReportUnableToAttendFromCheckIn={handleReportUnableToAttendFromCheckIn}
          onSubmitEndOfSiteSurvey={handleSubmitEndOfSiteSurvey}
          onOpenQrFastPass={() => setQrFastPassOpen(true)}
          form={studentFormState}
          onSubmitExam={handleStudentSubmit}
          onSubmitCert={handleCertSubmit}
          onResubmitRejected={handleResubmitRejected}
          onAddPracticeCase={handleAddPracticeCase}
          onAddDosimetryReading={handleAddDosimetryReading}
          onAddOnboardingCredential={handleAddOnboardingCredential}
          didacticCourses={didacticCourses}
          studentWishlist={primaryStudentWishlist}
          onSaveWishlist={handleSaveStudentWishlist}
          incidentReports={primaryStudentIncidents}
          onSubmitIncident={handleSubmitIncident}
          selfEvaluations={primaryStudentSelfEvaluations}
          onSubmitSelfEvaluation={handleSubmitSelfEvaluation}
          customForms={customForms}
          customFormSubmissions={customFormSubmissions}
          onSubmitCustomForm={handleSubmitCustomForm}
          partnerJobs={partnerJobs}
          onExpressJobInterest={handleExpressJobInterest}
          quizQuestions={quizQuestions}
          quizAttempts={quizAttempts}
          onCompleteQuizAttempt={handleCompleteQuizAttempt}
        />
      )}

      {currentUser.role === 'Proctor' && (
        <ProctorMobileView
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          currentUserId={currentUser.id}
          allLogs={logs}
          assignedPendingLogs={assignedPendingLogs}
          unreadProctorNotifications={unreadProctorNotifications}
          proctorInAppAlerts={proctorInAppAlerts}
          scheduledEvalAlerts={scheduledEvalAlerts}
          onAcknowledgeEvalAlert={handleAcknowledgeEvalAlert}
          onMarkAllInAppAlertsRead={handleMarkAllInAppAlertsRead}
          onMarkNotificationRead={handleMarkNotificationRead}
          onReplyNotification={handleReplyNotification}
          onDeleteNotification={handleDeleteNotification}
          onSendNotification={handleSendNotification}
          assessments={assessments}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          scheduleEvents={effectiveScheduleEvents}
          siteFilter={scheduleSiteFilter}
          setSiteFilter={setScheduleSiteFilter}
          coveringTechnologists={siteStaffTechs}
          proctorAttendanceRecords={proctorAttendanceRecords}
          makeUpRequests={proctorMakeUpRequests}
          proctorStudentSearch={proctorStudentSearch}
          setProctorStudentSearch={setProctorStudentSearch}
          selectedAssessmentStudentId={selectedAssessmentStudentId}
          setSelectedAssessmentStudentId={setSelectedAssessmentStudentId}
          review={proctorReviewState}
          onAcknowledgeNotifications={handleAcknowledgeNotifications}
          onSubmitDecision={handleProctorDecisionSubmit}
          onAddOverallAssessment={handleAddOverallAssessment}
          onVerifyShift={handleProctorVerifyShift}
          onBatchVerifyShifts={handleBatchVerifyShifts}
          onReviewMakeUpShift={handleReviewMakeUpShift}
          selfEvaluations={studentSelfEvaluations}
          customForms={customForms}
          customFormSubmissions={customFormSubmissions}
          onSubmitCustomForm={handleSubmitCustomForm}
          onSubmitIncident={handleSubmitIncident}
        />
      )}

      {currentUser.role === 'Admin' && (
        <AdminMobileView
          currentUserId={currentUser.id}
          adminName={currentUser.name}
          logs={logs}
          filteredAdminLogs={filteredAdminLogs}
          assignedPendingLogs={assignedPendingLogs}
          auditLogs={auditLogs}
          assessments={assessments}
          siteAnalytics={siteAnalytics}
          studentStats={studentStats}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          rotationAssignments={rotationAssignments}
          attendanceRecords={attendanceRecords}
          makeUpRequests={makeUpRequests}
          labClearedRegions={labClearedRegions}
          studentLabOverrides={studentLabOverrides}
          dosimetryReadings={dosimetryReadings}
          remediationPlans={remediationPlans}
          onboardingCredentials={onboardingCredentials}
          scheduleEvents={effectiveScheduleEvents}
          scheduleSiteFilter={scheduleSiteFilter}
          setScheduleSiteFilter={setScheduleSiteFilter}
          emailTemplates={emailTemplates}
          dispatchedEmails={dispatchedEmails}
          surveyAssignments={surveyAssignments}
          sharedDocuments={sharedDocuments}
          scheduledEvalAlerts={scheduledEvalAlerts}
          clinicalRules={clinicalRules}
          rolePermissions={rolePermissions}
          adminSearch={adminSearch}
          setAdminSearch={setAdminSearch}
          adminSiteFilter={adminSiteFilter}
          setAdminSiteFilter={setAdminSiteFilter}
          adminNoteDrafts={adminNoteDrafts}
          setAdminNoteDrafts={setAdminNoteDrafts}
          selectedAssessmentStudentId={selectedAssessmentStudentId}
          setSelectedAssessmentStudentId={setSelectedAssessmentStudentId}
          overallRating={overallRating}
          setOverallRating={setOverallRating}
          overallSummary={overallSummary}
          setOverallSummary={setOverallSummary}
          onOpenAssignProctorModal={(ev) => setAssignProctorModalEvent(ev)}
          onRunAutoScheduler={handleRunAutoScheduler}
          onCreateAdHocSchedule={handleCreateAdHocSchedule}
          onToggleSiteTag={handleToggleSiteTag}
          onUpdateSiteCapacity={handleUpdateSiteCapacity}
          onToggleSurveyAssigned={handleToggleSurveyAssigned}
          onAssignNewSurvey={handleAssignNewSurvey}
          onSyncAutoSurveys={handleSyncAutoSurveys}
          onManualDispatchEmail={handleManualDispatchEmail}
          onCreateEmailTemplate={handleCreateEmailTemplate}
          onAddSharedDocument={handleAddSharedDocument}
          onUpdateProctorCredentials={handleUpdateProctorCredentials}
          onUpdateStudentDemographics={handleUpdateStudentDemographics}
          onCreateEvalAlert={handleCreateEvalAlert}
          onToggleEvalAlert={handleToggleEvalAlert}
          onDeleteEvalAlert={handleDeleteEvalAlert}
          onToggleClinicalRule={handleToggleClinicalRule}
          onCreateClinicalRule={handleCreateClinicalRule}
          onToggleRolePermission={handleToggleRolePermission}
          onSaveAdminNote={handleSaveAdminNote}
          onAddOverallAssessment={handleAddOverallAssessment}
          onSaveAssignment={handleSaveRotationAssignment}
          onRemoveAssignment={handleRemoveRotationAssignment}
          onToggleLabRegion={handleToggleLabRegion}
          onResetStudentLabOverrides={handleResetStudentLabOverrides}
          onReviewMakeUpShift={handleReviewMakeUpShift}
          onCreateRemediationPlan={handleCreateRemediationPlan}
          onUpdateRemediationStatus={handleUpdateRemediationStatus}
          onAuditReportGenerated={handleAuditReportGenerated}
          onExportCSV={handleExportCSV}
          onCreateStudent={handleCreateStudent}
          onUpdateStudent={handleUpdateStudent}
          onCreateProctor={handleCreateProctor}
          onUpdateProctor={handleUpdateProctor}
          onCreateSite={handleCreateSite}
          onUpdateSite={handleUpdateSite}
          onAssignStudentRole={handleAssignStudentRole}
          onAssignProctorSite={handleAssignProctorSite}
          slotRequests={slotRequests}
          slotResponses={slotResponses}
          onCreateSlotRequest={handleCreateSlotRequest}
          onSimulateCoordinatorResponse={handleSimulateCoordinatorResponse}
          onApplySlotResponseToScheduler={handleApplySlotResponseToScheduler}
          studentWishlists={studentWishlists}
          incidentReports={incidentReports}
          onUpdateIncidentStatus={handleUpdateIncidentStatus}
          studentSelfEvaluations={studentSelfEvaluations}
          didacticCourses={didacticCourses}
          onToggleDidacticCourse={handleToggleDidacticCourse}
          customForms={customForms}
          customFormSubmissions={customFormSubmissions}
          onCreateCustomForm={handleCreateCustomForm}
          onToggleCustomFormActive={handleToggleCustomFormActive}
          onSimulateEmailOpen={handleSimulateEmailOpen}
          onUpdateSiteHonorarium={handleUpdateSiteHonorarium}
          cohortOutcomes={cohortOutcomes}
          partnerJobs={partnerJobs}
          onAddCohortOutcome={handleAddCohortOutcome}
          onCreatePartnerJob={handleCreatePartnerJob}
          notifications={proctorInAppAlerts}
          onMarkAllNotificationsRead={handleMarkAllInAppAlertsRead}
          onMarkNotificationRead={handleMarkNotificationRead}
          onReplyNotification={handleReplyNotification}
          onDeleteNotification={handleDeleteNotification}
          onSendNotification={handleSendNotification}
          quizQuestions={quizQuestions}
          quizAttempts={quizAttempts}
          onSaveQuizQuestion={handleSaveQuizQuestion}
          onDeleteQuizQuestion={handleDeleteQuizQuestion}
        />
      )}
    </div>
  );

  const renderGlobalModals = (
    <>
      <QrFastPassModal
        isOpen={qrFastPassOpen}
        onClose={() => setQrFastPassOpen(false)}
        topPendingLog={topPendingStudentLog}
        studentName={currentUser.role === 'Student' ? currentUser.name : DEMO_USERS.student.name}
        onVerifyWithPin={handleQrFastPassVerify}
      />
      <StudentAbsenceModal
        event={absenceModalEvent}
        onClose={() => setAbsenceModalEvent(null)}
        onConfirmAbsence={handleConfirmStudentAbsence}
      />
      <AssignProctorModal
        event={assignProctorModalEvent}
        proctors={proctors}
        onClose={() => setAssignProctorModalEvent(null)}
        onAssignProctor={handleAssignProctorToScheduleEvent}
      />
      <TrainingVideosModal
        isOpen={trainingVideosOpen}
        onClose={() => setTrainingVideosOpen(false)}
        currentRole={currentUser.role}
        isAdminAccount={isAdminAccount}
      />
    </>
  );

  // ==========================================================================
  // RENDER MODE 1: NATIVE FULL-SCREEN MOBILE VIEW (< 640px, Tablet Removed)
  // ==========================================================================
  if (isMobileViewport) {
    return (
      <div className="w-full h-[100dvh] flex flex-col overflow-hidden bg-slate-100 dark:bg-[#041434]">
        {renderToast}
        {renderMobilePortalBody()}
        {renderMobileRoleSheet}
        {renderGlobalModals}
      </div>
    );
  }

  // ==========================================================================
  // RENDER MODE 2: DESKTOP INTERACTIVE MOBILE VIEW PREVIEW
  // ==========================================================================
  if (viewMode === 'mobile') {
    return (
      <div className="w-full h-screen flex flex-col rad-canvas-bg text-slate-900 dark:text-slate-100 overflow-hidden">
        {renderToast}
        {/* Slim Desktop Preview Toolbar */}
        <header className="no-print h-14 px-6 bg-white/95 dark:bg-[#041434]/95 border-b border-slate-200 dark:border-sky-500/25 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4">
            <RadManagementLogo size="sm" compact />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Mobile View ·{' '}
              <strong className="text-sky-700 dark:text-sky-300">{currentUser.role} Portal</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {isAdminAccount ? (
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#071c46] p-1 rounded-lg border border-slate-200 dark:border-sky-500/25">
                {(
                  [
                    { key: 'admin' as RoleKey, label: 'Admin' },
                    { key: 'proctor' as RoleKey, label: 'Proctor' },
                    { key: 'student' as RoleKey, label: 'Student' },
                  ]
                ).map((item) => {
                  const active = currentUser.role.toLowerCase() === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSwitchRole(item.key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition ${
                        active
                          ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-xs font-bold text-sky-800 dark:text-sky-300">
                {currentUser.role} Portal
              </div>
            )}

            <button
              type="button"
              onClick={() => setTrainingVideosOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-sky-700 dark:bg-[#071c46] dark:hover:bg-sky-950/70 dark:border-sky-500/25 dark:hover:border-sky-400/50 dark:text-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              title="Training & Walkthrough Videos"
            >
              <PlayCircle className="w-3.5 h-3.5 text-sky-500" />
              <span>Walkthrough</span>
            </button>

            {renderThemeToggle()}

            {/* Desktop vs Mobile View Toggle */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#071c46] p-1 rounded-lg border border-slate-200 dark:border-sky-500/25">
              <button
                type="button"
                onClick={() => setViewMode('desktop')}
                className="px-3 py-1 rounded-md text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Full Screen</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mobile')}
                className="px-3 py-1 rounded-md text-xs font-bold bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] flex items-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile View</span>
              </button>
            </div>
          </div>
        </header>

        {/* Full-Height Mobile Viewport Container */}
        <div className="flex-1 min-h-0 flex items-center justify-center p-4">
          <div className="w-[412px] h-full max-h-[860px] rounded-[32px] border-2 border-slate-300 dark:border-sky-400/40 shadow-2xl dark:shadow-[0_0_60px_rgba(2,132,199,0.3)] overflow-hidden flex flex-col bg-slate-100 dark:bg-[#041434]">
            {renderMobilePortalBody()}
          </div>
        </div>
        {renderMobileRoleSheet}
        {renderGlobalModals}
      </div>
    );
  }

  // ==========================================================================
  // RENDER MODE 3: FULL-SCREEN DESKTOP WORKSTATION (NO SIDE PANEL — TOP BAR)
  // ==========================================================================
  return (
    <div className="min-h-screen w-full flex flex-col rad-canvas-bg text-slate-900 dark:text-slate-100">
      {renderToast}
      {renderGlobalModals}

      {/* Full-Width Single-Row Desktop Top Header Bar (Side Panel Removed) */}
      <header className="no-print sticky top-0 z-30 min-h-16 px-4 lg:px-6 py-2 bg-white/95 dark:bg-[#041434]/95 border-b border-slate-200 dark:border-sky-500/20 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <RadManagementLogo size="sm" compact />
          <div className="hidden md:block pl-3 border-l border-slate-200 dark:border-sky-500/20 min-w-0">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-sky-700 dark:text-sky-400 truncate">
              {currentUser.clinicalRole || currentUser.role} · {currentUser.id}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Admin-Only View As & Perform As Role Switcher (All Admins) */}
          {isAdminAccount ? (
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-[#071c46] p-1 rounded-lg border border-slate-200 dark:border-sky-500/25">
              <span className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-sky-400 hidden xl:inline">
                View &amp; Act As:
              </span>
              {(
                [
                  { key: 'admin' as RoleKey, label: 'Admin' },
                  { key: 'proctor' as RoleKey, label: 'Proctor' },
                  { key: 'student' as RoleKey, label: 'Student' },
                ]
              ).map((item) => {
                const active = currentUser.role.toLowerCase() === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSwitchRole(item.key)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-bold cursor-pointer transition whitespace-nowrap flex items-center gap-1 ${
                      active
                        ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.key === 'proctor' && totalUnreadProctorBadge > 0 && (
                      <span className="px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tabular-nums">
                        {totalUnreadProctorBadge}
                      </span>
                    )}
                  </button>
                );
              })}
              {currentUser.role === 'Proctor' && (
                <select
                  aria-label="Act as specific Proctor"
                  value={currentUser.assignedSiteCode === 'ALL' ? 'ALL' : currentUser.id}
                  onChange={(e) => handleSwitchRole('proctor', e.target.value)}
                  className="max-w-[200px] px-2 py-1 rounded-md bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-[11px] font-bold text-slate-800 dark:text-sky-200 cursor-pointer"
                >
                  <option value="ALL">All Sites (Admin as Proctor)</option>
                  {proctors.filter((p) => !p.archived).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                  {clinicalInstructors.filter((ci) => !ci.archived).map((ci) => (
                    <option key={ci.id} value={ci.id}>
                      Instructor: {ci.name}
                    </option>
                  ))}
                  {siteStaffTechs.filter((t) => !t.archived).map((t) => (
                    <option key={t.id} value={t.id}>
                      Site Tech: {t.name}
                    </option>
                  ))}
                </select>
              )}
              {currentUser.role === 'Student' && (
                <select
                  aria-label="Act as specific Student"
                  value={
                    students.some((s) => !s.archived && s.id === currentUser.id)
                      ? currentUser.id
                      : 'ADMIN_SELF_STUDENT'
                  }
                  onChange={(e) => handleSwitchRole('student', e.target.value)}
                  className="max-w-[200px] px-2 py-1 rounded-md bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-[11px] font-bold text-slate-800 dark:text-sky-200 cursor-pointer"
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
          ) : (
            <div className="px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-xs font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
              <span>{currentUser.role} Portal</span>
              {currentUser.role === 'Proctor' && totalUnreadProctorBadge > 0 && (
                <span className="px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tabular-nums">
                  {totalUnreadProctorBadge}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setTrainingVideosOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-sky-700 dark:bg-[#071c46] dark:hover:bg-sky-950/70 dark:border-sky-500/25 dark:hover:border-sky-400/50 dark:text-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Training & Walkthrough Videos"
          >
            <PlayCircle className="w-3.5 h-3.5 text-sky-500" />
            <span>Walkthrough</span>
          </button>

          {renderThemeToggle()}

          {/* Desktop / Mobile View Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#071c46] p-1 rounded-lg border border-slate-200 dark:border-sky-500/25">
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              className="px-2.5 py-1.5 rounded-md text-xs font-bold bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Full Screen</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('mobile')}
              className="px-2.5 py-1.5 rounded-md text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile View</span>
            </button>
          </div>

          {currentUser.role === 'Student' && (
            <button
              type="button"
              onClick={() => setQrFastPassOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-600 dark:hover:from-sky-300 dark:hover:to-blue-500 dark:text-[#041434] font-extrabold text-xs flex items-center gap-1.5 shadow-sm dark:shadow-[0_0_20px_rgba(56,189,248,0.3)] cursor-pointer whitespace-nowrap"
            >
              <QrCode className="w-4 h-4" />
              <span>QR Fast-Pass</span>
            </button>
          )}

          {currentUser.role === 'Admin' && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-sky-600 to-blue-700 text-white dark:from-sky-400 dark:to-blue-600 dark:text-[#041434] font-extrabold text-xs flex items-center gap-1.5 shadow-sm dark:shadow-[0_0_20px_rgba(56,189,248,0.3)] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 dark:bg-sky-950/70 dark:hover:bg-rose-950/70 dark:border-sky-500/25 dark:hover:border-rose-500/40 dark:text-slate-200 dark:hover:text-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Full-Width Role Workspace Body (Edge-to-Edge Full Screen on Desktop) */}
      <main className="flex-1 w-full px-4 lg:px-6 xl:px-8 py-4 lg:py-6">
        {currentUser.role === 'Student' && (
          <StudentDesktopView
            currentUser={currentUser}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            expandedSection={expandedSection}
            logs={primaryStudentLogs}
            certRecords={certRecords}
            assessments={primaryStudentAssessments}
            practiceCases={primaryStudentPracticeCases}
            dosimetryReadings={primaryStudentDosimetry}
            onboardingCredentials={primaryStudentOnboarding}
            clinicalSites={clinicalSites}
            proctors={proctors}
            scheduleEvents={effectiveScheduleEvents}
            siteFilter={scheduleSiteFilter}
            setSiteFilter={setScheduleSiteFilter}
            assignedSurveys={primaryStudentAssignedSurveys}
            sharedDocuments={sharedDocuments}
            notifications={proctorInAppAlerts}
            onMarkNotificationsRead={handleMarkAllInAppAlertsRead}
            onMarkNotificationRead={handleMarkNotificationRead}
            onReplyNotification={handleReplyNotification}
            onDeleteNotification={handleDeleteNotification}
            onSendNotification={handleSendNotification}
            studentStats={studentStats}
            hourBank={studentHourBank}
            makeUpRequests={primaryStudentMakeUpRequests}
            labClearedRegions={effectiveStudentLabRegions}
            filteredRadiologyExams={filteredRadiologyExams}
            assignment={studentAssignment}
            assignedSite={studentAssignedSite}
            activeShift={studentActiveShift}
            latestShift={studentLatestShift}
            gpsSimMode={gpsSimMode}
            setGpsSimMode={setGpsSimMode}
            onGeofenceCheckIn={handleGeofenceCheckIn}
            onGeofenceCheckOut={handleGeofenceCheckOut}
            onRequestMakeUpShift={handleRequestMakeUpShift}
            onReportUnableToAttend={(ev) => setAbsenceModalEvent(ev)}
            onReportUnableToAttendFromCheckIn={handleReportUnableToAttendFromCheckIn}
            onSubmitEndOfSiteSurvey={handleSubmitEndOfSiteSurvey}
            form={studentFormState}
            onSubmitExam={handleStudentSubmit}
            onSubmitCert={handleCertSubmit}
            onResubmitRejected={handleResubmitRejected}
            onAddPracticeCase={handleAddPracticeCase}
            studentStandardVersion={activeStudentStandardVersion}
            practiceGateOverrides={practiceGateOverrides}
            uploadedCredentials={primaryStudentUploadedCredentials}
            aiPreScreeningEnabled={aiPreScreeningEnabled}
            onCredentialUploaded={handleCredentialUploaded}
            onCredentialDeleted={handleCredentialDeleted}
            onNotify={triggerToast}
            onAddDosimetryReading={handleAddDosimetryReading}
            onAddOnboardingCredential={handleAddOnboardingCredential}
            didacticCourses={didacticCourses}
            studentWishlist={primaryStudentWishlist}
            onSaveWishlist={handleSaveStudentWishlist}
            incidentReports={primaryStudentIncidents}
            onSubmitIncident={handleSubmitIncident}
            selfEvaluations={primaryStudentSelfEvaluations}
            onSubmitSelfEvaluation={handleSubmitSelfEvaluation}
            customForms={customForms}
            customFormSubmissions={customFormSubmissions}
            onSubmitCustomForm={handleSubmitCustomForm}
            partnerJobs={partnerJobs}
            onExpressJobInterest={handleExpressJobInterest}
            quizQuestions={quizQuestions}
            quizAttempts={quizAttempts}
            onCompleteQuizAttempt={handleCompleteQuizAttempt}
          />
        )}

        {currentUser.role === 'Proctor' && (
          <ProctorDesktopView
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            expandedSection={expandedSection}
            currentUser={currentUser}
            currentUserId={currentUser.id}
            allLogs={logs}
            assignedPendingLogs={assignedPendingLogs}
            unreadProctorNotifications={unreadProctorNotifications}
            proctorInAppAlerts={proctorInAppAlerts}
            scheduledEvalAlerts={scheduledEvalAlerts}
            onAcknowledgeEvalAlert={handleAcknowledgeEvalAlert}
            onMarkAllInAppAlertsRead={handleMarkAllInAppAlertsRead}
            onMarkNotificationRead={handleMarkNotificationRead}
            onReplyNotification={handleReplyNotification}
            onDeleteNotification={handleDeleteNotification}
            onSendNotification={handleSendNotification}
            assessments={assessments}
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            scheduleEvents={effectiveScheduleEvents}
            siteFilter={scheduleSiteFilter}
            setSiteFilter={setScheduleSiteFilter}
            coveringTechnologists={siteStaffTechs}
            proctorAttendanceRecords={proctorAttendanceRecords}
            makeUpRequests={proctorMakeUpRequests}
            proctorStudentSearch={proctorStudentSearch}
            setProctorStudentSearch={setProctorStudentSearch}
            selectedAssessmentStudentId={selectedAssessmentStudentId}
            setSelectedAssessmentStudentId={setSelectedAssessmentStudentId}
            review={proctorReviewState}
            onAcknowledgeNotifications={handleAcknowledgeNotifications}
            onSubmitDecision={handleProctorDecisionSubmit}
            onAddOverallAssessment={handleAddOverallAssessment}
            onVerifyShift={handleProctorVerifyShift}
            onBatchVerifyShifts={handleBatchVerifyShifts}
            onReviewMakeUpShift={handleReviewMakeUpShift}
            selfEvaluations={studentSelfEvaluations}
            customForms={customForms}
            customFormSubmissions={customFormSubmissions}
            onSubmitCustomForm={handleSubmitCustomForm}
            onSubmitIncident={handleSubmitIncident}
            practiceCases={practiceCases}
            onVerifyPracticeCase={handleVerifyPracticeCase}
            labClearedRegions={labClearedRegions}
            cohortLabOverrides={cohortLabOverrides}
            studentLabOverrides={studentLabOverrides}
            didacticCourses={didacticCourses}
            practiceGateOverrides={practiceGateOverrides}
            onToggleLabRegion={handleToggleLabRegion}
            onToggleDidacticCourse={handleToggleDidacticCourse}
            onResetCohortLabOverrides={handleResetCohortLabOverrides}
            onResetStudentLabOverrides={handleResetStudentLabOverrides}
            onCreatePracticeOverride={handleCreatePracticeOverride}
            studentCredentials={studentCredentials}
            aiPreScreeningEnabled={aiPreScreeningEnabled}
            onCredentialUpdated={handleCredentialUpdated}
            onNotify={triggerToast}
          />
        )}

        {currentUser.role === 'Admin' && (
          <AdminDesktopView
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            adminSubTab={adminSubTab}
            setAdminSubTab={setAdminSubTab}
            currentUserId={currentUser.id}
            adminName={currentUser.name}
            logs={logs}
            filteredAdminLogs={filteredAdminLogs}
            assignedPendingLogs={assignedPendingLogs}
            auditLogs={auditLogs}
            assessments={assessments}
            siteAnalytics={siteAnalytics}
            studentStats={studentStats}
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            rotationAssignments={rotationAssignments}
            attendanceRecords={attendanceRecords}
            makeUpRequests={makeUpRequests}
            labClearedRegions={labClearedRegions}
            cohortLabOverrides={cohortLabOverrides}
            studentLabOverrides={studentLabOverrides}
            practiceCases={practiceCases}
            practiceGateOverrides={practiceGateOverrides}
            onResetCohortLabOverrides={handleResetCohortLabOverrides}
            onCreatePracticeOverride={handleCreatePracticeOverride}
            studentCredentials={studentCredentials}
            aiPreScreeningEnabled={aiPreScreeningEnabled}
            onToggleAiPreScreening={(next) => {
              setAiPreScreeningEnabled(next);
              triggerToast(
                next
                  ? 'Server-side Vertex AI document pre-screening enabled.'
                  : 'AI document pre-screening paused (manual Faculty review only).'
              );
            }}
            onCredentialUpdated={handleCredentialUpdated}
            onNotify={triggerToast}
            dosimetryReadings={dosimetryReadings}
            remediationPlans={remediationPlans}
            onboardingCredentials={onboardingCredentials}
            scheduleEvents={effectiveScheduleEvents}
            scheduleSiteFilter={scheduleSiteFilter}
            setScheduleSiteFilter={setScheduleSiteFilter}
            emailTemplates={emailTemplates}
            dispatchedEmails={dispatchedEmails}
            surveyAssignments={surveyAssignments}
            sharedDocuments={sharedDocuments}
            scheduledEvalAlerts={scheduledEvalAlerts}
            clinicalRules={clinicalRules}
            rolePermissions={rolePermissions}
            adminSearch={adminSearch}
            setAdminSearch={setAdminSearch}
            adminSiteFilter={adminSiteFilter}
            setAdminSiteFilter={setAdminSiteFilter}
            adminNoteDrafts={adminNoteDrafts}
            setAdminNoteDrafts={setAdminNoteDrafts}
            selectedAssessmentStudentId={selectedAssessmentStudentId}
            setSelectedAssessmentStudentId={setSelectedAssessmentStudentId}
            overallRating={overallRating}
            setOverallRating={setOverallRating}
            overallSummary={overallSummary}
            setOverallSummary={setOverallSummary}
            onOpenAssignProctorModal={(ev) => setAssignProctorModalEvent(ev)}
            onRunAutoScheduler={handleRunAutoScheduler}
            onCreateAdHocSchedule={handleCreateAdHocSchedule}
            onToggleSiteTag={handleToggleSiteTag}
            onUpdateSiteCapacity={handleUpdateSiteCapacity}
            onToggleSurveyAssigned={handleToggleSurveyAssigned}
            onAssignNewSurvey={handleAssignNewSurvey}
            onSyncAutoSurveys={handleSyncAutoSurveys}
            onManualDispatchEmail={handleManualDispatchEmail}
            onCreateEmailTemplate={handleCreateEmailTemplate}
            onAddSharedDocument={handleAddSharedDocument}
            onUpdateProctorCredentials={handleUpdateProctorCredentials}
            onUpdateStudentDemographics={handleUpdateStudentDemographics}
            onCreateEvalAlert={handleCreateEvalAlert}
            onToggleEvalAlert={handleToggleEvalAlert}
            onDeleteEvalAlert={handleDeleteEvalAlert}
            onToggleClinicalRule={handleToggleClinicalRule}
            onCreateClinicalRule={handleCreateClinicalRule}
            onToggleRolePermission={handleToggleRolePermission}
            onSaveAdminNote={handleSaveAdminNote}
            onAddOverallAssessment={handleAddOverallAssessment}
            onSaveAssignment={handleSaveRotationAssignment}
            onRemoveAssignment={handleRemoveRotationAssignment}
            onToggleLabRegion={handleToggleLabRegion}
            onResetStudentLabOverrides={handleResetStudentLabOverrides}
            onReviewMakeUpShift={handleReviewMakeUpShift}
            onCreateRemediationPlan={handleCreateRemediationPlan}
            onUpdateRemediationStatus={handleUpdateRemediationStatus}
            onAuditReportGenerated={handleAuditReportGenerated}
            onCreateStudent={handleCreateStudent}
            onUpdateStudent={handleUpdateStudent}
            onCreateProctor={handleCreateProctor}
            onUpdateProctor={handleUpdateProctor}
            onCreateSite={handleCreateSite}
            onUpdateSite={handleUpdateSite}
            adminUsers={adminUsers}
            clinicalInstructors={clinicalInstructors}
            siteStaffTechs={siteStaffTechs}
            programHolidays={programHolidays}
            onCreateStudentFull={handleCreateStudentFull}
            onUpdateStudentFull={handleUpdateStudentFull}
            onCreateProctorFull={handleCreateProctorFull}
            onUpdateProctorFull={handleUpdateProctorFull}
            onCreateAdminUser={handleCreateAdminUser}
            onUpdateAdminUser={handleUpdateAdminUser}
            onCreateClinicalInstructor={handleCreateClinicalInstructor}
            onUpdateClinicalInstructor={handleUpdateClinicalInstructor}
            onCreateSiteStaffTech={handleCreateSiteStaffTech}
            onUpdateSiteStaffTech={handleUpdateSiteStaffTech}
            onToggleArchiveUser={handleToggleArchiveUser}
            onDeleteUser={handleDeleteUser}
            onCreateHoliday={handleCreateHoliday}
            onToggleHoliday={handleToggleHoliday}
            onDeleteHoliday={handleDeleteHoliday}
            onAssignStudentRole={handleAssignStudentRole}
            onAssignProctorSite={handleAssignProctorSite}
            slotRequests={slotRequests}
            slotResponses={slotResponses}
            onCreateSlotRequest={handleCreateSlotRequest}
            onSimulateCoordinatorResponse={handleSimulateCoordinatorResponse}
            onApplySlotResponseToScheduler={handleApplySlotResponseToScheduler}
            studentWishlists={studentWishlists}
            incidentReports={incidentReports}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
            studentSelfEvaluations={studentSelfEvaluations}
            didacticCourses={didacticCourses}
            onToggleDidacticCourse={handleToggleDidacticCourse}
            customForms={customForms}
            customFormSubmissions={customFormSubmissions}
            onCreateCustomForm={handleCreateCustomForm}
            onToggleCustomFormActive={handleToggleCustomFormActive}
            onSimulateEmailOpen={handleSimulateEmailOpen}
            onUpdateSiteHonorarium={handleUpdateSiteHonorarium}
            cohortOutcomes={cohortOutcomes}
            partnerJobs={partnerJobs}
            onAddCohortOutcome={handleAddCohortOutcome}
            onCreatePartnerJob={handleCreatePartnerJob}
            notifications={proctorInAppAlerts}
            onMarkAllNotificationsRead={handleMarkAllInAppAlertsRead}
            onMarkNotificationRead={handleMarkNotificationRead}
            onReplyNotification={handleReplyNotification}
            onDeleteNotification={handleDeleteNotification}
            onSendNotification={handleSendNotification}
            quizQuestions={quizQuestions}
            quizAttempts={quizAttempts}
            onSaveQuizQuestion={handleSaveQuizQuestion}
            onDeleteQuizQuestion={handleDeleteQuizQuestion}
          />
        )}
      </main>
    </div>
  );
}