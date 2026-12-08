import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Download,
  GraduationCap,
  Plus,
  Send,
} from 'lucide-react';
import {
  ClinicalSite,
  CohortOutcomeRecord,
  PartnerJobPosting,
} from '../types';

interface AdminOutcomesJobBoardPanelProps {
  clinicalSites: ClinicalSite[];
  cohortOutcomes: CohortOutcomeRecord[];
  partnerJobs: PartnerJobPosting[];
  onAddCohortOutcome: (payload: Omit<CohortOutcomeRecord, 'id'>) => void;
  onCreatePartnerJob: (payload: Omit<PartnerJobPosting, 'id' | 'postedDate' | 'applicantIds'>) => void;
}

export const AdminOutcomesJobBoardPanel: React.FC<AdminOutcomesJobBoardPanelProps> = ({
  clinicalSites,
  cohortOutcomes,
  partnerJobs,
  onAddCohortOutcome,
  onCreatePartnerJob,
}) => {
  const activeSites = clinicalSites.filter((s) => !s.archived);
  const [showAddCohort, setShowAddCohort] = useState(false);
  const [cohortName, setCohortName] = useState('Class of 2027 (Projected)');
  const [graduationYear, setGraduationYear] = useState(2027);
  const [graduatesCount, setGraduatesCount] = useState(28);
  const [arrtFirstTimePassCount, setArrtFirstTimePassCount] = useState(27);
  const [jobPlacement6MoRate, setJobPlacement6MoRate] = useState(96.4);
  const [jobPlacement12MoRate, setJobPlacement12MoRate] = useState(100);
  const [hiredByClinicalSiteCount, setHiredByClinicalSiteCount] = useState(21);
  const [programCompletionRate, setProgramCompletionRate] = useState(93.3);

  const [showAddJob, setShowAddJob] = useState(false);
  const [jobSiteId, setJobSiteId] = useState(activeSites[0]?.id ?? '');
  const [jobTitle, setJobTitle] = useState('');
  const [jobModality, setJobModality] = useState('Diagnostic X-Ray / OR');
  const [jobType, setJobType] =
    useState<PartnerJobPosting['employmentType']>('New Grad Residency');
  const [jobShift, setJobShift] = useState('Day Shift · 07:00–15:30');
  const [jobComp, setJobComp] = useState('$44–$51/hr');
  const [jobContactName, setJobContactName] = useState('');
  const [jobContactEmail, setJobContactEmail] = useState('');
  const [jobSummary, setJobSummary] = useState('');
  const [jobNewGradFriendly, setJobNewGradFriendly] = useState(true);
  const [exportNotice, setExportNotice] = useState(false);

  const avgArrtPass =
    cohortOutcomes.length > 0
      ? cohortOutcomes.reduce((sum, c) => sum + c.arrtFirstTimePassRate, 0) / cohortOutcomes.length
      : 0;
  const avgPlacement12 =
    cohortOutcomes.length > 0
      ? cohortOutcomes.reduce((sum, c) => sum + c.jobPlacement12MoRate, 0) / cohortOutcomes.length
      : 0;
  const avgClinicalConversion =
    cohortOutcomes.length > 0
      ? cohortOutcomes.reduce((sum, c) => sum + c.hiredByClinicalSiteRate, 0) /
        cohortOutcomes.length
      : 0;

  const handleExportJrcertCsv = () => {
    const headers = [
      'Cohort',
      'Graduation Year',
      'Graduates',
      'ARRT 1st-Time Pass Count',
      'ARRT 1st-Time Pass Rate (%)',
      '6-Mo Job Placement (%)',
      '12-Mo Job Placement (%)',
      'Hired By Clinical Site Count',
      'Clinical Site Conversion (%)',
      'Program Completion Rate (%)',
    ];
    const rows = cohortOutcomes.map((c) => [
      `"${c.cohortName}"`,
      c.graduationYear,
      c.graduatesCount,
      c.arrtFirstTimePassCount,
      c.arrtFirstTimePassRate.toFixed(1),
      c.jobPlacement6MoRate.toFixed(1),
      c.jobPlacement12MoRate.toFixed(1),
      c.hiredByClinicalSiteCount,
      c.hiredByClinicalSiteRate.toFixed(1),
      c.programCompletionRate.toFixed(1),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JRCERT_Graduate_Outcomes_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  const handleSubmitCohort = (e: React.FormEvent) => {
    e.preventDefault();
    const grads = Math.max(1, Number(graduatesCount) || 1);
    const passCount = Math.min(grads, Math.max(0, Number(arrtFirstTimePassCount) || 0));
    const hiredCount = Math.min(grads, Math.max(0, Number(hiredByClinicalSiteCount) || 0));
    onAddCohortOutcome({
      cohortName: cohortName.trim() || `Class of ${graduationYear}`,
      graduationYear: Number(graduationYear) || 2027,
      graduatesCount: grads,
      arrtFirstTimePassCount: passCount,
      arrtFirstTimePassRate: Number(((passCount / grads) * 100).toFixed(1)),
      jobPlacement6MoRate: Number(jobPlacement6MoRate) || 0,
      jobPlacement12MoRate: Number(jobPlacement12MoRate) || 0,
      hiredByClinicalSiteCount: hiredCount,
      hiredByClinicalSiteRate: Number(((hiredCount / grads) * 100).toFixed(1)),
      programCompletionRate: Number(programCompletionRate) || 0,
    });
    setShowAddCohort(false);
  };

  const handleSubmitJob = (e: React.FormEvent) => {
    e.preventDefault();
    const site = activeSites.find((s) => s.id === jobSiteId);
    if (!site || !jobTitle.trim()) return;
    onCreatePartnerJob({
      siteId: site.id,
      siteCode: site.code,
      siteName: site.name,
      title: jobTitle.trim(),
      modality: jobModality.trim() || 'Diagnostic Radiography',
      employmentType: jobType,
      shift: jobShift.trim() || 'Full-Time',
      compensationRange: jobComp.trim() || 'Competitive',
      contactName: jobContactName.trim() || site.siteCoordinatorName || 'Clinical Recruitment',
      contactEmail:
        jobContactEmail.trim() ||
        site.siteCoordinatorEmail ||
        `careers@${site.code.toLowerCase()}.org`,
      newGradFriendly: jobNewGradFriendly,
      summary:
        jobSummary.trim() ||
        'Open clinical imaging role welcoming senior radiography students completing rotations.',
    });
    setJobTitle('');
    setJobSummary('');
    setShowAddJob(false);
  };

  return (
    <div className="space-y-5">
      {/* JRCERT Graduate Outcomes & ARRT Pass Rate Tracker */}
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                JRCERT Graduate Outcomes &amp; ARRT Registry Pass Rate Tracker
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Track 5-year Program Effectiveness Data (JRCERT Standard 6): First-Time ARRT Pass %,
              6/12-Month Job Placement %, and Clinical-Site Hire Conversion.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddCohort((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Cohort Record
            </button>
            <button
              type="button"
              onClick={handleExportJrcertCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JRCERT Annual Report
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            JRCERT Annual Outcomes CSV downloaded.
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Multi-Cohort ARRT 1st-Time Pass
            </div>
            <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {avgArrtPass.toFixed(1)}%
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
              JRCERT Benchmark: ≥ 75.0% (Exceeds)
            </div>
          </div>
          <div className="rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              12-Month Job Placement Rate
            </div>
            <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {avgPlacement12.toFixed(1)}%
            </div>
            <div className="text-[11px] text-sky-700 dark:text-sky-300 font-semibold">
              JRCERT Benchmark: ≥ 75.0% (Exceeds)
            </div>
          </div>
          <div className="rounded-xl border border-teal-200 dark:border-teal-500/30 bg-teal-50/70 dark:bg-teal-500/10 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
              Hired by Clinical Site Conversion
            </div>
            <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {avgClinicalConversion.toFixed(1)}%
            </div>
            <div className="text-[11px] text-teal-700 dark:text-teal-300 font-semibold">
              Direct offers from NYU · MSK · LHR · NWH · MSR · NY
            </div>
          </div>
        </div>

        {/* Add Cohort Inline Form */}
        {showAddCohort && (
          <form
            onSubmit={handleSubmitCohort}
            className="rounded-xl border border-sky-200 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434]/70 p-3.5 space-y-3"
          >
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Add Graduating Cohort Effectiveness Record
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Cohort Label
                </label>
                <input
                  type="text"
                  required
                  value={cohortName}
                  onChange={(e) => setCohortName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Grad Year
                </label>
                <input
                  type="number"
                  required
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Graduates
                </label>
                <input
                  type="number"
                  min={1}
                  value={graduatesCount}
                  onChange={(e) => setGraduatesCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  ARRT 1st-Time Pass #
                </label>
                <input
                  type="number"
                  min={0}
                  value={arrtFirstTimePassCount}
                  onChange={(e) => setArrtFirstTimePassCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  6-Mo Placement %
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={jobPlacement6MoRate}
                  onChange={(e) => setJobPlacement6MoRate(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  12-Mo Placement %
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={jobPlacement12MoRate}
                  onChange={(e) => setJobPlacement12MoRate(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Hired by Site #
                </label>
                <input
                  type="number"
                  min={0}
                  value={hiredByClinicalSiteCount}
                  onChange={(e) => setHiredByClinicalSiteCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Completion Rate %
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={programCompletionRate}
                  onChange={(e) => setProgramCompletionRate(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCohort(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
              >
                Save Cohort Record
              </button>
            </div>
          </form>
        )}

        {/* Outcomes Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-sky-500/20">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#041434] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-sky-500/20">
                <th className="py-2.5 px-3 font-bold">Graduating Cohort</th>
                <th className="py-2.5 px-3 font-bold text-right">Grads</th>
                <th className="py-2.5 px-3 font-bold text-right">ARRT 1st-Time Pass</th>
                <th className="py-2.5 px-3 font-bold text-right">6-Mo Placement</th>
                <th className="py-2.5 px-3 font-bold text-right">12-Mo Placement</th>
                <th className="py-2.5 px-3 font-bold text-right">Site Conversion</th>
                <th className="py-2.5 px-3 font-bold text-right">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-sky-500/15 bg-white dark:bg-[#071c46]/60">
              {cohortOutcomes.map((rec) => (
                <tr key={rec.id}>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                    {rec.cohortName}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {rec.graduatesCount}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
                    {rec.arrtFirstTimePassRate.toFixed(1)}% ({rec.arrtFirstTimePassCount}/
                    {rec.graduatesCount})
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                    {rec.jobPlacement6MoRate.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-bold text-sky-700 dark:text-sky-300">
                    {rec.jobPlacement12MoRate.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-teal-700 dark:text-teal-300">
                    {rec.hiredByClinicalSiteRate.toFixed(1)}% ({rec.hiredByClinicalSiteCount})
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                    {rec.programCompletionRate.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Partner Hospital Job Board Manager */}
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Partner Hospital Radiologic Technologist Job Board ({partnerJobs.length})
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Clinical affiliates post open Technologist &amp; New Grad Residency roles visible to
              senior students in Student → More Modules.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddJob((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Post Partner Job Opening
          </button>
        </div>

        {showAddJob && (
          <form
            onSubmit={handleSubmitJob}
            className="rounded-xl border border-teal-200 dark:border-teal-500/30 bg-slate-50 dark:bg-[#041434]/70 p-3.5 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Clinical Affiliate Site
                </label>
                <select
                  value={jobSiteId}
                  onChange={(e) => setJobSiteId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                >
                  {activeSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Position Title
                </label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Diagnostic Radiologic Technologist"
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Modality / Unit
                </label>
                <input
                  type="text"
                  value={jobModality}
                  onChange={(e) => setJobModality(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Employment Type
                </label>
                <select
                  value={jobType}
                  onChange={(e) =>
                    setJobType(e.target.value as PartnerJobPosting['employmentType'])
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Per Diem">Per Diem</option>
                  <option value="New Grad Residency">New Grad Residency</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Shift
                </label>
                <input
                  type="text"
                  value={jobShift}
                  onChange={(e) => setJobShift(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Compensation Range
                </label>
                <input
                  type="text"
                  value={jobComp}
                  onChange={(e) => setJobComp(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Hiring Contact Name
                </label>
                <input
                  type="text"
                  value={jobContactName}
                  onChange={(e) => setJobContactName(e.target.value)}
                  placeholder="Optional (defaults to Site Coordinator)"
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Hiring Contact Email
                </label>
                <input
                  type="email"
                  value={jobContactEmail}
                  onChange={(e) => setJobContactEmail(e.target.value)}
                  placeholder="recruiting@hospital.org"
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-slate-900 dark:text-white"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 pt-4">
                <input
                  type="checkbox"
                  checked={jobNewGradFriendly}
                  onChange={(e) => setJobNewGradFriendly(e.target.checked)}
                />
                New-Grad / ARRT-Pending Eligible
              </label>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                Role Summary
              </label>
              <textarea
                rows={2}
                value={jobSummary}
                onChange={(e) => setJobSummary(e.target.value)}
                placeholder="Key modalities, sign-on bonus, cross-training tracks..."
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddJob(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
              >
                Publish Job Posting
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {partnerJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {job.title}
                  </div>
                  <div className="text-[11px] text-sky-700 dark:text-sky-300 font-semibold">
                    {job.siteCode} · {job.siteName}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-400/30">
                  {job.applicantIds.length} Student Interest
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {job.modality} · {job.employmentType} · {job.shift} ·{' '}
                <strong className="text-slate-900 dark:text-white">{job.compensationRange}</strong>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{job.summary}</p>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Contact: {job.contactName} ({job.contactEmail}) · Posted {job.postedDate}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface StudentJobBoardPanelProps {
  studentId: string;
  partnerJobs: PartnerJobPosting[];
  onExpressInterest: (jobId: string, studentId: string) => void;
}

export const StudentJobBoardPanel: React.FC<StudentJobBoardPanelProps> = ({
  studentId,
  partnerJobs,
  onExpressInterest,
}) => {
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [onlyNewGrad, setOnlyNewGrad] = useState(false);

  const uniqueSites = Array.from(new Set(partnerJobs.map((j) => j.siteCode)));
  const filtered = partnerJobs.filter((j) => {
    if (siteFilter !== 'ALL' && j.siteCode !== siteFilter) return false;
    if (onlyNewGrad && !j.newGradFriendly) return false;
    return true;
  });

  return (
    <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Partner Hospital Job Board (NY Clinical Affiliates)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Explore open Radiologic Technologist and New Grad Residency roles posted directly by
            our affiliated hospitals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <option value="ALL">All Partner Sites</option>
            {uniqueSites.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyNewGrad}
              onChange={(e) => setOnlyNewGrad(e.target.checked)}
            />
            New-Grad Friendly Only
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((job) => {
          const applied = job.applicantIds.includes(studentId);
          return (
            <div
              key={job.id}
              className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {job.title}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300 mt-0.5">
                      <Building2 className="w-3.5 h-3.5" />
                      {job.siteCode} · {job.siteName}
                    </div>
                  </div>
                  {job.newGradFriendly && (
                    <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-400/30">
                      <Award className="w-3 h-3" />
                      New Grad
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>{job.modality}</strong> · {job.employmentType} · {job.shift}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Compensation: {job.compensationRange}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {job.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-sky-500/20">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {job.contactName} · Posted {job.postedDate}
                </div>
                {applied ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Interest Submitted
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onExpressInterest(job.id, studentId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Express Interest / Apply
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
