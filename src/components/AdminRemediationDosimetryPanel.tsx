import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Radiation,
  ShieldAlert,
} from 'lucide-react';
import { DosimetryReading, RemediationPlan, StudentProfile } from '../types';

interface AdminRemediationDosimetryPanelProps {
  variant: 'desktop' | 'mobile';
  students: StudentProfile[];
  remediationPlans: RemediationPlan[];
  dosimetryReadings: DosimetryReading[];
  onCreateRemediationPlan: (payload: {
    studentId: string;
    triggerMetric: string;
    coachingSteps: string;
    targetCompletionDate: string;
  }) => void;
  onUpdateRemediationStatus: (planId: string, status: RemediationPlan['status']) => void;
}

const TRIGGER_METRIC_OPTIONS = [
  'ALARA Level I Dosimetry (>=125 mrem)',
  'Repeat Exposure Rate (>10% JRCERT Threshold)',
  'Competency Rejection / Positioning Remediation',
  'Attendance Punctuality / Missed Assigned Day',
  'Fluoroscopy / Mandatory Exam Pacing Gap',
  'Hospital Onboarding Compliance Hold',
];

export const AdminRemediationDosimetryPanel: React.FC<AdminRemediationDosimetryPanelProps> = ({
  variant,
  students,
  remediationPlans,
  dosimetryReadings,
  onCreateRemediationPlan,
  onUpdateRemediationStatus,
}) => {
  const isMobile = variant === 'mobile';
  const [studentId, setStudentId] = useState(students[0]?.id || 'STU-2027-04');
  const [triggerMetric, setTriggerMetric] = useState(TRIGGER_METRIC_OPTIONS[0]);
  const [coachingSteps, setCoachingSteps] = useState('');
  const [targetCompletionDate, setTargetCompletionDate] = useState('2026-12-22');
  const [dosimetryFilter, setDosimetryFilter] = useState<'ALL' | 'ALARA'>('ALL');

  const alaraCount = useMemo(
    () => dosimetryReadings.filter((r) => r.alaraLevel1Flag).length,
    [dosimetryReadings]
  );

  const filteredDosimetry = useMemo(() => {
    if (dosimetryFilter === 'ALARA') {
      return dosimetryReadings.filter((r) => r.alaraLevel1Flag);
    }
    return dosimetryReadings;
  }, [dosimetryReadings, dosimetryFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachingSteps.trim() || !targetCompletionDate) return;
    onCreateRemediationPlan({
      studentId,
      triggerMetric,
      coachingSteps: coachingSteps.trim(),
      targetCompletionDate,
    });
    setCoachingSteps('');
  };

  return (
    <div className="w-full space-y-6">
      {/* Top KPI Strip */}
      <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-4'} gap-3 tabular-nums`}>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Active Action Plans</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {remediationPlans.filter((p) => p.status !== 'Completed').length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-emerald-200 dark:border-emerald-500/30 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Completed Plans</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {remediationPlans.filter((p) => p.status === 'Completed').length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-rose-300 dark:border-rose-500/40 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">ALARA Level I Alerts</div>
          <div className="text-2xl font-extrabold text-rose-700 dark:text-rose-300 mt-1">
            {alaraCount}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">TLD Readings Logged</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {dosimetryReadings.length}
          </div>
        </div>
      </div>

      {/* SECTION 1: Formal Clinical Improvement Plans */}
      <div className={`w-full grid grid-cols-1 ${isMobile ? '' : 'xl:grid-cols-12'} gap-6 items-start`}>
        <form
          onSubmit={handleSubmit}
          className={`${
            isMobile ? 'p-4 rounded-2xl' : 'xl:col-span-5 p-6 rounded-xl sticky top-20'
          } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-4`}
        >
          <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-bold text-base">
            <ClipboardCheck className="w-5 h-5" />
            <span>Open Clinical Improvement Plan</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Create a formal JRCERT remediation action plan linked to a student&apos;s clinical metric with structured coaching milestones.
          </p>

          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Student *
            </label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id}) · {s.cohort}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Triggering Metric *
            </label>
            <select
              value={triggerMetric}
              onChange={(e) => setTriggerMetric(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
            >
              {TRIGGER_METRIC_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Required Coaching Steps *
            </label>
            <textarea
              rows={4}
              required
              placeholder="Detail required supervised positioning drills, RSO radiation protection review, or proctor sign-off checkpoints..."
              value={coachingSteps}
              onChange={(e) => setCoachingSteps(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Target Completion Date *
            </label>
            <input
              type="date"
              required
              value={targetCompletionDate}
              onChange={(e) => setTargetCompletionDate(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs cursor-pointer"
          >
            Initiate Clinical Improvement Plan
          </button>
        </form>

        <div className={`${isMobile ? '' : 'xl:col-span-7'} space-y-3`}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Formal Remediation &amp; Coaching Plans ({remediationPlans.length})
            </h2>
          </div>

          {remediationPlans.length === 0 ? (
            <div className="p-6 rounded-xl bg-white dark:bg-[#071c46]/80 border border-slate-200 dark:border-sky-500/20 text-xs text-slate-500 dark:text-slate-400 text-center">
              No clinical remediation plans currently open.
            </div>
          ) : (
            <div className="space-y-3">
              {remediationPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`p-4 sm:p-5 rounded-xl bg-white dark:bg-[#071c46]/90 border shadow-sm dark:shadow-none space-y-3 ${
                    plan.status === 'Completed'
                      ? 'border-emerald-300 dark:border-emerald-500/40'
                      : 'border-amber-300 dark:border-amber-400/45'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono text-sky-700 dark:text-sky-400 tabular-nums">
                        {plan.id} · Target {plan.targetCompletionDate} · {plan.cohort}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {plan.studentName} ({plan.studentId})
                      </h3>
                      <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 mt-0.5">
                        Trigger: {plan.triggerMetric}
                      </div>
                    </div>
                    <select
                      aria-label={`Status for ${plan.id}`}
                      value={plan.status}
                      onChange={(e) =>
                        onUpdateRemediationStatus(plan.id, e.target.value as RemediationPlan['status'])
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/15">
                    {plan.coachingSteps}
                  </p>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Opened {plan.createdDate} by {plan.createdBy}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: Cohort Radiation Dosimetry Monitor */}
      <div className="w-full rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Radiation className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Cohort Radiation Dosimetry (TLD / Luxel) Monitor
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quarterly badge exposure tracking with automated ALARA Level I (&ge;125 mrem Deep) flagging
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
            {(
              [
                { id: 'ALL', label: `All (${dosimetryReadings.length})` },
                { id: 'ALARA', label: `ALARA Alerts (${alaraCount})` },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setDosimetryFilter(btn.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  dosimetryFilter === btn.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {isMobile ? (
          <div className="p-4 space-y-3">
            {filteredDosimetry.map((r) => (
              <div
                key={r.id}
                className={`p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border space-y-2 text-xs ${
                  r.alaraLevel1Flag
                    ? 'border-rose-400 dark:border-rose-500/60'
                    : 'border-slate-200 dark:border-sky-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{r.studentName}</div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {r.quarter} · {r.badgeSerial}
                    </div>
                  </div>
                  {r.alaraLevel1Flag ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/50 text-[11px] font-extrabold text-rose-800 dark:text-rose-200">
                      <AlertTriangle className="w-3 h-3" /> ALARA I
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-300 font-bold">Compliant</span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums pt-1">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Deep</span>
                    <strong className={r.alaraLevel1Flag ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white'}>
                      {r.deepMrem} mrem
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Lens</span>
                    <strong className="text-slate-900 dark:text-white">{r.lensMrem} mrem</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Shallow</span>
                    <strong className="text-slate-900 dark:text-white">{r.shallowMrem} mrem</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#041434]/80 text-sky-800 dark:text-sky-300 border-b border-slate-200 dark:border-sky-500/20">
                  <th className="py-3 px-5">Student &amp; Cohort</th>
                  <th className="py-3 px-5">Quarter / Badge</th>
                  <th className="py-3 px-5">Clinical Site</th>
                  <th className="py-3 px-5">Deep (DDE)</th>
                  <th className="py-3 px-5">Lens of Eye</th>
                  <th className="py-3 px-5">Shallow (SDE)</th>
                  <th className="py-3 px-5">ALARA Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-sky-500/15">
                {filteredDosimetry.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-sky-950/25">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 dark:text-white">{r.studentName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {r.studentId} · {r.cohort}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-700 dark:text-slate-300">
                      <div>{r.quarter}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.badgeSerial}</div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300">{r.siteName}</td>
                    <td
                      className={`py-3.5 px-5 font-mono font-bold ${
                        r.alaraLevel1Flag
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {r.deepMrem} mrem
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-800 dark:text-slate-200">
                      {r.lensMrem} mrem
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-800 dark:text-slate-200">
                      {r.shallowMrem} mrem
                    </td>
                    <td className="py-3.5 px-5">
                      {r.alaraLevel1Flag ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/50 text-xs font-extrabold text-rose-800 dark:text-rose-200 whitespace-nowrap">
                          <ShieldAlert className="w-3.5 h-3.5" /> ALARA Level I Alert (&gt;125 mrem)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Compliant
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
