import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lock,
  RotateCcw,
  ShieldCheck,
  Unlock,
  User,
  Users,
} from 'lucide-react';
import {
  ARRT_ANATOMICAL_REGIONS,
  getExamsForStandard,
  getRequiredPracticeCaseCount,
} from '../data/arrtStandards';
import { INITIAL_DIDACTIC_COURSES, RADIOLOGY_EXAMS } from '../data/clinicalData';
import {
  DidacticCourseMapping,
  PracticeCaseEntry,
  PracticeGateOverride,
  StudentProfile,
} from '../types';

interface AdminLabReadinessCardProps {
  variant: 'desktop' | 'mobile';
  labClearedRegions: Record<string, boolean>;
  students?: StudentProfile[];
  cohortLabOverrides?: Record<string, Record<string, boolean>>;
  studentLabOverrides?: Record<string, Record<string, boolean>>;
  didacticCourses?: DidacticCourseMapping[];
  practiceCases?: PracticeCaseEntry[];
  practiceGateOverrides?: PracticeGateOverride[];
  canIssuePracticeOverride?: boolean;
  onToggleLabRegion: (region: string, studentId?: string, cohortName?: string) => void;
  onToggleDidacticCourse?: (courseId: string, studentId?: string, cohortName?: string) => void;
  onResetCohortLabOverrides?: (cohortName: string) => void;
  onResetStudentLabOverrides?: (studentId: string) => void;
  onCreatePracticeOverride?: (payload: {
    studentId: string;
    procedureId: string;
    reason: string;
  }) => void;
}

export const AdminLabReadinessCard: React.FC<AdminLabReadinessCardProps> = ({
  variant,
  labClearedRegions,
  students = [],
  cohortLabOverrides = {},
  studentLabOverrides = {},
  didacticCourses = INITIAL_DIDACTIC_COURSES,
  practiceCases = [],
  practiceGateOverrides = [],
  canIssuePracticeOverride = true,
  onToggleLabRegion,
  onToggleDidacticCourse,
  onResetCohortLabOverrides,
  onResetStudentLabOverrides,
  onCreatePracticeOverride,
}) => {
  const [scopeTier, setScopeTier] = useState<'program' | 'cohort' | 'student'>('program');
  const [selectedCohort, setSelectedCohort] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [overrideStudentId, setOverrideStudentId] = useState<string>(students[0]?.id || '');
  const [overrideProcId, setOverrideProcId] = useState<string>(RADIOLOGY_EXAMS[0]?.id || 'IMG-01');
  const [overrideReason, setOverrideReason] = useState<string>('');
  const [showOverrideForm, setShowOverrideForm] = useState(false);

  const isMobile = variant === 'mobile';
  const regions = ARRT_ANATOMICAL_REGIONS.filter((r) => r !== 'ALL');

  const cohortList = useMemo(() => {
    const set = new Set<string>([
      'Class of 2027 - Cohort A',
      'Class of 2027 - Cohort B',
      'Class of 2028 - Cohort A',
    ]);
    students.forEach((s) => {
      if (s.cohort) set.add(s.cohort);
    });
    Object.keys(cohortLabOverrides).forEach((c) => set.add(c));
    return Array.from(set);
  }, [students, cohortLabOverrides]);

  const activeCohort = selectedCohort || cohortList[0] || 'Class of 2027 - Cohort A';
  const activeStudent =
    students.find((s) => s.id === selectedStudentId) || students[0] || undefined;

  const currentCohortOverrides =
    scopeTier === 'cohort'
      ? cohortLabOverrides[activeCohort] || {}
      : scopeTier === 'student' && activeStudent
      ? cohortLabOverrides[activeStudent.cohort] || {}
      : {};
  const currentStudentOverrides =
    scopeTier === 'student' && activeStudent ? studentLabOverrides[activeStudent.id] || {} : {};

  const activeOverrideCount =
    scopeTier === 'cohort'
      ? Object.keys(currentCohortOverrides).length
      : scopeTier === 'student'
      ? Object.keys(currentStudentOverrides).length
      : 0;

  const isRegionCleared = (region: string) => {
    if (scopeTier === 'student' && currentStudentOverrides[region] !== undefined) {
      return currentStudentOverrides[region];
    }
    if (
      (scopeTier === 'cohort' || scopeTier === 'student') &&
      currentCohortOverrides[region] !== undefined
    ) {
      return currentCohortOverrides[region];
    }
    return labClearedRegions[region] !== false;
  };

  const getRegionSourceLabel = (region: string): string | null => {
    if (scopeTier === 'student' && currentStudentOverrides[region] !== undefined) {
      return 'Student Override';
    }
    if (
      (scopeTier === 'cohort' || scopeTier === 'student') &&
      currentCohortOverrides[region] !== undefined
    ) {
      return 'Cohort Approval';
    }
    return null;
  };

  const isCourseCompleted = (course: DidacticCourseMapping) => {
    if (
      scopeTier === 'student' &&
      activeStudent &&
      course.studentOverrides &&
      course.studentOverrides[activeStudent.id] !== undefined
    ) {
      return course.studentOverrides[activeStudent.id];
    }
    return course.programCompleted;
  };

  const clearedCount = regions.filter((r) => isRegionCleared(r)).length;

  const handleToggleTarget = (region: string) => {
    if (scopeTier === 'student' && activeStudent) {
      onToggleLabRegion(region, activeStudent.id, undefined);
    } else if (scopeTier === 'cohort') {
      onToggleLabRegion(region, undefined, activeCohort);
    } else {
      onToggleLabRegion(region, undefined, undefined);
    }
  };

  const handleOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreatePracticeOverride || !overrideStudentId || !overrideProcId || !overrideReason.trim())
      return;
    onCreatePracticeOverride({
      studentId: overrideStudentId,
      procedureId: overrideProcId,
      reason: overrideReason.trim(),
    });
    setOverrideReason('');
    setShowOverrideForm(false);
  };

  const overrideTargetStudent = students.find((s) => s.id === overrideStudentId) || students[0];
  const overrideCatalog = getExamsForStandard(overrideTargetStudent?.arrtStandardVersion || '2027');

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm overflow-hidden">
      <div
        className={`${
          isMobile ? 'px-4 py-3.5' : 'px-5 py-4'
        } border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3`}
      >
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Faculty Anatomy Approval Gate (Program → Cohort → Student)</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Admins &amp; Clinical Instructors approve anatomical categories before students can
            request Competencies. Students may still log Practice Cases for unapproved anatomy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 3-Tier Scope Selector */}
          <div className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/25 text-[11px] font-bold">
            {(
              [
                { id: 'program', label: 'Program Default' },
                { id: 'cohort', label: 'Cohort' },
                { id: 'student', label: 'Student' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setScopeTier(t.id)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition ${
                  scopeTier === t.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {scopeTier === 'cohort' && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <select
                aria-label="Select Cohort for Faculty Anatomy Approval"
                value={activeCohort}
                onChange={(e) => setSelectedCohort(e.target.value)}
                className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs font-bold text-slate-900 dark:text-white"
              >
                {cohortList.map((c) => {
                  const hasOv = cohortLabOverrides[c] && Object.keys(cohortLabOverrides[c]).length > 0;
                  return (
                    <option key={c} value={c}>
                      {c}
                      {hasOv ? ' ★ Custom' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {scopeTier === 'student' && students.length > 0 && (
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <select
                aria-label="Select Student for Faculty Anatomy Override"
                value={activeStudent?.id || ''}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs font-bold text-slate-900 dark:text-white"
              >
                {students.map((st) => {
                  const hasOv =
                    studentLabOverrides[st.id] &&
                    Object.keys(studentLabOverrides[st.id]).length > 0;
                  return (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.id}){hasOv ? ' ★ Custom' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <span className="text-xs font-bold tabular-nums text-cyan-700 dark:text-cyan-300 px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-500/15">
            {clearedCount} / {regions.length} Approved
          </span>
        </div>
      </div>

      {/* Scope Context Bar */}
      {scopeTier === 'cohort' && (
        <div className="px-5 py-2.5 bg-purple-50/80 dark:bg-purple-950/30 border-b border-purple-200 dark:border-purple-500/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-purple-950 dark:text-purple-100">
            Managing Cohort Approvals for <strong>{activeCohort}</strong> —{' '}
            {activeOverrideCount > 0
              ? `${activeOverrideCount} cohort anatomy approval override${
                  activeOverrideCount === 1 ? '' : 's'
                } active`
              : 'inheriting Program Default approvals'}
          </div>
          {activeOverrideCount > 0 && onResetCohortLabOverrides && (
            <button
              type="button"
              onClick={() => onResetCohortLabOverrides(activeCohort)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-purple-300 dark:border-purple-400/40 text-purple-800 dark:text-purple-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Cohort to Default
            </button>
          )}
        </div>
      )}

      {scopeTier === 'student' && activeStudent && (
        <div className="px-5 py-2.5 bg-sky-50/80 dark:bg-sky-950/35 border-b border-sky-200 dark:border-sky-500/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-sky-900 dark:text-sky-200">
            Managing Individual Overrides for <strong>{activeStudent.name}</strong> (
            {activeStudent.cohort} · ARRT {activeStudent.arrtStandardVersion || '2027'}) —{' '}
            {activeOverrideCount > 0
              ? `${activeOverrideCount} custom student override${
                  activeOverrideCount === 1 ? '' : 's'
                } active`
              : 'inheriting Cohort → Program Default approvals'}
          </div>
          {activeOverrideCount > 0 && onResetStudentLabOverrides && (
            <button
              type="button"
              onClick={() => onResetStudentLabOverrides(activeStudent.id)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-sky-300 dark:border-sky-400/40 text-sky-800 dark:text-sky-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Student Overrides
            </button>
          )}
        </div>
      )}

      {/* Optional Didactic Course Mapping */}
      {didacticCourses.length > 0 && (
        <div
          className={`${
            isMobile ? 'p-4' : 'px-5 pt-4 pb-2'
          } border-b border-slate-200/80 dark:border-slate-800 space-y-2.5`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
              <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Didactic Course-to-Competency Curriculum Mapping</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Toggling a course unlocks or locks all mapped ARRT regions
            </span>
          </div>
          <div
            className={`grid ${
              isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5'
            }`}
          >
            {didacticCourses.map((course) => {
              const completed = isCourseCompleted(course);
              return (
                <div
                  key={course.id}
                  className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                    completed
                      ? 'border-sky-200 dark:border-sky-500/30 bg-sky-50/40 dark:bg-sky-950/20'
                      : 'border-amber-300 dark:border-amber-500/35 bg-amber-50/50 dark:bg-amber-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
                          {course.courseCode}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {course.courseTitle}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {course.term} · {course.credits} cr · {course.instructor}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onToggleDidacticCourse) {
                          onToggleDidacticCourse(
                            course.id,
                            scopeTier === 'student' ? activeStudent?.id : undefined,
                            scopeTier === 'cohort' ? activeCohort : undefined
                          );
                        } else {
                          course.mappedRegions.forEach((reg) => handleToggleTarget(reg));
                        }
                      }}
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-extrabold border cursor-pointer transition ${
                        completed
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                          : 'bg-amber-600 hover:bg-amber-700 text-white border-amber-600'
                      }`}
                    >
                      {completed ? 'Completed' : 'In Progress'}
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      Mapped Regions:
                    </span>{' '}
                    {course.mappedRegions.join(' · ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 11 ARRT Anatomy Categories Grid */}
      <div className={`${isMobile ? 'p-4' : 'p-5'} space-y-4`}>
        <div
          className={`grid ${
            isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'
          }`}
        >
          {regions.map((region) => {
            const isCleared = isRegionCleared(region);
            const sourceBadge = getRegionSourceLabel(region);
            const examCount = RADIOLOGY_EXAMS.filter((e) => e.region === region).length;
            return (
              <div
                key={region}
                className={`rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 ${
                  isCleared
                    ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-amber-300 dark:border-amber-500/35 bg-amber-50/60 dark:bg-amber-950/25'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {region}
                    </p>
                    {sourceBadge && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-200 text-[9px] font-extrabold">
                        {sourceBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {examCount} procedures ·{' '}
                    <span
                      className={
                        isCleared
                          ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                          : 'font-semibold text-amber-700 dark:text-amber-300'
                      }
                    >
                      {isCleared ? 'Faculty Approved (Comps Open)' : 'Practice Cases Only'}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleTarget(region)}
                  className={`${
                    isMobile ? 'min-h-[40px]' : 'min-h-[34px]'
                  } px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer shrink-0 ${
                    isCleared
                      ? 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isCleared ? (
                    <>
                      <Lock className="w-3 h-3" />
                      Lock
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3" />
                      Approve
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Auditable Faculty-Signed Pre-Comp Practice Gate Overrides */}
        {canIssuePracticeOverride && onCreatePracticeOverride && students.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    Auditable Faculty-Signed Pre-Comp Practice Overrides (3 Mandatory / 2 Elective)
                  </span>
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Defaults are hardcoded (3 verified cases for Mandatory, 2 for Elective). Use a
                  signed override only for documented exceptions (e.g., transfer credit).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOverrideForm((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                {showOverrideForm ? 'Close Override Form' : '+ Issue Faculty Override'}
              </button>
            </div>

            {showOverrideForm && (
              <form
                onSubmit={handleOverrideSubmit}
                className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                      Student
                    </label>
                    <select
                      value={overrideStudentId}
                      onChange={(e) => setOverrideStudentId(e.target.value)}
                      className="w-full min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                    >
                      {students.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} ({st.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                      Procedure
                    </label>
                    <select
                      value={overrideProcId}
                      onChange={(e) => setOverrideProcId(e.target.value)}
                      className="w-full min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                    >
                      {overrideCatalog.map((ex) => {
                        const req = getRequiredPracticeCaseCount(
                          ex,
                          overrideTargetStudent?.arrtStandardVersion || '2027'
                        );
                        const verifiedCnt = practiceCases.filter(
                          (c) =>
                            c.studentId === overrideStudentId &&
                            (c.procedureId === ex.id || c.examPerformed === ex.name) &&
                            (c.verified || c.verificationStatus === 'Verified')
                        ).length;
                        return (
                          <option key={ex.id} value={ex.id}>
                            [{ex.type}] {ex.name} ({verifiedCnt}/{req} verified)
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                    Written Clinical Justification (Logged Permanently in Audit Trail) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Transfer student completed 4 verified Chest Routine cases at prior JRCERT program."
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    className="w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Sign &amp; Record Faculty Override
                  </button>
                </div>
              </form>
            )}

            {practiceGateOverrides.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {practiceGateOverrides.map((ov) => (
                  <div
                    key={ov.id}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-[11px] space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 dark:text-white">
                        {ov.studentName} · {ov.procedureName}
                      </strong>
                      <span className="px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-bold text-[10px]">
                        {ov.signedByRole}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">{ov.reason}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      Signed by {ov.signedByName} · {ov.signedAt} ({ov.verifiedCountAtOverride}/
                      {ov.requiredCount} verified at override)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          Changes immediately update Student Competency access and record an entry in the Admin
          Audit Trail.
        </p>
      </div>
    </section>
  );
};
