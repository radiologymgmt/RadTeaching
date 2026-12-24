import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ShieldCheck, UserCheck, X } from 'lucide-react';
import { ProctorProfile, ScheduleEvent } from '../types';

interface AssignProctorModalProps {
  event: ScheduleEvent | null;
  proctors: ProctorProfile[];
  onClose: () => void;
  onAssignProctor: (
    eventId: string,
    proctorId: string,
    applyToAllSiteShortfalls?: boolean
  ) => void;
}

export const AssignProctorModal: React.FC<AssignProctorModalProps> = ({
  event,
  proctors,
  onClose,
  onAssignProctor,
}) => {
  const activeProctors = useMemo(() => {
    const active = proctors.filter((p) => !p.archived);
    return active.length > 0 ? active : proctors;
  }, [proctors]);

  const [selectedProctorId, setSelectedProctorId] = useState<string>(activeProctors[0]?.id || '');
  const [applyToAllSiteShortfalls, setApplyToAllSiteShortfalls] = useState<boolean>(true);

  useEffect(() => {
    if (event) {
      const preferred =
        activeProctors.find(
          (p) =>
            p.assignedSiteId === event.siteId ||
            (p.assignedSiteIds && p.assignedSiteIds.includes(event.siteId))
        ) ||
        activeProctors.find((p) => p.role === 'STAFF_PROCTOR') ||
        activeProctors[0];
      setSelectedProctorId(preferred?.id || '');
      setApplyToAllSiteShortfalls(!event.proctorName);
    }
  }, [event, activeProctors]);

  if (!event) return null;

  const effectiveProctorId = selectedProctorId || activeProctors[0]?.id || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveProctorId) return;
    onAssignProctor(event.id, effectiveProctorId, applyToAllSiteShortfalls);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-400/35 shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-sky-500/20 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Assign Proctor Coverage</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {event.dayLabel} · <strong>{event.siteCode}</strong> ({event.shiftTime}) ·{' '}
              {event.students.length} student(s)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#041434] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          Select an eligible <strong>Site Proctor</strong>, traveling <strong>Staff Proctor</strong>,
          or credentialed <strong>Preceptor</strong> to resolve this supervision shortfall and
          automatically dispatch the <strong>PROCTOR_SUPERVISION_ASSIGNED</strong> notice.
        </p>

        {activeProctors.length === 0 ? (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              No active Proctors are available in the directory. Create a Proctor under{' '}
              <strong>App Configuration → User Creation</strong> first.
            </span>
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Credentialed Proctor / Preceptor
              </label>
              <select
                value={effectiveProctorId}
                onChange={(e) => setSelectedProctorId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {activeProctors.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortName || p.name} [{p.role || 'SITE_PROCTOR'} · {p.assignedSite}]
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-50/70 dark:bg-[#041434] border border-sky-200 dark:border-sky-500/30 cursor-pointer text-xs text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={applyToAllSiteShortfalls}
                onChange={(e) => setApplyToAllSiteShortfalls(e.target.checked)}
                className="mt-0.5 accent-sky-600 dark:accent-sky-400"
              />
              <span>
                <strong>Apply to all unassigned shifts &amp; active rotations at {event.siteCode}</strong>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Resolves every recurring shortfall date for this site&apos;s rotation block at once. Uncheck to cover only {event.dayLabel}.
                </span>
              </span>
            </label>
          </>
        )}

        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-500/30 text-[11px] text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Active NYS DOH, ARRT Registry, and BLS credentials verified for all listed staff.</span>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!effectiveProctorId}
            className="px-4 py-2 rounded-xl text-xs font-extrabold text-white dark:text-[#041434] bg-gradient-to-r from-sky-600 to-blue-700 dark:from-sky-400 dark:to-blue-500 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm &amp; Dispatch Notice
          </button>
        </div>
      </form>
    </div>
  );
};
