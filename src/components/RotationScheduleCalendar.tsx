import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { SITE_FILTER_CODES } from '../data/clinicalData';
import { ClinicalSite, ScheduleEvent } from '../types';

export type ScheduleDateViewMode = 'today' | 'week' | 'month' | 'custom' | 'all';

interface RotationScheduleCalendarProps {
  mode: 'student' | 'proctor' | 'admin';
  variant: 'desktop' | 'mobile';
  events: ScheduleEvent[];
  clinicalSites: ClinicalSite[];
  siteFilter: string;
  setSiteFilter: (code: string) => void;
  studentId?: string;
  enableDateFilters?: boolean;
  onReportUnableToAttend?: (event: ScheduleEvent) => void;
  onAssignProctorClick?: (event: ScheduleEvent) => void;
}

export function isShiftShortfallOrRatioAlert(
  ev: ScheduleEvent,
  clinicalSites: ClinicalSite[]
): { hasShortfall: boolean; isRatioExceeded: boolean; activeStudentCount: number } {
  const siteMeta = clinicalSites.find((s) => s.code === ev.siteCode || s.id === ev.siteId);
  const requiresProctor =
    siteMeta?.requiresSiteProctor !== undefined
      ? siteMeta.requiresSiteProctor
      : ev.siteCode !== 'NO_ASSIGNMENT';
  const absentIds = new Set((ev.absentStudents || []).map((a) => a.studentId));
  const activeStudentCount = ev.students.filter((st) => !absentIds.has(st.id)).length;
  const hasShortfall = requiresProctor && activeStudentCount > 0 && !ev.proctorName;
  const isRatioExceeded = requiresProctor && activeStudentCount > 4;
  return { hasShortfall, isRatioExceeded, activeStudentCount };
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDateLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function formatDateLocalIso(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(iso: string, delta: number): string {
  const dt = parseIsoDateLocal(iso);
  dt.setDate(dt.getDate() + delta);
  return formatDateLocalIso(dt);
}

function getWeekBounds(anchorIso: string): { start: string; end: string } {
  const dt = parseIsoDateLocal(anchorIso);
  const day = dt.getDay(); // 0=Sun..6=Sat
  const startDt = new Date(dt);
  startDt.setDate(dt.getDate() - day);
  const endDt = new Date(startDt);
  endDt.setDate(startDt.getDate() + 6);
  return { start: formatDateLocalIso(startDt), end: formatDateLocalIso(endDt) };
}

function getMonthBounds(anchorIso: string): { start: string; end: string; label: string } {
  const dt = parseIsoDateLocal(anchorIso);
  const startDt = new Date(dt.getFullYear(), dt.getMonth(), 1);
  const endDt = new Date(dt.getFullYear(), dt.getMonth() + 1, 0);
  const label = startDt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return { start: formatDateLocalIso(startDt), end: formatDateLocalIso(endDt), label };
}

function formatShortRangeLabel(startIso: string, endIso: string): string {
  const s = parseIsoDateLocal(startIso);
  const e = parseIsoDateLocal(endIso);
  const fmt = (dt: Date) =>
    dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (startIso === endIso) {
    return s.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return `${fmt(s)} – ${fmt(e)}, ${e.getFullYear()}`;
}

export const RotationScheduleCalendar: React.FC<RotationScheduleCalendarProps> = ({
  mode,
  variant,
  events,
  clinicalSites,
  siteFilter,
  setSiteFilter,
  studentId,
  enableDateFilters = false,
  onReportUnableToAttend,
  onAssignProctorClick,
}) => {
  const isMobile = variant === 'mobile';
  const todayIso = useMemo(() => getLocalTodayIso(), []);
  const [dateView, setDateView] = useState<ScheduleDateViewMode>('week');
  const [anchorDate, setAnchorDate] = useState<string>(todayIso);
  const [customStart, setCustomStart] = useState<string>(getWeekBounds(todayIso).start);
  const [customEnd, setCustomEnd] = useState<string>(getWeekBounds(todayIso).end);

  const activeDateRange = useMemo(() => {
    if (!enableDateFilters || dateView === 'all') return null;
    if (dateView === 'today') {
      return {
        start: anchorDate,
        end: anchorDate,
        label: formatShortRangeLabel(anchorDate, anchorDate),
      };
    }
    if (dateView === 'week') {
      const bounds = getWeekBounds(anchorDate);
      return {
        start: bounds.start,
        end: bounds.end,
        label: formatShortRangeLabel(bounds.start, bounds.end),
      };
    }
    if (dateView === 'month') {
      const bounds = getMonthBounds(anchorDate);
      return {
        start: bounds.start,
        end: bounds.end,
        label: bounds.label,
      };
    }
    const start = customStart <= customEnd ? customStart : customEnd;
    const end = customStart <= customEnd ? customEnd : customStart;
    return {
      start,
      end,
      label: formatShortRangeLabel(start, end),
    };
  }, [enableDateFilters, dateView, anchorDate, customStart, customEnd]);

  const handleStepDate = (direction: -1 | 1) => {
    if (dateView === 'today') {
      setAnchorDate((prev) => addDays(prev, direction));
    } else if (dateView === 'week') {
      setAnchorDate((prev) => addDays(prev, direction * 7));
    } else if (dateView === 'month') {
      setAnchorDate((prev) => {
        const dt = parseIsoDateLocal(prev);
        dt.setMonth(dt.getMonth() + direction, 1);
        return formatDateLocalIso(dt);
      });
    }
  };

  const visibleEvents = useMemo(() => {
    return events
      .filter((ev) => {
        const matchesSite = siteFilter === 'ALL' || ev.siteCode === siteFilter;
        if (!matchesSite) return false;
        if (mode === 'student' && studentId) {
          if (!ev.students.some((s) => s.id === studentId)) return false;
        }
        if (activeDateRange) {
          if (ev.date < activeDateRange.start || ev.date > activeDateRange.end) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, siteFilter, mode, studentId, activeDateRange]);

  const filterPills = useMemo(() => {
    const base =
      mode === 'student'
        ? (['ALL', 'NYU', 'MSK', 'LHR', 'NY', 'NO_ASSIGNMENT'] as string[])
        : [...SITE_FILTER_CODES];
    // Include ALL configured clinical sites (e.g. newly saved MSK or custom facilities)
    // plus any ad-hoc event site codes created at runtime.
    const siteCodes = clinicalSites
      .filter((s) => !s.archived && s.code)
      .map((s) => s.code);
    const eventCodes = events.map((e) => e.siteCode).filter(Boolean);
    const extraCodes = Array.from(
      new Set([...siteCodes, ...eventCodes].filter((code) => code && !base.includes(code)))
    );
    return [...base, ...extraCodes];
  }, [mode, clinicalSites, events]);

  const formatRoleLabel = (role: string) => {
    switch (role) {
      case 'SITE_PROCTOR':
        return 'Site Proctor';
      case 'STAFF_PROCTOR':
        return 'Staff Proctor';
      case 'STAFF_PRECEPTOR':
        return 'Staff Preceptor';
      case 'CLINICAL_INSTRUCTOR':
        return 'Clinical Instructor';
      case 'STAFF_SUPERVISOR':
        return 'Staff Supervisor';
      case 'STAFF_TECH':
        return 'Staff Tech';
      default:
        return role || 'Proctor';
    }
  };

  return (
    <div
      className={`${
        isMobile ? 'p-4 rounded-2xl' : 'p-5 rounded-2xl'
      } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {mode === 'student'
                ? 'My Clinical Rotation Calendar'
                : mode === 'proctor'
                ? 'Full Student Rotation Calendar'
                : 'Multi-Site Clinical Schedule & Coverage'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {mode === 'student'
              ? 'View assigned shifts, proctor coverage, or report an absence.'
              : mode === 'proctor'
              ? 'Filter by Today, Weekly, Monthly, or Custom Date Range across NY sites.'
              : '4:1 student-to-proctor ratio monitoring with instant proctor shortfall assignment.'}
          </p>
        </div>

        {/* Cushioned Site Code Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {filterPills.map((code) => {
            const active = siteFilter === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setSiteFilter(code)}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-all cursor-pointer border ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400 shadow-xs'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-[#041434] dark:text-slate-300 dark:border-sky-500/25 dark:hover:border-sky-400/50'
                }`}
              >
                {code === 'NO_ASSIGNMENT' ? (mode === 'student' ? 'Didactic' : 'NO_ASSIGNMENT') : code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Filter Bar (Today / Weekly / Monthly / Custom Date Range / All Dates) */}
      {enableDateFilters && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434]/85 border border-slate-200 dark:border-sky-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'Weekly' },
                { id: 'month', label: 'Monthly' },
                { id: 'custom', label: 'Custom Range' },
                { id: 'all', label: 'All Scheduled' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDateView(opt.id);
                  if (opt.id === 'today') {
                    setAnchorDate(todayIso);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  dateView === opt.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-xs'
                    : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-sky-500/25 hover:border-sky-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {dateView === 'all' ? (
            <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
              Showing all scheduled rotations ({visibleEvents.length} shifts)
            </div>
          ) : dateView === 'custom' ? (
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>From</span>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white font-semibold"
                />
              </label>
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>To</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white font-semibold"
                />
              </label>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => handleStepDate(-1)}
                  aria-label="Previous period"
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-sky-950/60 text-slate-600 dark:text-slate-200 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {activeDateRange?.label}
                </span>
                <button
                  type="button"
                  onClick={() => handleStepDate(1)}
                  aria-label="Next period"
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-sky-950/60 text-slate-600 dark:text-slate-200 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {dateView === 'today' && (
                <input
                  type="date"
                  value={anchorDate}
                  onChange={(e) => e.target.value && setAnchorDate(e.target.value)}
                  aria-label="Select date"
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white font-semibold"
                />
              )}

              {anchorDate !== todayIso && (
                <button
                  type="button"
                  onClick={() => setAnchorDate(todayIso)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 cursor-pointer"
                >
                  Jump to Today
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {visibleEvents.length === 0 ? (
        <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-sky-500/25 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <div>
            No scheduled rotations found for{' '}
            <strong>{activeDateRange ? activeDateRange.label : 'selected dates'}</strong>
            {siteFilter !== 'ALL' ? (
              <>
                {' '}
                at site <strong>{siteFilter}</strong>
              </>
            ) : null}
            .
          </div>
          {enableDateFilters && dateView !== 'all' && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {dateView === 'today' && (
                <button
                  type="button"
                  onClick={() => setDateView('week')}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] text-xs font-bold cursor-pointer"
                >
                  Switch to Weekly View
                </button>
              )}
              <button
                type="button"
                onClick={() => setDateView('all')}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-sky-500/25 dark:text-sky-200 border border-sky-400/30 text-xs font-bold cursor-pointer"
              >
                Show All Scheduled Dates
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          className={`grid gap-3 ${
            isMobile
              ? 'grid-cols-1'
              : mode === 'student'
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
          }`}
        >
          {visibleEvents.map((ev) => {
            const { hasShortfall, isRatioExceeded, activeStudentCount } =
              isShiftShortfallOrRatioAlert(ev, clinicalSites);
            const studentAbsence = studentId
              ? (ev.absentStudents || []).find((a) => a.studentId === studentId)
              : undefined;
            const siteMeta = clinicalSites.find((s) => s.code === ev.siteCode || s.id === ev.siteId);
            const capacity = siteMeta?.studentCapacity;
            const resolvedAddress = ev.siteAddress || siteMeta?.address;

            return (
              <div
                key={ev.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition-all ${
                  studentAbsence || hasShortfall || isRatioExceeded
                    ? 'bg-rose-50/60 dark:bg-rose-950/25 border-rose-300 dark:border-rose-500/40'
                    : 'bg-slate-50/75 dark:bg-[#041434]/75 border-slate-200 dark:border-sky-500/20'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {ev.dayLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {ev.isAdHoc && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
                          Ad-Hoc
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-slate-900 text-white dark:bg-sky-500/25 dark:text-sky-200 dark:border dark:border-sky-400/35">
                        {ev.siteCode === 'NO_ASSIGNMENT' ? 'Didactic' : ev.siteCode}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {ev.shiftTime}
                    </span>
                    {capacity && ev.siteCode !== 'NO_ASSIGNMENT' && mode !== 'student' && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          activeStudentCount > capacity
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <Users className="w-3 h-3" />
                        {activeStudentCount}/{capacity} cap
                      </span>
                    )}
                  </div>

                  {resolvedAddress && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1">
                      <MapPin className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                      <span className="truncate" title={resolvedAddress}>
                        {ev.siteName} · {resolvedAddress}
                      </span>
                    </div>
                  )}

                  {ev.exceptionNote && (
                    <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                      • {ev.exceptionNote}
                    </div>
                  )}

                  {/* Scheduled Students Pills (Proctor & Admin views) */}
                  {mode !== 'student' && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {ev.students.map((st) => {
                        const absence = (ev.absentStudents || []).find(
                          (a) => a.studentId === st.id
                        );
                        return (
                          <span
                            key={st.id}
                            title={absence ? `Absent: ${absence.reason}` : st.fullName}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                              absence
                                ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-500/40 line-through'
                                : 'bg-white text-slate-800 border-slate-200 dark:bg-[#071c46] dark:text-slate-100 dark:border-sky-500/30'
                            }`}
                          >
                            {st.shortName}{' '}
                            <span
                              className={
                                absence
                                  ? 'text-rose-700 dark:text-rose-300 no-underline'
                                  : 'text-sky-700 dark:text-sky-300'
                              }
                            >
                              {absence ? '[Absent]' : '[Student]'}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Absence details in Proctor/Admin */}
                  {mode !== 'student' && ev.absentStudents && ev.absentStudents.length > 0 && (
                    <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-100/70 dark:bg-rose-950/50 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30">
                      {ev.absentStudents.map((ab) => (
                        <div key={ab.studentId}>
                          Absence: {ab.shortName} — {ab.reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer: Proctor Supervision Capsule / Shortfall Badge / Student Unable to Attend */}
                <div className="pt-2 border-t border-slate-200/80 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2">
                  {mode === 'student' ? (
                    studentAbsence ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>Unable to Attend ({studentAbsence.reason})</span>
                      </span>
                    ) : (
                      <>
                        {ev.proctorShortName ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                            <UserCheck className="w-3 h-3 shrink-0" />
                            <span>
                              {ev.siteCode === 'NO_ASSIGNMENT' ? 'Didactic' : ev.siteCode}:{' '}
                              {ev.proctorShortName}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Proctor Pending</span>
                          </span>
                        )}
                        {onReportUnableToAttend && (
                          <button
                            type="button"
                            onClick={() => onReportUnableToAttend(ev)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 dark:text-rose-200 dark:border-rose-500/40 cursor-pointer transition-colors"
                          >
                            Unable to Attend
                          </button>
                        )}
                      </>
                    )
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5 w-full justify-between">
                      {ev.proctorShortName && !hasShortfall ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
                          <UserCheck className="w-3 h-3 shrink-0" />
                          <span>
                            {ev.siteCode}: {ev.proctorShortName} ({formatRoleLabel(ev.proctorRole)})
                          </span>
                        </span>
                      ) : hasShortfall ? (
                        mode === 'admin' && onAssignProctorClick ? (
                          <button
                            type="button"
                            onClick={() => onAssignProctorClick(ev)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 dark:bg-rose-500/25 dark:hover:bg-rose-500/35 dark:text-rose-200 dark:border-rose-400/50 cursor-pointer transition-colors"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300" />
                            <span>: Assign Proctor</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Unassigned Proctor</span>
                          </span>
                        )
                      ) : (
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                          No Site Proctor Required
                        </span>
                      )}

                      {isRatioExceeded && (
                        mode === 'admin' && onAssignProctorClick ? (
                          <button
                            type="button"
                            onClick={() => onAssignProctorClick(ev)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                          >
                            <ShieldAlert className="w-3 h-3" />
                            <span>{activeStudentCount}:1 · : Assign Proctor</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
                            <ShieldAlert className="w-3 h-3" />
                            <span>{activeStudentCount}:1 Ratio (&gt;4:1)</span>
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
