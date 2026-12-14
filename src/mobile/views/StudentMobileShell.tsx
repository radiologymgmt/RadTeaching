import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  FolderOpen,
  Lock,
  LogOut,
  MapPin,
  Plus,
  QrCode,
  Radiation,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  ANATOMICAL_REGIONS,
  DEFAULT_VIEW_ENTRIES,
  PRACTICE_CASE_ROLES,
  RADIOLOGY_EXAMS,
  REPEAT_REASON_CATEGORIES,
} from '../../data/clinicalData';
import { SendNotificationPayload } from '../../components/PortalNotificationsPanel';
import { StudentQuizPanel } from '../../components/StudentQuizPanel';
import {
  ClinicalHourBankSummary,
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
  PracticeCaseRole,
  ProctorInAppNotification,
  ProctorProfile,
  QuizAttempt,
  QuizQuestion,
  RadiologyExam,
  RepeatReasonCategory,
  ScheduleEvent,
  SharedDocumentItem,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  StudentProfile,
  StudentStats,
  ViewTechniqueRow,
} from '../../types';
import { formatDistanceLabel, metersToFeet } from '../../utils/geofence';
import { MobileBottomSheet } from '../components/MobileBottomSheet';
import { MobileInboxView } from '../components/MobileInboxView';
import { encodeFastPassQrPayload, ScannableQrCode } from '../components/ScannableQrCode';
import { captureDocumentPhotoAsFile, isNativeMobile } from '../native/capacitorServices';

export type StudentMobileTab = 'today' | 'cases' | 'progress' | 'inbox';
type ProgressFilter = 'all' | 'verified' | 'pending' | 'needed';
type WalletDrawerSection =
  | 'menu'
  | 'quiz'
  | 'hours'
  | 'dosimetry'
  | 'wallet'
  | 'surveys'
  | 'incident'
  | 'handbooks'
  | 'jobs';

interface StudentMobileShellProps {
  currentUser: DemoUser;
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  scheduleEvents: ScheduleEvent[];
  assignment: SiteRotationAssignment | undefined;
  assignedSite: ClinicalSite | undefined;
  activeShift: ShiftAttendanceRecord | undefined;
  latestShift: ShiftAttendanceRecord | undefined;
  shifts: ShiftAttendanceRecord[];
  makeUpRequests: MakeUpShiftRequest[];
  logs: CompetencyLog[];
  practiceCases: PracticeCaseEntry[];
  dosimetryReadings: DosimetryReading[];
  onboardingCredentials: OnboardingCredential[];
  assignedSurveys: EndOfSiteSurveyAssignment[];
  sharedDocuments: SharedDocumentItem[];
  partnerJobs: PartnerJobPosting[];
  notifications: ProctorInAppNotification[];
  quizQuestions?: QuizQuestion[];
  quizAttempts?: QuizAttempt[];
  onCompleteQuizAttempt?: (attempt: QuizAttempt) => void;
  studentStats: StudentStats;
  hourBank: ClinicalHourBankSummary;
  labClearedRegions: Record<string, boolean>;
  gpsBusy: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  onCheckIn: () => Promise<void>;
  onCheckOut: (shiftId: string) => Promise<void>;
  onReportUnableToAttend: (reason: string) => void;
  onRequestMakeUpShift: (payload: {
    sourceShiftId: string;
    proposedDate: string;
    proposedSiteId: string;
    proposedShiftStart: string;
    proposedShiftEnd: string;
    reason: string;
  }) => void;
  onLogCompetency: (payload: {
    exam: RadiologyExam;
    siteId: string;
    mode: 'Live Patient' | 'Simulated';
    views: ViewTechniqueRow[];
    repeatRequired: boolean;
    repeatReason: RepeatReasonCategory | '';
    studentNotes: string;
    photoFile?: File | null;
  }) => Promise<CompetencyLog>;
  onAddPracticeCase: (payload: {
    examPerformed: string;
    region: string;
    siteName: string;
    date: string;
    studentRole: PracticeCaseRole;
    learningTakeaways: string;
  }) => void;
  onResubmitRejected: (logId: string) => void;
  onUploadVaultDocument: (file: File, meta: { title: string; category: string }) => Promise<void>;
  onSubmitSurvey: (surveyId: string, score: string, comment: string) => void;
  onSubmitIncident: (payload: {
    category: IncidentCategory;
    severity: 'Urgent' | 'High' | 'Moderate';
    siteId: string;
    description: string;
    immediateActionTaken: string;
  }) => void;
  onMarkNotificationRead: (id: string) => void;
  onReplyNotification: (id: string, body: string) => void;
  onDeleteNotification: (id: string) => void;
  onSendNotification?: (payload: SendNotificationPayload) => void;
  onSignOut?: () => void;
}

function generateFastPassToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `RAD-FAST-${suffix}`;
}

export const StudentMobileShell: React.FC<StudentMobileShellProps> = ({
  currentUser,
  students,
  proctors,
  clinicalSites,
  scheduleEvents,
  assignment,
  assignedSite,
  activeShift,
  shifts,
  makeUpRequests,
  logs,
  practiceCases,
  dosimetryReadings,
  onboardingCredentials,
  assignedSurveys,
  sharedDocuments,
  partnerJobs,
  notifications,
  quizQuestions = [],
  quizAttempts = [],
  onCompleteQuizAttempt,
  studentStats,
  hourBank,
  labClearedRegions,
  gpsBusy,
  drawerOpen,
  setDrawerOpen,
  onCheckIn,
  onCheckOut,
  onReportUnableToAttend,
  onRequestMakeUpShift,
  onLogCompetency,
  onAddPracticeCase,
  onResubmitRejected,
  onUploadVaultDocument,
  onSubmitSurvey,
  onSubmitIncident,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<StudentMobileTab>('today');
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>('all');

  // 3-Step Progressive + Log Wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [selectedRegion, setSelectedRegion] = useState<string>('Chest & Thorax');
  const [selectedExam, setSelectedExam] = useState<RadiologyExam>(RADIOLOGY_EXAMS[0]);
  const [wizardSiteId, setWizardSiteId] = useState<string>(
    activeShift?.siteId || assignedSite?.id || clinicalSites[0]?.id || 'SITE-NYU'
  );
  const [wizardMode, setWizardMode] = useState<'Live Patient' | 'Simulated'>('Live Patient');
  const [wizardViews, setWizardViews] = useState<ViewTechniqueRow[]>(DEFAULT_VIEW_ENTRIES);
  const [repeatRequired, setRepeatRequired] = useState(false);
  const [repeatReason, setRepeatReason] = useState<RepeatReasonCategory | ''>('');
  const [wizardNotes, setWizardNotes] = useState('');
  const [attested, setAttested] = useState(false);
  const [wizardPhoto, setWizardPhoto] = useState<File | null>(null);
  const [submittingExam, setSubmittingExam] = useState(false);

  // Instant QR Fast-Pass modal after submission
  const [fastPassLog, setFastPassLog] = useState<CompetencyLog | null>(null);
  const [fastPassToken, setFastPassToken] = useState<string>(() => generateFastPassToken());

  // Absence / Make-Up / Quick Case bottom sheets
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const [absenceReason, setAbsenceReason] = useState('Medical / Illness');
  const [makeUpShiftTarget, setMakeUpShiftTarget] = useState<ShiftAttendanceRecord | null>(null);
  const [makeUpDate, setMakeUpDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [makeUpReason, setMakeUpReason] = useState('');
  const [quickCaseOpen, setQuickCaseOpen] = useState(false);
  const [qcExam, setQcExam] = useState(RADIOLOGY_EXAMS[0].name);
  const [qcRole, setQcRole] = useState<PracticeCaseRole>(PRACTICE_CASE_ROLES[0]);
  const [qcNotes, setQcNotes] = useState('');

  // Profile & Wallet drawer sub-view
  const [drawerSection, setDrawerSection] = useState<WalletDrawerSection>('menu');
  const [docSiteFilter, setDocSiteFilter] = useState<string>('ALL');
  const [uploadingVault, setUploadingVault] = useState(false);
  const [vaultDocTitle, setVaultDocTitle] = useState('');
  const [vaultDocCategory, setVaultDocCategory] = useState('BLS / ACLS Card');
  const [incCategory, setIncCategory] = useState<IncidentCategory>('Patient Fall / Safety Event');
  const [incSeverity, setIncSeverity] = useState<'Urgent' | 'High' | 'Moderate'>('High');
  const [incAction, setIncAction] = useState('');
  const [incDesc, setIncDesc] = useState('');

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (n) => !n.deletedByUserIds?.[currentUser.id] && !n.readByUserIds?.[currentUser.id] && n.unread
      ).length,
    [notifications, currentUser.id]
  );

  const flaggedShifts = useMemo(
    () => shifts.filter((s) => s.flags.length > 0 || s.status === 'Missed'),
    [shifts]
  );

  const openWizardForExam = (exam?: RadiologyExam) => {
    const target = exam || RADIOLOGY_EXAMS[0];
    setSelectedRegion(target.region);
    setSelectedExam(target);
    setWizardSiteId(activeShift?.siteId || assignedSite?.id || clinicalSites[0]?.id || 'SITE-NYU');
    setWizardMode('Live Patient');
    setWizardViews(DEFAULT_VIEW_ENTRIES.map((v) => ({ ...v })));
    setRepeatRequired(false);
    setRepeatReason('');
    setWizardNotes('');
    setAttested(false);
    setWizardPhoto(null);
    setWizardStep(exam ? 2 : 1);
    setWizardOpen(true);
  };

  const handleWizardSubmit = async () => {
    if (!attested || submittingExam) return;
    setSubmittingExam(true);
    try {
      const created = await onLogCompetency({
        exam: selectedExam,
        siteId: activeShift?.siteId || wizardSiteId,
        mode: wizardMode,
        views: wizardViews,
        repeatRequired,
        repeatReason,
        studentNotes: wizardNotes,
        photoFile: wizardPhoto,
      });
      setWizardOpen(false);
      setFastPassToken(generateFastPassToken());
      setFastPassLog(created);
    } finally {
      setSubmittingExam(false);
    }
  };

  const handleCaptureExamPhoto = async () => {
    const file = await captureDocumentPhotoAsFile('deid-critique');
    if (file) setWizardPhoto(file);
  };

  const handleVaultCameraUpload = async () => {
    setUploadingVault(true);
    try {
      const file = await captureDocumentPhotoAsFile('credential');
      if (file) {
        await onUploadVaultDocument(file, {
          title: vaultDocTitle.trim() || `${vaultDocCategory} (${new Date().toISOString().slice(0, 10)})`,
          category: vaultDocCategory,
        });
        setVaultDocTitle('');
      }
    } finally {
      setUploadingVault(false);
    }
  };

  const handleVaultFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVault(true);
    try {
      await onUploadVaultDocument(file, {
        title: vaultDocTitle.trim() || file.name,
        category: vaultDocCategory,
      });
      setVaultDocTitle('');
    } finally {
      setUploadingVault(false);
      e.target.value = '';
    }
  };

  // Progress computation
  const mandatoryExams = useMemo(
    () => RADIOLOGY_EXAMS.filter((e) => e.type === 'Mandatory'),
    []
  );
  const verifiedExamIds = useMemo(
    () => new Set(logs.filter((l) => l.status === 'Verified').map((l) => l.procedureId)),
    [logs]
  );
  const pendingExamIds = useMemo(
    () => new Set(logs.filter((l) => l.status === 'Pending Proctor').map((l) => l.procedureId)),
    [logs]
  );
  const mandatoryPct = mandatoryExams.length
    ? Math.min(100, Math.round((studentStats.mandatoryImgCount / mandatoryExams.length) * 100))
    : 0;

  const progressList = useMemo(() => {
    if (progressFilter === 'needed') {
      return mandatoryExams
        .filter((e) => !verifiedExamIds.has(e.id))
        .map((exam) => ({ kind: 'exam' as const, exam }));
    }
    const filteredLogs = logs.filter((l) => {
      if (progressFilter === 'verified') return l.status === 'Verified';
      if (progressFilter === 'pending') return l.status === 'Pending Proctor';
      return true;
    });
    return filteredLogs.map((log) => ({ kind: 'log' as const, log }));
  }, [progressFilter, mandatoryExams, verifiedExamIds, logs]);

  const regionExams = useMemo(
    () => RADIOLOGY_EXAMS.filter((e) => e.region === selectedRegion),
    [selectedRegion]
  );

  const todaySiteEvents = useMemo(
    () => scheduleEvents.filter((ev) => ev.students.some((s) => s.id === currentUser.id)),
    [scheduleEvents, currentUser.id]
  );

  const filteredDocs = useMemo(
    () =>
      sharedDocuments.filter(
        (d) => docSiteFilter === 'ALL' || d.siteId === 'ALL' || d.siteId === docSiteFilter
      ),
    [sharedDocuments, docSiteFilter]
  );

  return (
    <div className="flex flex-col flex-1 pb-24">
      {/* PINNED TOP SHIFT STRIP */}
      <div className="sticky top-[60px] z-20 px-4 pt-3 pb-2 bg-slate-50/95 dark:bg-[#041434]/95 backdrop-blur border-b border-slate-200/80 dark:border-sky-500/20">
        {activeShift ? (
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-600 text-white shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-200 animate-pulse shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">
                  Checked In · {activeShift.siteName}
                </div>
                <div className="text-[11px] text-emerald-100 truncate">
                  In {activeShift.checkInTime} ·{' '}
                  {activeShift.checkInDistanceMeters !== null
                    ? formatDistanceLabel(activeShift.checkInDistanceMeters)
                    : 'GPS Logged'}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={gpsBusy}
              onClick={() => void onCheckOut(activeShift.id)}
              className="min-h-[40px] px-3.5 rounded-xl bg-white text-emerald-800 font-extrabold text-xs shrink-0 cursor-pointer disabled:opacity-60"
            >
              {gpsBusy ? '...' : 'Check Out'}
            </button>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                    {assignedSite?.name || 'Clinical Site'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Geofence radius:{' '}
                    {assignedSite
                      ? `${assignedSite.geofenceRadiusFeet || metersToFeet(assignedSite.geofenceRadiusMeters)} ft (${assignedSite.geofenceRadiusMeters} m)`
                      : '800 ft'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAbsenceOpen(true)}
                className="min-h-[40px] px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold cursor-pointer shrink-0"
              >
                Unable
              </button>
            </div>
            <button
              type="button"
              disabled={gpsBusy}
              onClick={() => void onCheckIn()}
              className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 dark:from-sky-400 dark:to-blue-500 text-white dark:text-[#041434] font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <MapPin className="w-4 h-4" />
              <span>{gpsBusy ? 'Acquiring Hospital GPS...' : 'GPS Check-In at Site'}</span>
            </button>
          </div>
        )}
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 px-4 pt-4 space-y-4">
        {activeTab === 'today' && (
          <>
            <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Today&apos;s Rotation
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {new Date().toISOString().slice(0, 10)}
                </span>
              </div>
              <div className="text-base font-extrabold text-slate-900 dark:text-white">
                {assignedSite?.name || 'No Active Rotation Assigned'}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {assignment
                  ? `${assignment.shiftStart} – ${assignment.shiftEnd} · Proctor: ${assignment.proctorName}`
                  : `Assigned Proctor: ${proctors[0]?.name || 'Pending assignment'}`}
              </div>
              {todaySiteEvents.length > 0 && (
                <div className="pt-2 space-y-1.5 border-t border-slate-100 dark:border-sky-500/15">
                  {todaySiteEvents.slice(0, 3).map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200"
                    >
                      <span className="font-semibold">
                        {ev.dayLabel} · {ev.siteCode}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{ev.shiftTime}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {flaggedShifts.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/35 space-y-3">
                <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-extrabold text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Flagged Shift — Make-Up Needed</span>
                </div>
                {flaggedShifts.slice(0, 2).map((sh) => (
                  <div
                    key={sh.id}
                    className="p-3 rounded-xl bg-white/90 dark:bg-[#041434] border border-amber-200 dark:border-amber-500/25 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {sh.date} · {sh.siteName}
                      </div>
                      <div className="text-[11px] text-amber-700 dark:text-amber-300">
                        {sh.flags.join(', ') || sh.status}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMakeUpShiftTarget(sh);
                        setMakeUpReason('');
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-amber-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Request
                    </button>
                  </div>
                ))}
              </div>
            )}

            {makeUpRequests.length > 0 && (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Make-Up Shift Requests
                </div>
                {makeUpRequests.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs py-1">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {m.proposedDate} · {m.proposedSiteName}
                    </span>
                    <span className="px-2.5 py-1 rounded-full font-bold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300">
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => openWizardForExam()}
              className="w-full min-h-[54px] px-4 rounded-2xl bg-white dark:bg-[#071c46] border border-sky-300 dark:border-sky-400/40 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-500/20 flex items-center justify-center text-sky-700 dark:text-sky-300">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Log Exam &amp; Show QR Fast-Pass
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    3-step bedside wizard · works offline
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          </>
        )}

        {activeTab === 'cases' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Competencies &amp; Cases
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {logs.length} competencies · {practiceCases.length} quick practice cases
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickCaseOpen(true)}
                className="min-h-[48px] px-3.5 rounded-2xl bg-slate-100 dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/30 text-xs font-bold text-slate-800 dark:text-sky-300 cursor-pointer"
              >
                + Quick Case
              </button>
            </div>

            {logs.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center space-y-2">
                <Stethoscope className="w-8 h-8 text-slate-400 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  No Competency Logs Yet
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tap the center <strong>+ Log</strong> button to document your first exam.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {log.procedureName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {log.datePerformed} · {log.siteName} · {log.mode}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                          log.status === 'Verified'
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                            : log.status === 'Rejected'
                            ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {log.status === 'Pending Proctor' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFastPassToken(generateFastPassToken());
                            setFastPassLog(log);
                          }}
                          className="min-h-[44px] px-3.5 rounded-xl bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Show QR Fast-Pass</span>
                        </button>
                      )}
                      {log.status === 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => onResubmitRejected(log.id)}
                          className="min-h-[44px] px-3.5 rounded-xl bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Resubmit</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {practiceCases.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Quick Practice Cases
                </div>
                {practiceCases.map((pc) => (
                  <div
                    key={pc.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20"
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {pc.examPerformed}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {pc.date} · {pc.studentRole}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-4">
            {/* Mandatory Completion Ring */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 flex items-center gap-5">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={201}
                    strokeDashoffset={201 - (201 * mandatoryPct) / 100}
                    strokeLinecap="round"
                    className="text-sky-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900 dark:text-white">
                  {mandatoryPct}%
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Mandatory ARRT Progress
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {studentStats.mandatoryImgCount} / {mandatoryExams.length} verified ·{' '}
                  {studentStats.pendingCount} pending · {studentStats.simCount}/10 simulated
                </div>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'verified', label: 'Verified' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'needed', label: 'Needed' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setProgressFilter(f.id)}
                  className={`min-h-[48px] rounded-xl text-xs font-bold border cursor-pointer ${
                    progressFilter === f.id
                      ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434]'
                      : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {progressList.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center text-xs text-slate-500 dark:text-slate-400">
                  No items in this filter.
                </div>
              ) : (
                progressList.map((item) =>
                  item.kind === 'exam' ? (
                    <div
                      key={item.exam.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              labClearedRegions[item.exam.region] ? 'bg-emerald-500' : 'bg-amber-400'
                            }`}
                          />
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.exam.name}
                          </div>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.exam.region} ·{' '}
                          {pendingExamIds.has(item.exam.id)
                            ? 'Pending Proctor'
                            : labClearedRegions[item.exam.region]
                            ? 'Lab Cleared'
                            : 'Practice Only'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openWizardForExam(item.exam)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold shrink-0 cursor-pointer"
                      >
                        Log
                      </button>
                    </div>
                  ) : (
                    <div
                      key={item.log.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {item.log.procedureName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {item.log.datePerformed} · {item.log.region}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-sky-700 dark:text-sky-300 shrink-0">
                        {item.log.status}
                      </span>
                    </div>
                  )
                )
              )}
            </div>
          </div>
        )}

        {activeTab === 'inbox' && (
          <MobileInboxView
            role="Student"
            currentUserId={currentUser.id}
            notifications={notifications}
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            onMarkRead={onMarkNotificationRead}
            onReply={onReplyNotification}
            onDelete={onDeleteNotification}
          />
        )}
      </main>

      {/* 4 BOTTOM TABS + CENTER + LOG FAB */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#041434]/95 backdrop-blur border-t border-slate-200 dark:border-sky-500/25 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto grid grid-cols-5 items-center px-2 py-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'today'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[11px]">Today</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cases')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'cases'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <FileCheck2 className="w-5 h-5" />
            <span className="text-[11px]">Cases</span>
          </button>

          <div className="flex justify-center -mt-6">
            <button
              type="button"
              onClick={() => openWizardForExam()}
              aria-label="Log Competency"
              className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-lg shadow-sky-500/35 border-4 border-white dark:border-[#041434] flex flex-col items-center justify-center cursor-pointer active:scale-95 transition"
            >
              <Plus className="w-6 h-6" />
              <span className="text-[10px] font-extrabold leading-none">Log</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'progress'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span className="text-[11px]">Progress</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inbox')}
            className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'inbox'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="text-[11px]">Inbox</span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* 3-STEP PROGRESSIVE + LOG WIZARD SHEET */}
      <MobileBottomSheet
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title={`Log Competency · Step ${wizardStep} of 3`}
        subtitle={
          wizardStep === 1
            ? 'Select anatomical region & exam'
            : wizardStep === 2
            ? selectedExam.name
            : 'Attest & generate QR Fast-Pass'
        }
        footer={
          <div className="flex items-center gap-2.5">
            {wizardStep > 1 && (
              <button
                type="button"
                onClick={() => setWizardStep((s) => (s === 3 ? 2 : 1))}
                className="min-h-[50px] px-5 rounded-2xl bg-slate-100 dark:bg-[#071c46] text-slate-700 dark:text-slate-200 font-bold text-sm cursor-pointer"
              >
                Back
              </button>
            )}
            {wizardStep < 3 ? (
              <button
                type="button"
                onClick={() => setWizardStep((s) => (s === 1 ? 2 : 3))}
                className="flex-1 min-h-[50px] rounded-2xl bg-sky-600 dark:bg-sky-400 text-white dark:text-[#041434] font-extrabold text-sm cursor-pointer"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                disabled={!attested || submittingExam}
                onClick={() => void handleWizardSubmit()}
                className="flex-1 min-h-[50px] rounded-2xl bg-gradient-to-r from-sky-600 to-blue-700 disabled:opacity-50 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>{submittingExam ? 'Saving...' : 'Submit & Show QR Fast-Pass'}</span>
              </button>
            )}
          </div>
        }
      >
        {wizardStep === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {ANATOMICAL_REGIONS.filter((r) => r !== 'ALL').map((reg) => {
                const cleared = Boolean(labClearedRegions[reg]);
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => {
                      setSelectedRegion(reg);
                      const first = RADIOLOGY_EXAMS.find((e) => e.region === reg);
                      if (first) setSelectedExam(first);
                    }}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                      selectedRegion === reg
                        ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434]'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/25'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${cleared ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    />
                    <span>{reg}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Lab Cleared
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Practice Only
              </span>
            </div>

            <div className="space-y-2">
              {regionExams.map((exam) => {
                const active = selectedExam.id === exam.id;
                return (
                  <button
                    key={exam.id}
                    type="button"
                    onClick={() => {
                      setSelectedExam(exam);
                      setWizardStep(2);
                    }}
                    className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-500'
                        : 'bg-white dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {exam.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {exam.type} {exam.simEligible ? '· Sim Eligible' : '· Live Patient'}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {wizardStep === 2 && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-sky-300">
                <span>Clinical Site</span>
                {activeShift && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <Lock className="w-3 h-3" /> Auto-Locked (Checked In)
                  </span>
                )}
              </div>
              <select
                disabled={Boolean(activeShift)}
                value={activeShift?.siteId || wizardSiteId}
                onChange={(e) => setWizardSiteId(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-sm disabled:opacity-75"
              >
                {clinicalSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['Live Patient', 'Simulated'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={m === 'Simulated' && !selectedExam.simEligible}
                  onClick={() => setWizardMode(m)}
                  className={`min-h-[48px] rounded-xl text-xs font-bold border cursor-pointer disabled:opacity-40 ${
                    wizardMode === m
                      ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434]'
                      : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/25'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 dark:text-sky-300">
                Pre-Filled Projections &amp; Technique (Edit Exceptions Only)
              </div>
              {wizardViews.map((vw, idx) => (
                <div
                  key={vw.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 grid grid-cols-12 gap-2"
                >
                  <input
                    type="text"
                    value={vw.viewName}
                    onChange={(e) => {
                      const next = [...wizardViews];
                      next[idx] = { ...vw, viewName: e.target.value };
                      setWizardViews(next);
                    }}
                    className="col-span-6 min-h-[44px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={vw.kvp}
                    aria-label="kVp"
                    placeholder="kVp"
                    onChange={(e) => {
                      const next = [...wizardViews];
                      next[idx] = { ...vw, kvp: e.target.value };
                      setWizardViews(next);
                    }}
                    className="col-span-3 min-h-[44px] px-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-xs text-center font-mono"
                  />
                  <input
                    type="text"
                    value={vw.mas}
                    aria-label="mAs"
                    placeholder="mAs"
                    onChange={(e) => {
                      const next = [...wizardViews];
                      next[idx] = { ...vw, mas: e.target.value };
                      setWizardViews(next);
                    }}
                    className="col-span-3 min-h-[44px] px-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-xs text-center font-mono"
                  />
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={() => void handleCaptureExamPhoto()}
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-100 dark:bg-[#041434] border border-dashed border-slate-300 dark:border-sky-500/35 text-xs font-bold text-slate-700 dark:text-sky-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>
                  {wizardPhoto
                    ? `Attached: ${wizardPhoto.name}`
                    : isNativeMobile()
                    ? 'Capture De-Identified Critique Image (No PHI)'
                    : 'Camera Upload Available on Android Device'}
                </span>
              </button>
            </div>
          </div>
        )}

        {wizardStep === 3 && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Repeat Exposure Required?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRepeatRequired((r) => !r);
                    if (repeatRequired) setRepeatReason('');
                  }}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer ${
                    repeatRequired
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-200 dark:bg-[#071c46] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {repeatRequired ? 'Yes — Repeat Logged' : 'No Repeat'}
                </button>
              </div>
              {repeatRequired && (
                <select
                  value={repeatReason}
                  onChange={(e) => setRepeatReason(e.target.value as RepeatReasonCategory)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-amber-400 text-sm"
                >
                  <option value="">Select Repeat Reason...</option>
                  {REPEAT_REASON_CATEGORIES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Clinical Notes (Strictly No PHI)
              </label>
              <textarea
                rows={2}
                value={wizardNotes}
                onChange={(e) => setWizardNotes(e.target.value)}
                placeholder="Collimation, shielding, positioning notes..."
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setAttested((a) => !a)}
              className={`w-full min-h-[60px] p-4 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer ${
                attested
                  ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500'
                  : 'bg-slate-50 dark:bg-[#041434] border-slate-300 dark:border-sky-500/30'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  attested ? 'bg-emerald-600 text-white' : 'border-2 border-slate-400'
                }`}
              >
                {attested && <CheckCircle2 className="w-5 h-5" />}
              </div>
              <div className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                <strong>Thumb-Signature Attestation:</strong> I confirm I performed this exam under supervision with zero patient PHI entered.
              </div>
            </button>
          </div>
        )}
      </MobileBottomSheet>

      {/* INSTANT SCANNABLE QR FAST-PASS SHEET */}
      <MobileBottomSheet
        isOpen={Boolean(fastPassLog)}
        onClose={() => setFastPassLog(null)}
        title="Bedside QR Fast-Pass"
        subtitle={fastPassLog ? `${fastPassLog.id} · ${fastPassLog.procedureName}` : undefined}
        footer={
          <button
            type="button"
            onClick={() => setFastPassLog(null)}
            className="w-full min-h-[50px] rounded-2xl bg-sky-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Done
          </button>
        }
      >
        {fastPassLog && (
          <div className="flex flex-col items-center text-center space-y-4 py-2">
            <ScannableQrCode
              size={210}
              value={encodeFastPassQrPayload({
                v: 1,
                logId: fastPassLog.id,
                token: fastPassToken,
                studentId: currentUser.id,
              })}
              label={`Fast-Pass QR for ${fastPassLog.id}`}
            />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Fast-Pass Token
              </div>
              <div className="text-2xl font-mono font-extrabold text-sky-700 dark:text-sky-300 mt-0.5">
                {fastPassToken}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-xs">
                Show this QR code to your co-present Proctor. Their <strong>Scan QR</strong> button will open a 1-tap Biometric/PIN sign-off sheet.
              </p>
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* UNABLE TO ATTEND SHEET */}
      <MobileBottomSheet
        isOpen={absenceOpen}
        onClose={() => setAbsenceOpen(false)}
        title="Report Unable to Attend"
        subtitle="Logs absence and alerts your Clinical Coordinator"
        footer={
          <button
            type="button"
            onClick={() => {
              onReportUnableToAttend(absenceReason);
              setAbsenceOpen(false);
            }}
            className="w-full min-h-[50px] rounded-2xl bg-rose-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Submit Absence Notice
          </button>
        }
      >
        <div className="space-y-2">
          {['Medical / Illness', 'Family Emergency', 'Transit / Weather Delay', 'Other Excused'].map(
            (r) => (
              <button
                key={r}
                type="button"
                onClick={() => setAbsenceReason(r)}
                className={`w-full min-h-[48px] px-4 rounded-xl border text-left text-sm font-semibold cursor-pointer ${
                  absenceReason === r
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200'
                    : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                }`}
              >
                {r}
              </button>
            )
          )}
        </div>
      </MobileBottomSheet>

      {/* MAKE-UP SHIFT SHEET */}
      <MobileBottomSheet
        isOpen={Boolean(makeUpShiftTarget)}
        onClose={() => setMakeUpShiftTarget(null)}
        title="Request Make-Up Shift"
        subtitle={makeUpShiftTarget ? `For shift on ${makeUpShiftTarget.date}` : undefined}
        footer={
          <button
            type="button"
            onClick={() => {
              if (!makeUpShiftTarget) return;
              onRequestMakeUpShift({
                sourceShiftId: makeUpShiftTarget.id,
                proposedDate: makeUpDate,
                proposedSiteId: assignedSite?.id || clinicalSites[0]?.id || 'SITE-NYU',
                proposedShiftStart: '08:00',
                proposedShiftEnd: '16:00',
                reason: makeUpReason.trim() || 'Clinical make-up hours request',
              });
              setMakeUpShiftTarget(null);
            }}
            className="w-full min-h-[50px] rounded-2xl bg-amber-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Submit Make-Up Request
          </button>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold mb-1.5">Proposed Make-Up Date</label>
            <input
              type="date"
              value={makeUpDate}
              onChange={(e) => setMakeUpDate(e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Reason / Notes</label>
            <textarea
              rows={3}
              value={makeUpReason}
              onChange={(e) => setMakeUpReason(e.target.value)}
              placeholder="Explain missed shift or early departure..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
            />
          </div>
        </div>
      </MobileBottomSheet>

      {/* QUICK PRACTICE CASE SHEET */}
      <MobileBottomSheet
        isOpen={quickCaseOpen}
        onClose={() => setQuickCaseOpen(false)}
        title="Log Quick Practice Case"
        subtitle="Non-competency clinical learning case"
        footer={
          <button
            type="button"
            onClick={() => {
              onAddPracticeCase({
                examPerformed: qcExam,
                region: RADIOLOGY_EXAMS.find((e) => e.name === qcExam)?.region || 'Chest & Thorax',
                siteName: activeShift?.siteName || assignedSite?.name || 'Clinical Site',
                date: new Date().toISOString().slice(0, 10),
                studentRole: qcRole,
                learningTakeaways: qcNotes.trim() || 'Observed clinical positioning workflow.',
              });
              setQcNotes('');
              setQuickCaseOpen(false);
            }}
            className="w-full min-h-[50px] rounded-2xl bg-sky-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Save Practice Case
          </button>
        }
      >
        <div className="space-y-3">
          <select
            value={qcExam}
            onChange={(e) => setQcExam(e.target.value)}
            className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
          >
            {RADIOLOGY_EXAMS.map((e) => (
              <option key={e.id} value={e.name}>
                {e.name}
              </option>
            ))}
          </select>
          <select
            value={qcRole}
            onChange={(e) => setQcRole(e.target.value as PracticeCaseRole)}
            className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
          >
            {PRACTICE_CASE_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <textarea
            rows={3}
            value={qcNotes}
            onChange={(e) => setQcNotes(e.target.value)}
            placeholder="Key clinical learning takeaways (No PHI)..."
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
          />
        </div>
      </MobileBottomSheet>

      {/* TOP-RIGHT PROFILE & WALLET SLIDE-OVER DRAWER */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex justify-end"
          onClick={() => {
            setDrawerOpen(false);
            setDrawerSection('menu');
          }}
        >
          <div
            className="w-full max-w-sm h-full bg-white dark:bg-[#071c46] border-l border-slate-200 dark:border-sky-500/25 flex flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-500/20 flex items-center justify-center text-sky-700 dark:text-sky-300 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {currentUser.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setDrawerSection('menu');
                }}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {drawerSection !== 'menu' && (
                <button
                  type="button"
                  onClick={() => setDrawerSection('menu')}
                  className="min-h-[44px] px-3 rounded-xl bg-slate-100 dark:bg-[#041434] text-xs font-bold text-sky-700 dark:text-sky-300 cursor-pointer"
                >
                  ← All Profile &amp; Wallet Tools
                </button>
              )}

              {drawerSection === 'menu' && (
                <div className="space-y-2">
                  {(
                    [
                      { key: 'quiz', label: 'ARRT Registry Prep Quiz', sub: `${quizQuestions.filter((q) => q.active !== false).length} questions · Practice & Mock`, icon: BookOpen },
                      { key: 'hours', label: 'Clinical Hour Bank', sub: `${hourBank.verifiedHours.toFixed(1)} / ${hourBank.requiredSemesterHours} hrs`, icon: Clock },
                      { key: 'dosimetry', label: 'Radiation Dosimetry', sub: `${dosimetryReadings.length} badge readings`, icon: Radiation },
                      { key: 'wallet', label: 'Onboarding & BLS Wallet', sub: 'Upload cards/PDFs to Cloud Vault', icon: Award },
                      { key: 'surveys', label: 'End-of-Site Surveys', sub: `${assignedSurveys.filter((s) => !s.completed).length} pending`, icon: BookOpen },
                      { key: 'incident', label: 'Confidential Incident Report', sub: 'Needle-stick, fall, or exposure', icon: ShieldAlert },
                      { key: 'handbooks', label: 'Handbooks & Site Protocols', sub: `${sharedDocuments.length} documents`, icon: FolderOpen },
                      { key: 'jobs', label: 'Partner Job Board', sub: `${partnerJobs.length} postings`, icon: Briefcase },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setDrawerSection(item.key)}
                        className="w-full min-h-[56px] px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
                          <div className="text-left min-w-0">
                            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {item.sub}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        setDrawerSection('menu');
                        onSignOut();
                      }}
                      className="w-full min-h-[52px] mt-3 px-4 py-3 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              )}

              {drawerSection === 'quiz' && (
                <StudentQuizPanel
                  currentUser={currentUser}
                  cohort={currentUser.cohort}
                  questions={quizQuestions}
                  attempts={quizAttempts}
                  onCompleteAttempt={(att) => onCompleteQuizAttempt?.(att)}
                  compact
                />
              )}

              {drawerSection === 'hours' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#041434] space-y-2 text-sm">
                  <div className="font-extrabold">Clinical Hour Bank</div>
                  <div>Verified Net Hours: <strong>{hourBank.verifiedHours.toFixed(1)}</strong></div>
                  <div>Required Semester Hours: <strong>{hourBank.requiredSemesterHours}</strong></div>
                  <div>Deficit Hours: <strong>{hourBank.deficitHours.toFixed(1)}</strong></div>
                  <div>Meal Break Deductions: <strong>{hourBank.totalMealDeductionHours.toFixed(1)} hrs</strong></div>
                </div>
              )}

              {drawerSection === 'dosimetry' && (
                <div className="space-y-2">
                  {dosimetryReadings.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">No dosimetry badge readings logged yet.</p>
                  ) : (
                    dosimetryReadings.map((d) => (
                      <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] text-xs space-y-1">
                        <div className="font-bold">{d.quarter} · Badge {d.badgeSerial}</div>
                        <div>Deep: {d.deepMrem} mrem · Lens: {d.lensMrem} mrem</div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {drawerSection === 'wallet' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      Upload to Cloud Storage Vault (Max 25 MB)
                    </div>
                    <input
                      type="text"
                      value={vaultDocTitle}
                      onChange={(e) => setVaultDocTitle(e.target.value)}
                      placeholder="Document title (e.g., AHA BLS Card 2027)"
                      className="w-full min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-sm"
                    />
                    <select
                      value={vaultDocCategory}
                      onChange={(e) => setVaultDocCategory(e.target.value)}
                      className="w-full min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-sm"
                    >
                      <option value="BLS / ACLS Card">BLS / ACLS Card</option>
                      <option value="Immunization / TB">Immunization / TB PDF</option>
                      <option value="Background / Safety">Background / Site Safety</option>
                    </select>
                    <button
                      type="button"
                      disabled={uploadingVault}
                      onClick={() => void handleVaultCameraUpload()}
                      className="w-full min-h-[48px] rounded-xl bg-sky-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{uploadingVault ? 'Uploading...' : 'Take Photo / Gallery (Camera)'}</span>
                    </button>
                    <label className="w-full min-h-[48px] rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Choose PDF / Image File</span>
                      <input
                        type="file"
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => void handleVaultFileInput(e)}
                      />
                    </label>
                  </div>
                  {onboardingCredentials.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] text-xs">
                      <div className="font-bold">{c.title}</div>
                      <div className="text-slate-500">Expires {c.expirationDate}</div>
                    </div>
                  ))}
                </div>
              )}

              {drawerSection === 'surveys' && (
                <div className="space-y-2.5">
                  {assignedSurveys.length === 0 ? (
                    <p className="text-xs text-slate-500">No end-of-site surveys assigned.</p>
                  ) : (
                    assignedSurveys.map((sv) => (
                      <div key={sv.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] space-y-2 text-xs">
                        <div className="font-bold">{sv.siteName}</div>
                        {sv.completed ? (
                          <div className="text-emerald-600 font-semibold">Completed</div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSubmitSurvey(sv.id, '5 - Exceptional', 'Submitted from mobile')}
                            className="min-h-[44px] px-3 rounded-xl bg-sky-600 text-white font-bold cursor-pointer"
                          >
                            Submit 5/5 Quick Rating
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {drawerSection === 'incident' && (
                <div className="space-y-3">
                  <select
                    value={incCategory}
                    onChange={(e) => setIncCategory(e.target.value as IncidentCategory)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
                  >
                    <option value="Patient Fall / Safety Event">Patient Fall / Safety Event</option>
                    <option value="Accidental Radiation Overexposure">Accidental Radiation Overexposure</option>
                    <option value="Needle-Stick / Bodily Fluid Exposure">Needle-Stick / Bodily Fluid Exposure</option>
                    <option value="Contrast Reaction">Contrast Reaction</option>
                  </select>
                  <select
                    value={incSeverity}
                    onChange={(e) => setIncSeverity(e.target.value as 'Urgent' | 'High' | 'Moderate')}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Moderate">Moderate</option>
                  </select>
                  <textarea
                    rows={2}
                    value={incAction}
                    onChange={(e) => setIncAction(e.target.value)}
                    placeholder="Immediate action taken..."
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={incDesc}
                    onChange={(e) => setIncDesc(e.target.value)}
                    placeholder="Confidential incident description (No PHI)..."
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!incDesc.trim()) return;
                      onSubmitIncident({
                        category: incCategory,
                        severity: incSeverity,
                        siteId: activeShift?.siteId || assignedSite?.id || 'SITE-NYU',
                        description: incDesc.trim(),
                        immediateActionTaken: incAction.trim() || 'Notified supervising technologist.',
                      });
                      setIncAction('');
                      setIncDesc('');
                      setDrawerSection('menu');
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-rose-600 text-white font-extrabold text-sm cursor-pointer"
                  >
                    Submit Confidential Report
                  </button>
                </div>
              )}

              {drawerSection === 'handbooks' && (
                <div className="space-y-3">
                  <select
                    value={docSiteFilter}
                    onChange={(e) => setDocSiteFilter(e.target.value)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
                  >
                    <option value="ALL">All Sites &amp; Handbooks</option>
                    {clinicalSites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} · {s.name}
                      </option>
                    ))}
                  </select>
                  {filteredDocs.length === 0 ? (
                    <p className="text-xs text-slate-500">No shared handbooks or protocols yet.</p>
                  ) : (
                    filteredDocs.map((d) => (
                      <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] text-xs space-y-1">
                        <div className="font-bold">{d.name}</div>
                        <div className="text-slate-500">{d.category} · {d.audience}</div>
                        {d.downloadUrl && (
                          <a
                            href={d.downloadUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sky-600 dark:text-sky-400 font-bold underline"
                          >
                            Open Document
                          </a>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {drawerSection === 'jobs' && (
                <div className="space-y-2.5">
                  {partnerJobs.length === 0 ? (
                    <p className="text-xs text-slate-500">No partner job postings currently listed.</p>
                  ) : (
                    partnerJobs.map((j) => (
                      <div key={j.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] text-xs space-y-1">
                        <div className="font-bold">{j.title}</div>
                        <div className="text-slate-500">{j.siteName} · {j.shift}</div>
                        <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {j.compensationRange}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
