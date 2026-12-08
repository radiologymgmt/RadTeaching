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
  Search,
  ShieldAlert,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  ClinicalSite,
  CompetencyLog,
  CoveringTechnologist,
  CustomClinicalForm,
  CustomFormSubmission,
  DemoUser,
  IncidentCategory,
  MakeUpShiftRequest,
  ProctorInAppNotification,
  ProctorProfile,
  ProctorReviewState,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  ShiftAttendanceRecord,
  StudentAssessment,
  StudentProfile,
  StudentSelfEvaluation,
} from '../../types';
import { IncidentReportModal } from '../ClinicalIncidentPanel';
import { CollapsibleSubsection } from '../CollapsibleSubsection';
import { AssignedCustomFormsPanel } from '../CustomFormsBuilderPanel';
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

interface ProctorMobileViewProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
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
}

export const ProctorMobileView: React.FC<ProctorMobileViewProps> = ({
  activeTab,
  setActiveTab,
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
}) => {
  const [compStudentFilter, setCompStudentFilter] = useState<string>('ALL');
  const [compSiteFilter, setCompSiteFilter] = useState<string>('ALL');
  const [localExpandedEval, setLocalExpandedEval] = useState(false);
  const [showIncidentModal, setShowIncidentModal] = useState(false);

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

  // Staff Proctors can be assigned multiple sites; Site Proctors are strictly assigned to 1 site
  const proctorAssignedSiteIds = useMemo(() => {
    if (!currentProctor) {
      return clinicalSites.length > 0 ? [clinicalSites[0].id] : [];
    }
    if (
      currentProctor.role === 'STAFF_PROCTOR' &&
      currentProctor.assignedSiteIds &&
      currentProctor.assignedSiteIds.length > 0
    ) {
      return currentProctor.assignedSiteIds;
    }
    return currentProctor.assignedSiteId ? [currentProctor.assignedSiteId] : [];
  }, [currentProctor, clinicalSites]);

  const assignedScheduleSites = useMemo(
    () =>
      clinicalSites.filter(
        (s) => s.code !== 'NO_ASSIGNMENT' && proctorAssignedSiteIds.includes(s.id)
      ),
    [clinicalSites, proctorAssignedSiteIds]
  );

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

  const activeEvalAlerts = useMemo(
    () =>
      scheduledEvalAlerts.filter(
        (al) =>
          al.active &&
          (al.targetProctorId === 'ALL' || al.targetProctorId === currentUserId)
      ),
    [scheduledEvalAlerts, currentUserId]
  );

  const assignedStudents = useMemo(() => {
    const merged = new Map<string, { id: string; name: string }>();
    students
      .filter((s) => s.assignedProctorId === currentUserId)
      .forEach((s) => merged.set(s.id, { id: s.id, name: s.name }));
    assignedPendingLogs.forEach((l) => {
      if (!merged.has(l.studentId)) merged.set(l.studentId, { id: l.studentId, name: l.studentName });
    });
    if (merged.size === 0) {
      students.forEach((s) => merged.set(s.id, { id: s.id, name: s.name }));
    }
    return Array.from(merged.values());
  }, [students, currentUserId, assignedPendingLogs]);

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
      l.siteName.toLowerCase().includes(q)
    );
  });

  const eligibleCoveringTechs = review.reviewingLog
    ? coveringTechnologists.filter((t) => t.siteId === review.reviewingLog?.siteId)
    : [];

  const assignedSiteCodesLabel =
    assignedScheduleSites.map((s) => s.code).join(', ') ||
    currentUser.assignedSiteCode ||
    'NYU';

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-6 space-y-3.5">
        {onSubmitIncident && (normalizedTab === 'shifts' || normalizedTab === 'comps') && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
              {currentUser.shortName || currentUser.name} · {assignedSiteCodesLabel}
            </span>
            <button
              type="button"
              onClick={() => setShowIncidentModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-3 h-3" />
              Report Incident
            </button>
          </div>
        )}

        {/* TAB 1: SHIFTS (NO MORE DETAILS) */}
        {normalizedTab === 'shifts' && (
          <ProctorShiftSignOffPanel
            variant="mobile"
            attendanceRecords={proctorAttendanceRecords}
            coveringTechnologists={coveringTechnologists}
            makeUpRequests={makeUpRequests}
            onVerifyShift={onVerifyShift}
            onBatchVerifyShifts={onBatchVerifyShifts}
            onReviewMakeUpShift={onReviewMakeUpShift}
          />
        )}

        {/* TAB 2: COMPS (EVAL WINDOWS + FILTER BY STUDENT/SITE + SCOPED MORE DETAILS) */}
        {normalizedTab === 'comps' && (
          <div className="space-y-3">
            {/* Admin-Scheduled Clinical Evaluation Window Alerts (Inside Comps Tab) */}
            {activeEvalAlerts.length > 0 && (
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/45 border border-indigo-300 dark:border-indigo-400/45 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    Eval Window ({activeEvalAlerts.length})
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                    Admin
                  </span>
                </div>
                {activeEvalAlerts.map((al) => {
                  const ack = al.acknowledgedByProctorIds.includes(currentUserId);
                  return (
                    <div
                      key={al.id}
                      className="p-2.5 rounded-xl bg-white/95 dark:bg-[#041434] border border-indigo-200 dark:border-indigo-400/30 space-y-1.5"
                    >
                      <div className="font-bold text-slate-900 dark:text-white">{al.title}</div>
                      <div className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300">
                        {al.startDate} → {al.endDate} · {al.siteCode}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {al.instructions}
                      </p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setLocalExpandedEval(true)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold text-[11px] cursor-pointer"
                        >
                          Open Eval
                        </button>
                        {!ack ? (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeEvalAlert(al.id)}
                            className="px-2.5 py-1 rounded-lg border border-indigo-300 dark:border-indigo-400/40 text-indigo-800 dark:text-indigo-200 font-bold text-[11px] cursor-pointer"
                          >
                            Acknowledge
                          </button>
                        ) : (
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            ✓ Ack&apos;d
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {review.reviewingLog ? (
              <form
                onSubmit={onSubmitDecision}
                className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/95 border border-sky-400/50 space-y-3.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2.5">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {review.reviewingLog.procedureName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {review.reviewingLog.studentName} ·{' '}
                      {review.reviewingLog.siteCode || review.reviewingLog.siteName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => review.setReviewingLog(null)}
                    className="p-1 text-slate-400"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => review.setProctorDecision('approve')}
                    className={`py-2 rounded-xl font-bold border flex items-center justify-center gap-1 cursor-pointer ${
                      review.proctorDecision === 'approve'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => review.setProctorDecision('reject')}
                    className={`py-2 rounded-xl font-bold border flex items-center justify-center gap-1 cursor-pointer ${
                      review.proctorDecision === 'reject'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>

                {review.proctorDecision === 'approve' && (
                  <>
                    <select
                      value={review.proctorRating}
                      onChange={(e) => review.setProctorRating(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                    >
                      <option>4 - Independent &amp; Consistent</option>
                      <option>3 - Competent with Minor Prompting</option>
                      <option>2 - Needs Additional Coaching</option>
                    </select>

                    <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-400/30 space-y-1">
                      <label className="block text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                        Covering Tech Delegation (Optional)
                      </label>
                      <select
                        value={review.coveringTechId}
                        onChange={(e) => review.setCoveringTechId(e.target.value)}
                        className="w-full min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-[#041434] border border-indigo-300 dark:border-indigo-400/40 text-slate-900 dark:text-white"
                      >
                        <option value="">
                          Direct Sign-Off ({currentUser.shortName || currentUser.name})
                        </option>
                        {eligibleCoveringTechs.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.credentials})
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <textarea
                  rows={2}
                  value={review.proctorNotes}
                  onChange={(e) => review.setProctorNotes(e.target.value)}
                  placeholder="Proctor feedback or remediation note..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                />

                {review.proctorDecision === 'approve' && (
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={review.proctorAttestChecked}
                      onChange={(e) => review.setProctorAttestChecked(e.target.checked)}
                      className="mt-0.5 accent-sky-600"
                    />
                    <span className="text-[11px] text-slate-700 dark:text-slate-200">
                      I attest direct physical observation of this competency.
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  className={`w-full py-2.5 rounded-xl font-extrabold text-xs cursor-pointer ${
                    review.proctorDecision === 'reject'
                      ? 'bg-rose-600 text-white'
                      : 'bg-sky-600 dark:bg-sky-400 text-white dark:text-[#041434]'
                  }`}
                >
                  {review.proctorDecision === 'reject' ? 'Return to Student' : 'Verify & Lock'}
                </button>
              </form>
            ) : (
              <div className="space-y-2.5">
                {/* Student + Site Filter Controls */}
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={compStudentFilter}
                    onChange={(e) => setCompStudentFilter(e.target.value)}
                    className="min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="ALL">All Students</option>
                    {assignedStudents.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={compSiteFilter}
                    onChange={(e) => setCompSiteFilter(e.target.value)}
                    className="min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="ALL">All Sites</option>
                    {assignedSitesForComps.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter exam, student..."
                    value={proctorStudentSearch}
                    onChange={(e) => setProctorStudentSearch(e.target.value)}
                    className="w-full min-h-[38px] pl-8 pr-3 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                {filteredPendingLogs.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 text-center text-xs text-slate-500 dark:text-slate-400">
                    No pending competencies match this filter.
                  </div>
                ) : (
                  filteredPendingLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {log.procedureName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {log.studentName} · {log.siteCode || log.siteName}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            review.setReviewingLog(log);
                            review.setProctorDecision('approve');
                            review.setCoveringTechId('');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-[11px] shrink-0 cursor-pointer"
                        >
                          Review
                        </button>
                      </div>
                      {log.repeatRequired && (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3" /> Repeat: {log.repeatReason}
                        </div>
                      )}
                      {log.deIdCritiqueRef && (
                        <div className="text-[11px] text-sky-700 dark:text-sky-300 flex items-start gap-1">
                          <FileImage className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{log.deIdCritiqueRef}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* MORE DETAILS — ONLY UNDER COMPS: Student Search & Weekly 5-Point Likert Eval */}
            <div className="space-y-2.5 pt-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
                More Details (Tap to Expand)
              </div>

              <CollapsibleSubsection
                title="Student Search & Roster Lookup"
                subtitle="Lookup students & competency status"
                badge={`${students.length}`}
                badgeColor="sky"
                icon={Users}
              >
                <StudentSearchPanel
                  role="Proctor"
                  variant="mobile"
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
                title="Weekly 5-Point Likert Clinical & Affective Evaluation"
                subtitle="Submit weekly clinical & affective rubric"
                badge={`${assessments.length}`}
                badgeColor="teal"
                icon={Award}
                forceOpen={localExpandedEval}
              >
                <form onSubmit={onAddOverallAssessment} className="space-y-3 text-xs">
                  <select
                    value={selectedAssessmentStudentId}
                    onChange={(e) => setSelectedAssessmentStudentId(e.target.value)}
                    className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    {students.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                  <LikertEvaluationRubric
                    variant="mobile"
                    scores={review.likertScores}
                    onChangeScore={(key, score) =>
                      review.setLikertScores({ ...review.likertScores, [key]: score })
                    }
                    evaluationWeek={review.evaluationWeek}
                    setEvaluationWeek={review.setEvaluationWeek}
                  />
                  <textarea
                    rows={2}
                    required
                    value={review.overallSummary}
                    onChange={(e) => review.setOverallSummary(e.target.value)}
                    placeholder="Weekly clinical coaching summary..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-sky-600 dark:bg-sky-400 text-white dark:text-[#041434] font-extrabold cursor-pointer"
                  >
                    Save Evaluation
                  </button>
                  {assessments[0] && (
                    <LikertScoreBreakdown
                      rubricScores={assessments[0].rubricScores}
                      evaluationWeek={assessments[0].evaluationWeek}
                      compact
                      hideGpa
                    />
                  )}
                </form>
                <div className="mt-3">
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
                  title="Assigned Proctor Checklists"
                  subtitle="Site orientation & fluoroscopy sign-offs"
                  badge={`${
                    customForms.filter(
                      (f) => f.active && (f.targetAudience === 'Proctor' || f.targetAudience === 'Both')
                    ).length
                  }`}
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

        {/* TAB 3: SCHEDULE (RESTRICTED TO ASSIGNED SITE(S) ONLY) */}
        {normalizedTab === 'schedule' && (
          <div className="space-y-2.5">
            <div className="px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-500/30 text-[11px] font-bold text-sky-900 dark:text-sky-200 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>Assigned Site(s): {assignedSiteCodesLabel}</span>
            </div>
            <RotationScheduleCalendar
              mode="proctor"
              variant="mobile"
              events={assignedScheduleEvents}
              clinicalSites={assignedScheduleSites}
              siteFilter={effectiveScheduleSiteFilter}
              setSiteFilter={setSiteFilter}
              enableDateFilters
            />
          </div>
        )}

        {/* TAB 4: DEDICATED NOTIFICATIONS / ALERTS (RECEIVE & SEND) */}
        {normalizedTab === 'alerts' && (
          <PortalNotificationsPanel
            role="Proctor"
            variant="mobile"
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
      </div>

      {/* Sticky 4-Tab Thumb-Zone Bottom Nav Bar */}
      <nav className="no-print sticky bottom-0 z-30 bg-white/95 dark:bg-[#041434]/95 backdrop-blur-md border-t border-slate-200 dark:border-sky-500/25 grid grid-cols-4 h-16 shrink-0">
        {[
          { id: 'shifts', label: 'Shifts', icon: CheckSquare, badge: 0 },
          { id: 'comps', label: `Comps`, icon: ClipboardCheck, badge: assignedPendingLogs.length },
          { id: 'schedule', label: 'Schedule', icon: Calendar, badge: 0 },
          { id: 'alerts', label: 'Alerts', icon: Bell, badge: unreadAlertsCount },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = normalizedTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
                active
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold text-white flex items-center justify-center ${
                      tab.id === 'alerts' ? 'bg-rose-500' : 'bg-sky-600'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>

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
