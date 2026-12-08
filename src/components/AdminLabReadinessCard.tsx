import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Lock, RotateCcw, Unlock, User } from 'lucide-react';
import {
  ANATOMICAL_REGIONS,
  INITIAL_DIDACTIC_COURSES,
  RADIOLOGY_EXAMS,
} from '../data/clinicalData';
import { DidacticCourseMapping, StudentProfile } from '../types';

interface AdminLabReadinessCardProps {
  variant: 'desktop' | 'mobile';
  labClearedRegions: Record<string, boolean>;
  students?: StudentProfile[];
  studentLabOverrides?: Record<string, Record<string, boolean>>;
  didacticCourses?: DidacticCourseMapping[];
  onToggleLabRegion: (region: string, studentId?: string) => void;
  onToggleDidacticCourse?: (courseId: string, studentId?: string) => void;
  onResetStudentLabOverrides?: (studentId: string) => void;
}

export const AdminLabReadinessCard: React.FC<AdminLabReadinessCardProps> = ({
  variant,
  labClearedRegions,
  students = [],
  studentLabOverrides = {},
  didacticCourses = INITIAL_DIDACTIC_COURSES,
  onToggleLabRegion,
  onToggleDidacticCourse,
  onResetStudentLabOverrides,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('ALL');
  const isMobile = variant === 'mobile';
  const regions = ANATOMICAL_REGIONS.filter((r) => r !== 'ALL');

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const currentStudentOverrides =
    selectedStudentId !== 'ALL' ? studentLabOverrides[selectedStudentId] || {} : {};
  const overrideCount = Object.keys(currentStudentOverrides).length;

  const isRegionCleared = (region: string) => {
    if (selectedStudentId !== 'ALL' && currentStudentOverrides[region] !== undefined) {
      return currentStudentOverrides[region];
    }
    return labClearedRegions[region] !== false;
  };

  const isCourseCompleted = (course: DidacticCourseMapping) => {
    if (
      selectedStudentId !== 'ALL' &&
      course.studentOverrides &&
      course.studentOverrides[selectedStudentId] !== undefined
    ) {
      return course.studentOverrides[selectedStudentId];
    }
    return course.programCompleted;
  };

  const clearedCount = regions.filter((r) => isRegionCleared(r)).length;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm overflow-hidden">
      <div
        className={`${
          isMobile ? 'px-4 py-3.5' : 'px-5 py-4'
        } border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3`}
      >
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Didactic Course-to-Competency Curriculum Map &amp; &ldquo;Lab Cleared&rdquo; Gate
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Link didactic courses (RAD-101 through RAD-302) directly to ARRT competency regions or customize individual student overrides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {students.length > 0 && (
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <select
                aria-label="Filter Lab Readiness Gate by specific student"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="ALL">All Students (Program Default)</option>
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
            {clearedCount} / {regions.length} Cleared
          </span>
        </div>
      </div>

      {/* Selected Student Context Bar */}
      {selectedStudent && (
        <div className="px-5 py-2.5 bg-sky-50/80 dark:bg-sky-950/35 border-b border-sky-200 dark:border-sky-500/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-sky-900 dark:text-sky-200">
            Filtering for <strong>{selectedStudent.name}</strong> ({selectedStudent.cohort} ·{' '}
            {selectedStudent.assignedSite}) —{' '}
            {overrideCount > 0
              ? `${overrideCount} custom region override${overrideCount === 1 ? '' : 's'} active`
              : 'inheriting Program Default lab readiness'}
          </div>
          {overrideCount > 0 && onResetStudentLabOverrides && (
            <button
              type="button"
              onClick={() => onResetStudentLabOverrides(selectedStudent.id)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-sky-300 dark:border-sky-400/40 text-sky-800 dark:text-sky-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset to Program Default
            </button>
          )}
        </div>
      )}

      {/* Didactic Course-to-Competency Curriculum Mapping Section */}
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
              Toggling a course unlocks or locks all mapped ARRT competency regions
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
                            selectedStudentId === 'ALL' ? undefined : selectedStudentId
                          );
                        } else {
                          course.mappedRegions.forEach((reg) =>
                            onToggleLabRegion(
                              reg,
                              selectedStudentId === 'ALL' ? undefined : selectedStudentId
                            )
                          );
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

      <div className={`${isMobile ? 'p-4' : 'p-5'}`}>
        <div
          className={`grid ${
            isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'
          }`}
        >
          {regions.map((region) => {
            const isCleared = isRegionCleared(region);
            const hasStudentOverride =
              selectedStudentId !== 'ALL' && currentStudentOverrides[region] !== undefined;
            const examCount = RADIOLOGY_EXAMS.filter((e) => e.region === region).length;
            const mappedCourse = didacticCourses.find((c) => c.mappedRegions.includes(region));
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
                    {mappedCourse && (
                      <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200 font-mono text-[9px] font-bold">
                        {mappedCourse.courseCode}
                      </span>
                    )}
                    {hasStudentOverride && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-200 text-[9px] font-extrabold">
                        Student Override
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
                      {isCleared ? 'Lab Cleared' : 'Lab Pending'}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onToggleLabRegion(
                      region,
                      selectedStudentId === 'ALL' ? undefined : selectedStudentId
                    )
                  }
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
                      Unlock
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          Changes immediately update the Student Exam Selector and record an entry in the Admin System Audit Trail.
        </p>
      </div>
    </section>
  );
};
