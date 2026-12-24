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
  Download,
  FileImage,
  FileText,
  FolderOpen,
  HeartPulse,
  Layers,
  Lock,
  Plus,
  Radiation,
  RotateCcw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  ARRT_STANDARD_TARGETS,
  getExamsForStandard,
} from '../../data/arrtStandards';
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
  | 'dosimetry'
  | 'onboarding'
  | 'certifications'
  | 'evaluations'
  | 'incidents'
  | 'checklists'
  | 'job-board'
  | 'documents'
  | 'survey';

interface StudentDesktopViewProps {
  currentUser: DemoUser;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  expandedSection?: string | null;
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

export const StudentDesktopView: React.FC<StudentDesktopViewProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  expandedSection,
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

  const activeStandardTargets = ARRT_STANDARD_TARGETS[studentStandardVersion];
  const standardCatalog = useMemo(
    () => getExamsForStandard(studentStandardVersion),
    [studentStandardVersion]
  );

  const verifiedLogs = useMemo(() => logs.filter((l) => l.status === 'Verified'), [logs]);
  const pendingLogs = useMemo(() => logs.filter((l) => l.status === 'Pending Proctor'), [logs]);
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

  const moreModuleOptions: Array<{ id: StudentMoreModuleKey; label: string }> = [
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
      label: `Radiation Dosimetry (TLD / Luxel)${alaraCount > 0 ? ` — ${alaraCount} ALARA Alert` : ''}`,
    },
    {
      id: 'onboarding',
      label: `Clinical Onboarding & Immunization (${onboardingCredentials.length})`,
    },
    {
      id: 'certifications',
      label: `BLS / ACLS & Patient Care Certifications (${certRecords.length})`,
    },
    {
      id: 'evaluations',
      label: `Assessments, Self-Eval & Journal (${assessments.length + selfEvaluations.length})`,
    },
    {
      id: 'incidents',
      label: `Confidential Incident & Exposure Report`,
    },
    {
      id: 'checklists',
      label: `Assigned Custom Electronic Checklists (${
        customForms.filter(
          (f) => f.active && (f.targetAudience === 'Student' || f.targetAudience === 'Both')
        ).length
      })`,
    },
    {
      id: 'job-board',
      label: `Partner Hospital Job Board (${partnerJobs.length} Openings)`,
    },
    {
      id: 'documents',
      label: `Shared Clinical Documents & Protocols (${sharedDocuments.length})`,
    },
  ];

  return (
    <div className="space-y-5 w-full">
      {/* TOP KPI TILE BAR + NAVIGATION TABS ON DESKTOP */}
      <div className="space-y-3">
        {/* Desktop Top Navigation Tab Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { id: 'schedule', label: 'Schedule', sub: 'Check-In & Shifts', icon: Calendar },
            { id: 'cases', label: 'Cases', sub: 'Comps & Practice', icon: Plus },
            { id: 'progress', label: 'Progress', sub: 'ARRT & Logs', icon: Activity },
            {
              id: 'quiz',
              label: 'ARRT Quiz',
              sub: `${quizQuestions.filter((q) => q.active !== false).length} Questions`,
              icon: BookOpen,
            },
            { id: 'more', label: 'More Modules', sub: 'Dropdown Modules', icon: Layers },
            {
              id: 'notifications',
              label: 'Notifications',
              sub: 'Proctors & Admins',
              icon: Bell,
              badge: unreadStudentNotifs > 0 ? unreadStudentNotifs : undefined,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = normalizedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400 shadow-sm'
                    : 'bg-white dark:bg-[#071c46]/85 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/20 hover:border-sky-400'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-white dark:bg-sky-400/20 dark:text-sky-300'
                        : 'bg-slate-100 dark:bg-[#041434] text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold leading-tight truncate">
                      {tab.label}
                    </div>
                    <div
                      className={`text-[10px] truncate mt-0.5 ${
                        isActive
                          ? 'text-sky-100 dark:text-sky-300/80'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {tab.sub}
                    </div>
                  </div>
                </div>
                {tab.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shrink-0">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop Top Tile Bar (Live Clinical Summary Strip) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 tabular-nums">
          <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Mandatory Comps
              </div>
              <div className="text-base font-extrabold text-slate-900 dark:text-white">
                {studentStats.mandatoryImgCount} / 37
              </div>
            </div>
            <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
              {studentStats.pendingCount} pending
            </span>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Verified Hours
              </div>
              <div className="text-base font-extrabold text-sky-700 dark:text-sky-300">
                {hourBank.verifiedHours.toFixed(1)} / {hourBank.requiredSemesterHours}h
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
              Deficit: {hourBank.deficitHours.toFixed(1)}h
            </span>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Electives &amp; Fluoro
              </div>
              <div className="text-base font-extrabold text-slate-900 dark:text-white">
                {studentStats.electiveImgCount} / 15
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
              Fluoro {studentStats.verifiedFluoro}/2
            </span>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Repeat Exposure Rate
              </div>
              <div
                className={`text-base font-extrabold ${
                  studentStats.repeatRatePercent > 10
                    ? 'text-amber-600 dark:text-amber-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {studentStats.repeatRatePercent}%
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
              {studentStats.repeatCount}/{logs.length} exams
            </span>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: SCHEDULE (GEOFENCE + UNABLE TO ATTEND + COLLAPSED SECTIONS)   */}
      {/* ==================================================================== */}
      {normalizedTab === 'schedule' && (
        <div className="space-y-4">
          <StudentGeofenceCard
            variant="desktop"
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
            id="student-section-calendar"
            title="My Clinical Rotation Calendar"
            subtitle="View assigned clinical shifts, proctor coverage, or report Unable to Attend"
            badge={`${studentShiftEventsCount} Shifts`}
            badgeColor="sky"
            icon={Calendar}
            defaultOpen={false}
            forceOpen={expandedSection === 'calendar'}
          >
            <RotationScheduleCalendar
              mode="student"
              variant="desktop"
              events={scheduleEvents}
              clinicalSites={clinicalSites}
              siteFilter={siteFilter}
              setSiteFilter={setSiteFilter}
              studentId={currentUser.id}
              onReportUnableToAttend={onReportUnableToAttend}
            />
          </CollapsibleSubsection>

          <CollapsibleSubsection
            id="student-section-hourbank"
            title="Clinical Hour Bank & Make-Up Shifts"
            subtitle="Verified clinical hours with automatic 30-min meal deductions & deficit make-up requests"
            badge={`${hourBank.verifiedHours.toFixed(1)} / ${hourBank.requiredSemesterHours}h`}
            badgeColor={hourBank.deficitHours > 0 ? 'amber' : 'emerald'}
            icon={Clock}
            defaultOpen={false}
            forceOpen={expandedSection === 'hourbank'}
          >
            <StudentClinicalHourBankCard
              variant="desktop"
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

      {/* ==================================================================== */}
      {/* TAB 2: CASES (ACTIVE SITE LOCK + PER-VIEW TECHNIQUE + PRACTICE LOG)  */}
      {/* ==================================================================== */}
      {normalizedTab === 'cases' && (
        <div className="space-y-4">
          <StudentExamCaseForm
            variant="desktop"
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
            id="student-section-practice"
            title="Practice / Assisted Clinical Case Log"
            subtitle="Non-competency clinical exam volume, assisted positioning & learning takeaways"
            badge={`${practiceCases.length} Cases`}
            badgeColor="teal"
            icon={BookOpen}
            defaultOpen={false}
            forceOpen={expandedSection === 'practice'}
          >
            <StudentPracticeCasePanel
              variant="desktop"
              cases={practiceCases}
              clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
              onAddPracticeCase={onAddPracticeCase}
            />
          </CollapsibleSubsection>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: PROGRESS (ARRT / JRCERT SUMMARY & COMPETENCY LOGS)            */}
      {/* ==================================================================== */}
      {normalizedTab === 'progress' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Clinical Progression &amp; ARRT / JRCERT Competency Record
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser.name} · {currentUser.cohort} · Minimum Semester Hours:{' '}
                {hourBank.requiredSemesterHours}h
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-500/20 dark:border dark:border-sky-400/40 text-white dark:text-sky-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Print / Export Report</span>
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  {progressFilter === 'needed'
                    ? `Needed Mandatory Competencies Not Yet Performed (${neededMandatoryExams.length})`
                    : `Radiology Competency Submissions (${filteredProgressLogs.length})`}
                </span>
              </h3>

              {/* Progress Filter Tabs: All / Verified / Pending / Needed (Mandatory) */}
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
                {[
                  { id: 'all' as const, label: `All (${logs.length})` },
                  { id: 'verified' as const, label: `Verified (${verifiedLogs.length})` },
                  { id: 'pending' as const, label: `Pending (${pendingLogs.length})` },
                  { id: 'needed' as const, label: `Needed Mandatory (${neededMandatoryExams.length})` },
                ].map((tab) => {
                  const active = progressFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProgressFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                        active
                          ? tab.id === 'needed'
                            ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-[#041434]'
                            : tab.id === 'verified'
                            ? 'bg-emerald-600 text-white dark:bg-emerald-400 dark:text-[#041434]'
                            : 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {progressFilter === 'needed' ? (
              <div className="space-y-2">
                {neededMandatoryExams.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      All {activeStandardTargets.mandatoryTarget} ARRT {studentStandardVersion}{' '}
                      Mandatory Radiology Competencies have been performed!
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {neededMandatoryExams.map((exam) => (
                      <div
                        key={exam.id}
                        className="p-3 rounded-xl bg-slate-50/80 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-[10px] font-bold text-sky-700 dark:text-sky-300">
                              {exam.id}
                            </span>
                            <strong className="text-slate-900 dark:text-white truncate">
                              {exam.name}
                            </strong>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                            <span>{exam.region}</span>
                            <span>·</span>
                            <span
                              className={
                                exam.simEligible
                                  ? 'text-sky-700 dark:text-sky-300 font-semibold'
                                  : 'text-amber-700 dark:text-amber-300 font-semibold'
                              }
                            >
                              {exam.simEligible ? 'Sim Eligible' : 'Live Patient Required'}
                            </span>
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
                          className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] text-[11px] font-extrabold shrink-0 cursor-pointer"
                        >
                          Log Exam
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredProgressLogs.length === 0 && (
                  <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-xs text-slate-500 dark:text-slate-400">
                    No competency submissions match this filter.
                  </div>
                )}
                {filteredProgressLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-500/20 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-sky-700 dark:text-sky-300">
                          {log.id}
                        </span>
                        <strong className="text-sm text-slate-900 dark:text-white">
                          {log.procedureName}
                        </strong>
                        <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-[#071c46] text-[10px] font-bold text-slate-700 dark:text-sky-200">
                          {log.siteCode || log.siteName}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {log.datePerformed}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {log.repeatRequired && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 text-[10px] font-bold">
                            Repeat: {log.repeatReason}
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                            log.status === 'Verified'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                              : log.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                          }`}
                        >
                          {log.status === 'Verified' && <Lock className="w-3 h-3" />}
                          {log.status}
                        </span>
                      </div>
                    </div>

                    {log.viewBreakdown && log.viewBreakdown.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {log.viewBreakdown.map((v) => (
                          <span
                            key={v.id}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-[11px] text-slate-700 dark:text-slate-200"
                          >
                            <strong>{v.viewName}</strong> ·{' '}
                            <span className="font-mono text-sky-700 dark:text-sky-300">
                              {v.kvp} kVp / {v.mas} mAs / {v.sid}
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-slate-600 dark:text-slate-300">
                        Views: {log.viewsTaken} · {log.technique.kVp} kVp / {log.technique.mAs}{' '}
                        mAs / {log.technique.sid}
                      </div>
                    )}

                    {log.deIdCritiqueRef && (
                      <div className="text-[11px] text-sky-800 dark:text-sky-200 flex items-start gap-1.5">
                        <FileImage className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{log.deIdCritiqueRef}</span>
                      </div>
                    )}

                    {log.coveringTechName && (
                      <div className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        Signed via Covering Technologist: {log.coveringTechName} (for{' '}
                        {log.proctorName})
                      </div>
                    )}

                    {log.status === 'Rejected' && (
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-rose-700 dark:text-rose-300 font-semibold">
                          Proctor Feedback: {log.proctorNotes}
                        </span>
                        <button
                          type="button"
                          onClick={() => onResubmitRejected(log.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Revise &amp; Resubmit</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: MORE MODULES (DROPDOWN MODULE SELECTOR)                       */}
      {/* ==================================================================== */}
      {normalizedTab === 'more' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Select Clinical Module
              </span>
            </div>
            <select
              aria-label="Select student module"
              value={selectedMoreModule}
              onChange={(e) => setSelectedMoreModule(e.target.value as StudentMoreModuleKey)}
              className="min-w-[280px] sm:min-w-[360px] min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
            >
              {moreModuleOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {selectedMoreModule === 'survey' && activeAssignedSurveys.length > 0 && (
            <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" />
                <span>End-of-Assignment Site Survey</span>
              </h3>
              <StudentEndOfSiteSurveyCard
                surveys={assignedSurveys}
                onSubmitSurvey={onSubmitEndOfSiteSurvey}
              />
            </div>
          )}

          {selectedMoreModule === 'dosimetry' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Radiation className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Radiation Dosimetry (TLD / Luxel Badge) &amp; ALARA Alerts</span>
              </h3>
              <StudentDosimetryPanel
                variant="desktop"
                readings={dosimetryReadings}
                clinicalSites={clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT')}
                onAddReading={onAddDosimetryReading}
              />
            </div>
          )}

          {selectedMoreModule === 'onboarding' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Clinical Onboarding &amp; Immunization Compliance Wallet</span>
              </h3>
              <StudentOnboardingWalletPanel
                variant="desktop"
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
            <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-4 text-xs">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>BLS / ACLS &amp; Patient Care Certifications</span>
              </h3>
              <form
                onSubmit={onSubmitCert}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
              >
                <select
                  value={form.selectedCertId}
                  onChange={(e) => form.setSelectedCertId(e.target.value)}
                  className="lg:col-span-2 min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                >
                  {PATIENT_CARE_CERTS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Credential #"
                  value={form.certCredentialNum}
                  onChange={(e) => form.setCertCredentialNum(e.target.value)}
                  className="min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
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
                <button
                  type="submit"
                  className="min-h-[38px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold cursor-pointer"
                >
                  Record Cert
                </button>
              </form>

              <div className="space-y-2">
                {certRecords.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{cert.certName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        #{cert.credentialNumber} · Exp: {cert.expirationDate} · {cert.siteName}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                      {cert.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedMoreModule === 'evaluations' && (
            <div className="space-y-4">
              {onSubmitSelfEvaluation && (
                <StudentSelfEvalPanel
                  variant="desktop"
                  studentId={currentUser.id}
                  studentName={currentUser.name}
                  selfEvaluations={selfEvaluations}
                  proctorEvaluations={assessments}
                  onSubmitSelfEvaluation={onSubmitSelfEvaluation}
                />
              )}

              <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Submitted Clinical Assessments</span>
                </h3>
                <div className="space-y-3">
                  {assessments.map((asm) => (
                    <div
                      key={asm.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="text-sky-700 dark:text-sky-300">{asm.authorName}</strong>
                          <span className="text-slate-500 dark:text-slate-400 ml-2">
                            {asm.authorRole} · {asm.date}
                            {asm.evaluationWeek ? ` · ${asm.evaluationWeek}` : ''}
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 font-bold">
                          {asm.rating.replace(/\s*\(\d+(\.\d+)?\s*\/\s*5(\.00?)?\)/g, '')}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {asm.summary}
                      </p>
                      <LikertScoreBreakdown
                        rubricScores={asm.rubricScores}
                        evaluationWeek={asm.evaluationWeek}
                        hideGpa
                      />
                    </div>
                  ))}
                </div>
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
            <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-sky-500/20 pb-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    Shared Clinical Documents &amp; Protocols ({filteredSharedDocuments.length})
                  </span>
                </h3>

                {/* Document Filter Controls: All / General Documents (Handbooks) / By Clinical Site */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#041434] p-1 border border-slate-200 dark:border-sky-500/25">
                    {[
                      { id: 'all' as const, label: 'All Documents' },
                      { id: 'general' as const, label: 'General Documents (Handbooks)' },
                      { id: 'site' as const, label: 'By Clinical Site' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDocCategoryFilter(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors ${
                          docCategoryFilter === opt.id
                            ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {docCategoryFilter === 'site' && (
                    <select
                      aria-label="Filter clinical documents by site"
                      value={docSiteFilterId}
                      onChange={(e) => setDocSiteFilterId(e.target.value)}
                      className="min-h-[34px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      {activeClinicalSites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {filteredSharedDocuments.length === 0 && (
                  <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-slate-500 dark:text-slate-400">
                    No protocols or guides uploaded for this filter yet.
                  </div>
                )}
                {filteredSharedDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {doc.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {doc.category} · Uploaded {doc.uploadedDate} by {doc.uploadedBy}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {doc.downloadUrl && (
                        <a
                          href={doc.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 font-bold text-[11px] hover:underline"
                        >
                          Open File
                        </a>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#071c46] text-slate-700 dark:text-sky-300 font-bold text-[11px]">
                        {doc.audience}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: ARRT REGISTRY PREP QUIZ                                       */}
      {/* ==================================================================== */}
      {normalizedTab === 'quiz' && (
        <StudentQuizPanel
          currentUser={currentUser}
          cohort={currentUser.cohort}
          questions={quizQuestions}
          attempts={quizAttempts}
          onCompleteAttempt={(att) => onCompleteQuizAttempt?.(att)}
        />
      )}

      {/* ==================================================================== */}
      {/* TAB 5: NOTIFICATIONS (RECEIVE & REPLY ONLY; INDIVIDUAL READ/DELETE)  */}
      {/* ==================================================================== */}
      {normalizedTab === 'notifications' && (
        <PortalNotificationsPanel
          variant="desktop"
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
    </div>
  );
};
