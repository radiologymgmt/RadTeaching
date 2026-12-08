import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coffee,
  Send,
  X,
} from 'lucide-react';
import {
  ClinicalHourBankSummary,
  ClinicalSite,
  MakeUpShiftRequest,
} from '../types';
import {
  calculateShiftDeficitHours,
  calculateShiftHoursWithMeal,
} from '../utils/geofence';

interface StudentClinicalHourBankCardProps {
  variant: 'desktop' | 'mobile';
  hourBank: ClinicalHourBankSummary;
  clinicalSites: ClinicalSite[];
  defaultSiteId: string;
  makeUpRequests: MakeUpShiftRequest[];
  onRequestMakeUpShift: (payload: {
    sourceShiftId: string;
    proposedDate: string;
    proposedSiteId: string;
    proposedShiftStart: string;
    proposedShiftEnd: string;
    reason: string;
  }) => void;
}

export const StudentClinicalHourBankCard: React.FC<StudentClinicalHourBankCardProps> = ({
  variant,
  hourBank,
  clinicalSites,
  defaultSiteId,
  makeUpRequests,
  onRequestMakeUpShift,
}) => {
  const isMobile = variant === 'mobile';
  const [showMakeUpForm, setShowMakeUpForm] = useState(false);
  const [sourceShiftId, setSourceShiftId] = useState<string>(
    hourBank.flaggedDeficitShifts[0]?.id || ''
  );
  const [proposedDate, setProposedDate] = useState('2026-12-13');
  const [proposedSiteId, setProposedSiteId] = useState(
    defaultSiteId || clinicalSites[0]?.id || 'SITE-01'
  );
  const [proposedShiftStart, setProposedShiftStart] = useState('07:30');
  const [proposedShiftEnd, setProposedShiftEnd] = useState('16:00');
  const [reason, setReason] = useState('');

  const completionPct = Math.min(
    100,
    Math.round((hourBank.verifiedHours / Math.max(1, hourBank.requiredSemesterHours)) * 100)
  );
  const remainingHours = Math.max(
    0,
    Number((hourBank.requiredSemesterHours - hourBank.verifiedHours).toFixed(1))
  );

  const selectedSourceShift = useMemo(
    () =>
      hourBank.flaggedDeficitShifts.find((s) => s.id === sourceShiftId) ||
      hourBank.flaggedDeficitShifts[0] ||
      null,
    [hourBank.flaggedDeficitShifts, sourceShiftId]
  );

  const proposedShiftPreview = useMemo(
    () => calculateShiftHoursWithMeal(proposedShiftStart, proposedShiftEnd),
    [proposedShiftStart, proposedShiftEnd]
  );

  const hasDeficitFlag = hourBank.flaggedDeficitShifts.length > 0;

  const handleOpenForm = () => {
    if (hourBank.flaggedDeficitShifts[0] && !sourceShiftId) {
      setSourceShiftId(hourBank.flaggedDeficitShifts[0].id);
    }
    setShowMakeUpForm((prev) => !prev);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetShift = selectedSourceShift;
    if (!targetShift || !proposedDate || !proposedSiteId) return;
    onRequestMakeUpShift({
      sourceShiftId: targetShift.id,
      proposedDate,
      proposedSiteId,
      proposedShiftStart,
      proposedShiftEnd,
      reason:
        reason.trim() ||
        `Make-up clinical shift requested for ${targetShift.flags.join(', ')} on ${targetShift.date}.`,
    });
    setReason('');
    setShowMakeUpForm(false);
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm overflow-hidden">
      {/* Header */}
      <div
        className={`${
          isMobile ? 'px-4 py-3.5' : 'px-5 py-4'
        } border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              Clinical Hour Bank
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
              <Coffee className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
              Auto -30m meal break deducted on shifts ≥ 6 hrs
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
            {completionPct}% of Semester Target
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className={`${isMobile ? 'p-4 space-y-3.5' : 'p-5 space-y-4'}`}>
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-3 gap-3'}`}>
          {/* Verified Hours */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Verified Clinical Hours
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {hourBank.verifiedHours.toFixed(1)}
              </span>
              <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                / {hourBank.requiredSemesterHours} hrs
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {hourBank.mealBreaksDeductedCount > 0
                ? `${hourBank.mealBreaksDeductedCount} logged shift meal deduction (-${hourBank.totalMealDeductionHours.toFixed(
                    1
                  )}h net)`
                : 'Net verified hours after 30m meal breaks'}
            </p>
          </div>

          {/* Required Semester Hours */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Required Semester Hours
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
                {hourBank.requiredSemesterHours} hrs
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-cyan-600 dark:bg-cyan-400 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {remainingHours.toFixed(1)} hrs remaining this semester
            </p>
          </div>

          {/* Deficit Hours */}
          <div
            className={`rounded-lg border p-3 ${
              hourBank.deficitHours > 0
                ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/80 dark:bg-amber-950/25'
                : 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20'
            }`}
          >
            <p
              className={`text-[11px] font-semibold uppercase tracking-wide ${
                hourBank.deficitHours > 0
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-emerald-700 dark:text-emerald-300'
              }`}
            >
              Deficit Hours
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                className={`text-xl font-bold tabular-nums ${
                  hourBank.deficitHours > 0
                    ? 'text-amber-800 dark:text-amber-200'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {hourBank.deficitHours.toFixed(1)} hrs
              </span>
            </div>
            <p
              className={`mt-1 text-[11px] ${
                hourBank.deficitHours > 0
                  ? 'text-amber-700 dark:text-amber-300/90'
                  : 'text-emerald-700 dark:text-emerald-300/90'
              }`}
            >
              {hourBank.deficitHours > 0
                ? `${hourBank.flaggedDeficitShifts.length} missed or shortened shift(s) flagged`
                : 'No missed or shortened shift deficits'}
            </p>
          </div>
        </div>

        {/* Attendance Flag Callout + Request Make-Up Shift Trigger */}
        {hasDeficitFlag && (
          <div className="rounded-lg border border-amber-300/90 dark:border-amber-500/40 bg-amber-50/90 dark:bg-amber-950/30 p-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-amber-900 dark:text-amber-200">
                    Attendance Deficit Detected — Make-Up Eligible
                  </p>
                  <p className="text-amber-800 dark:text-amber-300/90 mt-0.5">
                    {hourBank.flaggedDeficitShifts.map((s, idx) => (
                      <span key={s.id}>
                        {idx > 0 ? ' · ' : ''}
                        <strong>{s.date}</strong> ({s.flags.join(', ')} ·{' '}
                        {calculateShiftDeficitHours(s).toFixed(1)}h)
                      </span>
                    ))}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenForm}
                className={`${
                  isMobile ? 'w-full min-h-[44px]' : 'shrink-0 min-h-[38px]'
                } px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm`}
              >
                {showMakeUpForm ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    Close Request Form
                  </>
                ) : (
                  <>
                    <CalendarClock className="w-3.5 h-3.5" />
                    Request Make-Up Shift
                  </>
                )}
              </button>
            </div>

            {/* Collapsible Make-Up Shift Proposal Form */}
            {showMakeUpForm && (
              <form
                onSubmit={handleSubmit}
                className="mt-3.5 pt-3.5 border-t border-amber-300/70 dark:border-amber-500/30 space-y-3"
              >
                <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-2 gap-3'}`}>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Flagged Shift to Recover
                    </label>
                    <select
                      value={selectedSourceShift?.id || ''}
                      onChange={(e) => setSourceShiftId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      {hourBank.flaggedDeficitShifts.map((shift) => (
                        <option key={shift.id} value={shift.id}>
                          {shift.date} · {shift.flags.join(', ')} (-
                          {calculateShiftDeficitHours(shift).toFixed(1)}h)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Proposed Make-Up Date
                    </label>
                    <input
                      type="date"
                      required
                      value={proposedDate}
                      onChange={(e) => setProposedDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Proposed Clinical Site
                    </label>
                    <select
                      value={proposedSiteId}
                      onChange={(e) => setProposedSiteId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      {clinicalSites.map((site) => (
                        <option key={site.id} value={site.id}>
                          {site.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Shift Start
                      </label>
                      <input
                        type="time"
                        required
                        value={proposedShiftStart}
                        onChange={(e) => setProposedShiftStart(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Shift End
                      </label>
                      <input
                        type="time"
                        required
                        value={proposedShiftEnd}
                        onChange={(e) => setProposedShiftEnd(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Clinical Coordinator / Proctor Note
                  </label>
                  <textarea
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explain availability or room coverage for Proctor/Admin approval..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                    Estimated Credit:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {proposedShiftPreview.netHours.toFixed(1)} hrs
                    </strong>{' '}
                    {proposedShiftPreview.mealDeducted ? '(includes -30m meal break)' : '(under 6h — no meal deduction)'}
                  </span>
                  <button
                    type="submit"
                    className={`${
                      isMobile ? 'w-full min-h-[44px]' : 'min-h-[38px]'
                    } px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Make-Up Request
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Submitted Make-Up Requests */}
        {makeUpRequests.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Submitted Make-Up Shift Requests ({makeUpRequests.length})
            </p>
            <div className="space-y-2">
              {makeUpRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {req.proposedDate} · {req.proposedShiftStart}–{req.proposedShiftEnd} ·{' '}
                      <span className="text-cyan-700 dark:text-cyan-300">{req.proposedSiteName}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      For {req.sourceDate} ({req.sourceFlag}) · {req.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {req.status === 'Approved' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approved
                      </span>
                    ) : req.status === 'Declined' ? (
                      <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                        Declined
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        Pending Proctor/Admin
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
