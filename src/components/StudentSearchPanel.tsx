import React, { useMemo, useState } from 'react';
import {
  Award,
  Building2,
  ChevronRight,
  ClipboardCheck,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { CLINICAL_SITES } from '../data/clinicalData';
import {
  ClinicalSite,
  CompetencyLog,
  ProctorProfile,
  StudentAssessment,
  StudentProfile,
} from '../types';

interface StudentSearchPanelProps {
  role: 'Proctor' | 'Admin';
  variant: 'desktop' | 'mobile';
  currentUserId: string;
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites?: ClinicalSite[];
  logs: CompetencyLog[];
  assessments: StudentAssessment[];
  onReviewLog?: (log: CompetencyLog) => void;
  onFilterByStudent?: (student: StudentProfile) => void;
  onStartAssessment?: (student: StudentProfile) => void;
}

export const StudentSearchPanel: React.FC<StudentSearchPanelProps> = ({
  role,
  variant,
  currentUserId,
  students,
  proctors,
  clinicalSites = CLINICAL_SITES,
  logs,
  assessments,
  onReviewLog,
  onFilterByStudent,
  onStartAssessment,
}) => {
  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<string>('all');
  const [siteFilter, setSiteFilter] = useState<string>('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');

  const proctorById = useMemo(() => {
    const map: Record<string, ProctorProfile> = {};
    proctors.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [proctors]);

  const enrichedStudents = useMemo(() => {
    return students.map((student) => {
      const studentLogs = logs.filter((l) => l.studentId === student.id);
      const verified = studentLogs.filter((l) => l.status === 'Verified').length;
      const pending = studentLogs.filter((l) => l.status === 'Pending Proctor').length;
      const rejected = studentLogs.filter((l) => l.status === 'Rejected').length;
      const mandatoryVerified = studentLogs.filter(
        (l) => l.status === 'Verified' && l.reqType === 'Mandatory'
      ).length;
      const studentAssessments = assessments.filter((a) => a.studentId === student.id);
      const proctor = proctorById[student.assignedProctorId];
      return {
        student,
        proctorName: proctor?.name || 'Unassigned',
        logs: studentLogs,
        assessments: studentAssessments,
        verified,
        pending,
        rejected,
        mandatoryVerified,
        isMyAssigned: student.assignedProctorId === currentUserId,
      };
    });
  }, [students, logs, assessments, proctorById, currentUserId]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedStudents.filter((item) => {
      const { student, proctorName, pending, isMyAssigned } = item;
      const matchesSite = siteFilter === 'ALL' || student.assignedSiteId === siteFilter;
      const matchesQuick =
        quickFilter === 'all' ||
        (quickFilter === 'assigned' && isMyAssigned) ||
        (quickFilter === 'pending' && pending > 0) ||
        (quickFilter === 'cohortA' && student.cohort.includes('Cohort A')) ||
        (quickFilter === 'cohortB' && student.cohort.includes('Cohort B'));

      const matchesQuery =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.id.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.cohort.toLowerCase().includes(q) ||
        student.assignedSite.toLowerCase().includes(q) ||
        proctorName.toLowerCase().includes(q);

      return matchesSite && matchesQuick && matchesQuery;
    });
  }, [enrichedStudents, query, quickFilter, siteFilter]);

  const activeEntry =
    filteredStudents.find((e) => e.student.id === selectedStudentId) ||
    filteredStudents[0] ||
    null;

  const filterOptions =
    role === 'Proctor'
      ? [
          { id: 'all', label: 'All Students' },
          { id: 'assigned', label: 'My Assigned' },
          { id: 'pending', label: 'Needs Review' },
        ]
      : [
          { id: 'all', label: 'All Students' },
          { id: 'cohortA', label: 'Cohort A' },
          { id: 'cohortB', label: 'Cohort B' },
          { id: 'pending', label: 'Needs Review' },
        ];

  const isMobile = variant === 'mobile';

  return (
    <div className="w-full space-y-4">
      {/* Search & Filter Control Header */}
      <div
        className={`${
          isMobile ? 'p-4 rounded-2xl' : 'p-5 rounded-xl'
        } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3.5`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className={`${
                isMobile ? 'text-base' : 'text-lg'
              } font-bold text-slate-900 dark:text-white flex items-center gap-2`}
            >
              <Users className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>Student Directory &amp; Search</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Showing {filteredStudents.length} of {students.length} students · Search by name, ID, email, site, or proctor
            </p>
          </div>
        </div>

        <div className={isMobile ? 'space-y-2.5' : 'grid grid-cols-1 lg:grid-cols-12 gap-3'}>
          {/* Instant Live Search Input */}
          <div className={isMobile ? 'relative' : 'lg:col-span-6 relative'}>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student name, ID (STU-2027-04), site, or proctor..."
              aria-label="Search students"
              className={`w-full ${
                isMobile ? 'min-h-[44px] rounded-xl text-sm' : 'py-2.5 rounded-lg text-sm'
              } pl-10 pr-9 bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Clinical Site Filter */}
          <div className={isMobile ? '' : 'lg:col-span-3'}>
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              aria-label="Filter students by clinical site"
              className={`w-full ${
                isMobile ? 'min-h-[44px] rounded-xl text-xs' : 'py-2.5 rounded-lg text-xs'
              } px-3 bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white`}
            >
              <option value="ALL">All Clinical Sites</option>
              {clinicalSites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Segmented Filters */}
          <div
            className={`${
              isMobile ? 'flex flex-wrap gap-1.5' : 'lg:col-span-3 flex items-center gap-1'
            } p-1 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20`}
          >
            {filterOptions.map((opt) => {
              const active = quickFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setQuickFilter(opt.id)}
                  className={`flex-1 ${
                    isMobile ? 'min-h-[38px] px-2.5' : 'py-1.5 px-2'
                  } rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredStudents.length === 0 ? (
        <div
          className={`${
            isMobile ? 'p-6 rounded-2xl' : 'p-10 rounded-xl'
          } bg-white dark:bg-[#071c46]/80 border border-slate-200 dark:border-sky-500/20 text-center space-y-2.5`}
        >
          <Search className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            No matching students found
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search query or switching the site/cohort filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setQuickFilter('all');
              setSiteFilter('ALL');
            }}
            className="min-h-[40px] px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          className={
            isMobile
              ? 'space-y-4'
              : 'w-full grid grid-cols-1 xl:grid-cols-12 gap-6 items-start'
          }
        >
          {/* Student List Column */}
          <div className={isMobile ? 'space-y-2.5' : 'xl:col-span-5 space-y-2.5'}>
            {filteredStudents.map((entry) => {
              const { student, proctorName, verified, pending, isMyAssigned } = entry;
              const isSelected = activeEntry?.student.id === student.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => setSelectedStudentId(student.id)}
                  className={`w-full text-left ${
                    isMobile ? 'p-4 rounded-2xl' : 'p-4 rounded-xl'
                  } border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/90 dark:bg-sky-950/60 border-sky-500 dark:border-sky-400 shadow-sm'
                      : 'bg-white dark:bg-[#071c46]/85 border-slate-200 dark:border-sky-500/20 hover:border-sky-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400">
                        <span>{student.id}</span>
                        {role === 'Proctor' && isMyAssigned && (
                          <>
                            <span>·</span>
                            <span className="font-sans font-semibold text-emerald-700 dark:text-emerald-300">
                              Assigned to You
                            </span>
                          </>
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {student.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                        {student.cohort} · {student.assignedSite}
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 mt-1 transition-colors ${
                        isSelected
                          ? 'text-sky-600 dark:text-sky-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-sky-500/15 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400 truncate">
                      Proctor:{' '}
                      <strong className="text-slate-800 dark:text-slate-200 font-medium">
                        {proctorName.split(',')[0]}
                      </strong>
                    </span>
                    <div className="flex items-center gap-2.5 font-semibold shrink-0">
                      <span className="text-emerald-700 dark:text-emerald-300">
                        {verified} Verified
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span
                        className={
                          pending > 0
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {pending} Pending
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Student Clinical Profile & Exams Panel */}
          {activeEntry && (
            <div
              className={`${
                isMobile
                  ? 'p-4 rounded-2xl space-y-4'
                  : 'xl:col-span-7 p-6 rounded-xl sticky top-20 space-y-5'
              } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none`}
            >
              {/* Student Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-sky-500/20">
                <div className="min-w-0">
                  <div className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {activeEntry.student.id} · {activeEntry.student.cohort}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {activeEntry.student.name}
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{activeEntry.student.email}</span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-medium">
                      <Building2 className="w-3.5 h-3.5" />
                      {activeEntry.student.assignedSite}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Assigned Proctor:{' '}
                    <strong className="text-slate-900 dark:text-white font-semibold">
                      {activeEntry.proctorName}
                    </strong>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                  {onFilterByStudent && (
                    <button
                      type="button"
                      onClick={() => onFilterByStudent(activeEntry.student)}
                      className="min-h-[40px] px-3.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-[#041434] dark:hover:bg-sky-950/70 dark:border-sky-500/30 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>{role === 'Proctor' ? 'Open Queue' : 'View Records'}</span>
                    </button>
                  )}
                  {onStartAssessment && (
                    <button
                      type="button"
                      onClick={() => onStartAssessment(activeEntry.student)}
                      className="min-h-[40px] px-3.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Award className="w-4 h-4" />
                      <span>Assess Student</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Compact Metric Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Verified
                  </div>
                  <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    {activeEntry.verified}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Pending Review
                  </div>
                  <div className="text-xl font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">
                    {activeEntry.pending}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Mandatory
                  </div>
                  <div className="text-xl font-extrabold text-sky-700 dark:text-sky-300 mt-0.5">
                    {activeEntry.mandatoryVerified}/35
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Standing
                  </div>
                  <div
                    className={`text-xs font-bold mt-1.5 ${
                      activeEntry.student.standing === 'On Track'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {activeEntry.student.standing}
                  </div>
                </div>
              </div>

              {/* Recent Competency Logs for This Student */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-sky-800 dark:text-sky-300 tabular-nums">
                    Logged Radiology Competencies ({activeEntry.logs.length})
                  </h4>
                </div>

                {activeEntry.logs.length === 0 ? (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-xs text-slate-500 dark:text-slate-400">
                    No competency exams logged for this student yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-sky-500/15 border border-slate-200 dark:border-sky-500/20 rounded-xl overflow-hidden">
                    {activeEntry.logs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 bg-slate-50/70 dark:bg-[#041434]/75 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {log.id} · {log.datePerformed} · Patient {log.patientRef}
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                            {log.procedureName}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {log.siteName} · {log.viewsTaken}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className={`text-xs font-bold ${
                              log.status === 'Verified'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : log.status === 'Rejected'
                                ? 'text-rose-700 dark:text-rose-300'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {log.status}
                          </span>
                          {role === 'Proctor' &&
                            log.status === 'Pending Proctor' &&
                            onReviewLog && (
                              <button
                                type="button"
                                onClick={() => onReviewLog(log)}
                                className="min-h-[38px] px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Review</span>
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
