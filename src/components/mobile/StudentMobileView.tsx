import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileImage,
  FileText,
  FolderOpen,
  HeartPulse,
  Layers,
  Lock,
  Plus,
  QrCode,
  Radiation,
  RotateCcw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { getExamsForStandard } from '../../data/arrtStandards';
import { PATIENT_CARE_CERTS } from '../../data/clinicalData';
import {
  ArrtStandardVersion,
  CertRecord,
  ClinicalHourBankSummary,
  ClinicalIncidentReport,
  ClinicalSite,
  CompetencyLog,
  CustomClinicalForm,
  CustomFormSubmission,
  DemoUser,
  DidacticCourseMapping,
  DosimetryReading,
  EndOfSiteSurveyAssignment,
  GpsSimMode,
  IncidentCategory,
  LikertRubricScores,
  MakeUpShiftRequest,
  OnboardingCredential,
  PartnerJobPosting,
  PracticeCaseEntry,
  PracticeCaseRole,
  PracticeGateOverride,
  ProctorInAppNotification,
  ProctorProfile,
  QuizAttempt,
  QuizQuestion,
  RadiologyExam,
  ScheduleEvent,
  SharedDocumentItem,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  StudentAssessment,
  StudentCredentialRecord,
  StudentFormState,
  StudentSelfEvaluation,
  StudentSiteWishlist,
  StudentStats,
  WishlistSpecialtyFocus,
} from '../../types';
import { ConfidentialIncidentForm } from '../ClinicalIncidentPanel';
import { CollapsibleSubsection } from '../CollapsibleSubsection';
import { AssignedCustomFormsPanel } from '../CustomFormsBuilderPanel';
import { LikertScoreBreakdown } from '../LikertEvaluationRubric';
import { StudentJobBoardPanel } from '../OutcomesJobBoardPanel';
import {
  PortalNotificationsPanel,
  SendNotificationPayload,
} from '../PortalNotificationsPanel';
import { RotationScheduleCalendar } from '../RotationScheduleCalendar';
import { StudentSelfEvalPanel } from '../SelfEvalSideBySidePanel';
import { StudentClinicalHourBankCard } from '../StudentClinicalHourBankCard';
import { StudentDosimetryPanel } from '../StudentDosimetryPanel';
import { StudentEndOfSiteSurveyCard } from '../StudentEndOfSiteSurveyCard';
import { StudentExamCaseForm } from '../StudentExamCaseForm';
import { StudentGeofenceCard } from '../StudentGeofenceCard';
import { StudentOnboardingWalletPanel } from '../StudentOnboardingWalletPanel';
import { StudentPracticeCasePanel } from '../StudentPracticeCasePanel';
import { StudentQuizPanel } from '../StudentQuizPanel';
import { StudentWishlistAccordion } from '../StudentWishlistPanel';

type StudentMoreModuleKey =
  | 'quiz'
  | 'dosimetry'
  | 'onboarding'
  | 'certifications'
  | 'evaluations'
  | 'incidents'
  | 'checklists'
  | 'job-board'
  | 'documents'
  | 'survey';

interface StudentMobileViewProps {
  currentUser: DemoUser;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  logs: CompetencyLog[];
  certRecords: CertRecord[];
  assessments: StudentAssessment[];
  practiceCases: PracticeCaseEntry[];
  dosimetryReadings: DosimetryReading[];
  onboardingCredentials: OnboardingCredential[];
  clinicalSites: ClinicalSite[];
  proctors: ProctorProfile[];
  scheduleEvents: ScheduleEvent[];
  siteFilter: string;
  setSiteFilter: (code: string) => void;
  assignedSurveys: EndOfSiteSurveyAssignment[];
  sharedDocuments: SharedDocumentItem[];
  notifications: ProctorInAppNotification[];
  onMarkNotificationsRead: () => void;
  onMarkNotificationRead?: (notificationId: string) => void;
  onReplyNotification?: (notificationId: string, body: string) => void;
  onDeleteNotification?: (notificationId: string) => void;
  onSendNotification?: (payload: SendNotificationPayload) => void;
  studentStats: StudentStats;
  hourBank: ClinicalHourBankSummary;
  makeUpRequests: MakeUpShiftRequest[];
  labClearedRegions: Record<string, boolean>;
  filteredRadiologyExams: RadiologyExam[];
  assignment: SiteRotationAssignment | undefined;
  assignedSite: ClinicalSite | undefined;
  activeShift: ShiftAttendanceRecord | undefined;
  latestShift: ShiftAttendanceRecord | undefined;
  gpsSimMode: GpsSimMode;
  setGpsSimMode: (mode: GpsSimMode) => void;
  onGeofenceCheckIn: () => Promise<void> | void;
  onGeofenceCheckOut: (shiftId: string) => Promise<void> | void;
  onRequestMakeUpShift: (payload: {
    sourceShiftId: string;
    proposedDate: string;
    proposedSiteId: string;
    proposedShiftStart: string;
    proposedShiftEnd: string;
    reason: string;
  }) => void;
  onReportUnableToAttend: (event: ScheduleEvent) => void;
  onReportUnableToAttendFromCheckIn: () => void;
  onSubmitEndOfSiteSurvey: (surveyId: string, score: string, comment: string) => void;
  onOpenQrFastPass: () => void;
  form: StudentFormState;
  onSubmitExam: (e: React.FormEvent) => void;
  onSubmitCert: (e: React.FormEvent) => void;
  onResubmitRejected: (logId: string) => void;
  onAddPracticeCase: (payload: {
    procedureId?: string;
    examPerformed: string;
    region: string;
    siteName: string;
    date: string;
    studentRole: PracticeCaseRole;
    learningTakeaways: string;
  }) => void;
  studentStandardVersion?: ArrtStandardVersion;
  practiceGateOverrides?: PracticeGateOverride[];
  uploadedCredentials?: StudentCredentialRecord[];
  aiPreScreeningEnabled?: boolean;
  onCredentialUploaded?: (record: StudentCredentialRecord) => void;
  onCredentialDeleted?: (credId: string) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
  onAddDosimetryReading: (payload: {
    quarter: string;
    badgeSerial: string;
    recordedDate: string;
    deepMrem: number;
    lensMrem: number;
    shallowMrem: number;
    siteName: string;
  }) => void;
  onAddOnboardingCredential: (payload: {
    category: OnboardingCredential['category'];
    title: string;
    providerOrSite: string;
    completedDate: string;
    expirationDate: string;
    credentialRef: string;
  }) => void;
  didacticCourses?: DidacticCourseMapping[];
  studentWishlist?: StudentSiteWishlist;
  onSaveWishlist?: (payload: {
    studentId: string;
    studentName: string;
    cohort: string;
    rotationBlock: string;
    rankedSiteIds: [string, string, string];
    specialtyFocuses: WishlistSpecialtyFocus[];
    notes: string;
  }) => void;
  incidentReports?: ClinicalIncidentReport[];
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
  selfEvaluations?: StudentSelfEvaluation[];
  onSubmitSelfEvaluation?: (payload: {
    studentId: string;
    studentName: string;
    evaluationWeek: string;
    rubricScores: LikertRubricScores;
    professionalismGpa: number;
    reflectiveJournal: string;
    clinicalTakeaway: string;
  }) => void;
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
  partnerJobs?: PartnerJobPosting[];
  onExpressJobInterest?: (jobId: string, studentId: string) => void;
  quizQuestions?: QuizQuestion[];
  quizAttempts?: QuizAttempt[];
  onCompleteQuizAttempt?: (attempt: QuizAttempt) => void;
}

export const StudentMobileView: React.FC<StudentMobileViewProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  logs,
  certRecords,
  assessments,
  practiceCases,
  dosimetryReadings,
  onboardingCredentials,
  clinicalSites,
  proctors,
  scheduleEvents,
  siteFilter,
  setSiteFilter,
  assignedSurveys,
  sharedDocuments,
  notifications,
  onMarkNotificationsRead,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSendNotification,
  studentStats,
  hourBank,
  makeUpRequests,
  labClearedRegions,
  filteredRadiologyExams,
  assignment,
  assignedSite,
  activeShift,
  latestShift,
  gpsSimMode,
  setGpsSimMode,
  onGeofenceCheckIn,
  onGeofenceCheckOut,
  onRequestMakeUpShift,
  onReportUnableToAttend,
  onReportUnableToAttendFromCheckIn,
  onSubmitEndOfSiteSurvey,
  onOpenQrFastPass,
  form,
  onSubmitExam,
  onSubmitCert,
  onResubmitRejected,
  onAddPracticeCase,
  studentStandardVersion = '2027',
  practiceGateOverrides = [],
  uploadedCredentials = [],
  aiPreScreeningEnabled = true,
  onCredentialUploaded,
  onCredentialDeleted,
  onNotify,
  onAddDosimetryReading,
  onAddOnboardingCredential,
  didacticCourses = [],
  studentWishlist,
  onSaveWishlist,
  incidentReports = [],
  onSubmitIncident,
  selfEvaluations = [],
  onSubmitSelfEvaluation,
  customForms = [],
  customFormSubmissions = [],
  onSubmitCustomForm,
  partnerJobs = [],
  onExpressJobInterest,
  quizQuestions = [],
  quizAttempts = [],
  onCompleteQuizAttempt,
}) => {
  const [certSiteLocal, setCertSiteLocal] = useState(
    form.certSiteId || assignedSite?.id || clinicalSites[0]?.id || 'SITE-NYU'
  );
  const [selectedMoreModule, setSelectedMoreModule] = useState<StudentMoreModuleKey>('dosimetry');
  const [progressFilter, setProgressFilter] = useState<'all' | 'verified' | 'pending' | 'needed'>(
    'all'
  );
  const [docCategoryFilter, setDocCategoryFilter] = useState<'all' | 'general' | 'site'>('all');
  const [docSiteFilterId, setDocSiteFilterId] = useState<string>(
    assignedSite?.id || clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT')?.id || 'SITE-NYU'
  );

  const activeAssignedSurveys = assignedSurveys.filter((s) => s.assigned);
  const alaraCount = dosimetryReadings.filter((d) => d.alaraLevel1Flag).length;
  const studentShiftEventsCount = scheduleEvents.filter((ev) =>
    ev.students.some((s) => s.id === currentUser.id)
  ).length;

  const activeClinicalSites = useMemo(
    () => clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT'),
    [clinicalSites]
  );

  const verifiedLogs = useMemo(() => logs.filter((l) => l.status === 'Verified'), [logs]);
  const pendingLogs = useMemo(() => logs.filter((l) => l.status === 'Pending Proctor'), [logs]);
  const standardCatalog = useMemo(
    () => getExamsForStandard(studentStandardVersion),
    [studentStandardVersion]
  );
  const neededMandatoryExams = useMemo(() => {
    const performedIds = new Set(
      logs.filter((l) => l.status !== 'Rejected').map((l) => l.procedureId)
    );
    return standardCatalog.filter(
      (ex) => ex.type === 'Mandatory' && !performedIds.has(ex.id)
    );
  }, [logs, standardCatalog]);

  const filteredProgressLogs = useMemo(() => {
    if (progressFilter === 'verified') return verifiedLogs;
    if (progressFilter === 'pending') return pendingLogs;
    return logs;
  }, [logs, verifiedLogs, pendingLogs, progressFilter]);

  const filteredSharedDocuments = useMemo(() => {
    if (docCategoryFilter === 'general') {
      return sharedDocuments.filter(
        (d) =>
          d.siteId === 'ALL' ||
          d.audience === 'All Cohorts' ||
          d.category.toLowerCase().includes('handbook') ||
          d.category.toLowerCase().includes('policy')
      );
    }
    if (docCategoryFilter === 'site') {
      const targetSite = activeClinicalSites.find((s) => s.id === docSiteFilterId);
      return sharedDocuments.filter(
        (d) =>
          d.siteId === docSiteFilterId ||
          (targetSite && d.audience.includes(targetSite.code))
      );
    }
    return sharedDocuments;
  }, [sharedDocuments, docCategoryFilter, docSiteFilterId, activeClinicalSites]);

  const unreadStudentNotifs = notifications.filter((n) => {
    if (n.deletedByUserIds?.[currentUser.id]) return false;
    if (n.readByUserIds?.[currentUser.id]) return false;
    if (!n.unread || n.senderRole === 'Student') return false;
    if (n.recipientScope === 'multi' && n.recipientIds) {
      return n.recipientIds.includes(currentUser.id);
    }
    if (n.recipientScope === 'cohort' && n.recipientCohort && currentUser.cohort) {
      return n.recipientCohort === currentUser.cohort;
    }
    return (
      n.recipientRole === 'All' ||
      (n.recipientRole === 'Student' &&
        (!n.recipientId || n.recipientId === currentUser.id || n.recipientId === 'ALL'))
    );
  }).length;

  const normalizedTab: 'schedule' | 'cases' | 'progress' | 'quiz' | 'more' | 'notifications' =
    activeTab === 'cases' || activeTab === 'submit' || activeTab === 'practice'
      ? 'cases'
      : activeTab === 'progress'
      ? 'progress'
      : activeTab === 'quiz'
      ? 'quiz'
      : activeTab === 'more' ||
        activeTab === 'dosimetry' ||
        activeTab === 'onboarding' ||
        activeTab === 'certifications' ||
        activeTab === 'evaluations'
      ? 'more'
      : activeTab === 'notifications'
      ? 'notifications'
      : 'schedule';

  const defaultScheduledSiteId =
    activeShift?.siteId ||
    scheduleEvents.find(
      (ev) =>
        ev.siteCode !== 'NO_ASSIGNMENT' &&
        ev.students.some((s) => s.id === currentUser.id) &&
        !(ev.absentStudents || []).some((a) => a.studentId === currentUser.id)
    )?.siteId ||
    assignedSite?.id ||
    'SITE-NYU';

  const mobileTabs = [
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'cases', label: 'Cases', icon: Plus },
    { id: 'progress', label: 'Progress', icon: Activity },
    { id: 'more', label: 'More', icon: Layers },
    {
      id: 'notifications',
      label: 'Alerts',
      icon: Bell,
      badge: unreadStudentNotifs > 0 ? unreadStudentNotifs : undefined,
    },
  ];

  const moreModuleOptions: Array<{ id: StudentMoreModuleKey; label: string }> = [
    {
      id: 'quiz',
      label: `ARRT Registry Prep Quiz (${quizQuestions.filter((q) => q.active !== false).length} Questions)`,
    },
    ...(activeAssignedSurveys.length > 0
      ? [
          {
            id: 'survey' as const,
            label: `End-of-Site Survey (${activeAssignedSurveys.map((s) => s.siteCode).join(', ')})`,
          },
        ]
      : []),
    {
      id: 'dosimetry',
      label: `Radiation Dosimetry (TLD)${alaraCount > 0 ? ` — ${alaraCount} Alert` : ''}`,
    },
    { id: 'onboarding', label: `Onboarding & Immunization (${onboardingCredentials.length})` },
    { id: 'certifications', label: `BLS / ACLS Certs (${certRecords.length})` },
    {
      id: 'evaluations',
      label: `Self-Eval, Journal & Assessments (${assessments.length + selfEvaluations.length})`,
    },
    { id: 'incidents', label: `Confidential Incident Report` },
    {
      id: 'checklists',
      label: `Custom Checklists (${
        customForms.filter(
          (f) => f.active && (f.targetAudience === 'Student' || f.targetAudience === 'Both')
        ).length
      })`,
    },
    { id: 'job-board', label: `Partner Hospital Job Board (${partnerJobs.length})` },
    { id: 'documents', label: `Shared Documents (${sharedDocuments.length})` },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-4 space-y-4">
        {/* Compact Student Header + Bedside QR Fast-Pass Button */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
              {currentUser.shortName || currentUser.name}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {currentUser.cohort} ·{' '}
              {activeShift ? `Onsite: ${activeShift.siteName}` : assignedSite?.code || 'NYU'}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenQrFastPass}
            className="min-h-[38px] px-3 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 dark:from-sky-400 dark:to-blue-500 text-white dark:text-[#041434] text-[11px] font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Fast-Pass</span>
          </button>
        </div>

        {/* TAB 1: SCHEDULE */}
        {normalizedTab === 'schedule' && (
          <div className="space-y-3.5">
            <StudentGeofenceCard
              variant="mobile"
              assignment={assignment}
              site={assignedSite}
              activeShift={activeShift}
              latestShift={latestShift}
              gpsSimMode={gpsSimMode}
              setGpsSimMode={setGpsSimMode}
              onGeofenceCheckIn={onGeofenceCheckIn}
              onGeofenceCheckOut={onGeofenceCheckOut}
              onReportUnableToAttendFromCheckIn={onReportUnableToAttendFromCheckIn}
            />

            <CollapsibleSubsection
              title="My Clinical Rotation Calendar"
              subtitle="Assigned shifts & Unable to Attend"
              badge={`${studentShiftEventsCount} Shifts`}
              badgeColor="sky"
              icon={Calendar}
              defaultOpen={false}
            >
              <RotationScheduleCalendar
                mode="student"
                variant="mobile"
                events={scheduleEvents}
                clinicalSites={clinicalSites}
                siteFilter={siteFilter}
                setSiteFilter={setSiteFilter}
                studentId={currentUser.id}
                onReportUnableToAttend={onReportUnableToAttend}
              />
            </CollapsibleSubsection>

            <CollapsibleSubsection
              title="Clinical Hour Bank"
              subtitle="Verified hours, meal deductions & make-ups"
              badge={`${hourBank.verifiedHours.toFixed(1)}h`}
              badgeColor={hourBank.deficitHours > 0 ? 'amber' : 'emerald'}
              icon={Clock}
              defaultOpen={false}
            >
              <StudentClinicalHourBankCard
                variant="mobile"
                hourBank={hourBank}
                clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
                defaultSiteId={defaultScheduledSiteId}
                makeUpRequests={makeUpRequests}
                onRequestMakeUpShift={onRequestMakeUpShift}
              />
            </CollapsibleSubsection>

            {onSaveWishlist && (
              <StudentWishlistAccordion
                studentId={currentUser.id}
                studentName={currentUser.name}
                cohort={currentUser.cohort || 'Class of 2027 - Cohort A'}
                clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
                existingWishlist={studentWishlist}
                onSaveWishlist={onSaveWishlist}
              />
            )}
          </div>
        )}

        {/* TAB 2: CASES */}
        {normalizedTab === 'cases' && (
          <div className="space-y-3.5">
            <StudentExamCaseForm
              variant="mobile"
              form={form}
              clinicalSites={clinicalSites}
              filteredRadiologyExams={filteredRadiologyExams}
              labClearedRegions={labClearedRegions}
              didacticCourses={didacticCourses}
              studentStats={studentStats}
              activeShift={activeShift}
              defaultScheduledSiteId={defaultScheduledSiteId}
              activeStudentId={currentUser.id}
              standardVersion={studentStandardVersion}
              practiceCases={practiceCases}
              practiceGateOverrides={practiceGateOverrides}
              studentLogs={logs}
              onSubmitExam={onSubmitExam}
              onAddPracticeCase={onAddPracticeCase}
            />

            <CollapsibleSubsection
              title="Practice / Assisted Clinical Case Log"
              subtitle="Assisted & observed non-competency volume"
              badge={`${practiceCases.length}`}
              badgeColor="teal"
              icon={BookOpen}
              defaultOpen={false}
            >
              <StudentPracticeCasePanel
                variant="mobile"
                cases={practiceCases}
                clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
                onAddPracticeCase={onAddPracticeCase}
              />
            </CollapsibleSubsection>
          </div>
        )}

        {/* TAB 3: PROGRESS */}
        {normalizedTab === 'progress' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  {progressFilter === 'needed'
                    ? `Needed Mandatory (${neededMandatoryExams.length})`
                    : `Competency Logs (${filteredProgressLogs.length})`}
                </span>
              </div>
            </div>

            {/* Mobile Progress Filter Pills */}
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25">
              {[
                { id: 'all' as const, label: `All (${logs.length})` },
                { id: 'verified' as const, label: `Ver (${verifiedLogs.length})` },
                { id: 'pending' as const, label: `Pend (${pendingLogs.length})` },
                { id: 'needed' as const, label: `Need (${neededMandatoryExams.length})` },
              ].map((tab) => {
                const active = progressFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setProgressFilter(tab.id)}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-extrabold cursor-pointer transition-colors ${
                      active
                        ? tab.id === 'needed'
                          ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#041434]'
                          : tab.id === 'verified'
                          ? 'bg-emerald-600 text-white dark:bg-emerald-400 dark:text-[#041434]'
                          : 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {progressFilter === 'needed' ? (
              <div className="space-y-2">
                {neededMandatoryExams.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>All 37 ARRT Mandatory Competencies performed!</span>
                  </div>
                ) : (
                  neededMandatoryExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="p-3 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {exam.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {exam.region} · {exam.simEligible ? 'Sim Eligible' : 'Live Only'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          form.setLogMode('competency');
                          form.setSelectedRegionFilter('ALL');
                          form.setExamSearchQuery('');
                          form.setSelectedProcId(exam.id);
                          setActiveTab('cases');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] text-[10px] font-extrabold shrink-0 cursor-pointer"
                      >
                        Log
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <>
                {filteredProgressLogs.length === 0 && (
                  <div className="p-5 text-center rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 text-xs text-slate-500 dark:text-slate-400">
                    No competency logs match this filter.
                  </div>
                )}
                {filteredProgressLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {log.procedureName}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {log.siteCode || log.siteName} · {log.datePerformed}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 inline-flex items-center gap-1 ${
                          log.status === 'Verified'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                            : log.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                        }`}
                      >
                        {log.status === 'Verified' && <Lock className="w-2.5 h-2.5" />}
                        {log.status}
                      </span>
                    </div>

                    {log.viewBreakdown && log.viewBreakdown.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {log.viewBreakdown.map((v) => (
                          <span
                            key={v.id}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#041434] text-[10px] text-slate-700 dark:text-slate-200"
                          >
                            {v.viewName}: {v.kvp}/{v.mas} ({v.sid})
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {log.viewsTaken}
                      </div>
                    )}

                    {log.deIdCritiqueRef && (
                      <div className="text-[11px] text-sky-700 dark:text-sky-300 flex items-start gap-1">
                        <FileImage className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{log.deIdCritiqueRef}</span>
                      </div>
                    )}

                    {log.status === 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => onResubmitRejected(log.id)}
                        className="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Resubmit Rejected Exam</span>
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* TAB 4: MORE MODULES (DROPDOWN SELECTOR) */}
        {normalizedTab === 'more' && (
          <div className="space-y-3.5">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                More Modules
              </label>
              <select
                aria-label="Select student module"
                value={selectedMoreModule}
                onChange={(e) => setSelectedMoreModule(e.target.value as StudentMoreModuleKey)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs font-bold text-slate-900 dark:text-white"
              >
                {moreModuleOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {selectedMoreModule === 'survey' && activeAssignedSurveys.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span>End-of-Site Survey</span>
                </div>
                <StudentEndOfSiteSurveyCard
                  surveys={assignedSurveys}
                  onSubmitSurvey={onSubmitEndOfSiteSurvey}
                />
              </div>
            )}

            {selectedMoreModule === 'dosimetry' && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Radiation className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>Radiation Dosimetry (TLD)</span>
                </div>
                <StudentDosimetryPanel
                  variant="mobile"
                  readings={dosimetryReadings}
                  clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
                  onAddReading={onAddDosimetryReading}
                />
              </div>
            )}

            {selectedMoreModule === 'onboarding' && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>Clinical Onboarding &amp; Immunization</span>
                </div>
                <StudentOnboardingWalletPanel
                  variant="mobile"
                  credentials={onboardingCredentials}
                  uploadedCredentials={uploadedCredentials}
                  studentId={currentUser.id}
                  studentName={currentUser.name}
                  studentCohort={currentUser.cohort || 'Class of 2027 - Cohort A'}
                  aiPreScreeningEnabled={aiPreScreeningEnabled}
                  onAddCredential={onAddOnboardingCredential}
                  onCredentialUploaded={onCredentialUploaded}
                  onCredentialDeleted={onCredentialDeleted}
                  onNotify={onNotify}
                />
              </div>
            )}

            {selectedMoreModule === 'certifications' && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3 text-xs">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>BLS / ACLS Certifications</span>
                </div>
                <form onSubmit={onSubmitCert} className="space-y-2">
                  <select
                    value={form.selectedCertId}
                    onChange={(e) => form.setSelectedCertId(e.target.value)}
                    className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    {PATIENT_CARE_CERTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Credential #"
                      value={form.certCredentialNum}
                      onChange={(e) => form.setCertCredentialNum(e.target.value)}
                      className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
                    />
                    <select
                      value={certSiteLocal}
                      onChange={(e) => {
                        setCertSiteLocal(e.target.value);
                        form.setCertSiteId(e.target.value);
                      }}
                      className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                    >
                      {clinicalSites
                        .filter((s) => s.code !== 'NO_ASSIGNMENT')
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.code}
                          </option>
                        ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[38px] rounded-xl bg-sky-600 text-white font-extrabold cursor-pointer"
                  >
                    Record Certification
                  </button>
                </form>
                {certRecords.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{cert.certName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      #{cert.credentialNumber} · {cert.status}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedMoreModule === 'evaluations' && (
              <div className="space-y-3.5">
                {onSubmitSelfEvaluation && (
                  <StudentSelfEvalPanel
                    variant="mobile"
                    studentId={currentUser.id}
                    studentName={currentUser.name}
                    selfEvaluations={selfEvaluations}
                    proctorEvaluations={assessments}
                    onSubmitSelfEvaluation={onSubmitSelfEvaluation}
                  />
                )}
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Submitted Clinical Assessments</span>
                  </div>
                  {assessments.map((asm) => (
                    <div
                      key={asm.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2 text-xs"
                    >
                      <div className="flex justify-between gap-2">
                        <strong className="text-sky-700 dark:text-sky-300">{asm.authorName}</strong>
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                          {asm.rating.replace(/\s*\(\d+(\.\d+)?\s*\/\s*5(\.00?)?\)/g, '')}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-200">{asm.summary}</p>
                      <LikertScoreBreakdown
                        rubricScores={asm.rubricScores}
                        evaluationWeek={asm.evaluationWeek}
                        compact
                        hideGpa
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedMoreModule === 'incidents' && onSubmitIncident && (
              <ConfidentialIncidentForm
                reporterRole="Student"
                reporterId={currentUser.id}
                reporterName={currentUser.name}
                clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
                defaultSiteId={defaultScheduledSiteId}
                myReports={incidentReports.filter((r) => r.reportedById === currentUser.id)}
                onSubmitIncident={onSubmitIncident}
                compact
              />
            )}

            {selectedMoreModule === 'checklists' && onSubmitCustomForm && (
              <AssignedCustomFormsPanel
                role="Student"
                userId={currentUser.id}
                userName={currentUser.name}
                customForms={customForms}
                submissions={customFormSubmissions}
                onSubmitCustomForm={onSubmitCustomForm}
              />
            )}

            {selectedMoreModule === 'job-board' && onExpressJobInterest && (
              <StudentJobBoardPanel
                studentId={currentUser.id}
                partnerJobs={partnerJobs}
                onExpressInterest={onExpressJobInterest}
              />
            )}

            {selectedMoreModule === 'documents' && (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5 text-xs">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    Shared Clinical Documents &amp; Protocols ({filteredSharedDocuments.length})
                  </span>
                </div>

                {/* Mobile Document Filter Controls: All / General / By Site */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                    {[
                      { id: 'all' as const, label: 'All' },
                      { id: 'general' as const, label: 'General' },
                      { id: 'site' as const, label: 'By Site' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDocCategoryFilter(opt.id)}
                        className={`py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                          docCategoryFilter === opt.id
                            ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {docCategoryFilter === 'site' && (
                    <select
                      aria-label="Filter documents by clinical site"
                      value={docSiteFilterId}
                      onChange={(e) => setDocSiteFilterId(e.target.value)}
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      {activeClinicalSites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {filteredSharedDocuments.length === 0 && (
                  <div className="p-4 text-center text-slate-500 dark:text-slate-400">
                    No documents found for this filter.
                  </div>
                )}
                {filteredSharedDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">
                          {doc.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {doc.category} · {doc.uploadedDate}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {doc.downloadUrl && (
                        <a
                          href={doc.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 font-bold text-[10px] hover:underline"
                        >
                          Open
                        </a>
                      )}
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                        {doc.audience}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: NOTIFICATIONS (RECEIVE & REPLY ONLY; INDIVIDUAL READ/DELETE) */}
        {normalizedTab === 'notifications' && (
          <PortalNotificationsPanel
            variant="mobile"
            role="Student"
            currentUserId={currentUser.id}
            currentSiteCode={assignedSite?.code || currentUser.assignedSiteCode || 'NYU'}
            currentStudentCohort={currentUser.cohort}
            notifications={notifications}
            proctors={proctors}
            onMarkAllRead={onMarkNotificationsRead}
            onMarkNotificationRead={onMarkNotificationRead}
            onReplyNotification={onReplyNotification}
            onDeleteNotification={onDeleteNotification}
            onSendNotification={onSendNotification}
          />
        )}

        {(normalizedTab === 'quiz' ||
          (normalizedTab === 'more' && selectedMoreModule === 'quiz')) && (
          <StudentQuizPanel
            currentUser={currentUser}
            cohort={currentUser.cohort}
            questions={quizQuestions}
            attempts={quizAttempts}
            onCompleteAttempt={(att) => onCompleteQuizAttempt?.(att)}
            compact
          />
        )}
      </div>

      {/* BOTTOM KPI TILE BAR ON MOBILE (Docked directly above Bottom Nav) */}
      <div className="no-print px-2.5 py-1.5 bg-slate-50/95 dark:bg-[#06183d]/95 border-t border-slate-200 dark:border-sky-500/20 grid grid-cols-4 gap-1.5 text-center tabular-nums shrink-0">
        <div className="px-1.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
          <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Mand
          </div>
          <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
            {studentStats.mandatoryImgCount}/37
          </div>
        </div>
        <div className="px-1.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
          <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Hours
          </div>
          <div className="text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
            {hourBank.verifiedHours.toFixed(0)}h
          </div>
        </div>
        <div className="px-1.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
          <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Elect
          </div>
          <div className="text-[11px] font-extrabold text-slate-900 dark:text-white">
            {studentStats.electiveImgCount}/15
          </div>
        </div>
        <div className="px-1.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
          <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Repeat
          </div>
          <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
            {studentStats.repeatRatePercent}%
          </div>
        </div>
      </div>

      {/* Sticky 5-Tab Thumb-Zone Bottom Nav Bar */}
      <nav className="no-print sticky bottom-0 z-30 bg-white/95 dark:bg-[#041434]/95 backdrop-blur-md border-t border-slate-200 dark:border-sky-500/25 grid grid-cols-5 h-16 shrink-0">
        {mobileTabs.map((tab) => {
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
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-2.5 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-extrabold">
                    {tab.badge}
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
