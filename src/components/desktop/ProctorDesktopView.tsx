import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  FileImage,
  Filter,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  ClinicalSite,
  CompetencyLog,
  CoveringTechnologist,
  CustomClinicalForm,
  CustomFormSubmission,
  DemoUser,
  DidacticCourseMapping,
  IncidentCategory,
  MakeUpShiftRequest,
  PracticeCaseEntry,
  PracticeGateOverride,
  ProctorInAppNotification,
  ProctorProfile,
  ProctorReviewState,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  ShiftAttendanceRecord,
  StudentAssessment,
  StudentCredentialRecord,
  StudentProfile,
  StudentSelfEvaluation,
} from '../../types';
import { AdminLabReadinessCard } from '../AdminLabReadinessCard';
import { IncidentReportModal } from '../ClinicalIncidentPanel';
import { CollapsibleSubsection } from '../CollapsibleSubsection';
import { AssignedCustomFormsPanel } from '../CustomFormsBuilderPanel';
import { FacultyCredentialReviewPanel } from '../FacultyCredentialReviewPanel';
import {
  LikertEvaluationRubric,
  LikertScoreBreakdown,
} from '../LikertEvaluationRubric';
import {
  PortalNotificationsPanel,
  SendNotificationPayload,
} from '../PortalNotificationsPanel';
import { ProctorShiftSignOffPanel } from '../ProctorShiftSignOffPanel';
import { RotationScheduleCalendar } from '../RotationScheduleCalendar';
import { EvalSideBySideComparisonPanel } from '../SelfEvalSideBySidePanel';
import { StudentSearchPanel } from '../StudentSearchPanel';

interface ProctorDesktopViewProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  expandedSection?: string | null;
  currentUser: DemoUser;
  currentUserId: string;
  allLogs: CompetencyLog[];
  assignedPendingLogs: CompetencyLog[];
  unreadProctorNotifications: CompetencyLog[];
  proctorInAppAlerts: ProctorInAppNotification[];
  scheduledEvalAlerts: ScheduledEvaluationAlert[];
  onAcknowledgeEvalAlert: (alertId: string) => void;
  onMarkAllInAppAlertsRead: () => void;
  onMarkNotificationRead?: (notificationId: string) => void;
  onReplyNotification?: (notificationId: string, body: string) => void;
  onDeleteNotification?: (notificationId: string) => void;
  onSendNotification: (payload: SendNotificationPayload) => void;
  assessments: StudentAssessment[];
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  scheduleEvents: ScheduleEvent[];
  siteFilter: string;
  setSiteFilter: (code: string) => void;
  coveringTechnologists: CoveringTechnologist[];
  proctorAttendanceRecords: ShiftAttendanceRecord[];
  makeUpRequests: MakeUpShiftRequest[];
  proctorStudentSearch: string;
  setProctorStudentSearch: (val: string) => void;
  selectedAssessmentStudentId: string;
  setSelectedAssessmentStudentId: (id: string) => void;
  review: ProctorReviewState;
  onAcknowledgeNotifications: () => void;
  onSubmitDecision: (e: React.FormEvent) => void;
  onAddOverallAssessment: (e: React.FormEvent) => void;
  onVerifyShift: (recordId: string, coveringTechId?: string) => void;
  onBatchVerifyShifts: (recordIds: string[], coveringTechId?: string) => void;
  onReviewMakeUpShift: (requestId: string, decision: 'Approved' | 'Declined') => void;
  selfEvaluations?: StudentSelfEvaluation[];
  customForms?: CustomClinicalForm[];
  customFormSubmissions?: CustomFormSubmission[];
  onSubmitCustomForm?: (payload: {
    formId: string;
    formTitle: string;
    submittedByRole: 'Student' | 'Proctor';
    submittedById: string;
    submittedByName: string;
    responses: Record<string, string | boolean>;
  }) => void;
  onSubmitIncident?: (payload: {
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
  }) => void;
  practiceCases?: PracticeCaseEntry[];
  onVerifyPracticeCase?: (practiceCaseId: string) => void;
  labClearedRegions?: Record<string, boolean>;
  cohortLabOverrides?: Record<string, Record<string, boolean>>;
  studentLabOverrides?: Record<string, Record<string, boolean>>;
  didacticCourses?: DidacticCourseMapping[];
  practiceGateOverrides?: PracticeGateOverride[];
  onToggleLabRegion?: (region: string, studentId?: string, cohortName?: string) => void;
  onToggleDidacticCourse?: (courseId: string, studentId?: string, cohortName?: string) => void;
  onResetCohortLabOverrides?: (cohortName: string) => void;
  onResetStudentLabOverrides?: (studentId: string) => void;
  onCreatePracticeOverride?: (payload: {
    studentId: string;
    procedureId: string;
    reason: string;
  }) => void;
  studentCredentials?: StudentCredentialRecord[];
  aiPreScreeningEnabled?: boolean;
  onCredentialUpdated?: (updated: StudentCredentialRecord) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export const ProctorDesktopView: React.FC<ProctorDesktopViewProps> = ({
  activeTab,
  setActiveTab,
  expandedSection,
  currentUser,
  currentUserId,
  allLogs,
  assignedPendingLogs,
  unreadProctorNotifications,
  proctorInAppAlerts,
  scheduledEvalAlerts,
  onAcknowledgeEvalAlert,
  onMarkAllInAppAlertsRead,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSendNotification,
  assessments,
  students,
  proctors,
  clinicalSites,
  scheduleEvents,
  siteFilter,
  setSiteFilter,
  coveringTechnologists,
  proctorAttendanceRecords,
  makeUpRequests,
  proctorStudentSearch,
  setProctorStudentSearch,
  selectedAssessmentStudentId,
  setSelectedAssessmentStudentId,
  review,
  onAcknowledgeNotifications,
  onSubmitDecision,
  onAddOverallAssessment,
  onVerifyShift,
  onBatchVerifyShifts,
  onReviewMakeUpShift,
  selfEvaluations = [],
  customForms = [],
  customFormSubmissions = [],
  onSubmitCustomForm,
  onSubmitIncident,
  practiceCases = [],
  onVerifyPracticeCase,
  labClearedRegions = {},
  cohortLabOverrides = {},
  studentLabOverrides = {},
  didacticCourses = [],
  practiceGateOverrides = [],
  onToggleLabRegion,
  onToggleDidacticCourse,
  onResetCohortLabOverrides,
  onResetStudentLabOverrides,
  onCreatePracticeOverride,
  studentCredentials = [],
  aiPreScreeningEnabled = true,
  onCredentialUpdated,
  onNotify,
}) => {
  const isClinicalInstructorFaculty = currentUser.clinicalRole === 'CLINICAL_INSTRUCTOR';
  const pendingPracticeCases = useMemo(
    () =>
      practiceCases.filter(
        (c) => !(c.verified === true || c.verificationStatus === 'Verified')
      ),
    [practiceCases]
  );
  const [compStudentFilter, setCompStudentFilter] = useState<string>('ALL');
  const [compSiteFilter, setCompSiteFilter] = useState<string>('ALL');
  const [localExpandedEval, setLocalExpandedEval] = useState(false);
  const [showIncidentModal, setShowIncidentModal] = useState(false);

  // 4 streamlined tabs: Shifts | Comps | Schedule | Alerts
  const normalizedTab =
    activeTab === 'shifts' || activeTab === 'attendance'
      ? 'shifts'
      : activeTab === 'schedule'
      ? 'schedule'
      : activeTab === 'alerts' || activeTab === 'notifications'
      ? 'alerts'
      : 'comps';

  const currentProctor = useMemo(
    () => proctors.find((p) => p.id === currentUserId),
    [proctors, currentUserId]
  );

  // Staff/multi-site Proctors get all assignedSiteIds; Admin acting as Proctor ('ALL') gets all active clinical sites
  const proctorAssignedSiteIds = useMemo(() => {
    if (currentUser.assignedSiteCode === 'ALL') {
      return clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT').map((s) => s.id);
    }
    if (!currentProctor) {
      return clinicalSites.length > 0 ? [clinicalSites[0].id] : [];
    }
    if (currentProctor.assignedSiteIds && currentProctor.assignedSiteIds.length > 0) {
      return currentProctor.assignedSiteIds;
    }
    return currentProctor.assignedSiteId ? [currentProctor.assignedSiteId] : [];
  }, [currentProctor, clinicalSites, currentUser.assignedSiteCode]);

  const assignedScheduleSites = useMemo(
    () =>
      clinicalSites.filter(
        (s) => s.code !== 'NO_ASSIGNMENT' && proctorAssignedSiteIds.includes(s.id)
      ),
    [clinicalSites, proctorAssignedSiteIds]
  );

  // Proctor schedules are strictly restricted to assigned site(s)
  const assignedScheduleEvents = useMemo(
    () => scheduleEvents.filter((ev) => proctorAssignedSiteIds.includes(ev.siteId)),
    [scheduleEvents, proctorAssignedSiteIds]
  );

  const effectiveScheduleSiteFilter = useMemo(() => {
    if (siteFilter === 'ALL') return 'ALL';
    return assignedScheduleSites.some((s) => s.code === siteFilter) ? siteFilter : 'ALL';
  }, [siteFilter, assignedScheduleSites]);

  const unreadAlertsCount =
    proctorInAppAlerts.filter((n) => {
      if (n.deletedByUserIds?.[currentUserId]) return false;
      const isSentByMe = n.senderId === currentUserId || (n.senderRole === 'Proctor' && !n.senderId);
      if (isSentByMe) return false;
      if (n.readByUserIds?.[currentUserId]) return false;
      if (n.recipientScope === 'multi' && n.recipientIds) {
        return n.unread && n.recipientIds.includes(currentUserId);
      }
      if (n.recipientScope === 'all' || n.recipientRole === 'All') {
        return n.unread;
      }
      if (n.recipientScope === 'site') {
        return n.unread && (n.siteCode === 'ALL' || assignedScheduleSites.some((s) => s.code === n.siteCode));
      }
      const isForMe =
        n.recipientRole === 'Proctor' &&
        (!n.recipientId || n.recipientId === currentUserId || n.recipientId === 'ALL');
      return n.unread && isForMe;
    }).length + unreadProctorNotifications.length;
  const unverifiedShiftCount = proctorAttendanceRecords.filter(
    (r) => !r.proctorVerified && r.status !== 'Missed'
  ).length;

  // Admin-scheduled Clinical Evaluation Alerts targeted at this proctor (or All)
  const activeEvalAlerts = useMemo(
    () =>
      scheduledEvalAlerts.filter(
        (al) =>
          al.active &&
          (currentUser.assignedSiteCode === 'ALL' ||
            al.targetProctorId === 'ALL' ||
            al.targetProctorId === currentUserId)
      ),
    [scheduledEvalAlerts, currentUserId, currentUser.assignedSiteCode]
  );

  // Assigned students and sites for easy Comps filtering
  const assignedStudents = useMemo(() => {
    const activeRoster = students.filter((s) => !s.archived);
    if (currentUser.assignedSiteCode === 'ALL') {
      return activeRoster.map((s) => ({ id: s.id, name: s.name }));
    }
    const byProctor = activeRoster.filter((s) => s.assignedProctorId === currentUserId);
    const pendingStudentIds = new Set(assignedPendingLogs.map((l) => l.studentId));
    const merged = new Map<string, { id: string; name: string }>();
    byProctor.forEach((s) => merged.set(s.id, { id: s.id, name: s.name }));
    assignedPendingLogs.forEach((l) => {
      if (!merged.has(l.studentId)) {
        merged.set(l.studentId, { id: l.studentId, name: l.studentName });
      }
    });
    if (merged.size === 0 && pendingStudentIds.size === 0) {
      activeRoster.forEach((s) => merged.set(s.id, { id: s.id, name: s.name }));
    }
    return Array.from(merged.values());
  }, [students, currentUserId, assignedPendingLogs, currentUser.assignedSiteCode]);

  const assignedSitesForComps = useMemo(() => {
    const siteIds = new Set<string>(proctorAssignedSiteIds);
    students
      .filter((s) => s.assignedProctorId === currentUserId && s.assignedSiteId)
      .forEach((s) => siteIds.add(s.assignedSiteId));
    assignedPendingLogs.forEach((l) => siteIds.add(l.siteId));

    const matching = clinicalSites.filter(
      (s) => s.code !== 'NO_ASSIGNMENT' && (siteIds.size === 0 || siteIds.has(s.id))
    );
    return matching.length > 0
      ? matching
      : clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT');
  }, [proctorAssignedSiteIds, students, clinicalSites, currentUserId, assignedPendingLogs]);

  const filteredPendingLogs = assignedPendingLogs.filter((l) => {
    if (compStudentFilter !== 'ALL' && l.studentId !== compStudentFilter) return false;
    if (compSiteFilter !== 'ALL' && l.siteId !== compSiteFilter) return false;
    const q = proctorStudentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.studentName.toLowerCase().includes(q) ||
      l.studentId.toLowerCase().includes(q) ||
      l.procedureName.toLowerCase().includes(q) ||
      l.siteName.toLowerCase().includes(q) ||
      (l.siteCode || '').toLowerCase().includes(q)
    );
  });

  const eligibleCoveringTechs = review.reviewingLog
    ? coveringTechnologists.filter(
        (t) =>
          t.siteId === review.reviewingLog?.siteId ||
          (t.siteIds || []).includes(review.reviewingLog?.siteId || '')
      )
    : [];

  const assignedSiteCodesLabel =
    assignedScheduleSites.map((s) => s.code).join(', ') ||
    currentUser.assignedSiteCode ||
    'NYU';
  const proctorRoleLabel = currentProctor?.role || currentUser.clinicalRole || 'SITE_PROCTOR';

  return (
    <div className="space-y-5 w-full">
      {/* Compact Proctor Header Banner */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {currentUser.name}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
              {proctorRoleLabel} · {assignedSiteCodesLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {currentUser.title} ·{' '}
            {assignedScheduleSites.map((s) => s.name).join(' · ') || currentUser.assignedSite}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 text-xs font-bold text-sky-800 dark:text-sky-200">
            Supervision Ratio: 2 : 1 (Compliant ≤ 4:1)
          </div>
          {onSubmitIncident && (
            <button
              type="button"
              onClick={() => setShowIncidentModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Report Incident
            </button>
          )}
        </div>
      </div>

      {/* Top 4-Tab Bar: Shifts, Comps, Schedule, Notifications / Alerts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            id: 'shifts',
            label: `Shifts (${unverifiedShiftCount})`,
            sub: 'Attendance, Flags & Verify',
            icon: CheckSquare,
            badge: 0,
          },
          {
            id: 'comps',
            label: `Comps (${assignedPendingLogs.length})`,
            sub: 'Sign-Off & Eval Windows',
            icon: ClipboardCheck,
            badge: activeEvalAlerts.length,
          },
          {
            id: 'schedule',
            label: 'Schedule',
            sub: `Assigned Site${assignedScheduleSites.length > 1 ? 's' : ''}: ${assignedSiteCodesLabel}`,
            icon: Calendar,
            badge: 0,
          },
          {
            id: 'alerts',
            label: 'Notifications / Alerts',
            sub: 'Receive & Send Alerts',
            icon: Bell,
            badge: unreadAlertsCount,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = normalizedTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer relative ${
                isActive
                  ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400 shadow-sm'
                  : 'bg-white dark:bg-[#071c46]/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/20 hover:border-sky-400'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-white/15 text-white dark:bg-sky-400/20 dark:text-sky-300'
                    : 'bg-slate-100 dark:bg-[#041434] text-sky-600 dark:text-sky-400'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold leading-tight flex items-center gap-1.5">
                  <span className="truncate">{tab.label}</span>
                  {tab.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        tab.id === 'alerts'
                          ? 'bg-rose-500 text-white'
                          : 'bg-indigo-500 text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
                <div
                  className={`text-[11px] truncate mt-0.5 ${
                    isActive ? 'text-sky-100 dark:text-sky-300/80' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: SHIFTS (COMPACT ATTENDANCE ROWS — NO "MORE DETAILS" HERE)     */}
      {/* ==================================================================== */}
      {normalizedTab === 'shifts' && (
        <ProctorShiftSignOffPanel
          variant="desktop"
          attendanceRecords={proctorAttendanceRecords}
          coveringTechnologists={coveringTechnologists}
          makeUpRequests={makeUpRequests}
          onVerifyShift={onVerifyShift}
          onBatchVerifyShifts={onBatchVerifyShifts}
          onReviewMakeUpShift={onReviewMakeUpShift}
        />
      )}

      {/* ==================================================================== */}
      {/* TAB 2: COMPS (EVAL WINDOWS + FILTER STUDENTS/SITES + MORE DETAILS)   */}
      {/* ==================================================================== */}
      {normalizedTab === 'comps' && (
        <div className="space-y-5">
          {/* Scheduled Clinical Evaluation Windows (Scoped to Comps Tab) */}
          {activeEvalAlerts.length > 0 && (
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/45 border border-indigo-300 dark:border-indigo-400/45 space-y-2.5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                  <CalendarClock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    Scheduled Clinical Evaluation Window{activeEvalAlerts.length > 1 ? 's' : ''} (
                    {activeEvalAlerts.length})
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold">
                  Admin Scheduled
                </span>
              </div>
              <div className="space-y-2">
                {activeEvalAlerts.map((al) => {
                  const acknowledged = al.acknowledgedByProctorIds.includes(currentUserId);
                  return (
                    <div
                      key={al.id}
                      className="p-3 rounded-xl bg-white/95 dark:bg-[#041434]/90 border border-indigo-200 dark:border-indigo-400/30 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                          <span>{al.title}</span>
                          <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-mono text-[11px] font-bold">
                            {al.startDate} → {al.endDate}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#071c46] text-slate-700 dark:text-sky-300 text-[10px] font-bold">
                            {al.siteCode} · {al.cohort}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{al.instructions}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setLocalExpandedEval(true)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
                        >
                          Open Evaluation
                        </button>
                        {!acknowledged ? (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeEvalAlert(al.id)}
                            className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#071c46] border border-indigo-300 dark:border-indigo-400/40 text-indigo-800 dark:text-indigo-200 font-bold text-xs cursor-pointer"
                          >
                            Acknowledge
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Ack&apos;d
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left Queue Column with Easy Student + Assigned Site Filters */}
            <div className="xl:col-span-6 p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Filter className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>Pending Competencies ({filteredPendingLogs.length})</span>
                </h3>
                {(compStudentFilter !== 'ALL' ||
                  compSiteFilter !== 'ALL' ||
                  proctorStudentSearch.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompStudentFilter('ALL');
                      setCompSiteFilter('ALL');
                      setProctorStudentSearch('');
                    }}
                    className="text-[11px] font-bold text-sky-700 dark:text-sky-300 underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* Easy Assigned Student + Assigned Site + Keyword Filter Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  aria-label="Filter by assigned student"
                  value={compStudentFilter}
                  onChange={(e) => setCompStudentFilter(e.target.value)}
                  className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="ALL">All Assigned Students ({assignedStudents.length})</option>
                  {assignedStudents.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by assigned site"
                  value={compSiteFilter}
                  onChange={(e) => setCompSiteFilter(e.target.value)}
                  className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="ALL">All Assigned Sites ({assignedSitesForComps.length})</option>
                  {assignedSitesForComps.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search exam, ID..."
                    value={proctorStudentSearch}
                    onChange={(e) => setProctorStudentSearch(e.target.value)}
                    className="w-full min-h-[38px] pl-8 pr-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {filteredPendingLogs.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-sky-500/25 text-center text-xs text-slate-500 dark:text-slate-400">
                  No pending competencies match the current student/site filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredPendingLogs.map((log) => {
                    const selected = review.reviewingLog?.id === log.id;
                    return (
                      <div
                        key={log.id}
                        className={`p-4 rounded-xl border transition-all space-y-2 text-xs ${
                          selected
                            ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400'
                            : 'bg-slate-50/75 dark:bg-[#041434]/75 border-slate-200 dark:border-sky-500/20'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                              {log.procedureName}
                            </div>
                            <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                              <strong>{log.studentName}</strong> · {log.siteCode || log.siteName} ·{' '}
                              {log.datePerformed}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              review.setReviewingLog(log);
                              review.setProctorDecision('approve');
                              review.setCoveringTechId('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs shrink-0 cursor-pointer"
                          >
                            {selected ? 'Reviewing' : 'Review'}
                          </button>
                        </div>

                        {log.viewBreakdown && log.viewBreakdown.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {log.viewBreakdown.map((v) => (
                              <span
                                key={v.id}
                                className="px-2 py-0.5 rounded bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-[11px]"
                              >
                                {v.viewName}:{' '}
                                <span className="font-mono text-sky-700 dark:text-sky-300">
                                  {v.kvp}kVp / {v.mas}mAs / {v.sid}
                                </span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-slate-600 dark:text-slate-300">
                            Views: {log.viewsTaken} · {log.technique.kVp} kVp / {log.technique.mAs}{' '}
                            mAs
                          </div>
                        )}

                        {log.repeatRequired && (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 text-[10px] font-bold">
                            <AlertTriangle className="w-3 h-3" />
                            Repeat Performed: {log.repeatReason}
                          </div>
                        )}

                        {log.deIdCritiqueRef && (
                          <div className="text-[11px] text-sky-800 dark:text-sky-200 flex items-start gap-1.5">
                            <FileImage className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{log.deIdCritiqueRef}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Review & Attestation Column */}
            <div className="xl:col-span-6 p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
              {!review.reviewingLog ? (
                <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
                  <UserCheck className="w-8 h-8 text-sky-500/60" />
                  <div className="font-bold text-slate-700 dark:text-slate-200">
                    Select a Pending Competency to Evaluate
                  </div>
                  <p className="max-w-xs">
                    Review per-view technical factors, de-identified radiograph critique notes, and
                    sign off directly or delegate to a same-site Covering Technologist.
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmitDecision} className="space-y-4 text-xs">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-3">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {review.reviewingLog.procedureName} ({review.reviewingLog.id})
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {review.reviewingLog.studentName} · {review.reviewingLog.siteName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => review.setReviewingLog(null)}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {/* Approve vs Reject Toggle */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => review.setProctorDecision('approve')}
                      className={`py-2.5 rounded-xl font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer ${
                        review.proctorDecision === 'approve'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve &amp; Lock</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => review.setProctorDecision('reject')}
                      className={`py-2.5 rounded-xl font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer ${
                        review.proctorDecision === 'reject'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                      }`}
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject &amp; Return</span>
                    </button>
                  </div>

                  {review.proctorDecision === 'approve' && (
                    <>
                      <div>
                        <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                          Competency Performance Level
                        </label>
                        <select
                          value={review.proctorRating}
                          onChange={(e) => review.setProctorRating(e.target.value)}
                          className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                        >
                          <option>4 - Independent &amp; Consistent</option>
                          <option>3 - Competent with Minor Prompting</option>
                          <option>2 - Needs Additional Coaching</option>
                        </select>
                      </div>

                      {/* Covering Technologist Sign-Off Delegation (Same-Site Filtered) */}
                      <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-400/30 space-y-1.5">
                        <label className="block font-bold text-indigo-900 dark:text-indigo-200">
                          Covering Technologist Sign-Off Delegation (Optional)
                        </label>
                        <select
                          value={review.coveringTechId}
                          onChange={(e) => review.setCoveringTechId(e.target.value)}
                          className="w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#041434] border border-indigo-300 dark:border-indigo-400/40 text-slate-900 dark:text-white font-semibold"
                        >
                          <option value="">
                            Direct Sign-Off by Lead Proctor ({currentUser.shortName || currentUser.name})
                          </option>
                          {eligibleCoveringTechs.map((t) => (
                            <option key={t.id} value={t.id}>
                              Covering Tech: {t.name} ({t.credentials}) — {t.role}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                          Both Primary Lead Proctor and Covering Technologist are permanently recorded
                          in the Admin Audit Trail.
                        </p>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                      {review.proctorDecision === 'reject'
                        ? 'Required Remediation / Rejection Feedback'
                        : 'Proctor Clinical Feedback'}
                    </label>
                    <textarea
                      rows={3}
                      value={review.proctorNotes}
                      onChange={(e) => review.setProctorNotes(e.target.value)}
                      placeholder={
                        review.proctorDecision === 'reject'
                          ? 'Explain positioning, collimation, or technique correction required...'
                          : 'Optional strengths & coaching notes...'
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                    />
                  </div>

                  {review.proctorDecision === 'approve' && (
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={review.proctorAttestChecked}
                        onChange={(e) => review.setProctorAttestChecked(e.target.checked)}
                        className="mt-0.5 accent-sky-600 dark:accent-sky-400"
                      />
                      <span className="text-slate-700 dark:text-slate-200">
                        <strong>Direct Observation Attestation:</strong> I confirm physical
                        co-presence and direct verification of this competency exam.
                      </span>
                    </label>
                  )}

                  <button
                    type="submit"
                    className={`w-full py-2.5 rounded-xl font-extrabold text-xs cursor-pointer shadow-sm ${
                      review.proctorDecision === 'reject'
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-gradient-to-r from-sky-600 to-blue-700 dark:from-sky-400 dark:to-blue-500 text-white dark:text-[#041434]'
                    }`}
                  >
                    {review.proctorDecision === 'reject'
                      ? 'Return Competency to Student'
                      : 'Verify, Sign & Lock Competency'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Pending Student Practice Case Verification Queue (Unlocks 3 Mandatory / 2 Elective Gate) */}
          {onVerifyPracticeCase && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-teal-200 dark:border-teal-500/30 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>
                      Verify Student Practice Cases ({pendingPracticeCases.length} Pending)
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Students must accumulate 3 verified practice cases for Mandatory exams and 2 for
                    Elective exams before requesting a competency sign-off.
                  </p>
                </div>
              </div>
              {pendingPracticeCases.length === 0 ? (
                <div className="text-xs text-slate-500 dark:text-slate-400 italic">
                  All logged student practice cases have been verified.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {pendingPracticeCases.slice(0, 12).map((pc) => (
                    <div
                      key={pc.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-extrabold text-slate-900 dark:text-white truncate">
                          {pc.studentName} · {pc.examPerformed}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {pc.date} · {pc.siteName} · {pc.studentRole}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onVerifyPracticeCase(pc.id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-extrabold shrink-0 cursor-pointer"
                      >
                        Verify Case
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Faculty Controls Strictly for Clinical Instructors (Anatomy Approvals + Credential Review Lock) */}
          {isClinicalInstructorFaculty && (
            <div className="space-y-4">
              {onToggleLabRegion && (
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
              {onCredentialUpdated && (
                <FacultyCredentialReviewPanel
                  credentials={studentCredentials}
                  aiPreScreeningEnabled={aiPreScreeningEnabled}
                  onCredentialUpdated={onCredentialUpdated}
                  onNotify={onNotify}
                />
              )}
            </div>
          )}

          {/* MORE DETAILS — ONLY UNDER COMPS: Student Search & Weekly 5-Point Likert Evaluation */}
          <div className="space-y-2.5 pt-1">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              More Details (Click to Expand)
            </div>

            <CollapsibleSubsection
              id="proctor-section-students"
              title="Student Search & Roster Lookup"
              subtitle="Search assigned students, filter competency queues, or launch evaluations"
              badge={`${students.length} Students`}
              badgeColor="sky"
              icon={Users}
              forceOpen={expandedSection === 'students'}
            >
              <StudentSearchPanel
                role="Proctor"
                variant="desktop"
                currentUserId={currentUserId}
                students={students}
                proctors={proctors}
                clinicalSites={clinicalSites}
                logs={allLogs}
                assessments={assessments}
                onFilterByStudent={(student) => {
                  setCompStudentFilter(student.id);
                  setProctorStudentSearch('');
                }}
                onStartAssessment={(student) => {
                  setSelectedAssessmentStudentId(student.id);
                  setLocalExpandedEval(true);
                }}
              />
            </CollapsibleSubsection>

            <CollapsibleSubsection
              id="proctor-section-overall"
              title="Weekly 5-Point Likert Clinical & Affective Evaluation"
              subtitle="Structured 5-domain clinical & affective rubric for weekly student evaluations"
              badge={`${assessments.length} Saved`}
              badgeColor="teal"
              icon={Award}
              forceOpen={expandedSection === 'overall' || localExpandedEval}
            >
              <div className="space-y-4">
                <form onSubmit={onAddOverallAssessment} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                        Select Student
                      </label>
                      <select
                        value={selectedAssessmentStudentId}
                        onChange={(e) => setSelectedAssessmentStudentId(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                      >
                        {students.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name} ({st.id})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                        Evaluation Week
                      </label>
                      <input
                        type="text"
                        value={review.evaluationWeek}
                        onChange={(e) => review.setEvaluationWeek(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <LikertEvaluationRubric
                    variant="desktop"
                    scores={review.likertScores}
                    onChangeScore={(key, score) =>
                      review.setLikertScores({ ...review.likertScores, [key]: score })
                    }
                    evaluationWeek={review.evaluationWeek}
                    setEvaluationWeek={review.setEvaluationWeek}
                  />

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
                      Clinical Narrative Summary &amp; Coaching Goals
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={review.overallSummary}
                      onChange={(e) => review.setOverallSummary(e.target.value)}
                      placeholder="Summarize weekly clinical growth, ALARA habits, and next-week focus..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 dark:from-sky-400 dark:to-blue-500 text-white dark:text-[#041434] font-extrabold text-xs cursor-pointer"
                  >
                    Save Weekly Likert Evaluation
                  </button>
                </form>

                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-sky-500/20">
                  {assessments.map((asm) => (
                    <div
                      key={asm.id}
                      className="p-3.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <strong className="text-slate-900 dark:text-white">
                          {asm.studentName} · {asm.date}
                        </strong>
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                          {asm.rating}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{asm.summary}</p>
                      <LikertScoreBreakdown
                        rubricScores={asm.rubricScores}
                        evaluationWeek={asm.evaluationWeek}
                        hideGpa
                      />
                    </div>
                  ))}
                </div>

                {/* Side-by-Side Student Self-Eval vs Proctor Rubric Comparison */}
                <EvalSideBySideComparisonPanel
                  students={students}
                  selfEvaluations={selfEvaluations}
                  proctorEvaluations={assessments}
                  defaultStudentId={selectedAssessmentStudentId}
                />
              </div>
            </CollapsibleSubsection>

            {onSubmitCustomForm && (
              <CollapsibleSubsection
                title="Assigned Proctor Electronic Checklists"
                subtitle="Complete custom site orientation, fluoroscopy observation & safety sign-offs"
                badge={`${
                  customForms.filter(
                    (f) => f.active && (f.targetAudience === 'Proctor' || f.targetAudience === 'Both')
                  ).length
                } Active`}
                badgeColor="sky"
                icon={ClipboardCheck}
              >
                <AssignedCustomFormsPanel
                  role="Proctor"
                  userId={currentUserId}
                  userName={currentUser.name}
                  customForms={customForms}
                  submissions={customFormSubmissions}
                  onSubmitCustomForm={onSubmitCustomForm}
                />
              </CollapsibleSubsection>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: SCHEDULE (RESTRICTED TO ASSIGNED SITE(S) ONLY)                */}
      {/* ==================================================================== */}
      {normalizedTab === 'schedule' && (
        <div className="space-y-3">
          <div className="px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-sky-900 dark:text-sky-200">
              <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>
                Assigned Site Scope ({proctorRoleLabel === 'STAFF_PROCTOR' ? 'Multi-Site Staff Proctor' : 'Single-Site Proctor'}):{' '}
                <strong>{assignedSiteCodesLabel}</strong>
              </span>
            </div>
            <span className="text-[11px] text-sky-700 dark:text-sky-300 font-semibold">
              Schedules are filtered strictly to your assigned clinical site
              {assignedScheduleSites.length > 1 ? 's' : ''}.
            </span>
          </div>

          <RotationScheduleCalendar
            mode="proctor"
            variant="desktop"
            events={assignedScheduleEvents}
            clinicalSites={assignedScheduleSites}
            siteFilter={effectiveScheduleSiteFilter}
            setSiteFilter={setSiteFilter}
            enableDateFilters
          />
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: DEDICATED NOTIFICATIONS / ALERTS (RECEIVE & SEND)             */}
      {/* ==================================================================== */}
      {normalizedTab === 'alerts' && (
        <PortalNotificationsPanel
          role="Proctor"
          variant="desktop"
          currentUserId={currentUserId}
          currentSiteCode={assignedScheduleSites[0]?.code || 'ALL'}
          notifications={proctorInAppAlerts}
          unreadPendingLogs={unreadProctorNotifications}
          students={students}
          proctors={proctors}
          clinicalSites={clinicalSites}
          onMarkAllRead={() => {
            onMarkAllInAppAlertsRead();
            onAcknowledgeNotifications();
          }}
          onMarkNotificationRead={onMarkNotificationRead}
          onReplyNotification={onReplyNotification}
          onDeleteNotification={onDeleteNotification}
          onSendNotification={onSendNotification}
        />
      )}

      {onSubmitIncident && (
        <IncidentReportModal
          open={showIncidentModal}
          onClose={() => setShowIncidentModal(false)}
          reporterRole="Proctor"
          reporterId={currentUserId}
          reporterName={currentUser.name}
          clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
          defaultSiteId={assignedScheduleSites[0]?.id}
          onSubmitIncident={onSubmitIncident}
        />
      )}
    </div>
  );
};
