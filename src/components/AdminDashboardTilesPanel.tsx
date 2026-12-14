import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  CalendarOff,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  HelpCircle,
  History,
  Layers,
  Mail,
  MapPin,
  Printer,
  Radiation,
  ShieldCheck,
  Sliders,
  Star,
  User,
  UserCog,
  Users,
} from 'lucide-react';
import {
  AuditEvent,
  ClinicalAppRule,
  ClinicalIncidentReport,
  ClinicalSite,
  CohortOutcomeRecord,
  CompetencyLog,
  DispatchedEmailRecord,
  DosimetryReading,
  EmailTemplateRule,
  EndOfSiteSurveyAssignment,
  MakeUpShiftRequest,
  OnboardingCredential,
  ProctorProfile,
  ProgramHoliday,
  QuizAttempt,
  QuizQuestion,
  RemediationPlan,
  RolePermissionConfig,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  ShiftAttendanceRecord,
  StudentAssessment,
  StudentProfile,
} from '../types';
import { metersToFeet } from '../utils/geofence';
import { isShiftShortfallOrRatioAlert } from './RotationScheduleCalendar';

export type AdminMainTabId =
  | 'assignments'
  | 'student-review'
  | 'app-config'
  | 'dashboard'
  | 'audit'
  | 'help-guide';

type DashboardLevel = 'all' | 'cohort' | 'site' | 'student';

interface AdminDashboardTilesPanelProps {
  variant: 'desktop' | 'mobile';
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  scheduleEvents: ScheduleEvent[];
  logs: CompetencyLog[];
  attendanceRecords: ShiftAttendanceRecord[];
  makeUpRequests: MakeUpShiftRequest[];
  assessments: StudentAssessment[];
  scheduledEvalAlerts: ScheduledEvaluationAlert[];
  surveyAssignments: EndOfSiteSurveyAssignment[];
  remediationPlans: RemediationPlan[];
  dosimetryReadings: DosimetryReading[];
  onboardingCredentials: OnboardingCredential[];
  labClearedRegions: Record<string, boolean>;
  clinicalRules: ClinicalAppRule[];
  emailTemplates: EmailTemplateRule[];
  dispatchedEmails: DispatchedEmailRecord[];
  rolePermissions: RolePermissionConfig[];
  auditLogs: AuditEvent[];
  incidentReports?: ClinicalIncidentReport[];
  cohortOutcomes?: CohortOutcomeRecord[];
  programHolidays?: ProgramHoliday[];
  quizQuestions?: QuizQuestion[];
  quizAttempts?: QuizAttempt[];
  onNavigateCategory: (mainTab: AdminMainTabId, subTab: string) => void;
}

export const AdminDashboardTilesPanel: React.FC<AdminDashboardTilesPanelProps> = ({
  variant,
  students,
  proctors,
  clinicalSites,
  scheduleEvents,
  logs,
  attendanceRecords,
  makeUpRequests,
  assessments,
  scheduledEvalAlerts,
  surveyAssignments,
  remediationPlans,
  dosimetryReadings,
  labClearedRegions,
  clinicalRules,
  emailTemplates,
  dispatchedEmails,
  rolePermissions,
  auditLogs,
  incidentReports = [],
  cohortOutcomes = [],
  programHolidays = [],
  quizQuestions = [],
  quizAttempts = [],
  onNavigateCategory,
}) => {
  const isMobile = variant === 'mobile';

  const cohorts = useMemo(
    () => Array.from(new Set(students.map((s) => s.cohort))).sort(),
    [students]
  );

  const realSites = useMemo(
    () => clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT'),
    [clinicalSites]
  );

  // 4-Level Dashboard Switcher: All | Cohort | Site | Student
  const [level, setLevel] = useState<DashboardLevel>('all');
  const [selectedCohort, setSelectedCohort] = useState<string>(cohorts[0] || 'ALL');
  const [selectedSiteId, setSelectedSiteId] = useState<string>(realSites[0]?.id || 'ALL');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || 'ALL');

  // Optional Secondary Filters inside each level
  const [allFocusFilter, setAllFocusFilter] = useState<'all' | 'alerts'>('all');
  const [moduleFilter, setModuleFilter] = useState<'ALL' | AdminMainTabId>('ALL');
  const [allStaffFilter, setAllStaffFilter] = useState<string>('ALL');
  const [cohortSiteSubFilter, setCohortSiteSubFilter] = useState<string>('ALL');
  const [siteCohortSubFilter, setSiteCohortSubFilter] = useState<string>('ALL');
  const [studentCohortQuickFilter, setStudentCohortQuickFilter] = useState<string>('ALL');

  const studentsForStudentPicker = useMemo(() => {
    if (studentCohortQuickFilter === 'ALL') return students;
    return students.filter((s) => s.cohort === studentCohortQuickFilter);
  }, [students, studentCohortQuickFilter]);

  // Effective active filter values derived from current Dashboard Level
  const effectiveCohort =
    level === 'cohort'
      ? selectedCohort
      : level === 'site'
      ? siteCohortSubFilter
      : 'ALL';
  const effectiveSiteId =
    level === 'site'
      ? selectedSiteId
      : level === 'cohort'
      ? cohortSiteSubFilter
      : 'ALL';
  const effectiveStudentId = level === 'student' ? selectedStudentId : 'ALL';
  const effectiveStaffId = level === 'all' ? allStaffFilter : 'ALL';

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (effectiveStudentId !== 'ALL' && s.id !== effectiveStudentId) return false;
      if (effectiveCohort !== 'ALL' && s.cohort !== effectiveCohort) return false;
      if (effectiveStaffId !== 'ALL' && s.assignedProctorId !== effectiveStaffId) return false;
      if (effectiveSiteId !== 'ALL' && s.assignedSiteId !== effectiveSiteId) return false;
      return true;
    });
  }, [students, effectiveStudentId, effectiveCohort, effectiveStaffId, effectiveSiteId]);

  const matchedStudentIds = useMemo(
    () => new Set(filteredStudents.map((s) => s.id)),
    [filteredStudents]
  );

  const filteredStaff = useMemo(() => {
    return proctors.filter((p) => {
      if (effectiveStaffId !== 'ALL' && p.id !== effectiveStaffId) return false;
      if (effectiveSiteId !== 'ALL') {
        const siteIds =
          p.role === 'STAFF_PROCTOR' && p.assignedSiteIds && p.assignedSiteIds.length > 0
            ? p.assignedSiteIds
            : [p.assignedSiteId];
        if (!siteIds.includes(effectiveSiteId)) return false;
      }
      if (effectiveStudentId !== 'ALL') {
        const st = students.find((s) => s.id === effectiveStudentId);
        if (st && p.id !== st.assignedProctorId) return false;
      }
      return true;
    });
  }, [proctors, effectiveStaffId, effectiveSiteId, effectiveStudentId, students]);

  const filteredSites = useMemo(() => {
    if (effectiveSiteId !== 'ALL') return realSites.filter((s) => s.id === effectiveSiteId);
    if (effectiveStudentId !== 'ALL') {
      const st = students.find((s) => s.id === effectiveStudentId);
      if (st) return realSites.filter((s) => s.id === st.assignedSiteId);
    }
    return realSites;
  }, [realSites, effectiveSiteId, effectiveStudentId, students]);

  const filteredEvents = useMemo(() => {
    return scheduleEvents.filter((ev) => {
      if (effectiveSiteId !== 'ALL' && ev.siteId !== effectiveSiteId) return false;
      if (effectiveStaffId !== 'ALL' && ev.proctorId !== effectiveStaffId) return false;
      if (
        (effectiveStudentId !== 'ALL' || effectiveCohort !== 'ALL') &&
        !ev.students.some((st) => matchedStudentIds.has(st.id))
      ) {
        return false;
      }
      return true;
    });
  }, [
    scheduleEvents,
    effectiveSiteId,
    effectiveStaffId,
    effectiveStudentId,
    effectiveCohort,
    matchedStudentIds,
  ]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (effectiveSiteId !== 'ALL' && l.siteId !== effectiveSiteId) return false;
      if (
        effectiveStaffId !== 'ALL' &&
        l.proctorId !== effectiveStaffId &&
        l.assignedProctorId !== effectiveStaffId
      ) {
        return false;
      }
      if (
        (effectiveStudentId !== 'ALL' || effectiveCohort !== 'ALL') &&
        !matchedStudentIds.has(l.studentId)
      ) {
        return false;
      }
      return true;
    });
  }, [
    logs,
    effectiveSiteId,
    effectiveStaffId,
    effectiveStudentId,
    effectiveCohort,
    matchedStudentIds,
  ]);

  const filteredAttendance = useMemo(() => {
    return attendanceRecords.filter((r) => {
      if (effectiveSiteId !== 'ALL' && r.siteId !== effectiveSiteId) return false;
      if (effectiveStaffId !== 'ALL' && r.proctorId !== effectiveStaffId) return false;
      if (effectiveCohort !== 'ALL' && r.cohort !== effectiveCohort) return false;
      if (effectiveStudentId !== 'ALL' && r.studentId !== effectiveStudentId) return false;
      return true;
    });
  }, [attendanceRecords, effectiveSiteId, effectiveStaffId, effectiveCohort, effectiveStudentId]);

  const filteredMakeUps = useMemo(() => {
    return makeUpRequests.filter((m) => {
      if (effectiveSiteId !== 'ALL' && m.proposedSiteId !== effectiveSiteId) return false;
      if (effectiveStaffId !== 'ALL' && m.proctorId !== effectiveStaffId) return false;
      if (effectiveCohort !== 'ALL' && m.cohort !== effectiveCohort) return false;
      if (effectiveStudentId !== 'ALL' && m.studentId !== effectiveStudentId) return false;
      return true;
    });
  }, [makeUpRequests, effectiveSiteId, effectiveStaffId, effectiveCohort, effectiveStudentId]);

  const filteredAssessments = useMemo(() => {
    const selectedStaff = proctors.find((p) => p.id === effectiveStaffId);
    return assessments.filter((a) => {
      if (
        (effectiveStudentId !== 'ALL' ||
          effectiveCohort !== 'ALL' ||
          effectiveSiteId !== 'ALL') &&
        !matchedStudentIds.has(a.studentId)
      ) {
        return false;
      }
      if (selectedStaff && !a.authorName.includes(selectedStaff.name.split(',')[0])) return false;
      return true;
    });
  }, [
    assessments,
    effectiveStudentId,
    effectiveCohort,
    effectiveSiteId,
    effectiveStaffId,
    proctors,
    matchedStudentIds,
  ]);

  const filteredSurveys = useMemo(() => {
    return surveyAssignments.filter((srv) => {
      if (effectiveSiteId !== 'ALL' && srv.siteId !== effectiveSiteId) return false;
      if (
        (effectiveStudentId !== 'ALL' ||
          effectiveCohort !== 'ALL' ||
          effectiveStaffId !== 'ALL') &&
        !matchedStudentIds.has(srv.studentId)
      ) {
        return false;
      }
      return true;
    });
  }, [
    surveyAssignments,
    effectiveSiteId,
    effectiveStudentId,
    effectiveCohort,
    effectiveStaffId,
    matchedStudentIds,
  ]);

  const filteredRemediation = useMemo(() => {
    return remediationPlans.filter((p) => {
      if (effectiveCohort !== 'ALL' && p.cohort !== effectiveCohort) return false;
      if (effectiveStudentId !== 'ALL' && p.studentId !== effectiveStudentId) return false;
      if (
        (effectiveStaffId !== 'ALL' || effectiveSiteId !== 'ALL') &&
        !matchedStudentIds.has(p.studentId)
      ) {
        return false;
      }
      return true;
    });
  }, [
    remediationPlans,
    effectiveCohort,
    effectiveStudentId,
    effectiveStaffId,
    effectiveSiteId,
    matchedStudentIds,
  ]);

  const filteredDosimetry = useMemo(() => {
    return dosimetryReadings.filter((d) => {
      if (effectiveCohort !== 'ALL' && d.cohort !== effectiveCohort) return false;
      if (effectiveStudentId !== 'ALL' && d.studentId !== effectiveStudentId) return false;
      if (
        (effectiveStaffId !== 'ALL' || effectiveSiteId !== 'ALL') &&
        !matchedStudentIds.has(d.studentId)
      ) {
        return false;
      }
      return true;
    });
  }, [
    dosimetryReadings,
    effectiveCohort,
    effectiveStudentId,
    effectiveStaffId,
    effectiveSiteId,
    matchedStudentIds,
  ]);

  const filteredAudit = useMemo(() => {
    const selStudent = students.find((s) => s.id === effectiveStudentId);
    const selStaff = proctors.find((p) => p.id === effectiveStaffId);
    const selSite = realSites.find((s) => s.id === effectiveSiteId);
    return auditLogs.filter((a) => {
      const hay = `${a.actor} ${a.target} ${a.details}`.toLowerCase();
      if (
        selStudent &&
        !hay.includes(selStudent.name.toLowerCase()) &&
        !hay.includes(selStudent.id.toLowerCase())
      ) {
        return false;
      }
      if (selStaff && !hay.includes(selStaff.name.split(',')[0].toLowerCase())) {
        return false;
      }
      if (
        selSite &&
        !hay.includes(selSite.code.toLowerCase()) &&
        !hay.includes(selSite.name.toLowerCase())
      ) {
        return false;
      }
      if (effectiveCohort !== 'ALL' && !hay.includes(effectiveCohort.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [
    auditLogs,
    students,
    proctors,
    realSites,
    effectiveStudentId,
    effectiveStaffId,
    effectiveSiteId,
    effectiveCohort,
  ]);

  const shortfallCount = filteredEvents.filter((ev) => {
    const c = isShiftShortfallOrRatioAlert(ev, clinicalSites);
    return c.hasShortfall || c.isRatioExceeded;
  }).length;
  const pendingCompsCount = filteredLogs.filter((l) => l.status === 'Pending Proctor').length;
  const verifiedCompsCount = filteredLogs.filter((l) => l.status === 'Verified').length;
  const repeatCount = filteredLogs.filter((l) => l.repeatRequired).length;
  const repeatRate =
    filteredLogs.length > 0 ? Number(((repeatCount / filteredLogs.length) * 100).toFixed(1)) : 0;
  const flaggedAttendanceCount = filteredAttendance.filter((r) => r.flags.length > 0).length;
  const pendingMakeUpCount = filteredMakeUps.filter((m) => m.status === 'Pending Approval').length;
  const alaraCount = filteredDosimetry.filter((d) => d.alaraLevel1Flag).length;
  const activeRemediationCount = filteredRemediation.filter((p) => p.status !== 'Completed').length;
  const activeEvalWindows = scheduledEvalAlerts.filter((e) => e.active).length;
  const lockedLabRegionsCount = Object.values(labClearedRegions).filter((v) => v === false).length;
  const enabledRulesCount = clinicalRules.filter((r) => r.enabled).length;

  const activeSiteObj = realSites.find((s) => s.id === selectedSiteId);
  const activeStudentObj = students.find((s) => s.id === selectedStudentId);

  const allTiles: Array<{
    id: string;
    category: string;
    title: string;
    metric: string;
    subtext: string;
    tone: 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate';
    hasAlert?: boolean;
    icon: React.ComponentType<{ className?: string }>;
    targetMain: AdminMainTabId;
    targetSub: string;
  }> = [
    {
      id: 'tile-schedule',
      category: 'Assignments',
      title: 'Rotation Schedule & Coverage',
      metric: `${filteredEvents.length} Shifts`,
      subtext:
        shortfallCount > 0
          ? `${shortfallCount} shortfall / 4:1 alert(s)`
          : 'All filtered shifts covered',
      tone: shortfallCount > 0 ? 'rose' : 'sky',
      hasAlert: shortfallCount > 0,
      icon: Calendar,
      targetMain: 'assignments',
      targetSub: 'schedule',
    },
    {
      id: 'tile-roster',
      category: 'Assignments',
      title: 'Students & Staff Roster',
      metric: `${filteredStudents.length} Stu · ${filteredStaff.length} Staff`,
      subtext: `${filteredSites.length} clinical site(s) in level scope`,
      tone: 'sky',
      icon: Users,
      targetMain: 'assignments',
      targetSub: 'directory',
    },
    {
      id: 'tile-comps',
      category: 'Student Review',
      title: 'Competency Review & Repeats',
      metric: `${filteredLogs.length} Logs`,
      subtext: `${verifiedCompsCount} verified · ${pendingCompsCount} pending · ${repeatRate}% repeat`,
      tone: repeatRate >= 10 ? 'amber' : 'emerald',
      hasAlert: repeatRate >= 10 || pendingCompsCount > 0,
      icon: ClipboardList,
      targetMain: 'student-review',
      targetSub: 'competencies',
    },
    {
      id: 'tile-attendance',
      category: 'Student Review',
      title: 'Attendance, GPS & Make-Ups',
      metric: `${flaggedAttendanceCount} Flagged`,
      subtext: `${filteredAttendance.length} shift logs · ${pendingMakeUpCount} pending make-up`,
      tone: flaggedAttendanceCount > 0 ? 'amber' : 'emerald',
      hasAlert: flaggedAttendanceCount > 0 || pendingMakeUpCount > 0,
      icon: Clock,
      targetMain: 'student-review',
      targetSub: 'attendance',
    },
    {
      id: 'tile-evals',
      category: 'Student Review',
      title: 'Evaluations & Eval Alerts',
      metric: `${filteredAssessments.length} Evals`,
      subtext: `${activeEvalWindows} active proctor eval window(s)`,
      tone: 'indigo',
      icon: CalendarClock,
      targetMain: 'student-review',
      targetSub: 'evaluations',
    },
    {
      id: 'tile-surveys',
      category: 'Student Review',
      title: 'End-of-Site Surveys',
      metric: `${filteredSurveys.filter((s) => s.completed).length}/${filteredSurveys.length}`,
      subtext: `${filteredSurveys.filter((s) => s.assigned).length} assigned (auto at rotation end)`,
      tone: 'amber',
      icon: Star,
      targetMain: 'student-review',
      targetSub: 'surveys',
    },
    {
      id: 'tile-alara',
      category: 'Student Review',
      title: 'Remediation & ALARA Dosimetry',
      metric: `${alaraCount + activeRemediationCount} Alerts`,
      subtext: `${alaraCount} ALARA >125 mrem · ${activeRemediationCount} active plan(s)`,
      tone: alaraCount > 0 ? 'rose' : 'emerald',
      hasAlert: alaraCount > 0 || activeRemediationCount > 0,
      icon: Radiation,
      targetMain: 'student-review',
      targetSub: 'remediation',
    },
    {
      id: 'tile-lab-gate',
      category: 'Student Review',
      title: 'Lab Readiness Gate',
      metric: `${lockedLabRegionsCount} Locked`,
      subtext: 'Program defaults & per-student overrides',
      tone: lockedLabRegionsCount > 0 ? 'amber' : 'emerald',
      hasAlert: lockedLabRegionsCount > 0,
      icon: ShieldCheck,
      targetMain: 'student-review',
      targetSub: 'lab-gate',
    },
    {
      id: 'tile-sites-config',
      category: 'App Configuration',
      title: 'Sites, Address & Geofence (ft)',
      metric: `${filteredSites.length} Sites`,
      subtext: 'Street address, feet geofence & 4:1 caps',
      tone: 'sky',
      icon: Building2,
      targetMain: 'app-config',
      targetSub: 'sites',
    },
    {
      id: 'tile-rules',
      category: 'App Configuration',
      title: 'Clinical Rules Engine',
      metric: `${enabledRulesCount}/${clinicalRules.length} Active`,
      subtext: 'Ratio, GPS, ALARA & eval automation rules',
      tone: 'indigo',
      icon: Sliders,
      targetMain: 'app-config',
      targetSub: 'rules',
    },
    {
      id: 'tile-emails',
      category: 'App Configuration',
      title: 'Email Templates & Dispatches',
      metric: `${emailTemplates.length} Templates`,
      subtext: `${dispatchedEmails.length} automated & manual alerts sent`,
      tone: 'sky',
      icon: Mail,
      targetMain: 'app-config',
      targetSub: 'emails',
    },
    {
      id: 'tile-holidays',
      category: 'App Configuration',
      title: 'Holidays & Excluded Days Off',
      metric: `${programHolidays.filter((h) => h.enabled).length} Excluded`,
      subtext: 'National holidays & custom program closures',
      tone: 'indigo',
      icon: CalendarOff,
      targetMain: 'app-config',
      targetSub: 'holidays',
    },
    {
      id: 'tile-roles',
      category: 'App Configuration',
      title: 'User Roles & Credentials',
      metric: `${rolePermissions.length} Roles`,
      subtext: `${filteredStaff.length} staff NYS DOH / ARRT / BLS records`,
      tone: 'emerald',
      icon: UserCog,
      targetMain: 'app-config',
      targetSub: 'roles',
    },
    {
      id: 'tile-reports',
      category: 'Dashboard',
      title: 'PDF Reports & Site Contracts',
      metric: `${filteredSites.length} Contracts`,
      subtext: 'Printable JRCERT/ARRT packets & agreements',
      tone: 'slate',
      icon: Printer,
      targetMain: 'dashboard',
      targetSub: 'pdf-reports',
    },
    {
      id: 'tile-quiz-reports',
      category: 'Student Review',
      title: 'ARRT Quiz Results & Reports',
      metric:
        quizAttempts.length > 0
          ? `${Math.round(
              quizAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / quizAttempts.length
            )}% Avg (${quizAttempts.length})`
          : '0 Attempts',
      subtext:
        quizAttempts.length > 0
          ? `${Math.round(
              (quizAttempts.filter((a) => a.passed).length / quizAttempts.length) * 100
            )}% pass rate (≥75%) · Export CSV / PDF`
          : 'Track student board-prep quiz readiness & run reports',
      tone: 'sky',
      icon: BarChart3,
      targetMain: 'student-review',
      targetSub: 'quiz-reports',
    },
    {
      id: 'tile-quiz-bank',
      category: 'App Configuration',
      title: 'ARRT Quiz Question Bank',
      metric: `${quizQuestions.filter((q) => q.active !== false).length} Active Qs`,
      subtext: 'Add, edit, or archive ARRT Registry questions',
      tone: 'indigo',
      icon: BookOpen,
      targetMain: 'app-config',
      targetSub: 'quiz-bank',
    },
    {
      id: 'tile-incidents',
      category: 'Student Review',
      title: 'Confidential Incident Reports',
      metric: `${
        incidentReports.filter((i) => i.status === 'Open — Urgent Review').length
      } Urgent Open`,
      subtext: `${incidentReports.length} total needle-stick, ALARA & safety filings`,
      tone:
        incidentReports.some((i) => i.status === 'Open — Urgent Review') ? 'rose' : 'emerald',
      hasAlert: incidentReports.some((i) => i.status === 'Open — Urgent Review'),
      icon: AlertTriangle,
      targetMain: 'student-review',
      targetSub: 'incidents',
    },
    {
      id: 'tile-outcomes-jobs',
      category: 'Dashboard',
      title: 'JRCERT ARRT Pass & Job Board',
      metric:
        cohortOutcomes.length > 0
          ? `${cohortOutcomes[0].arrtFirstTimePassRate.toFixed(1)}% ARRT Pass`
          : 'Outcomes',
      subtext:
        cohortOutcomes.length > 0
          ? `${cohortOutcomes[0].jobPlacement12MoRate.toFixed(0)}% 12-mo placement · ${cohortOutcomes[0].hiredByClinicalSiteRate.toFixed(0)}% site hire`
          : 'Graduate pass rates & partner jobs',
      tone: 'emerald',
      icon: GraduationCap,
      targetMain: 'dashboard',
      targetSub: 'outcomes-jobs',
    },
    {
      id: 'tile-audit',
      category: 'Audit',
      title: 'Immutable System Audit Trail',
      metric: `${filteredAudit.length} Events`,
      subtext: 'Filterable by user, action & date range',
      tone: 'slate',
      icon: History,
      targetMain: 'audit',
      targetSub: 'audit-log',
    },
    {
      id: 'tile-help-guide',
      category: 'App Configuration',
      title: 'Setup, Training & Help Guide',
      metric: '15 Guides',
      subtext: 'Android/iPhone downloads, setup checklist & PDF manual',
      tone: 'sky',
      icon: HelpCircle,
      targetMain: 'help-guide',
      targetSub: 'guide',
    },
  ];

  const alertFilteredTiles =
    level === 'all' && allFocusFilter === 'alerts'
      ? allTiles.filter((t) => t.hasAlert)
      : allTiles;

  const tiles =
    moduleFilter === 'ALL'
      ? alertFilteredTiles
      : alertFilteredTiles.filter((t) => t.targetMain === moduleFilter);

  const moduleFilterOptions: Array<{ id: 'ALL' | AdminMainTabId; label: string; count: number }> = [
    { id: 'ALL', label: 'All Modules', count: alertFilteredTiles.length },
    {
      id: 'assignments',
      label: 'Assignments',
      count: alertFilteredTiles.filter((t) => t.targetMain === 'assignments').length,
    },
    {
      id: 'student-review',
      label: 'Student Review',
      count: alertFilteredTiles.filter((t) => t.targetMain === 'student-review').length,
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      count: alertFilteredTiles.filter((t) => t.targetMain === 'dashboard').length,
    },
    {
      id: 'app-config',
      label: 'App Configuration',
      count: alertFilteredTiles.filter((t) => t.targetMain === 'app-config').length,
    },
    {
      id: 'audit',
      label: 'Audit',
      count: alertFilteredTiles.filter((t) => t.targetMain === 'audit').length,
    },
  ];

  const toneStyle: Record<string, string> = {
    sky: 'border-sky-200 dark:border-sky-400/30 hover:border-sky-500',
    emerald: 'border-emerald-200 dark:border-emerald-400/30 hover:border-emerald-500',
    amber: 'border-amber-200 dark:border-amber-400/35 hover:border-amber-500',
    rose: 'border-rose-300 dark:border-rose-500/45 hover:border-rose-500',
    indigo: 'border-indigo-200 dark:border-indigo-400/35 hover:border-indigo-500',
    slate: 'border-slate-200 dark:border-sky-500/25 hover:border-sky-400',
  };

  const iconTone: Record<string, string> = {
    sky: 'text-sky-600 dark:text-sky-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    amber: 'text-amber-600 dark:text-amber-400',
    rose: 'text-rose-600 dark:text-rose-400',
    indigo: 'text-indigo-600 dark:text-indigo-400',
    slate: 'text-slate-600 dark:text-slate-300',
  };

  return (
    <div className="space-y-4">
      {/* 4-Level Dashboard Selector: All | Cohort | Site | Student */}
      <div
        className={`${
          isMobile ? 'p-3.5 rounded-2xl' : 'p-4 rounded-2xl'
        } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3.5`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Level Dashboards — All · Cohort · Site · Student</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Select an oversight level and apply level-specific filters to inspect clinical compliance metrics.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
            {(
              [
                { id: 'all', label: 'All', icon: Layers },
                { id: 'cohort', label: 'Cohort', icon: GraduationCap },
                { id: 'site', label: 'Site', icon: Building2 },
                { id: 'student', label: 'Student', icon: User },
              ] as const
            ).map((lvl) => {
              const Icon = lvl.icon;
              const active = level === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setLevel(lvl.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{lvl.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Level-Specific Filter Bar & Context Summary */}
        {level === 'all' && (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-700 dark:text-sky-300">Program-Wide Filters:</span>
              <select
                value={allStaffFilter}
                onChange={(e) => setAllStaffFilter(e.target.value)}
                className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
              >
                <option value="ALL">All Staff / Proctors ({proctors.length})</option>
                {proctors.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.split(',')[0]} ({p.role || 'SITE_PROCTOR'})
                  </option>
                ))}
              </select>
              <select
                value={allFocusFilter}
                onChange={(e) => setAllFocusFilter(e.target.value as 'all' | 'alerts')}
                className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
              >
                <option value="all">Show All Modules (14 Tiles)</option>
                <option value="alerts">Show Action / Alert Tiles Only</option>
              </select>
            </div>
            <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
              {students.length} Students · {cohorts.length} Cohorts · {realSites.length} NY Sites
            </span>
          </div>
        )}

        {level === 'cohort' && (
          <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-400/30 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
                Select Cohort
              </label>
              <select
                value={selectedCohort}
                onChange={(e) => setSelectedCohort(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-indigo-300 dark:border-indigo-400/35 text-slate-900 dark:text-white font-bold"
              >
                <option value="ALL">All Cohorts ({cohorts.length})</option>
                {cohorts.map((c) => (
                  <option key={c} value={c}>
                    {c} ({students.filter((s) => s.cohort === c).length} students)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
                Filter Cohort by Clinical Site (Optional)
              </label>
              <select
                value={cohortSiteSubFilter}
                onChange={(e) => setCohortSiteSubFilter(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-indigo-300 dark:border-indigo-400/35 text-slate-900 dark:text-white font-semibold"
              >
                <option value="ALL">All Clinical Sites</option>
                {realSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {level === 'site' && (
          <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-400/30 space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300 mb-1">
                  Select Clinical Site
                </label>
                <select
                  value={selectedSiteId}
                  onChange={(e) => setSelectedSiteId(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-sky-300 dark:border-sky-400/35 text-slate-900 dark:text-white font-bold"
                >
                  <option value="ALL">All Clinical Sites ({realSites.length})</option>
                  {realSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300 mb-1">
                  Filter Site by Cohort (Optional)
                </label>
                <select
                  value={siteCohortSubFilter}
                  onChange={(e) => setSiteCohortSubFilter(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-sky-300 dark:border-sky-400/35 text-slate-900 dark:text-white font-semibold"
                >
                  <option value="ALL">All Cohorts</option>
                  {cohorts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {activeSiteObj && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-sky-200 dark:border-sky-500/20 text-[11px] text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <strong>{activeSiteObj.address || activeSiteObj.name}</strong> · Geofence:{' '}
                  {(
                    activeSiteObj.geofenceRadiusFeet ??
                    metersToFeet(activeSiteObj.geofenceRadiusMeters)
                  ).toLocaleString()}{' '}
                  ft
                </span>
                <span className="font-bold text-sky-800 dark:text-sky-300">
                  Capacity: {filteredStudents.length}/{activeSiteObj.studentCapacity ?? 4} · Contract Ends:{' '}
                  {activeSiteObj.contractEnd || 'TBD'}
                </span>
              </div>
            )}
          </div>
        )}

        {level === 'student' && (
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-400/30 space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
                  Cohort Filter (Optional)
                </label>
                <select
                  value={studentCohortQuickFilter}
                  onChange={(e) => {
                    const nextCohort = e.target.value;
                    setStudentCohortQuickFilter(nextCohort);
                    const matching =
                      nextCohort === 'ALL'
                        ? students
                        : students.filter((s) => s.cohort === nextCohort);
                    if (matching.length > 0 && !matching.some((s) => s.id === selectedStudentId)) {
                      setSelectedStudentId(matching[0].id);
                    }
                  }}
                  className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-emerald-300 dark:border-emerald-400/35 text-slate-900 dark:text-white font-semibold"
                >
                  <option value="ALL">All Cohorts ({students.length} students)</option>
                  {cohorts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-emerald-300 dark:border-emerald-400/35 text-slate-900 dark:text-white font-bold"
                >
                  {studentsForStudentPicker.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id}) — {s.standing}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {activeStudentObj && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-200 dark:border-emerald-500/20 text-[11px] text-slate-700 dark:text-slate-200">
                <span>
                  <strong>{activeStudentObj.name}</strong> · {activeStudentObj.cohort} · Site:{' '}
                  <strong>{activeStudentObj.assignedSite}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#041434] border border-emerald-300 dark:border-emerald-400/30 font-bold text-emerald-800 dark:text-emerald-300">
                  Standing: {activeStudentObj.standing}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Dashboard Tiles by Referenced Module */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-sky-300 px-1">
          Filter Tiles by Module
        </span>
        <div className="flex flex-wrap gap-1.5">
          {moduleFilterOptions.map((opt) => {
            const active = moduleFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModuleFilter(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#041434] dark:text-slate-300 border border-slate-200 dark:border-sky-500/25'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                    active
                      ? 'bg-white/20 text-white dark:bg-[#041434]/20 dark:text-[#041434]'
                      : 'bg-white dark:bg-[#071c46] text-sky-700 dark:text-sky-300'
                  }`}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Tiles Grid — Click Any Tile to Open That Category */}
      <div
        className={`grid gap-3 tabular-nums ${
          isMobile ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
        }`}
      >
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigateCategory(tile.targetMain, tile.targetSub)}
              className={`text-left p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border ${toneStyle[tile.tone]} shadow-sm dark:shadow-none transition-all cursor-pointer flex flex-col justify-between gap-2`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {tile.category}
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                    {tile.title}
                  </div>
                </div>
                <Icon className={`w-4 h-4 shrink-0 ${iconTone[tile.tone]}`} />
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {tile.metric}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {tile.subtext}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Quick Compliance Summary Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs tabular-nums">
        <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <div className="font-bold text-emerald-900 dark:text-emerald-200">
              First-Time Pass Rate:{' '}
              {filteredLogs.length > 0
                ? `${(((filteredLogs.length - repeatCount) / filteredLogs.length) * 100).toFixed(1)}%`
                : '100%'}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
              {filteredLogs.length - repeatCount}/{filteredLogs.length} exams diagnostic on 1st pass
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <div className="font-bold text-amber-900 dark:text-amber-200">
              Level Repeat Rate: {repeatRate}%
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-300">
              JRCERT Benchmark Target &lt;10%
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateCategory('dashboard', 'contracts')}
          className="text-left p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-500/30 flex items-center gap-2.5 cursor-pointer hover:border-sky-400"
        >
          <Briefcase className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <div>
            <div className="font-bold text-sky-900 dark:text-sky-200">
              Site Contracts, Notices &amp; Docs
            </div>
            <div className="text-[11px] text-sky-700 dark:text-sky-300">
              Filter contracts, protocols &amp; requirements by site
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
