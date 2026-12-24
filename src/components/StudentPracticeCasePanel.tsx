import React, { useMemo, useState } from 'react';
import { BookOpen, Building2, Plus, Search, X } from 'lucide-react';
import {
  CLINICAL_SITES,
  PRACTICE_CASE_ROLES,
  RADIOLOGY_EXAMS,
} from '../data/clinicalData';
import { ClinicalSite, PracticeCaseEntry, PracticeCaseRole } from '../types';

interface StudentPracticeCasePanelProps {
  variant: 'desktop' | 'mobile';
  cases: PracticeCaseEntry[];
  clinicalSites?: ClinicalSite[];
  onAddPracticeCase: (payload: {
    procedureId?: string;
    examPerformed: string;
    region: string;
    siteName: string;
    date: string;
    studentRole: PracticeCaseRole;
    learningTakeaways: string;
  }) => void;
}

export const StudentPracticeCasePanel: React.FC<StudentPracticeCasePanelProps> = ({
  variant,
  cases,
  clinicalSites = CLINICAL_SITES,
  onAddPracticeCase,
}) => {
  const isMobile = variant === 'mobile';
  const [examPerformed, setExamPerformed] = useState(RADIOLOGY_EXAMS[0]?.name || 'Chest Routine (PA & Lateral)');
  const [siteId, setSiteId] = useState(clinicalSites[0]?.id || 'SITE-01');
  const [date, setDate] = useState('2026-12-06');
  const [studentRole, setStudentRole] = useState<PracticeCaseRole>('Performed Under Direct Supervision');
  const [learningTakeaways, setLearningTakeaways] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | PracticeCaseRole>('ALL');
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

  const roleCounts = useMemo(
    () => ({
      direct: cases.filter((c) => c.studentRole === 'Performed Under Direct Supervision').length,
      assisted: cases.filter((c) => c.studentRole === 'Assisted Positioning & Collimation').length,
      observed: cases.filter((c) => c.studentRole === 'Observed Protocol').length,
    }),
    [cases]
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesRole = roleFilter === 'ALL' || c.studentRole === roleFilter;
      const matchesQuery =
        !q ||
        c.examPerformed.toLowerCase().includes(q) ||
        c.siteName.toLowerCase().includes(q) ||
        c.learningTakeaways.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [cases, searchQuery, roleFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examPerformed.trim() || !learningTakeaways.trim()) return;
    const matchedExam = RADIOLOGY_EXAMS.find((ex) => ex.name === examPerformed);
    const site = clinicalSites.find((s) => s.id === siteId) || clinicalSites[0];
    onAddPracticeCase({
      procedureId: matchedExam?.id,
      examPerformed: examPerformed.trim(),
      region: matchedExam?.region || 'General Radiography',
      siteName: site.name,
      date,
      studentRole,
      learningTakeaways: learningTakeaways.trim(),
    });
    setLearningTakeaways('');
    if (isMobile) setMobileFormOpen(false);
  };

  const roleColor = (role: PracticeCaseRole) => {
    if (role === 'Performed Under Direct Supervision') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/40';
    }
    if (role === 'Assisted Positioning & Collimation') {
      return 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/40';
    }
    return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-600/50';
  };

  const formContent = (
    <form
      onSubmit={handleSubmit}
      className={`${
        isMobile ? 'p-4 rounded-2xl' : 'p-6 rounded-xl sticky top-20'
      } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-bold text-base">
        <BookOpen className="w-5 h-5" />
        <span>Log Practice / Assisted Case</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Document non-competency clinical exam volume to track positioning reps, fluoroscopy observation, and trauma exposure.
      </p>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Exam Performed *
        </label>
        <input
          type="text"
          list="radteaching-practice-exams"
          required
          value={examPerformed}
          onChange={(e) => setExamPerformed(e.target.value)}
          placeholder="Select or type clinical exam..."
          className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        />
        <datalist id="radteaching-practice-exams">
          {RADIOLOGY_EXAMS.map((ex) => (
            <option key={ex.id} value={ex.name} />
          ))}
        </datalist>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Student Role *
        </label>
        <select
          value={studentRole}
          onChange={(e) => setStudentRole(e.target.value as PracticeCaseRole)}
          className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        >
          {PRACTICE_CASE_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Clinical Site
          </label>
          <select
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
          >
            {clinicalSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Date *
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Learning Takeaways *
        </label>
        <textarea
          rows={3}
          required
          placeholder="Document positioning tips, tube angulation, immobilization, or protocol takeaways..."
          value={learningTakeaways}
          onChange={(e) => setLearningTakeaways(e.target.value)}
          className="w-full p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs"
        />
      </div>

      <button
        type="submit"
        className="w-full min-h-[44px] py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs cursor-pointer"
      >
        Save Practice Case Entry
      </button>
    </form>
  );

  return (
    <div className="w-full space-y-5">
      {/* Volume Summary Strip */}
      <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'} gap-3 tabular-nums`}>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Total Practice Volume</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{cases.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Direct Supervision</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{roleCounts.direct}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Assisted Positioning</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{roleCounts.assisted}</div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Observed Protocols</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{roleCounts.observed}</div>
        </div>
      </div>

      {isMobile ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setMobileFormOpen((prev) => !prev)}
            className="w-full min-h-[46px] rounded-xl bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{mobileFormOpen ? 'Close Practice Case Form' : 'Log Practice / Assisted Case'}</span>
          </button>
          {mobileFormOpen && formContent}
        </div>
      ) : null}

      <div className={`w-full grid grid-cols-1 ${isMobile ? '' : 'xl:grid-cols-12'} gap-6 items-start`}>
        {!isMobile && <div className="xl:col-span-4">{formContent}</div>}

        <div className={`${isMobile ? '' : 'xl:col-span-8'} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
              Practice &amp; Assisted Clinical Volume ({filteredCases.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search exam or takeaway..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'ALL' | PracticeCaseRole)}
                className="px-3 py-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">All Roles</option>
                {PRACTICE_CASE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredCases.length === 0 ? (
              <div className="p-8 rounded-xl bg-white dark:bg-[#071c46]/80 border border-slate-200 dark:border-sky-500/20 text-center text-xs text-slate-500 dark:text-slate-400">
                No practice cases match your filters.
              </div>
            ) : (
              filteredCases.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm dark:shadow-none space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono tabular-nums text-sky-700 dark:text-sky-400">
                        {entry.id} · {entry.date} · {entry.region}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {entry.examPerformed}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${
                          entry.verified || entry.verificationStatus === 'Verified'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40'
                            : 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-500/40'
                        }`}
                      >
                        {entry.verified || entry.verificationStatus === 'Verified'
                          ? `Verified${entry.verifiedBy ? ` · ${entry.verifiedBy}` : ''}`
                          : 'Pending Verification'}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${roleColor(
                          entry.studentRole
                        )}`}
                      >
                        {entry.studentRole}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <Building2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>{entry.siteName}</span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/15 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <span className="font-semibold text-sky-800 dark:text-sky-300">Takeaways: </span>
                    {entry.learningTakeaways}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
