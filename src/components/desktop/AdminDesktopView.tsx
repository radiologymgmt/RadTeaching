import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  CalendarOff,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileImage,
  FilePlus2,
  GraduationCap,
  HelpCircle,
  History,
  LayoutGrid,
  Mail,
  Printer,
  Radiation,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  UserCog,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AdminUserProfile,
  AuditEvent,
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
  DidacticCourseMapping,
  DispatchedEmailRecord,
  DosimetryReading,
  EmailTemplateRule,
  EndOfSiteSurveyAssignment,
  FacilityTag,
  MakeUpShiftRequest,
  OnboardingCredential,
  PartnerJobPosting,
  PracticeCaseEntry,
  PracticeGateOverride,
  ProctorInAppNotification,
  ProctorProfile,
  ProgramHoliday,
  QuizAttempt,
  QuizQuestion,
  RemediationPlan,
  RolePermissionConfig,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  SharedDocumentItem,
  ShiftAttendanceRecord,
  SiteAnalytic,
  SiteHonorariumConfig,
  SiteRotationAssignment,
  SiteSlotRequestLink,
  SiteSlotResponse,
  StudentAssessment,
  StudentCredentialRecord,
  StudentProfile,
  StudentSelfEvaluation,
  StudentSiteWishlist,
  StudentStats,
  Weekday,
} from '../../types';
import {
  AdminRoleConfigPanel,
  AdminRulesConfigPanel,
  AdminScheduledEvalAlertsPanel,
} from '../AdminAppConfigPanels';
import { AdminAuditTrailPanel } from '../AdminAuditTrailPanel';
import {
  AdminContractsDocsPanel,
  AdminEmailRulesPanel,
  AdminEndOfSiteSurveysPanel,
  AdminExpandedRosterCredentialsPanel,
} from '../AdminCommsSurveysPanel';
import {
  AdminDashboardTilesPanel,
  AdminMainTabId,
} from '../AdminDashboardTilesPanel';
import { AdminHolidaysPanel } from '../AdminHolidaysPanel';
import { AdminHelpGuidePanel } from '../AdminHelpGuidePanel';
import { AdminQuizManagerPanel } from '../AdminQuizManagerPanel';
import { AdminQuizReportsPanel } from '../AdminQuizReportsPanel';
import { AdminDirectoryManagementPanel } from '../AdminDirectoryManagementPanel';
import {
  AdminUserCreationPanel,
  CreateAdminUserPayload,
  CreateClinicalInstructorPayload,
  CreateProctorFullPayload,
  CreateSiteStaffTechPayload,
  CreateStudentFullPayload,
  UserCreationCategory,
} from '../AdminUserCreationPanel';
import { AdminLabReadinessCard } from '../AdminLabReadinessCard';
import { FacultyCredentialReviewPanel } from '../FacultyCredentialReviewPanel';
import { AdminPdfReportsPanel } from '../AdminPdfReportsPanel';
import { AdminRemediationDosimetryPanel } from '../AdminRemediationDosimetryPanel';
import {
  AdHocScheduleExceptionPanel,
  AdHocSchedulePayload,
  ClinicalSitesTagsCapacityPanel,
  FairCohortAutoSchedulerPanel,
} from '../AdminSchedulingToolsPanels';
import {
  AdminIncidentReportsPanel,
  AdminUrgentIncidentBanner,
} from '../ClinicalIncidentPanel';
import { AdminCustomFormsBuilderPanel } from '../CustomFormsBuilderPanel';
import { AdminOutcomesJobBoardPanel } from '../OutcomesJobBoardPanel';
import {
  PortalNotificationsPanel,
  SendNotificationPayload,
} from '../PortalNotificationsPanel';
import {
  isShiftShortfallOrRatioAlert,
  RotationScheduleCalendar,
} from '../RotationScheduleCalendar';
import { EvalSideBySideComparisonPanel } from '../SelfEvalSideBySidePanel';
import { SiteAssignmentsAttendancePanel } from '../SiteAssignmentsAttendancePanel';
import { SiteSlotAvailabilityPanel } from '../SiteSlotAvailabilityPanel';
import { StudentSearchPanel } from '../StudentSearchPanel';
import { AdminWishlistSummaryCard } from '../StudentWishlistPanel';

interface AdminDesktopViewProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  adminSubTab: string;
  setAdminSubTab: (sub: string) => void;
  currentUserId: string;
  adminName: string;
  logs: CompetencyLog[];
  filteredAdminLogs: CompetencyLog[];
  assignedPendingLogs: CompetencyLog[];
  auditLogs: AuditEvent[];
  assessments: StudentAssessment[];
  siteAnalytics: SiteAnalytic[];
  studentStats: StudentStats;
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  rotationAssignments: SiteRotationAssignment[];
  attendanceRecords: ShiftAttendanceRecord[];
  makeUpRequests: MakeUpShiftRequest[];
  labClearedRegions: Record<string, boolean>;
  cohortLabOverrides?: Record<string, Record<string, boolean>>;
  studentLabOverrides: Record<string, Record<string, boolean>>;
  practiceCases?: PracticeCaseEntry[];
  practiceGateOverrides?: PracticeGateOverride[];
  onResetCohortLabOverrides?: (cohortName: string) => void;
  onCreatePracticeOverride?: (payload: {
    studentId: string;
    procedureId: string;
    reason: string;
  }) => void;
  studentCredentials?: StudentCredentialRecord[];
  aiPreScreeningEnabled?: boolean;
  onToggleAiPreScreening?: (next: boolean) => void;
  onCredentialUpdated?: (updated: StudentCredentialRecord) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
  dosimetryReadings: DosimetryReading[];
  remediationPlans: RemediationPlan[];
  onboardingCredentials: OnboardingCredential[];
  scheduleEvents: ScheduleEvent[];
  scheduleSiteFilter: string;
  setScheduleSiteFilter: (code: string) => void;
  emailTemplates: EmailTemplateRule[];
  dispatchedEmails: DispatchedEmailRecord[];
  surveyAssignments: EndOfSiteSurveyAssignment[];
  sharedDocuments: SharedDocumentItem[];
  scheduledEvalAlerts: ScheduledEvaluationAlert[];
  clinicalRules: ClinicalAppRule[];
  rolePermissions: RolePermissionConfig[];
  adminSearch: string;
  setAdminSearch: (val: string) => void;
  adminSiteFilter: string;
  setAdminSiteFilter: (val: string) => void;
  adminNoteDrafts: Record<string, string>;
  setAdminNoteDrafts: (drafts: Record<string, string>) => void;
  selectedAssessmentStudentId: string;
  setSelectedAssessmentStudentId: (id: string) => void;
  overallRating: string;
  setOverallRating: (val: string) => void;
  overallSummary: string;
  setOverallSummary: (val: string) => void;
  onOpenAssignProctorModal: (event: ScheduleEvent) => void;
  onRunAutoScheduler: (config: {
    cohortName: string;
    minHoursTarget: number;
    noRepeatSite: boolean;
    facilityDiversity: boolean;
    competencyMatching: boolean;
    balanceDistance: boolean;
    factorStudentWishlist: boolean;
  }) => void;
  onCreateAdHocSchedule: (payload: AdHocSchedulePayload) => void;
  onToggleSiteTag: (siteId: string, tag: FacilityTag) => void;
  onUpdateSiteCapacity: (siteId: string, nextCapacity: number) => void;
  onToggleSurveyAssigned: (surveyId: string) => void;
  onAssignNewSurvey: (studentId: string, siteId: string) => void;
  onSyncAutoSurveys: () => void;
  onManualDispatchEmail: (recipientGroup: string, templateId: string) => void;
  onCreateEmailTemplate: (payload: {
    code: string;
    trigger: string;
    subject: string;
    body: string;
  }) => void;
  onAddSharedDocument: (payload: {
    name: string;
    audience: string;
    category: string;
    siteId?: string;
    file?: File;
  }) => void;
  onUpdateProctorCredentials: (payload: {
    proctorId: string;
    role: ClinicalRoleCode;
    title: string;
    nysDohLicense: string;
    arrtId: string;
    blsExp: string;
  }) => void;
  onUpdateStudentDemographics: (payload: {
    studentId: string;
    phone: string;
    address: string;
    title: string;
  }) => void;
  onCreateEvalAlert: (payload: {
    title: string;
    startDate: string;
    endDate: string;
    siteId: string;
    cohort: string;
    targetProctorId: string;
    instructions: string;
  }) => void;
  onToggleEvalAlert: (alertId: string) => void;
  onDeleteEvalAlert: (alertId: string) => void;
  onToggleClinicalRule: (ruleId: string) => void;
  onCreateClinicalRule: (payload: {
    name: string;
    category: ClinicalAppRule['category'];
    condition: string;
    action: string;
  }) => void;
  onToggleRolePermission: (
    roleCode: ClinicalRoleCode,
    field: keyof Omit<RolePermissionConfig, 'roleCode' | 'label'>
  ) => void;
  onSaveAdminNote: (logId: string) => void;
  onAddOverallAssessment: (e: React.FormEvent) => void;
  onSaveAssignment: (payload: {
    studentId: string;
    proctorId: string;
    siteId: string;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate?: string;
    endDate?: string;
  }) => void;
  onRemoveAssignment: (assignmentId: string) => void;
  onCreateRemediationPlan: (payload: {
    studentId: string;
    triggerMetric: string;
    coachingSteps: string;
    targetCompletionDate: string;
  }) => void;
  onUpdateRemediationStatus: (planId: string, status: RemediationPlan['status']) => void;
  onAuditReportGenerated: (reportTitle: string, scopeSummary: string) => void;
  onCreateStudent: (payload: {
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
  }) => void;
  onUpdateStudent: (payload: {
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
  }) => void;
  onCreateProctor: (payload: {
    name: string;
    email: string;
    title: string;
    role: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds: string[];
    shift: string;
    assignStudentIds: string[];
  }) => void;
  onUpdateProctor: (payload: {
    id: string;
    name: string;
    email: string;
    title: string;
    role: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds: string[];
    shift: string;
    assignStudentIds: string[];
  }) => void;
  onCreateSite: (payload: {
    name: string;
    code: string;
    type: string;
    facilityType?: string;
    modalities?: string[];
    address: string;
    geofenceRadiusFeet: number;
    studentCapacity: number;
  }) => void;
  onUpdateSite: (payload: {
    id: string;
    name: string;
    code: string;
    type: string;
    facilityType?: string;
    modalities?: string[];
    address: string;
    geofenceRadiusFeet: number;
    studentCapacity: number;
  }) => void;
  adminUsers?: AdminUserProfile[];
  clinicalInstructors?: ClinicalInstructorProfile[];
  siteStaffTechs?: CoveringTechnologist[];
  programHolidays?: ProgramHoliday[];
  onCreateStudentFull?: (payload: CreateStudentFullPayload) => void;
  onUpdateStudentFull?: (payload: CreateStudentFullPayload & { id: string }) => void;
  onCreateProctorFull?: (payload: CreateProctorFullPayload) => void;
  onUpdateProctorFull?: (payload: CreateProctorFullPayload & { id: string }) => void;
  onCreateAdminUser?: (payload: CreateAdminUserPayload) => void;
  onUpdateAdminUser?: (payload: CreateAdminUserPayload & { id: string }) => void;
  onCreateClinicalInstructor?: (payload: CreateClinicalInstructorPayload) => void;
  onUpdateClinicalInstructor?: (payload: CreateClinicalInstructorPayload & { id: string }) => void;
  onCreateSiteStaffTech?: (payload: CreateSiteStaffTechPayload) => void;
  onUpdateSiteStaffTech?: (payload: CreateSiteStaffTechPayload & { id: string }) => void;
  onToggleArchiveUser?: (category: UserCreationCategory, id: string) => void;
  onDeleteUser?: (category: UserCreationCategory, id: string) => void;
  onCreateHoliday?: (payload: {
    name: string;
    date: string;
    endDate?: string;
    category: ProgramHoliday['category'];
    notes?: string;
  }) => void;
  onToggleHoliday?: (holidayId: string) => void;
  onDeleteHoliday?: (holidayId: string) => void;
  onAssignStudentRole: (payload: {
    studentId: string;
    assignedSiteId: string;
    assignedProctorId: string;
    syncRotation: boolean;
    assignedDays?: Weekday[];
    shiftStart?: string;
    shiftEnd?: string;
    startDate?: string;
    endDate?: string;
  }) => void;
  onAssignProctorSite: (payload: {
    proctorId: string;
    role?: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds?: string[];
    shift: string;
    assignedStudentIds?: string[];
  }) => void;
  onToggleLabRegion: (region: string, studentId?: string, cohortName?: string) => void;
  onResetStudentLabOverrides: (studentId: string) => void;
  onReviewMakeUpShift: (requestId: string, decision: 'Approved' | 'Declined') => void;
  slotRequests?: SiteSlotRequestLink[];
  slotResponses?: SiteSlotResponse[];
  onCreateSlotRequest?: (payload: {
    siteId: string;
    coordinatorName: string;
    coordinatorEmail: string;
    rotationBlock: string;
    expiresAt: string;
  }) => void;
  onSimulateCoordinatorResponse?: (payload: {
    requestId: string;
    submittedBy: string;
    startDate: string;
    endDate: string;
    generalRad: number;
    fluoroscopy: number;
    surgicalOr: number;
    ctMri: number;
    notes: string;
  }) => void;
  onApplySlotResponseToScheduler?: (responseId: string) => void;
  studentWishlists?: StudentSiteWishlist[];
  incidentReports?: ClinicalIncidentReport[];
  onUpdateIncidentStatus?: (
    incidentId: string,
    status: ClinicalIncidentReport['status'],
    adminReviewNotes: string
  ) => void;
  studentSelfEvaluations?: StudentSelfEvaluation[];
  didacticCourses?: DidacticCourseMapping[];
  onToggleDidacticCourse?: (courseId: string, studentId?: string, cohortName?: string) => void;
  customForms?: CustomClinicalForm[];
  customFormSubmissions?: CustomFormSubmission[];
  onCreateCustomForm?: (payload: {
    title: string;
    category: CustomClinicalForm['category'];
    targetAudience: CustomClinicalForm['targetAudience'];
    siteCode: string;
    description: string;
    fields: CustomFormField[];
  }) => void;
  onToggleCustomFormActive?: (formId: string) => void;
  onSimulateEmailOpen?: (emailId: string) => void;
  onUpdateSiteHonorarium?: (siteId: string, honorarium: SiteHonorariumConfig) => void;
  cohortOutcomes?: CohortOutcomeRecord[];
  partnerJobs?: PartnerJobPosting[];
  onAddCohortOutcome?: (payload: Omit<CohortOutcomeRecord, 'id'>) => void;
  onCreatePartnerJob?: (
    payload: Omit<PartnerJobPosting, 'id' | 'postedDate' | 'applicantIds'>
  ) => void;
  notifications?: ProctorInAppNotification[];
  onMarkAllNotificationsRead?: () => void;
  onMarkNotificationRead?: (notificationId: string) => void;
  onReplyNotification?: (notificationId: string, body: string) => void;
  onDeleteNotification?: (notificationId: string) => void;
  onSendNotification?: (payload: SendNotificationPayload) => void;
  quizQuestions?: QuizQuestion[];
  quizAttempts?: QuizAttempt[];
  onSaveQuizQuestion?: (question: QuizQuestion, isNew: boolean) => void;
  onDeleteQuizQuestion?: (questionId: string) => void;
}

const DEFAULT_SUBTAB_BY_MAIN: Record<AdminMainTabId, string> = {
  assignments: 'schedule',
  'student-review': 'competencies',
  'app-config': 'sites',
  dashboard: 'overview',
  audit: 'audit-log',
  'help-guide': 'guide',
};

const SUBTABS_BY_MAIN: Record<
  AdminMainTabId,
  Array<{ id: string; label: string; icon: React.ComponentType<{ className?: string }> }>
> = {
  assignments: [
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'auto-scheduler', label: 'Auto-Scheduler', icon: Sparkles },
    { id: 'ad-hoc', label: 'Ad-Hoc Shifts', icon: CalendarClock },
    { id: 'directory', label: 'Staff, Students & Rotations', icon: Users },
  ],
  'student-review': [
    { id: 'competencies', label: 'Competencies & Lookup', icon: ClipboardList },
    { id: 'attendance', label: 'Attendance & GPS Flags', icon: Clock },
    { id: 'evaluations', label: 'Evaluations & Eval Alerts', icon: CalendarClock },
    { id: 'surveys', label: 'Site Surveys', icon: Star },
    { id: 'remediation', label: 'Remediation & ALARA', icon: Radiation },
    { id: 'lab-gate', label: 'Faculty Anatomy Gate', icon: ShieldCheck },
    { id: 'doc-approvals', label: 'Student Docs & AI Review', icon: ClipboardCheck },
    { id: 'incidents', label: 'Incident Reports', icon: ShieldAlert },
    { id: 'quiz-reports', label: 'Quiz Results & Reports', icon: BarChart3 },
  ],
  'app-config': [
    { id: 'sites', label: 'Sites (Address & Geofence ft)', icon: Building2 },
    { id: 'user-creation', label: 'User Creation', icon: UserPlus },
    { id: 'holidays', label: 'Holidays', icon: CalendarOff },
    { id: 'quiz-bank', label: 'ARRT Quiz Bank', icon: BookOpen },
    { id: 'notifications', label: 'Notifications Center', icon: Bell },
    { id: 'rules', label: 'Rules Creation', icon: Sliders },
    { id: 'emails', label: 'Email Templates', icon: Mail },
    { id: 'custom-forms', label: 'Custom Forms', icon: FilePlus2 },
    { id: 'roles', label: 'User Roles', icon: UserCog },
  ],
  dashboard: [
    { id: 'overview', label: 'Level Dashboards', icon: LayoutGrid },
    { id: 'pdf-reports', label: 'PDF Reports', icon: Printer },
    { id: 'credentials', label: 'NYS DOH / ARRT / BLS', icon: ShieldCheck },
    { id: 'contracts', label: 'Site Contracts & Docs', icon: Briefcase },
    { id: 'outcomes-jobs', label: 'Outcomes & Job Board', icon: GraduationCap },
  ],
  audit: [{ id: 'audit-log', label: 'Filterable Audit Trail', icon: History }],
  'help-guide': [{ id: 'guide', label: 'Setup, Training & Help Guide', icon: HelpCircle }],
};

export const AdminDesktopView: React.FC<AdminDesktopViewProps> = ({
  activeTab,
  setActiveTab,
  adminSubTab,
  setAdminSubTab,
  currentUserId,
  adminName,
  logs,
  filteredAdminLogs,
  auditLogs,
  assessments,
  siteAnalytics,
  students,
  proctors,
  clinicalSites,
  rotationAssignments,
  attendanceRecords,
  makeUpRequests,
  labClearedRegions,
  cohortLabOverrides = {},
  studentLabOverrides,
  practiceCases = [],
  practiceGateOverrides = [],
  onResetCohortLabOverrides,
  onCreatePracticeOverride,
  studentCredentials = [],
  aiPreScreeningEnabled = true,
  onToggleAiPreScreening,
  onCredentialUpdated,
  onNotify,
  dosimetryReadings,
  remediationPlans,
  onboardingCredentials,
  scheduleEvents,
  scheduleSiteFilter,
  setScheduleSiteFilter,
  emailTemplates,
  dispatchedEmails,
  surveyAssignments,
  sharedDocuments,
  scheduledEvalAlerts,
  clinicalRules,
  rolePermissions,
  adminSearch,
  setAdminSearch,
  adminSiteFilter,
  setAdminSiteFilter,
  adminNoteDrafts,
  setAdminNoteDrafts,
  selectedAssessmentStudentId,
  setSelectedAssessmentStudentId,
  overallRating,
  setOverallRating,
  overallSummary,
  setOverallSummary,
  onOpenAssignProctorModal,
  onRunAutoScheduler,
  onCreateAdHocSchedule,
  onToggleSiteTag,
  onUpdateSiteCapacity,
  onToggleSurveyAssigned,
  onAssignNewSurvey,
  onSyncAutoSurveys,
  onManualDispatchEmail,
  onCreateEmailTemplate,
  onAddSharedDocument,
  onUpdateProctorCredentials,
  onUpdateStudentDemographics,
  onCreateEvalAlert,
  onToggleEvalAlert,
  onDeleteEvalAlert,
  onToggleClinicalRule,
  onCreateClinicalRule,
  onToggleRolePermission,
  onSaveAdminNote,
  onAddOverallAssessment,
  onSaveAssignment,
  onRemoveAssignment,
  onCreateRemediationPlan,
  onUpdateRemediationStatus,
  onAuditReportGenerated,
  onCreateStudent,
  onUpdateStudent,
  onCreateProctor,
  onUpdateProctor,
  onCreateSite,
  onUpdateSite,
  adminUsers = [],
  clinicalInstructors = [],
  siteStaffTechs = [],
  programHolidays = [],
  onCreateStudentFull,
  onUpdateStudentFull,
  onCreateProctorFull,
  onUpdateProctorFull,
  onCreateAdminUser,
  onUpdateAdminUser,
  onCreateClinicalInstructor,
  onUpdateClinicalInstructor,
  onCreateSiteStaffTech,
  onUpdateSiteStaffTech,
  onToggleArchiveUser,
  onDeleteUser,
  onCreateHoliday,
  onToggleHoliday,
  onDeleteHoliday,
  onAssignStudentRole,
  onAssignProctorSite,
  onToggleLabRegion,
  onResetStudentLabOverrides,
  onReviewMakeUpShift,
  slotRequests = [],
  slotResponses = [],
  onCreateSlotRequest,
  onSimulateCoordinatorResponse,
  onApplySlotResponseToScheduler,
  studentWishlists = [],
  incidentReports = [],
  onUpdateIncidentStatus,
  studentSelfEvaluations = [],
  didacticCourses = [],
  onToggleDidacticCourse,
  customForms = [],
  customFormSubmissions = [],
  onCreateCustomForm,
  onToggleCustomFormActive,
  onSimulateEmailOpen,
  onUpdateSiteHonorarium,
  cohortOutcomes = [],
  partnerJobs = [],
  onAddCohortOutcome,
  onCreatePartnerJob,
  notifications = [],
  onMarkAllNotificationsRead,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSendNotification,
  quizQuestions = [],
  quizAttempts = [],
  onSaveQuizQuestion,
  onDeleteQuizQuestion,
}) => {
  const [showStudentLookup, setShowStudentLookup] = useState(false);

  const mainTab: AdminMainTabId =
    activeTab === 'student-review' ||
    activeTab === 'app-config' ||
    activeTab === 'dashboard' ||
    activeTab === 'audit' ||
    activeTab === 'help-guide'
      ? activeTab
      : 'assignments';

  const validSubTabs = SUBTABS_BY_MAIN[mainTab];
  const currentSubTab = validSubTabs.some((t) => t.id === adminSubTab)
    ? adminSubTab
    : DEFAULT_SUBTAB_BY_MAIN[mainTab];

  useEffect(() => {
    if (!validSubTabs.some((t) => t.id === adminSubTab)) {
      setAdminSubTab(DEFAULT_SUBTAB_BY_MAIN[mainTab]);
    }
  }, [mainTab, adminSubTab, setAdminSubTab, validSubTabs]);

  const navigateCategory = (nextMain: AdminMainTabId, nextSub: string) => {
    setActiveTab(nextMain);
    setAdminSubTab(nextSub);
  };

  const shortfallEvents = scheduleEvents.filter((ev) => {
    const check = isShiftShortfallOrRatioAlert(ev, clinicalSites);
    return check.hasShortfall || check.isRatioExceeded;
  });

  const alaraCount = dosimetryReadings.filter((d) => d.alaraLevel1Flag).length;
  const flaggedAttendanceCount = attendanceRecords.filter((r) => r.flags.length > 0).length;
  const urgentIncidentsCount = incidentReports.filter(
    (inc) => inc.status === 'Open — Urgent Review'
  ).length;
  const unreadAdminNotificationsCount = notifications.filter((n) => {
    if (n.deletedByUserIds?.[currentUserId]) return false;
    const isSentByMe = n.senderId === currentUserId || (n.senderRole === 'Admin' && !n.senderId);
    if (isSentByMe) return false;
    if (n.readByUserIds?.[currentUserId]) return false;
    return n.unread;
  }).length;

  const mainTabs: Array<{
    id: AdminMainTabId;
    label: string;
    badge?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'assignments',
      label: 'Assignments',
      badge: shortfallEvents.length > 0 ? shortfallEvents.length : undefined,
      icon: Calendar,
    },
    {
      id: 'student-review',
      label: 'Student Review',
      badge:
        flaggedAttendanceCount + alaraCount + urgentIncidentsCount > 0
          ? flaggedAttendanceCount + alaraCount + urgentIncidentsCount
          : undefined,
      icon: ClipboardCheck,
    },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'app-config', label: 'App Configuration', icon: Settings },
    { id: 'audit', label: `Audit (${auditLogs.length})`, icon: History },
    { id: 'help-guide', label: 'Setup & Help', icon: HelpCircle },
  ];

  return (
    <div className="w-full space-y-5">
      {/* URGENT CONFIDENTIAL INCIDENT ALERT BANNER */}
      <AdminUrgentIncidentBanner
        incidents={incidentReports}
        onOpenIncidentsTab={() => navigateCategory('student-review', 'incidents')}
      />

      {/* TOP SUPERVISION & STAFFING SHORTFALL ALERT BANNER */}
      {shortfallEvents.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/45 border border-rose-300 dark:border-rose-500/50 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-rose-900 dark:text-rose-200 flex flex-wrap items-center gap-2">
                <span>
                  Supervision &amp; Staffing Shortfall Alert ({shortfallEvents.length} Shift
                  {shortfallEvents.length === 1 ? '' : 's'})
                </span>
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                  4:1 Ratio / Unassigned Proctor
                </span>
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5">
                {shortfallEvents
                  .slice(0, 6)
                  .map((ev) => {
                    const c = isShiftShortfallOrRatioAlert(ev, clinicalSites);
                    return `${ev.siteCode} (${ev.dayLabel}${
                      c.hasShortfall ? ' — No Proctor' : ''
                    }${c.isRatioExceeded ? ` — ${c.activeStudentCount}:1 Ratio` : ''})`;
                  })
                  .join(' · ')}
                {shortfallEvents.length > 6
                  ? ` · +${shortfallEvents.length - 6} more shift${
                      shortfallEvents.length - 6 === 1 ? '' : 's'
                    }`
                  : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAssignProctorModal(shortfallEvents[0])}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer shadow-xs"
            >
              Assign Proctor Now
            </button>
          </div>
        </div>
      )}

      {/* HORIZONTAL MAIN TABS + HORIZONTAL SUBTABS NAVIGATION */}
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none overflow-hidden">
        <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50 dark:bg-[#041434]/85 border-b border-slate-200 dark:border-sky-500/20">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const active = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateCategory(tab.id, DEFAULT_SUBTAB_BY_MAIN[tab.id])}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-sm'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#071c46]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      active
                        ? 'bg-white/25 text-white dark:bg-[#041434]/20 dark:text-[#041434]'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigateCategory('app-config', 'notifications')}
            className={`ml-auto px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              mainTab === 'app-config' && currentSubTab === 'notifications'
                ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400'
                : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-sky-500/30 hover:border-sky-400'
            }`}
          >
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span>Notifications</span>
            {unreadAdminNotificationsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                {unreadAdminNotificationsCount}
              </span>
            )}
          </button>
        </div>

        {validSubTabs.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#071c46]/70">
            {validSubTabs.map((sub) => {
              const SubIcon = sub.icon;
              const active = currentSubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setAdminSubTab(sub.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-100 text-sky-900 border border-sky-300 dark:bg-sky-500/25 dark:text-sky-200 dark:border-sky-400/40'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#041434] border border-transparent'
                  }`}
                >
                  <SubIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* MAIN TAB 1: ASSIGNMENTS                                              */}
      {/* ==================================================================== */}
      {mainTab === 'assignments' && currentSubTab === 'schedule' && (
        <RotationScheduleCalendar
          mode="admin"
          variant="desktop"
          events={scheduleEvents}
          clinicalSites={clinicalSites}
          siteFilter={scheduleSiteFilter}
          setSiteFilter={setScheduleSiteFilter}
          onAssignProctorClick={onOpenAssignProctorModal}
          enableDateFilters
        />
      )}

      {mainTab === 'assignments' && currentSubTab === 'auto-scheduler' && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Fair &amp; Balanced Cohort Auto-Scheduler</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Generate equitable rotations honoring no-repeat sites, facility diversity, competency gaps, commute distance &amp; student wishlist bids.
              </p>
            </div>
            <FairCohortAutoSchedulerPanel
              students={students}
              onRunAutoScheduler={onRunAutoScheduler}
            />
          </div>

          {onCreateSlotRequest &&
            onSimulateCoordinatorResponse &&
            onApplySlotResponseToScheduler && (
              <SiteSlotAvailabilityPanel
                clinicalSites={clinicalSites}
                slotRequests={slotRequests}
                slotResponses={slotResponses}
                onCreateSlotRequest={onCreateSlotRequest}
                onSimulateCoordinatorResponse={onSimulateCoordinatorResponse}
                onApplyResponseToScheduler={onApplySlotResponseToScheduler}
              />
            )}

          <AdminWishlistSummaryCard
            wishlists={studentWishlists}
            clinicalSites={clinicalSites}
          />
        </div>
      )}

      {mainTab === 'assignments' && currentSubTab === 'ad-hoc' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Ad-Hoc Schedule Exception (Address &amp; Geofence in Feet)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enter Site Name, Street Address &amp; Geofence Radius (ft) to enable student GPS check-in. Assign to an individual student, cohort, or all students.
            </p>
          </div>
          <AdHocScheduleExceptionPanel
            clinicalSites={clinicalSites}
            students={students}
            proctors={proctors}
            onCreateAdHoc={onCreateAdHocSchedule}
          />
        </div>
      )}

      {mainTab === 'assignments' && currentSubTab === 'directory' && (
        <div className="space-y-6">
          <AdminDirectoryManagementPanel
            variant="desktop"
            students={students}
            proctors={proctors}
            sites={clinicalSites}
            rotationAssignments={rotationAssignments}
            onCreateStudent={onCreateStudent}
            onUpdateStudent={onUpdateStudent}
            onCreateProctor={onCreateProctor}
            onUpdateProctor={onUpdateProctor}
            onAssignStudentRole={onAssignStudentRole}
            onAssignProctorSite={onAssignProctorSite}
          />
          <SiteAssignmentsAttendancePanel
            variant="desktop"
            sectionMode="assignments-only"
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            assignments={rotationAssignments}
            attendanceRecords={attendanceRecords}
            makeUpRequests={makeUpRequests}
            onSaveAssignment={onSaveAssignment}
            onRemoveAssignment={onRemoveAssignment}
          />
        </div>
      )}

      {/* ==================================================================== */}
      {/* MAIN TAB 2: STUDENT REVIEW                                           */}
      {/* ==================================================================== */}
      {mainTab === 'student-review' && currentSubTab === 'competencies' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowStudentLookup((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>{showStudentLookup ? 'Hide Student Roster Lookup' : 'Open Student Roster Lookup'}</span>
            </button>
          </div>

          {showStudentLookup && (
            <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
              <StudentSearchPanel
                role="Admin"
                variant="desktop"
                currentUserId={currentUserId}
                students={students}
                proctors={proctors}
                clinicalSites={clinicalSites}
                logs={logs}
                assessments={assessments}
                onFilterByStudent={(student) => {
                  setAdminSearch(student.id);
                  setAdminSiteFilter('ALL');
                }}
                onStartAssessment={(student) => {
                  setSelectedAssessmentStudentId(student.id);
                  setAdminSubTab('evaluations');
                }}
              />
            </div>
          )}

          <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 overflow-hidden shadow-sm dark:shadow-none">
            <div className="p-4 border-b border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Competency Records &amp; Administrative Review ({filteredAdminLogs.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search student, ID, exam, or site..."
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    className="pl-9 pr-8 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 w-60"
                  />
                  {adminSearch && (
                    <button
                      type="button"
                      onClick={() => setAdminSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <select
                  value={adminSiteFilter}
                  onChange={(e) => setAdminSiteFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                >
                  <option value="ALL">All Clinical Sites</option>
                  {clinicalSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-sky-500/15">
              {filteredAdminLogs.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No competency records match your search filters.
                </div>
              )}
              {filteredAdminLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 space-y-2.5 hover:bg-slate-50 dark:hover:bg-sky-950/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-sky-700 dark:text-sky-400 mr-2 tabular-nums">
                        {log.id}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {log.procedureName}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
                        · {log.studentName} ({log.studentId}) · {log.siteName}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        log.status === 'Verified'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : log.status === 'Rejected'
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-0.5">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Views &amp; Tech: </span>
                      <span className="text-slate-900 dark:text-white tabular-nums">
                        {log.viewsTaken} ({log.technique.kVp} kVp, {log.technique.mAs} mAs)
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Proctor Eval: </span>
                      <span className="text-sky-700 dark:text-sky-300 font-medium">
                        {log.competencyLevel || 'Pending'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Attestations: </span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                        Student {log.studentAttested ? '✓' : '✗'} · Proctor{' '}
                        {log.proctorAttested ? '✓' : 'Pending'}
                      </span>
                    </div>
                  </div>

                  {(log.repeatRequired || log.deIdCritiqueRef) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {log.repeatRequired && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Repeat: {log.repeatReason || 'Repeat Logged'}</span>
                        </span>
                      )}
                      {log.deIdCritiqueRef && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 dark:bg-[#041434] border border-sky-200 dark:border-sky-500/25 text-slate-700 dark:text-slate-300">
                          <FileImage className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
                          <span className="truncate max-w-md">{log.deIdCritiqueRef}</span>
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      placeholder={log.adminNotes || 'Add administrative review note...'}
                      value={adminNoteDrafts[log.id] ?? log.adminNotes}
                      onChange={(e) =>
                        setAdminNoteDrafts({ ...adminNoteDrafts, [log.id]: e.target.value })
                      }
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => onSaveAdminNote(log.id)}
                      className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs cursor-pointer"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mainTab === 'student-review' && currentSubTab === 'attendance' && (
        <SiteAssignmentsAttendancePanel
          variant="desktop"
          sectionMode="attendance-only"
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          assignments={rotationAssignments}
          attendanceRecords={attendanceRecords}
          makeUpRequests={makeUpRequests}
          onReviewMakeUpShift={onReviewMakeUpShift}
          onSaveAssignment={onSaveAssignment}
          onRemoveAssignment={onRemoveAssignment}
        />
      )}

      {mainTab === 'student-review' && currentSubTab === 'evaluations' && (
        <div className="space-y-5">
          <AdminScheduledEvalAlertsPanel
            alerts={scheduledEvalAlerts}
            clinicalSites={clinicalSites}
            students={students}
            proctors={proctors}
            onCreateEvalAlert={onCreateEvalAlert}
            onToggleEvalAlert={onToggleEvalAlert}
            onDeleteEvalAlert={onDeleteEvalAlert}
          />

          <EvalSideBySideComparisonPanel
            students={students}
            selfEvaluations={studentSelfEvaluations}
            proctorEvaluations={assessments}
            defaultStudentId={selectedAssessmentStudentId}
          />

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <form
              onSubmit={onAddOverallAssessment}
              className="xl:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3 text-xs"
            >
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Append Official Director Clinical Assessment
              </h3>
              <div>
                <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                  Student
                </label>
                <select
                  value={selectedAssessmentStudentId}
                  onChange={(e) => setSelectedAssessmentStudentId(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                  Official Standing Rating
                </label>
                <select
                  value={overallRating}
                  onChange={(e) => setOverallRating(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                >
                  <option>Cleared for Program Verification</option>
                  <option>On Track — Satisfactory Clinical Progression</option>
                  <option>Academic / Clinical Remediation Plan Active</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                  Director Summary *
                </label>
                <textarea
                  rows={3}
                  required
                  value={overallSummary}
                  onChange={(e) => setOverallSummary(e.target.value)}
                  placeholder="Enter official administrative summary on student readiness..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold cursor-pointer"
              >
                Save Official Assessment
              </button>
            </form>

            <div className="xl:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3 text-xs">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Submitted Clinical Evaluations ({assessments.length})
              </h3>
              <div className="space-y-2.5">
                {assessments.map((asm) => (
                  <div
                    key={asm.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {asm.studentName} · {asm.date}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                        {asm.rating}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {asm.authorName} ({asm.authorRole})
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{asm.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {mainTab === 'student-review' && currentSubTab === 'surveys' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500" />
            <span>End-of-Site Student Surveys (Auto-Assigned at Rotation End)</span>
          </h2>
          <AdminEndOfSiteSurveysPanel
            surveys={surveyAssignments}
            students={students}
            clinicalSites={clinicalSites}
            rotationAssignments={rotationAssignments}
            onToggleSurveyAssigned={onToggleSurveyAssigned}
            onAssignNewSurvey={onAssignNewSurvey}
            onSyncAutoSurveys={onSyncAutoSurveys}
          />
        </div>
      )}

      {mainTab === 'student-review' && currentSubTab === 'remediation' && (
        <AdminRemediationDosimetryPanel
          variant="desktop"
          students={students}
          remediationPlans={remediationPlans}
          dosimetryReadings={dosimetryReadings}
          onCreateRemediationPlan={onCreateRemediationPlan}
          onUpdateRemediationStatus={onUpdateRemediationStatus}
        />
      )}

      {mainTab === 'student-review' && currentSubTab === 'lab-gate' && (
        <AdminLabReadinessCard
          variant="desktop"
          labClearedRegions={labClearedRegions}
          students={students}
          cohortLabOverrides={cohortLabOverrides}
          studentLabOverrides={studentLabOverrides}
          didacticCourses={didacticCourses}
          practiceCases={practiceCases}
          practiceGateOverrides={practiceGateOverrides}
          canIssuePracticeOverride={true}
          onToggleLabRegion={onToggleLabRegion}
          onToggleDidacticCourse={onToggleDidacticCourse}
          onResetCohortLabOverrides={onResetCohortLabOverrides}
          onResetStudentLabOverrides={onResetStudentLabOverrides}
          onCreatePracticeOverride={onCreatePracticeOverride}
        />
      )}

      {mainTab === 'student-review' && currentSubTab === 'doc-approvals' && onCredentialUpdated && (
        <FacultyCredentialReviewPanel
          credentials={studentCredentials}
          aiPreScreeningEnabled={aiPreScreeningEnabled}
          onToggleAiPreScreening={onToggleAiPreScreening}
          onCredentialUpdated={onCredentialUpdated}
          onNotify={onNotify}
        />
      )}

      {mainTab === 'student-review' && currentSubTab === 'incidents' && onUpdateIncidentStatus && (
        <AdminIncidentReportsPanel
          incidents={incidentReports}
          onUpdateIncidentStatus={onUpdateIncidentStatus}
        />
      )}

      {mainTab === 'student-review' && currentSubTab === 'quiz-reports' && (
        <AdminQuizReportsPanel
          attempts={quizAttempts}
          questions={quizQuestions}
          students={students}
        />
      )}

      {/* ==================================================================== */}
      {/* MAIN TAB 3: APP CONFIGURATION                                        */}
      {/* ==================================================================== */}
      {mainTab === 'app-config' && currentSubTab === 'sites' && (
        <div className="space-y-5">
          <ClinicalSitesTagsCapacityPanel
            variant="desktop"
            clinicalSites={clinicalSites}
            onToggleSiteTag={onToggleSiteTag}
            onUpdateSiteCapacity={onUpdateSiteCapacity}
            onCreateSite={onCreateSite}
            onUpdateSite={onUpdateSite}
          />
          {onCreateSlotRequest &&
            onSimulateCoordinatorResponse &&
            onApplySlotResponseToScheduler && (
              <SiteSlotAvailabilityPanel
                clinicalSites={clinicalSites}
                slotRequests={slotRequests}
                slotResponses={slotResponses}
                onCreateSlotRequest={onCreateSlotRequest}
                onSimulateCoordinatorResponse={onSimulateCoordinatorResponse}
                onApplyResponseToScheduler={onApplySlotResponseToScheduler}
              />
            )}
        </div>
      )}

      {mainTab === 'app-config' && currentSubTab === 'user-creation' && (
        <AdminUserCreationPanel
          students={students}
          proctors={proctors}
          adminUsers={adminUsers}
          clinicalInstructors={clinicalInstructors}
          siteStaffTechs={siteStaffTechs}
          clinicalSites={clinicalSites}
          onCreateStudent={(payload) => onCreateStudentFull?.(payload)}
          onUpdateStudentFull={(payload) => onUpdateStudentFull?.(payload)}
          onCreateProctor={(payload) => onCreateProctorFull?.(payload)}
          onUpdateProctorFull={(payload) => onUpdateProctorFull?.(payload)}
          onCreateAdminUser={(payload) => onCreateAdminUser?.(payload)}
          onUpdateAdminUser={(payload) => onUpdateAdminUser?.(payload)}
          onCreateClinicalInstructor={(payload) => onCreateClinicalInstructor?.(payload)}
          onUpdateClinicalInstructor={(payload) => onUpdateClinicalInstructor?.(payload)}
          onCreateSiteStaffTech={(payload) => onCreateSiteStaffTech?.(payload)}
          onUpdateSiteStaffTech={(payload) => onUpdateSiteStaffTech?.(payload)}
          onToggleArchiveUser={(cat, id) => onToggleArchiveUser?.(cat, id)}
          onDeleteUser={(cat, id) => onDeleteUser?.(cat, id)}
        />
      )}

      {mainTab === 'app-config' && currentSubTab === 'holidays' && (
        <AdminHolidaysPanel
          holidays={programHolidays}
          onCreateHoliday={(payload) => onCreateHoliday?.(payload)}
          onToggleHoliday={(id) => onToggleHoliday?.(id)}
          onDeleteHoliday={(id) => onDeleteHoliday?.(id)}
        />
      )}

      {mainTab === 'app-config' && currentSubTab === 'quiz-bank' && (
        <AdminQuizManagerPanel
          questions={quizQuestions}
          adminName={adminName}
          onSaveQuestion={(q, isNew) => onSaveQuizQuestion?.(q, isNew)}
          onDeleteQuestion={(id) => onDeleteQuizQuestion?.(id)}
        />
      )}

      {mainTab === 'app-config' && currentSubTab === 'notifications' && (
        <PortalNotificationsPanel
          role="Admin"
          variant="desktop"
          currentUserId={currentUserId}
          currentSiteCode="ALL"
          notifications={notifications}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          onMarkAllRead={() => onMarkAllNotificationsRead?.()}
          onMarkNotificationRead={onMarkNotificationRead}
          onReplyNotification={onReplyNotification}
          onDeleteNotification={onDeleteNotification}
          onSendNotification={onSendNotification}
        />
      )}

      {mainTab === 'app-config' && currentSubTab === 'rules' && (
        <AdminRulesConfigPanel
          rules={clinicalRules}
          onToggleRule={onToggleClinicalRule}
          onCreateRule={onCreateClinicalRule}
        />
      )}

      {mainTab === 'app-config' && currentSubTab === 'emails' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Mail className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Email Templates, Creation &amp; Dispatched Read/Open Log</span>
          </h2>
          <AdminEmailRulesPanel
            templates={emailTemplates}
            dispatchedEmails={dispatchedEmails}
            onManualDispatchEmail={onManualDispatchEmail}
            onCreateEmailTemplate={onCreateEmailTemplate}
            onSimulateEmailOpen={onSimulateEmailOpen}
          />
        </div>
      )}

      {mainTab === 'app-config' &&
        currentSubTab === 'custom-forms' &&
        onCreateCustomForm &&
        onToggleCustomFormActive && (
          <AdminCustomFormsBuilderPanel
            clinicalSites={clinicalSites}
            customForms={customForms}
            submissions={customFormSubmissions}
            onCreateCustomForm={onCreateCustomForm}
            onToggleFormActive={onToggleCustomFormActive}
          />
        )}

      {mainTab === 'app-config' && currentSubTab === 'roles' && (
        <div className="space-y-5">
          <AdminRoleConfigPanel
            rolePermissions={rolePermissions}
            onToggleRolePermission={onToggleRolePermission}
          />
          <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Assign Roles, Regulatory Credentials &amp; Student Demographics
            </h3>
            <AdminExpandedRosterCredentialsPanel
              students={students}
              proctors={proctors}
              onUpdateProctorCredentials={onUpdateProctorCredentials}
              onUpdateStudentDemographics={onUpdateStudentDemographics}
            />
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MAIN TAB 4: DASHBOARD                                                */}
      {/* ==================================================================== */}
      {mainTab === 'dashboard' && currentSubTab === 'overview' && (
        <div className="space-y-5">
          <AdminDashboardTilesPanel
            variant="desktop"
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            scheduleEvents={scheduleEvents}
            logs={logs}
            attendanceRecords={attendanceRecords}
            makeUpRequests={makeUpRequests}
            assessments={assessments}
            scheduledEvalAlerts={scheduledEvalAlerts}
            surveyAssignments={surveyAssignments}
            remediationPlans={remediationPlans}
            dosimetryReadings={dosimetryReadings}
            onboardingCredentials={onboardingCredentials}
            labClearedRegions={labClearedRegions}
            clinicalRules={clinicalRules}
            emailTemplates={emailTemplates}
            dispatchedEmails={dispatchedEmails}
            rolePermissions={rolePermissions}
            auditLogs={auditLogs}
            incidentReports={incidentReports}
            cohortOutcomes={cohortOutcomes}
            programHolidays={programHolidays}
            quizQuestions={quizQuestions}
            quizAttempts={quizAttempts}
            onNavigateCategory={navigateCategory}
          />

          {/* Clinical Site Competency Distribution */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Competency Distribution by Clinical Site</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-3.5">
              {siteAnalytics.map((site) => (
                <div
                  key={site.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {site.code} — {site.name}
                      </div>
                      <div className="text-[11px] text-sky-700 dark:text-sky-400">{site.type}</div>
                    </div>
                    <span className="font-mono font-bold text-sky-700 dark:text-sky-300 shrink-0">
                      {site.totalExams}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-[#071c46] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-emerald-500"
                      style={{
                        width: `${Math.min(100, (site.totalExams / Math.max(1, logs.length)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mainTab === 'dashboard' && currentSubTab === 'pdf-reports' && (
        <AdminPdfReportsPanel
          variant="desktop"
          adminName={adminName}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          assignments={rotationAssignments}
          attendanceRecords={attendanceRecords}
          logs={logs}
          dosimetryReadings={dosimetryReadings}
          onAuditReportGenerated={onAuditReportGenerated}
        />
      )}

      {mainTab === 'dashboard' && currentSubTab === 'credentials' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>NYS DOH / ARRT / BLS Regulatory Credentials &amp; Roster</span>
          </h2>
          <AdminExpandedRosterCredentialsPanel
            students={students}
            proctors={proctors}
            onUpdateProctorCredentials={onUpdateProctorCredentials}
            onUpdateStudentDemographics={onUpdateStudentDemographics}
          />
        </div>
      )}

      {mainTab === 'dashboard' && currentSubTab === 'contracts' && (
        <AdminContractsDocsPanel
          clinicalSites={clinicalSites}
          documents={sharedDocuments}
          onAddDocument={onAddSharedDocument}
          onUpdateSiteHonorarium={onUpdateSiteHonorarium}
        />
      )}

      {mainTab === 'dashboard' &&
        currentSubTab === 'outcomes-jobs' &&
        onAddCohortOutcome &&
        onCreatePartnerJob && (
          <AdminOutcomesJobBoardPanel
            clinicalSites={clinicalSites}
            cohortOutcomes={cohortOutcomes}
            partnerJobs={partnerJobs}
            onAddCohortOutcome={onAddCohortOutcome}
            onCreatePartnerJob={onCreatePartnerJob}
          />
        )}

      {/* ==================================================================== */}
      {/* MAIN TAB 5: AUDIT                                                    */}
      {/* ==================================================================== */}
      {mainTab === 'audit' && (
        <AdminAuditTrailPanel variant="desktop" auditLogs={auditLogs} />
      )}

      {/* ==================================================================== */}
      {/* MAIN TAB 6: SETUP, TRAINING & HELP GUIDE                             */}
      {/* ==================================================================== */}
      {mainTab === 'help-guide' && (
        <AdminHelpGuidePanel onNavigateCategory={navigateCategory} />
      )}
    </div>
  );
};
