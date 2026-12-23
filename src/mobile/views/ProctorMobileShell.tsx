import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Fingerprint,
  KeyRound,
  QrCode,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { LEAD_PROCTOR_FASTPASS_PIN } from '../../data/clinicalData';
import { SendNotificationPayload } from '../../components/PortalNotificationsPanel';
import {
  ClinicalSite,
  CompetencyLog,
  DemoUser,
  ProctorInAppNotification,
  ProctorProfile,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  ShiftAttendanceRecord,
  StudentProfile,
} from '../../types';
import { isCleanOnTimeShiftForBatch } from '../../utils/geofence';
import { MobileBottomSheet } from '../components/MobileBottomSheet';
import { MobileInboxView } from '../components/MobileInboxView';
import { parseFastPassQrPayload } from '../components/ScannableQrCode';
import {
  isNativeMobile,
  scanFastPassQrCode,
  verifyProctorBiometric,
} from '../native/capacitorServices';

export type ProctorMobileTab = 'verify' | 'shifts' | 'site' | 'inbox';

interface ProctorMobileShellProps {
  currentUser: DemoUser;
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  scheduleEvents: ScheduleEvent[];
  pendingLogs: CompetencyLog[];
  allLogs: CompetencyLog[];
  attendanceRecords: ShiftAttendanceRecord[];
  scheduledEvalAlerts: ScheduledEvaluationAlert[];
  notifications: ProctorInAppNotification[];
  onAcknowledgeEvalAlert: (alertId: string) => void;
  onApproveOrReturnLog: (payload: {
    logId: string;
    decision: 'Verified' | 'Rejected';
    notes: string;
    token?: string;
    viaBiometric?: boolean;
  }) => void;
  onVerifyShift: (recordId: string) => void;
  onBatchVerifyCleanShifts: (recordIds: string[]) => void;
  onMarkNotificationRead: (id: string) => void;
  onReplyNotification: (id: string, body: string) => void;
  onDeleteNotification: (id: string) => void;
  onSendIndividualNotification: (payload: SendNotificationPayload) => void;
  onToast: (msg: string, tone?: 'info' | 'error') => void;
}

export const ProctorMobileShell: React.FC<ProctorMobileShellProps> = ({
  currentUser,
  students,
  proctors,
  clinicalSites,
  scheduleEvents,
  pendingLogs,
  allLogs,
  attendanceRecords,
  scheduledEvalAlerts,
  notifications,
  onAcknowledgeEvalAlert,
  onApproveOrReturnLog,
  onVerifyShift,
  onBatchVerifyCleanShifts,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSendIndividualNotification,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<ProctorMobileTab>('verify');
  const [reviewLog, setReviewLog] = useState<CompetencyLog | null>(null);
  const [scannedToken, setScannedToken] = useState<string>('');
  const [reviewNotes, setReviewNotes] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [manualQrOpen, setManualQrOpen] = useState(false);
  const [manualQrCode, setManualQrCode] = useState('');

  const proctorProfile = useMemo(
    () =>
      currentUser.assignedSiteCode === 'ALL'
        ? undefined
        : proctors.find((p) => p.id === currentUser.id) || proctors[0],
    [proctors, currentUser.id, currentUser.assignedSiteCode]
  );

  const assignedSiteIds = useMemo(() => {
    if (currentUser.assignedSiteCode === 'ALL') {
      return new Set(clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT').map((s) => s.id));
    }
    if (proctorProfile?.assignedSiteIds && proctorProfile.assignedSiteIds.length > 0) {
      return new Set(proctorProfile.assignedSiteIds);
    }
    if (proctorProfile?.assignedSiteId) return new Set([proctorProfile.assignedSiteId]);
    return new Set(clinicalSites[0] ? [clinicalSites[0].id] : []);
  }, [proctorProfile, clinicalSites, currentUser.assignedSiteCode]);

  const assignedSiteSchedule = useMemo(
    () => scheduleEvents.filter((ev) => assignedSiteIds.has(ev.siteId)),
    [scheduleEvents, assignedSiteIds]
  );

  const activeEvalAlerts = useMemo(
    () =>
      scheduledEvalAlerts.filter(
        (a) => a.active && !a.acknowledgedByProctorIds.includes(currentUser.id)
      ),
    [scheduledEvalAlerts, currentUser.id]
  );

  const cleanShiftIds = useMemo(
    () =>
      attendanceRecords
        .filter((r) => isCleanOnTimeShiftForBatch(r))
        .map((r) => r.id),
    [attendanceRecords]
  );

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (n) => !n.deletedByUserIds?.[currentUser.id] && !n.readByUserIds?.[currentUser.id] && n.unread
      ).length,
    [notifications, currentUser.id]
  );

  const openReviewSheet = (log: CompetencyLog, token = '') => {
    setReviewLog(log);
    setScannedToken(token);
    setReviewNotes('');
    setPinInput('');
    setPinError('');
  };

  const handleOpenQrScanner = async () => {
    if (!isNativeMobile()) {
      setManualQrCode('');
      setManualQrOpen(true);
      return;
    }

    try {
      const raw = await scanFastPassQrCode();
      if (!raw) return;
      const parsed = parseFastPassQrPayload(raw);
      if (!parsed) {
        onToast('Unrecognized QR code. Expected a RadTeaching Fast-Pass QR.', 'error');
        return;
      }
      const match =
        (parsed.logId && allLogs.find((l) => l.id === parsed.logId)) ||
        pendingLogs[0];
      if (!match) {
        onToast('No pending competency found for this QR code.', 'error');
        return;
      }
      openReviewSheet(match, parsed.token);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to launch barcode scanner.', 'error');
      setManualQrOpen(true);
    }
  };

  const handleManualQrLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFastPassQrPayload(manualQrCode);
    const match =
      (parsed?.logId && allLogs.find((l) => l.id === parsed.logId)) ||
      pendingLogs[0];
    if (!match) {
      onToast('No pending competency awaiting sign-off.', 'error');
      return;
    }
    setManualQrOpen(false);
    openReviewSheet(match, parsed?.token || manualQrCode.trim() || 'FASTPASS-MANUAL');
  };

  const handleBiometricApprove = async () => {
    if (!reviewLog) return;
    const res = await verifyProctorBiometric(
      `Approve ${reviewLog.procedureName} for ${reviewLog.studentName}`
    );
    if (res.verified) {
      onApproveOrReturnLog({
        logId: reviewLog.id,
        decision: 'Verified',
        notes: reviewNotes.trim() || 'Verified bedside via Biometric QR Fast-Pass.',
        token: scannedToken || 'BIOMETRIC-PASS',
        viaBiometric: true,
      });
      setReviewLog(null);
      return;
    }
    setPinError('Biometric prompt cancelled or unavailable — enter your 4-digit Proctor PIN below.');
  };

  const handlePinDecision = (decision: 'Verified' | 'Rejected') => {
    if (!reviewLog) return;
    if (decision === 'Verified' && pinInput.trim() !== LEAD_PROCTOR_FASTPASS_PIN) {
      setPinError('Enter valid 4-digit Proctor PIN (or use Biometric Sign-Off).');
      return;
    }
    onApproveOrReturnLog({
      logId: reviewLog.id,
      decision,
      notes:
        reviewNotes.trim() ||
        (decision === 'Verified'
          ? 'Verified bedside via Proctor PIN attestation.'
          : 'Returned for student revision.'),
      token: scannedToken || undefined,
      viaBiometric: false,
    });
    setReviewLog(null);
  };

  return (
    <div className="flex flex-col flex-1 pb-24">
      <main className="flex-1 px-4 pt-4 space-y-4">
        {activeTab === 'verify' && (
          <div className="space-y-3.5">
            {activeEvalAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-extrabold text-amber-950 dark:text-amber-200">
                      {alert.title}
                    </div>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                      {alert.startDate} – {alert.endDate} · {alert.instructions}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAcknowledgeEvalAlert(alert.id)}
                  className="w-full min-h-[44px] rounded-xl bg-amber-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  Acknowledge Evaluation Window
                </button>
              </div>
            ))}

            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Pending Competencies ({pendingLogs.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap any exam or press <strong>Scan QR</strong> for instant bedside sign-off
              </p>
            </div>

            {pendingLogs.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center space-y-2">
                <ShieldCheck className="w-9 h-9 text-emerald-500 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  All Assigned Competencies Verified
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  New student submissions from your assigned site appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingLogs.map((log) => (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => openReviewSheet(log)}
                    className="w-full p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-left space-y-1.5 cursor-pointer active:scale-[0.99] transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
                        {log.studentName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {log.datePerformed}
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {log.procedureName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {log.siteName} · {log.mode}
                      {log.repeatRequired ? ` · Repeat (${log.repeatReason || 'Logged'})` : ''}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'shifts' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Shift Attendance Sign-Off
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cleanShiftIds.length} clean geofenced shift(s) ready for batch verify
                </p>
              </div>
            </div>

            {cleanShiftIds.length > 0 && (
              <button
                type="button"
                onClick={() => onBatchVerifyCleanShifts(cleanShiftIds)}
                className="w-full min-h-[52px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Batch Verify Clean Shifts ({cleanShiftIds.length})</span>
              </button>
            )}

            {attendanceRecords.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center text-xs text-slate-500 dark:text-slate-400">
                No shift attendance records for your assigned students yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {attendanceRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {rec.studentName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {rec.date} ({rec.dayOfWeek}) · In {rec.checkInTime || '--'} / Out{' '}
                          {rec.checkOutTime || '--'}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                          rec.proctorVerified
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                            : rec.flags.length > 0 || rec.status === 'Missed'
                            ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300'
                            : 'bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300'
                        }`}
                      >
                        {rec.proctorVerified ? 'Verified' : rec.gpsStatus}
                      </span>
                    </div>

                    {rec.flags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {rec.flags.map((flag) => (
                          <span
                            key={flag}
                            className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold text-rose-700 dark:text-rose-300"
                          >
                            {flag}
                          </span>
                        ))}
                      </div>
                    )}

                    {!rec.proctorVerified && (
                      <button
                        type="button"
                        onClick={() => onVerifyShift(rec.id)}
                        className="w-full min-h-[46px] rounded-xl bg-sky-600 text-white font-bold text-xs cursor-pointer"
                      >
                        Verify Shift Individually
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'site' && (
          <div className="space-y-3.5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Assigned Site Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Restricted strictly to: {proctorProfile?.assignedSite || 'Assigned Clinical Site'}
              </p>
            </div>

            {assignedSiteSchedule.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center space-y-2">
                <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  No Shifts Scheduled This Week
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upcoming student rotations for your assigned site will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {assignedSiteSchedule.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {ev.dayLabel} · {ev.siteCode}
                      </span>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {ev.shiftTime}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Students: {ev.students.map((s) => s.fullName).join(', ') || 'None'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'inbox' && (
          <MobileInboxView
            role="Proctor"
            currentUserId={currentUser.id}
            notifications={notifications}
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            onMarkRead={onMarkNotificationRead}
            onReply={onReplyNotification}
            onDelete={onDeleteNotification}
            onSend={onSendIndividualNotification}
          />
        )}
      </main>

      {/* 4 BOTTOM TABS + CENTER SCAN QR FAB */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#041434]/95 backdrop-blur border-t border-slate-200 dark:border-sky-500/25 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto grid grid-cols-5 items-center px-2 py-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('verify')}
            className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'verify'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <ClipboardCheck className="w-5 h-5" />
            <span className="text-[11px]">Verify</span>
            {pendingLogs.length > 0 && (
              <span className="absolute top-1.5 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                {pendingLogs.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('shifts')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'shifts'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[11px]">Shifts</span>
          </button>

          <div className="flex justify-center -mt-6">
            <button
              type="button"
              onClick={() => void handleOpenQrScanner()}
              aria-label="Scan Student QR Fast-Pass"
              className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-lg shadow-sky-500/35 border-4 border-white dark:border-[#041434] flex flex-col items-center justify-center cursor-pointer active:scale-95 transition"
            >
              <QrCode className="w-6 h-6" />
              <span className="text-[9px] font-extrabold leading-none mt-0.5">Scan QR</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('site')}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
              activeTab === 'site'
                ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 font-semibold'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span className="text-[11px]">Site</span>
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

      {/* 1-SCREEN APPROVE / RETURN BOTTOM SHEET (BIOMETRIC + PIN) */}
      <MobileBottomSheet
        isOpen={Boolean(reviewLog)}
        onClose={() => setReviewLog(null)}
        title="Proctor Bedside Sign-Off"
        subtitle={
          reviewLog
            ? `${reviewLog.studentName} · ${reviewLog.procedureName}`
            : undefined
        }
        footer={
          reviewLog && (
            <div className="space-y-2">
              {isNativeMobile() && (
                <button
                  type="button"
                  onClick={() => void handleBiometricApprove()}
                  className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Fingerprint className="w-5 h-5" />
                  <span>Approve &amp; Lock with Biometrics</span>
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handlePinDecision('Rejected')}
                  className="min-h-[48px] rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Return</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePinDecision('Verified')}
                  className="min-h-[48px] rounded-2xl bg-sky-600 dark:bg-sky-400 text-white dark:text-[#041434] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve w/ PIN</span>
                </button>
              </div>
            </div>
          )
        }
      >
        {reviewLog && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1.5 text-xs">
              <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                {reviewLog.procedureName}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {reviewLog.siteName} · {reviewLog.datePerformed} · {reviewLog.mode}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                Views: {reviewLog.viewsTaken}
              </div>
              {scannedToken && (
                <div className="font-mono text-sky-700 dark:text-sky-300 pt-1">
                  QR Fast-Pass Token: {scannedToken}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Proctor Observation Notes
              </label>
              <textarea
                rows={2}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Direct observation feedback..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>4-Digit Proctor PIN (Fallback / Web)</span>
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError('');
                }}
                placeholder="Enter 4-digit PIN"
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-center font-mono text-lg tracking-[0.5em]"
              />
              {pinError && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mt-1.5">
                  {pinError}
                </p>
              )}
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* MANUAL QR TOKEN ENTRY FALLBACK SHEET (BROWSER / EMULATOR) */}
      <MobileBottomSheet
        isOpen={manualQrOpen}
        onClose={() => setManualQrOpen(false)}
        title="Enter Fast-Pass Token"
        subtitle="Native ML Kit scanner launches automatically on Android devices"
        footer={
          <button
            type="submit"
            form="manual-qr-form"
            className="w-full min-h-[50px] rounded-2xl bg-sky-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Open Sign-Off Sheet
          </button>
        }
      >
        <form id="manual-qr-form" onSubmit={handleManualQrLookup} className="space-y-3">
          <input
            type="text"
            value={manualQrCode}
            onChange={(e) => setManualQrCode(e.target.value)}
            placeholder="e.g., RAD-FAST-8K2P or LOG-..."
            className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 font-mono text-sm"
          />
        </form>
      </MobileBottomSheet>
    </div>
  );
};
