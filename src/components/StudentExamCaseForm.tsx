import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  FileImage,
  Lock,
  Plus,
  Search,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  INITIAL_DIDACTIC_COURSES,
  PRACTICE_CASE_ROLES,
  RADIOLOGY_EXAMS,
  REPEAT_REASON_CATEGORIES,
} from '../data/clinicalData';
import {
  ClinicalSite,
  DidacticCourseMapping,
  PracticeCaseRole,
  RadiologyExam,
  RepeatReasonCategory,
  ShiftAttendanceRecord,
  StudentFormState,
  StudentStats,
} from '../types';
import { AnatomicalBodyMapFilter } from './AnatomicalBodyMapFilter';

interface StudentExamCaseFormProps {
  variant: 'desktop' | 'mobile';
  form: StudentFormState;
  clinicalSites: ClinicalSite[];
  filteredRadiologyExams: RadiologyExam[];
  labClearedRegions: Record<string, boolean>;
  didacticCourses?: DidacticCourseMapping[];
  studentStats: StudentStats;
  activeShift: ShiftAttendanceRecord | undefined;
  defaultScheduledSiteId: string;
  onSubmitExam: (e: React.FormEvent) => void;
  onAddPracticeCase: (payload: {
    examPerformed: string;
    region: string;
    siteName: string;
    date: string;
    studentRole: PracticeCaseRole;
    learningTakeaways: string;
  }) => void;
}

export const StudentExamCaseForm: React.FC<StudentExamCaseFormProps> = ({
  variant,
  form,
  clinicalSites,
  filteredRadiologyExams,
  labClearedRegions,
  didacticCourses = INITIAL_DIDACTIC_COURSES,
  studentStats,
  activeShift,
  defaultScheduledSiteId,
  onSubmitExam,
  onAddPracticeCase,
}) => {
  const isMobile = variant === 'mobile';
  const clinicalSelectableSites = clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT');

  // Strict lock when checked in via geofence; editable default to scheduled site when off-shift
  const isSiteLocked = Boolean(activeShift);
  const lockedSite = activeShift
    ? clinicalSites.find((s) => s.id === activeShift.siteId)
    : undefined;
  const effectiveSiteId = isSiteLocked
    ? activeShift!.siteId
    : form.selectedSiteId || defaultScheduledSiteId || clinicalSelectableSites[0]?.id || 'SITE-NYU';
  const effectiveSite =
    clinicalSites.find((s) => s.id === effectiveSiteId) || clinicalSelectableSites[0];

  const selectedProc =
    RADIOLOGY_EXAMS.find((p) => p.id === form.selectedProcId) ||
    filteredRadiologyExams[0] ||
    RADIOLOGY_EXAMS[0];
  const isSelectedProcLabPending =
    selectedProc ? labClearedRegions[selectedProc.region] === false : false;

  const handleAddViewRow = () => {
    form.setViewEntries((prev) => [
      ...prev,
      {
        id: `VW-${Date.now()}-${prev.length + 1}`,
        viewName: '',
        kvp: '70',
        mas: '5.0',
        sid: '40"',
      },
    ]);
  };

  const handleUpdateViewRow = (
    id: string,
    field: 'viewName' | 'kvp' | 'mas' | 'sid',
    value: string
  ) => {
    form.setViewEntries((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleRemoveViewRow = (id: string) => {
    form.setViewEntries((prev) => (prev.length <= 1 ? prev : prev.filter((row) => row.id !== id)));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.logMode === 'quick_case') {
      onAddPracticeCase({
        examPerformed: selectedProc.name,
        region: selectedProc.region,
        siteName: effectiveSite?.name || 'NYU Langone Clinical Center',
        date: form.datePerformed,
        studentRole: form.quickCaseRole,
        learningTakeaways:
          form.quickCaseTakeaways.trim() ||
          `Logged via Quick Case List at ${effectiveSite?.code || effectiveSite?.name || 'Clinical Site'}.`,
      });
      form.setQuickCaseTakeaways('');
      return;
    }
    onSubmitExam(e);
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className={`${
        isMobile ? 'p-4' : 'p-6'
      } rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-5`}
    >
      {/* Header + Competency vs Case List Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-sky-500/20 pb-3.5">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            Log Radiology Exam or Practice Case
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isSiteLocked ? (
              <>
                Geofence check-in active — locked to{' '}
                <strong className="text-emerald-700 dark:text-emerald-300">
                  {lockedSite?.code || effectiveSite?.code} ({effectiveSite?.name})
                </strong>
                .
              </>
            ) : (
              <>
                Off-shift mode — defaults to scheduled site{' '}
                <strong className="text-sky-700 dark:text-sky-300">
                  {effectiveSite?.code}
                </strong>{' '}
                (editable for retrospective logging).
              </>
            )}
          </p>
        </div>

        {/* Competency vs Quick Case List Mode Toggle */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
          <button
            type="button"
            onClick={() => form.setLogMode('competency')}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
              form.logMode === 'competency'
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Competency
          </button>
          <button
            type="button"
            onClick={() => form.setLogMode('quick_case')}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1 ${
              form.logMode === 'quick_case'
                ? 'bg-teal-600 text-white dark:bg-teal-400 dark:text-[#041434]'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Case List</span>
          </button>
        </div>
      </div>

      {/* Interactive Anatomical Body-Map Filter (Placed Above Exam Search Box) */}
      <AnatomicalBodyMapFilter
        variant={variant}
        selectedRegion={form.selectedRegionFilter}
        onSelectRegion={(region) => form.setSelectedRegionFilter(region)}
        labClearedRegions={labClearedRegions}
      />

      {/* Row 1: Checked-In Site Lock / Selector + Exam Search + Procedure Dropdown */}
      <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
        {/* Clinical Site (Strict Lock When Checked In; Editable Default When Off-Shift) */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
            Clinical Site {isSiteLocked ? '(Geofence Locked)' : '(Scheduled Site Default)'}
          </label>
          {isSiteLocked ? (
            <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-emerald-400 dark:border-emerald-400/50 bg-emerald-50 dark:bg-emerald-950/35 text-xs font-extrabold text-emerald-900 dark:text-emerald-100 flex items-center justify-between gap-2">
              <span className="truncate">
                {effectiveSite?.code} — {effectiveSite?.name}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-200/80 dark:bg-emerald-500/25 text-emerald-900 dark:text-emerald-200 text-[10px] shrink-0">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            </div>
          ) : (
            <select
              value={effectiveSiteId}
              onChange={(e) => form.setSelectedSiteId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-semibold"
            >
              {clinicalSelectableSites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Exam Search */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
            Search Radiology Exam
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search Chest, Wrist, C-Spine, Fluoro..."
              value={form.examSearchQuery}
              onChange={(e) => form.setExamSearchQuery(e.target.value)}
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
            />
          </div>
        </div>

        {/* Procedure Dropdown with Lab Cleared vs Lab Pending Indicator */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
            Select Procedure ({filteredRadiologyExams.length} shown)
          </label>
          <select
            value={form.selectedProcId}
            onChange={(e) => form.setSelectedProcId(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-semibold"
          >
            {filteredRadiologyExams.map((ex) => {
              const cleared = labClearedRegions[ex.region] !== false;
              const linkedCourse = didacticCourses.find((c) => c.mappedRegions.includes(ex.region));
              return (
                <option key={ex.id} value={ex.id}>
                  [{ex.type}] {ex.name}
                  {linkedCourse ? ` (${linkedCourse.courseCode})` : ''} ·{' '}
                  {cleared ? 'Lab Cleared' : 'Practice Only (Lab Pending)'}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Linked Didactic Course Curriculum Mapping Strip */}
      {selectedProc && (() => {
        const mappedCourse = didacticCourses.find((c) =>
          c.mappedRegions.includes(selectedProc.region)
        );
        if (!mappedCourse) return null;
        return (
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#041434]/70 border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>
                Didactic Prerequisite:{' '}
                <strong className="font-mono text-sky-700 dark:text-sky-300">
                  {mappedCourse.courseCode}
                </strong>{' '}
                — <strong>{mappedCourse.courseTitle}</strong> ({mappedCourse.term})
              </span>
            </div>
            <span
              className={`font-bold ${
                isSelectedProcLabPending
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isSelectedProcLabPending
                ? 'In Progress · Lab Pending'
                : 'Course Completed · Lab Cleared'}
            </span>
          </div>
        );
      })()}

      {/* Didactic Lab Readiness Gate Informational Banner */}
      {form.logMode === 'competency' && isSelectedProcLabPending && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 text-xs text-amber-900 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-start gap-2 max-w-2xl">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Practice Only (Lab Pending) — {selectedProc.region}:</strong> Didactic lab
              clearance has not yet been unlocked for this region. Switch to{' '}
              <strong>Case List</strong> to log it in your Practice Case Log until your Program
              Director grants lab clearance.
            </div>
          </div>
          <button
            type="button"
            onClick={() => form.setLogMode('quick_case')}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            Switch to Case List
          </button>
        </div>
      )}

      {/* QUICK CASE LIST MODE (Unified with Practice Case Log) */}
      {form.logMode === 'quick_case' ? (
        <div className="space-y-3 p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/25 border border-teal-200 dark:border-teal-500/30">
          <div className="text-xs font-extrabold text-teal-900 dark:text-teal-200 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>Quick Case List Entry (Saves Directly to Practice Case Log)</span>
          </div>
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                Date Performed
              </label>
              <input
                type="date"
                value={form.datePerformed}
                onChange={(e) => form.setDatePerformed(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                Student Clinical Role
              </label>
              <select
                value={form.quickCaseRole}
                onChange={(e) => form.setQuickCaseRole(e.target.value as PracticeCaseRole)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {PRACTICE_CASE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
              Learning Takeaways / Positioning Notes
            </label>
            <textarea
              rows={2}
              value={form.quickCaseTakeaways}
              onChange={(e) => form.setQuickCaseTakeaways(e.target.value)}
              placeholder="e.g., Practiced oblique angulation, collimation, and breathing instructions..."
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs cursor-pointer shadow-sm"
            >
              Save to Practice Case Log
            </button>
          </div>
        </div>
      ) : (
        /* FULL COMPETENCY MODE WITH SEPARATE VIEWS + INDIVIDUAL TECHNIQUE PER VIEW */
        <div className="space-y-4">
          {/* Date, Patient Ref, Mode, Grid */}
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                Date Performed
              </label>
              <input
                type="date"
                required
                value={form.datePerformed}
                onChange={(e) => form.setDatePerformed(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                De-ID Patient Ref
              </label>
              <input
                type="text"
                required
                value={form.patientRef}
                onChange={(e) => form.setPatientRef(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                Execution Mode ({studentStats.simCount}/10 Sim)
              </label>
              <select
                value={form.execMode}
                onChange={(e) => form.setExecMode(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="Live Patient">Live Patient</option>
                <option value="Simulated">Simulated (No Beam)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                Grid / AEC Mode
              </label>
              <select
                value={form.gridMode}
                onChange={(e) => form.setGridMode(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
              >
                <option>Tabletop / Non-Grid</option>
                <option>Wall Bucky / AEC</option>
                <option>Table Bucky / AEC</option>
                <option>Bucky Grid / Manual</option>
                <option>Portable Grid / Manual</option>
                <option>C-Arm Pulsed Fluoro</option>
              </select>
            </div>
          </div>

          {/* Separate Radiographic Views + Individual Technique per View */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-500/25 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Radiographic Projections &amp; Individual Technique per View
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddViewRow}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#071c46] border border-sky-300 dark:border-sky-400/40 text-[11px] font-extrabold text-sky-700 dark:text-sky-300 hover:bg-sky-50 cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add View</span>
              </button>
            </div>

            {!isMobile && (
              <div className="grid grid-cols-12 gap-2 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <div className="col-span-5">Projection / View Name</div>
                <div className="col-span-2 text-center">kVp</div>
                <div className="col-span-2 text-center">mAs</div>
                <div className="col-span-2 text-center">SID</div>
                <div className="col-span-1 text-right">Del</div>
              </div>
            )}

            <div className="space-y-2">
              {form.viewEntries.map((row, idx) => (
                <div
                  key={row.id}
                  className={`${
                    isMobile ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-12 gap-2 items-center'
                  } p-2.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20`}
                >
                  <div className={isMobile ? 'col-span-3 flex items-center gap-2' : 'col-span-5'}>
                    <input
                      type="text"
                      required
                      placeholder={`View ${idx + 1} (e.g., PA Projection)`}
                      value={row.viewName}
                      onChange={(e) => handleUpdateViewRow(row.id, 'viewName', e.target.value)}
                      className="w-full min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/25 text-xs font-semibold text-slate-900 dark:text-white"
                    />
                    {isMobile && form.viewEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveViewRow(row.id)}
                        className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        aria-label="Remove view"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className={isMobile ? 'col-span-1' : 'col-span-2'}>
                    {isMobile && (
                      <span className="block text-[10px] font-bold text-slate-500 mb-0.5">kVp</span>
                    )}
                    <input
                      type="text"
                      required
                      placeholder="kVp"
                      value={row.kvp}
                      onChange={(e) => handleUpdateViewRow(row.id, 'kvp', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/25 text-xs font-mono text-center text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className={isMobile ? 'col-span-1' : 'col-span-2'}>
                    {isMobile && (
                      <span className="block text-[10px] font-bold text-slate-500 mb-0.5">mAs</span>
                    )}
                    <input
                      type="text"
                      required
                      placeholder="mAs"
                      value={row.mas}
                      onChange={(e) => handleUpdateViewRow(row.id, 'mas', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/25 text-xs font-mono text-center text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className={isMobile ? 'col-span-1' : 'col-span-2'}>
                    {isMobile && (
                      <span className="block text-[10px] font-bold text-slate-500 mb-0.5">SID</span>
                    )}
                    <input
                      type="text"
                      required
                      placeholder='40"'
                      value={row.sid}
                      onChange={(e) => handleUpdateViewRow(row.id, 'sid', e.target.value)}
                      className="w-full min-h-[36px] px-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/25 text-xs font-mono text-center text-slate-900 dark:text-white"
                    />
                  </div>
                  {!isMobile && (
                    <div className="col-span-1 text-right">
                      {form.viewEntries.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveViewRow(row.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                          aria-label="Remove view"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Repeat / Reject Image Analysis + De-Identified Reference Critique */}
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-500/20 space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300">
                Was a Repeat Exposure Required?
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => form.setRepeatRequired(false)}
                  className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                    !form.repeatRequired
                      ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-[#041434]'
                      : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                  }`}
                >
                  No — First-Time Diagnostic
                </button>
                <button
                  type="button"
                  onClick={() => form.setRepeatRequired(true)}
                  className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                    form.repeatRequired
                      ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-400 dark:text-[#041434]'
                      : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                  }`}
                >
                  Yes — Repeat Performed
                </button>
              </div>
              {form.repeatRequired && (
                <div>
                  <label className="block text-[11px] font-bold text-amber-800 dark:text-amber-300 mb-1">
                    Primary Repeat Reason (JRCERT Category)
                  </label>
                  <select
                    value={form.repeatReason}
                    onChange={(e) => form.setRepeatReason(e.target.value as RepeatReasonCategory)}
                    className="w-full min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-amber-300 dark:border-amber-500/40 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    {REPEAT_REASON_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-500/20 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-sky-300 flex items-center gap-1.5">
                <FileImage className="w-3.5 h-3.5" />
                <span>De-Identified Reference Radiograph / Critique Note (HIPAA-Scrubbed)</span>
              </label>
              <textarea
                rows={2}
                value={form.deIdCritiqueRef}
                onChange={(e) => form.setDeIdCritiqueRef(e.target.value)}
                placeholder="e.g., DEID-REF-WRIST-9540 — Carpals & distal radius/ulna visualized, scaphoid clear without rotation..."
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/25 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Student Positioning Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1">
              Student Clinical &amp; Positioning Notes
            </label>
            <textarea
              rows={2}
              value={form.studentNotes}
              onChange={(e) => form.setStudentNotes(e.target.value)}
              placeholder="Collimation, anatomical markers, shielding, patient condition, and coaching received..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
            />
          </div>

          {/* Truthfulness & In-Person Attestation */}
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-sky-50/70 dark:bg-[#041434] border border-sky-200 dark:border-sky-500/30 cursor-pointer">
            <input
              type="checkbox"
              checked={form.studentAttestChecked}
              onChange={(e) => form.setStudentAttestChecked(e.target.checked)}
              className="mt-0.5 accent-sky-600 dark:accent-sky-400"
            />
            <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong>Student Truthfulness &amp; In-Person Attestation:</strong> I attest that I
              physically performed this radiology examination at{' '}
              <strong>{effectiveSite?.name}</strong> under direct observation and that every
              projection, kVp, mAs, SID, and repeat status entered above is accurate.
            </span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSelectedProcLabPending}
              className={`px-6 py-2.5 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all ${
                isSelectedProcLabPending
                  ? 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-500 dark:text-[#041434] shadow-md cursor-pointer'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isSelectedProcLabPending
                  ? 'Lab Clearance Required (Use Case List)'
                  : 'Submit Competency for Proctor Sign-Off'}
              </span>
            </button>
          </div>
        </div>
      )}
    </form>
  );
};
