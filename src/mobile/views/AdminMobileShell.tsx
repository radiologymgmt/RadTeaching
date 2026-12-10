import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  History,
  ShieldAlert,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { SendNotificationPayload } from '../../components/PortalNotificationsPanel';
import { isShiftShortfallOrRatioAlert } from '../../components/RotationScheduleCalendar';
import {
  AuditEvent,
  ClinicalIncidentReport,
  ClinicalSite,
  MakeUpShiftRequest,
  ProctorInAppNotification,
  ProctorProfile,
  ScheduleEvent,
  StudentProfile,
} from '../../types';
import { MobileBottomSheet } from '../components/MobileBottomSheet';
import { MobileInboxView } from '../components/MobileInboxView';

export type AdminMobileTab = 'alerts' | 'schedule' | 'notify' | 'audit';

interface AdminMobileShellProps {
  currentUserId: string;
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  scheduleEvents: ScheduleEvent[];
  incidentReports: ClinicalIncidentReport[];
  makeUpRequests: MakeUpShiftRequest[];
  notifications: ProctorInAppNotification[];
  auditLogs: AuditEvent[];
  onResolveIncident: (incidentId: string, notes: string) => void;
  onAssignProctorToShift: (eventId: string, proctorId: string) => void;
  onReviewMakeUpShift: (requestId: string, decision: 'Approved' | 'Declined') => void;
  onMarkNotificationRead: (id: string) => void;
  onReplyNotification: (id: string, body: string) => void;
  onDeleteNotification: (id: string) => void;
  onSendNotification: (payload: SendNotificationPayload) => void;
}

export const AdminMobileShell: React.FC<AdminMobileShellProps> = ({
  currentUserId,
  students,
  proctors,
  clinicalSites,
  scheduleEvents,
  incidentReports,
  makeUpRequests,
  notifications,
  auditLogs,
  onResolveIncident,
  onAssignProctorToShift,
  onReviewMakeUpShift,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSendNotification,
}) => {
  const [activeTab, setActiveTab] = useState<AdminMobileTab>('alerts');
  const [siteFilter, setSiteFilter] = useState<string>('ALL');
  const [auditFilter, setAuditFilter] = useState<string>('ALL');
  const [assignShiftTarget, setAssignShiftTarget] = useState<ScheduleEvent | null>(null);
  const [selectedProctorId, setSelectedProctorId] = useState<string>(proctors[0]?.id || '');

  const openIncidents = useMemo(
    () => incidentReports.filter((i) => i.status !== 'Resolved & Closed'),
    [incidentReports]
  );

  const shortfallShifts = useMemo(
    () =>
      scheduleEvents.filter((ev) => {
        const res = isShiftShortfallOrRatioAlert(ev, clinicalSites);
        return res.hasShortfall || res.isRatioExceeded;
      }),
    [scheduleEvents, clinicalSites]
  );

  const pendingMakeUps = useMemo(
    () => makeUpRequests.filter((m) => m.status === 'Pending Approval'),
    [makeUpRequests]
  );

  const totalAlerts = openIncidents.length + shortfallShifts.length + pendingMakeUps.length;

  const filteredSchedule = useMemo(
    () =>
      scheduleEvents.filter((ev) => siteFilter === 'ALL' || ev.siteCode === siteFilter),
    [scheduleEvents, siteFilter]
  );

  const filteredAudit = useMemo(() => {
    return auditLogs.filter((ev) => {
      if (auditFilter === 'ALL') return true;
      if (auditFilter === 'NOTIFY') return ev.action.includes('NOTIFICATION');
      return ev.role.toUpperCase() === auditFilter;
    });
  }, [auditLogs, auditFilter]);

  return (
    <div className="flex flex-col flex-1 pb-24">
      <main className="flex-1 px-4 pt-4 space-y-4">
        {activeTab === 'alerts' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Admin Triage Alerts ({totalAlerts})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Time-sensitive incidents, 4:1 ratio shortfalls &amp; make-up approvals
              </p>
            </div>

            {totalAlerts === 0 && (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center space-y-2">
                <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Zero Open Triage Alerts
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All clinical sites, supervision ratios, and incident queues are clear.
                </p>
              </div>
            )}

            {/* Urgent Incidents */}
            {openIncidents.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Urgent Incident Reports ({openIncidents.length})
                </div>
                {openIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-300 dark:border-rose-500/40 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-rose-950 dark:text-rose-200">
                          {inc.category}
                        </div>
                        <div className="text-xs text-rose-800 dark:text-rose-300">
                          {inc.siteName} · {inc.incidentDate} · {inc.reportedByName}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shrink-0">
                        {inc.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                      {inc.description}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onResolveIncident(inc.id, 'Reviewed & resolved via Admin Mobile Triage.')
                      }
                      className="w-full min-h-[48px] rounded-xl bg-rose-600 text-white font-extrabold text-xs cursor-pointer"
                    >
                      Mark Resolved &amp; Close
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 4:1 Ratio / Supervision Shortfall */}
            {shortfallShifts.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  4:1 Ratio / Supervision Shortfalls ({shortfallShifts.length})
                </div>
                {shortfallShifts.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {ev.dayLabel} · {ev.siteName}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                        {ev.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      {ev.shiftTime} · {ev.students.length} student(s)
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAssignShiftTarget(ev);
                        setSelectedProctorId(ev.proctorId || proctors[0]?.id || '');
                      }}
                      className="w-full min-h-[48px] rounded-xl bg-amber-600 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Quick-Assign Proctor</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Make-Up Shift Approvals */}
            {pendingMakeUps.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Make-Up Shift Requests ({pendingMakeUps.length})
                </div>
                {pendingMakeUps.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-2.5"
                  >
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {m.studentName} · {m.proposedDate}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {m.proposedSiteName} ({m.proposedShiftStart}–{m.proposedShiftEnd}) ·{' '}
                      {m.deficitHours}h deficit
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{m.reason}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onReviewMakeUpShift(m.id, 'Declined')}
                        className="min-h-[48px] rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 font-extrabold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Decline</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onReviewMakeUpShift(m.id, 'Approved')}
                        className="min-h-[48px] rounded-xl bg-emerald-600 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="space-y-3.5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Rotation Snapshot
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Filter by clinical site and assign proctor coverage
              </p>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {['ALL', ...clinicalSites.map((s) => s.code)].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSiteFilter(code)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-bold border shrink-0 cursor-pointer ${
                    siteFilter === code
                      ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434]'
                      : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {filteredSchedule.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center text-xs text-slate-500 dark:text-slate-400">
                No scheduled rotations for this filter yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSchedule.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {ev.dayLabel} · {ev.siteCode}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {ev.shiftTime} · Proctor: {ev.proctorName || 'Unassigned'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAssignShiftTarget(ev);
                        setSelectedProctorId(ev.proctorId || proctors[0]?.id || '');
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-slate-100 dark:bg-[#041434] text-xs font-bold text-sky-700 dark:text-sky-300 shrink-0 cursor-pointer"
                    >
                      Assign
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'notify' && (
          <MobileInboxView
            role="Admin"
            currentUserId={currentUserId}
            notifications={notifications}
            students={students}
            proctors={proctors}
            clinicalSites={clinicalSites}
            onMarkRead={onMarkNotificationRead}
            onReply={onReplyNotification}
            onDelete={onDeleteNotification}
            onSend={onSendNotification}
          />
        )}

        {activeTab === 'audit' && (
          <div className="space-y-3.5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Compliance Audit Stream
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Immutable competency, attendance &amp; notification lifecycle events
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'NOTIFY', label: 'Notify' },
                  { id: 'PROCTOR', label: 'Proctor' },
                  { id: 'STUDENT', label: 'Student' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAuditFilter(f.id)}
                  className={`min-h-[44px] rounded-xl text-xs font-bold border cursor-pointer ${
                    auditFilter === f.id
                      ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434]'
                      : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredAudit.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center text-xs text-slate-500 dark:text-slate-400">
                No audit events recorded yet.
              </div>
            ) : (
              <div className="space-y-2">
                {filteredAudit.slice(0, 40).map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-sky-700 dark:text-sky-300 font-bold">
                      <span className="truncate">{ev.action}</span>
                      <span className="text-slate-400 shrink-0">{ev.timestamp}</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {ev.actor} · {ev.target}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{ev.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 4 BOTTOM TABS ONLY (ADMIN TRIAGE COMPANION) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#041434]/95 backdrop-blur border-t border-slate-200 dark:border-sky-500/25 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto grid grid-cols-4 items-center px-2 py-1.5">
          {(
            [
              { id: 'alerts', label: 'Alerts', icon: ShieldAlert, badge: totalAlerts },
              { id: 'schedule', label: 'Schedule', icon: Calendar, badge: 0 },
              { id: 'notify', label: 'Notify', icon: Bell, badge: 0 },
              { id: 'audit', label: 'Audit', icon: History, badge: 0 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
                  activeTab === t.id
                    ? 'text-sky-600 dark:text-sky-400 font-extrabold'
                    : 'text-slate-500 dark:text-slate-400 font-semibold'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px]">{t.label}</span>
                {t.badge > 0 && (
                  <span className="absolute top-1.5 right-5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* QUICK-ASSIGN PROCTOR BOTTOM SHEET */}
      <MobileBottomSheet
        isOpen={Boolean(assignShiftTarget)}
        onClose={() => setAssignShiftTarget(null)}
        title="Quick-Assign Proctor"
        subtitle={
          assignShiftTarget
            ? `${assignShiftTarget.dayLabel} · ${assignShiftTarget.siteName}`
            : undefined
        }
        footer={
          <button
            type="button"
            disabled={!selectedProctorId}
            onClick={() => {
              if (!assignShiftTarget || !selectedProctorId) return;
              onAssignProctorToShift(assignShiftTarget.id, selectedProctorId);
              setAssignShiftTarget(null);
            }}
            className="w-full min-h-[50px] rounded-2xl bg-sky-600 text-white font-extrabold text-sm cursor-pointer disabled:opacity-50"
          >
            Confirm Proctor Assignment
          </button>
        }
      >
        <div className="space-y-2">
          {proctors.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProctorId(p.id)}
              className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border text-left cursor-pointer ${
                selectedProctorId === p.id
                  ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-500'
                  : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">{p.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {p.assignedSite} · {p.shift}
              </div>
            </button>
          ))}
        </div>
      </MobileBottomSheet>
    </div>
  );
};
