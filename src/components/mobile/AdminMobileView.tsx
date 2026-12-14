import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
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
  Users,
  X,
} from 'lucide-react';
import {
  AuditEvent,
  ClinicalAppRule,
  ClinicalIncidentReport,
  ClinicalRoleCode,
  ClinicalSite,
  CohortOutcomeRecord,
  CompetencyLog,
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
  ProctorInAppNotification,
  ProctorProfile,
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
import { AdminDirectoryManagementPanel } from '../AdminDirectoryManagementPanel';
import { AdminLabReadinessCard } from '../AdminLabReadinessCard';
import { AdminHelpGuidePanel } from '../AdminHelpGuidePanel';
import { AdminQuizManagerPanel } from '../AdminQuizManagerPanel';
import { AdminQuizReportsPanel } from '../AdminQuizReportsPanel';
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
import { AdminWishlistSummaryCard } from '../StudentWishlistPanel';

interface AdminMobileViewProps {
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
  studentLabOverrides: Record<string, Record<string, boolean>>;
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
  onExportCSV: () => void;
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
  onToggleLabRegion: (region: string, studentId?: string) => void;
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
  onToggleDidacticCourse?: (courseId: string, studentId?: string) => void;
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

const DEFAULT_SUB: Record<AdminMainTabId, string> = {
  assignments: 'schedule',
  'student-review': 'competencies',
  'app-config': 'sites',
  dashboard: 'overview',
  audit: 'audit-log',
  'help-guide': 'guide',
};

const MOBILE_SUBTABS: Record<
  AdminMainTabId,
  Array<{ id: string; label: string; icon: React.ComponentType<{ className?: string }> }>
> = {
  assignments: [
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'auto-scheduler', label: 'Auto', icon: Sparkles },
    { id: 'ad-hoc', label: 'Ad-Hoc', icon: CalendarClock },
    { id: 'directory', label: 'Roster', icon: Users },
  ],
  'student-review': [
    { id: 'competencies', label: 'Comps', icon: ClipboardList },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'evaluations', label: 'Evals', icon: CalendarClock },
    { id: 'surveys', label: 'Surveys', icon: Star },
    { id: 'remediation', label: 'ALARA', icon: Radiation },
    { id: 'lab-gate', label: 'Lab Gate', icon: ShieldCheck },
    { id: 'incidents', label: 'Incidents', icon: ShieldAlert },
    { id: 'quiz-reports', label: 'Quiz Reports', icon: BarChart3 },
  ],
  'app-config': [
    { id: 'sites', label: 'Sites', icon: Building2 },
    { id: 'quiz-bank', label: 'Quiz Bank', icon: BookOpen },
    { id: 'notifications', label: 'Alerts', icon: Bell },
    { id: 'rules', label: 'Rules', icon: Sliders },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'custom-forms', label: 'Forms', icon: FilePlus2 },
    { id: 'roles', label: 'Roles', icon: UserCog },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ],
  dashboard: [
    { id: 'overview', label: 'Levels', icon: LayoutGrid },
    { id: 'pdf-reports', label: 'PDF', icon: Printer },
    { id: 'credentials', label: 'Creds', icon: ShieldCheck },
    { id: 'contracts', label: 'Contracts', icon: Briefcase },
    { id: 'outcomes-jobs', label: 'Outcomes', icon: GraduationCap },
  ],
  audit: [{ id: 'audit-log', label: 'Audit', icon: History }],
  'help-guide': [{ id: 'guide', label: 'Help', icon: HelpCircle }],
};

export const AdminMobileView: React.FC<AdminMobileViewProps> = ({
  currentUserId,
  adminName,
  logs,
  filteredAdminLogs,
  auditLogs,
  assessments,
  students,
  proctors,
  clinicalSites,
  rotationAssignments,
  attendanceRecords,
  makeUpRequests,
  labClearedRegions,
  studentLabOverrides,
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
  onExportCSV,
  onCreateStudent,
  onUpdateStudent,
  onCreateProctor,
  onUpdateProctor,
  onCreateSite,
  onUpdateSite,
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
  const [mainTab, setMainTab] = useState<AdminMainTabId>('assignments');
  const [subTab, setSubTab] = useState<string>('schedule');

  const navigateCategory = (nextMain: AdminMainTabId, nextSub?: string) => {
    setMainTab(nextMain);
    setSubTab(nextSub || DEFAULT_SUB[nextMain]);
  };

  const shortfallEvents = scheduleEvents.filter((ev) => {
    const check = isShiftShortfallOrRatioAlert(ev, clinicalSites);
    return check.hasShortfall || check.isRatioExceeded;
  });

  const unreadAdminNotificationsCount = notifications.filter((n) => {
    if (n.deletedByUserIds?.[currentUserId]) return false;
    const isSentByMe = n.senderId === currentUserId || (n.senderRole === 'Admin' && !n.senderId);
    if (isSentByMe) return false;
    if (n.readByUserIds?.[currentUserId]) return false;
    return n.unread;
  }).length;

  const subTabs = MOBILE_SUBTABS[mainTab];
  const currentSub = subTabs.some((t) => t.id === subTab) ? subTab : DEFAULT_SUB[mainTab];

  const bottomTabs: Array<{
    id: AdminMainTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'assignments', label: 'Assign', icon: Calendar },
    { id: 'student-review', label: 'Review', icon: ClipboardCheck },
    { id: 'dashboard', label: 'Dash', icon: LayoutGrid },
    { id: 'app-config', label: 'Config', icon: Settings },
    { id: 'audit', label: 'Audit', icon: History },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full">
      {/* Horizontal Subtab Strip */}
      {subTabs.length > 1 && (
        <div className="px-3 py-2 bg-white/95 dark:bg-[#041434]/95 border-b border-slate-200 dark:border-sky-500/20 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {subTabs.map((sub) => {
            const Icon = sub.icon;
            const active = currentSub === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSubTab(sub.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'bg-slate-100 dark:bg-[#071c46] text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{sub.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-6 space-y-3.5">
        <AdminUrgentIncidentBanner
          incidents={incidentReports}
          onOpenIncidentsTab={() => navigateCategory('student-review', 'incidents')}
        />

        {/* TOP SHORTFALL ALERT */}
        {shortfallEvents.length > 0 && (
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-500/50 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-900 dark:text-rose-200 min-w-0">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span className="truncate">
                {shortfallEvents.length} Shortfall ({shortfallEvents[0].siteCode})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenAssignProctorModal(shortfallEvents[0])}
              className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-[11px] shrink-0 cursor-pointer"
            >
              Assign
            </button>
          </div>
        )}

        {/* ASSIGNMENTS */}
        {mainTab === 'assignments' && currentSub === 'schedule' && (
          <RotationScheduleCalendar
            mode="admin"
            variant="mobile"
            events={scheduleEvents}
            clinicalSites={clinicalSites}
            siteFilter={scheduleSiteFilter}
            setSiteFilter={setScheduleSiteFilter}
            onAssignProctorClick={onOpenAssignProctorModal}
            enableDateFilters
          />
        )}

        {mainTab === 'assignments' && currentSub === 'auto-scheduler' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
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
                  compact
                />
              )}
            <AdminWishlistSummaryCard
              wishlists={studentWishlists}
              clinicalSites={clinicalSites}
            />
          </div>
        )}

        {mainTab === 'assignments' && currentSub === 'ad-hoc' && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
            <AdHocScheduleExceptionPanel
              clinicalSites={clinicalSites}
              students={students}
              proctors={proctors}
              onCreateAdHoc={onCreateAdHocSchedule}
            />
          </div>
        )}

        {mainTab === 'assignments' && currentSub === 'directory' && (
          <div className="space-y-4">
            <AdminDirectoryManagementPanel
              variant="mobile"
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
              variant="mobile"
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

        {/* STUDENT REVIEW */}
        {mainTab === 'student-review' && currentSub === 'competencies' && (
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search student, exam, site..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="w-full min-h-[40px] pl-9 pr-8 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                />
                {adminSearch && (
                  <button
                    type="button"
                    onClick={() => setAdminSearch('')}
                    className="absolute right-2.5 top-2.5 text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <select
                value={adminSiteFilter}
                onChange={(e) => setAdminSiteFilter(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">All Clinical Sites</option>
                {clinicalSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </div>

            {filteredAdminLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/20 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {log.procedureName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {log.studentName} · {log.siteName}
                    </div>
                  </div>
                  <span className="font-bold text-[11px] text-sky-700 dark:text-sky-300 shrink-0">
                    {log.status}
                  </span>
                </div>
                {log.deIdCritiqueRef && (
                  <div className="text-[11px] text-sky-700 dark:text-sky-300 flex items-center gap-1">
                    <FileImage className="w-3 h-3 shrink-0" />
                    <span className="truncate">{log.deIdCritiqueRef}</span>
                  </div>
                )}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder={log.adminNotes || 'Director note...'}
                    value={adminNoteDrafts[log.id] ?? log.adminNotes}
                    onChange={(e) =>
                      setAdminNoteDrafts({ ...adminNoteDrafts, [log.id]: e.target.value })
                    }
                    className="flex-1 min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => onSaveAdminNote(log.id)}
                    className="px-3 rounded-lg bg-sky-600 text-white font-bold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {mainTab === 'student-review' && currentSub === 'attendance' && (
          <SiteAssignmentsAttendancePanel
            variant="mobile"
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

        {mainTab === 'student-review' && currentSub === 'evaluations' && (
          <div className="space-y-4">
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
            <form
              onSubmit={onAddOverallAssessment}
              className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5 text-xs"
            >
              <h4 className="font-bold text-slate-900 dark:text-white">
                Director Student Assessment
              </h4>
              <select
                value={selectedAssessmentStudentId}
                onChange={(e) => setSelectedAssessmentStudentId(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id})
                  </option>
                ))}
              </select>
              <select
                value={overallRating}
                onChange={(e) => setOverallRating(e.target.value)}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
              >
                <option>Cleared for Program Verification</option>
                <option>On Track — Satisfactory Clinical Progression</option>
                <option>Academic / Clinical Remediation Plan Active</option>
              </select>
              <textarea
                rows={2}
                required
                value={overallSummary}
                onChange={(e) => setOverallSummary(e.target.value)}
                placeholder="Official summary..."
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold cursor-pointer"
              >
                Save Official Assessment
              </button>
            </form>
          </div>
        )}

        {mainTab === 'student-review' && currentSub === 'surveys' && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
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

        {mainTab === 'student-review' && currentSub === 'remediation' && (
          <AdminRemediationDosimetryPanel
            variant="mobile"
            students={students}
            remediationPlans={remediationPlans}
            dosimetryReadings={dosimetryReadings}
            onCreateRemediationPlan={onCreateRemediationPlan}
            onUpdateRemediationStatus={onUpdateRemediationStatus}
          />
        )}

        {mainTab === 'student-review' && currentSub === 'lab-gate' && (
          <AdminLabReadinessCard
            variant="mobile"
            labClearedRegions={labClearedRegions}
            students={students}
            studentLabOverrides={studentLabOverrides}
            didacticCourses={didacticCourses}
            onToggleLabRegion={onToggleLabRegion}
            onToggleDidacticCourse={onToggleDidacticCourse}
            onResetStudentLabOverrides={onResetStudentLabOverrides}
          />
        )}

        {mainTab === 'student-review' && currentSub === 'incidents' && onUpdateIncidentStatus && (
          <AdminIncidentReportsPanel
            incidents={incidentReports}
            onUpdateIncidentStatus={onUpdateIncidentStatus}
          />
        )}

        {mainTab === 'student-review' && currentSub === 'quiz-reports' && (
          <AdminQuizReportsPanel
            attempts={quizAttempts}
            questions={quizQuestions}
            students={students}
          />
        )}

        {/* APP CONFIGURATION */}
        {mainTab === 'app-config' && currentSub === 'sites' && (
          <div className="space-y-4">
            <ClinicalSitesTagsCapacityPanel
              variant="mobile"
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
                  compact
                />
              )}
          </div>
        )}

        {mainTab === 'app-config' && currentSub === 'quiz-bank' && (
          <AdminQuizManagerPanel
            questions={quizQuestions}
            adminName={adminName}
            onSaveQuestion={(q, isNew) => onSaveQuizQuestion?.(q, isNew)}
            onDeleteQuestion={(id) => onDeleteQuizQuestion?.(id)}
          />
        )}

        {mainTab === 'app-config' && currentSub === 'notifications' && (
          <PortalNotificationsPanel
            role="Admin"
            variant="mobile"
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

        {mainTab === 'app-config' && currentSub === 'rules' && (
          <AdminRulesConfigPanel
            rules={clinicalRules}
            onToggleRule={onToggleClinicalRule}
            onCreateRule={onCreateClinicalRule}
          />
        )}

        {mainTab === 'app-config' && currentSub === 'emails' && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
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
          currentSub === 'custom-forms' &&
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

        {mainTab === 'app-config' && currentSub === 'roles' && (
          <div className="space-y-4">
            <AdminRoleConfigPanel
              rolePermissions={rolePermissions}
              onToggleRolePermission={onToggleRolePermission}
            />
            <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
              <AdminExpandedRosterCredentialsPanel
                students={students}
                proctors={proctors}
                onUpdateProctorCredentials={onUpdateProctorCredentials}
                onUpdateStudentDemographics={onUpdateStudentDemographics}
              />
            </div>
          </div>
        )}

        {/* DASHBOARD */}
        {mainTab === 'dashboard' && currentSub === 'overview' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Admin Level Dashboards
              </h2>
              <button
                type="button"
                onClick={onExportCSV}
                className="px-3 py-1.5 rounded-xl bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
            <AdminDashboardTilesPanel
              variant="mobile"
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
              quizQuestions={quizQuestions}
              quizAttempts={quizAttempts}
              onNavigateCategory={(m, s) => navigateCategory(m, s)}
            />
          </div>
        )}

        {mainTab === 'dashboard' && currentSub === 'pdf-reports' && (
          <AdminPdfReportsPanel
            variant="mobile"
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

        {mainTab === 'dashboard' && currentSub === 'credentials' && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
            <AdminExpandedRosterCredentialsPanel
              students={students}
              proctors={proctors}
              onUpdateProctorCredentials={onUpdateProctorCredentials}
              onUpdateStudentDemographics={onUpdateStudentDemographics}
            />
          </div>
        )}

        {mainTab === 'dashboard' && currentSub === 'contracts' && (
          <AdminContractsDocsPanel
            clinicalSites={clinicalSites}
            documents={sharedDocuments}
            onAddDocument={onAddSharedDocument}
            onUpdateSiteHonorarium={onUpdateSiteHonorarium}
          />
        )}

        {mainTab === 'dashboard' &&
          currentSub === 'outcomes-jobs' &&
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

        {/* AUDIT */}
        {mainTab === 'audit' && (
          <AdminAuditTrailPanel variant="mobile" auditLogs={auditLogs} />
        )}

        {/* SETUP, TRAINING & HELP GUIDE */}
        {(mainTab === 'help-guide' ||
          (mainTab === 'app-config' && currentSub === 'help')) && (
          <AdminHelpGuidePanel onNavigateCategory={(m, s) => navigateCategory(m, s)} />
        )}
      </div>

      {/* 5-Tab Admin Mobile Bottom Nav Bar */}
      <nav className="no-print sticky bottom-0 z-30 bg-white/95 dark:bg-[#041434]/95 backdrop-blur-md border-t border-slate-200 dark:border-sky-500/25 grid grid-cols-5 h-16 shrink-0">
        {bottomTabs.map((tab) => {
          const Icon = tab.icon;
          const active = mainTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateCategory(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors relative ${
                active
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="relative">
                <Icon className="w-4 h-4" />
                {tab.id === 'assignments' && shortfallEvents.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 px-1 rounded-full bg-rose-600 text-white text-[9px] font-extrabold">
                    {shortfallEvents.length}
                  </span>
                )}
                {tab.id === 'app-config' && unreadAdminNotificationsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 px-1 rounded-full bg-rose-600 text-white text-[9px] font-extrabold">
                    {unreadAdminNotificationsCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
