import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CLINICAL_SITES } from '../data/clinicalData';
import {
  ClinicalSite,
  MakeUpShiftRequest,
  ProctorProfile,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  StudentProfile,
  Weekday,
} from '../types';
import {
  ALL_WEEKDAYS,
  calculateShiftHoursWithMeal,
  formatDistanceLabel,
  metersToFeet,
  summarizeAttendanceKpis,
} from '../utils/geofence';

interface SiteAssignmentsAttendancePanelProps {
  variant: 'desktop' | 'mobile';
  sectionMode?: 'all' | 'assignments-only' | 'attendance-only';
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites?: ClinicalSite[];
  assignments: SiteRotationAssignment[];
  attendanceRecords: ShiftAttendanceRecord[];
  makeUpRequests?: MakeUpShiftRequest[];
  onReviewMakeUpShift?: (requestId: string, decision: 'Approved' | 'Declined') => void;
  onSaveAssignment: (payload: {
    studentId: string;
    proctorId: string;
    siteId: string;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate?: string;
    endDate?: string;
  }) => void;
  onRemoveAssignment: (assignmentId: string) => void;
}

export const SiteAssignmentsAttendancePanel: React.FC<
  SiteAssignmentsAttendancePanelProps
> = ({
  variant,
  sectionMode = 'all',
  students,
  proctors,
  clinicalSites = CLINICAL_SITES,
  assignments,
  attendanceRecords,
  makeUpRequests = [],
  onReviewMakeUpShift,
  onSaveAssignment,
  onRemoveAssignment,
}) => {
  const isMobile = variant === 'mobile';
  const showAssignments = sectionMode === 'all' || sectionMode === 'assignments-only';
  const showAttendance = sectionMode === 'all' || sectionMode === 'attendance-only';

  // Rotation Assignment Form State
  const [studentId, setStudentId] = useState(students[0]?.id || 'STU-2027-04');
  const [proctorId, setProctorId] = useState(proctors[0]?.id || 'PRC-109');
  const [siteId, setSiteId] = useState(clinicalSites[0]?.id || 'SITE-01');
  const [assignedDays, setAssignedDays] = useState<Weekday[]>(['Mon', 'Wed', 'Fri']);
  const [shiftStart, setShiftStart] = useState('07:30');
  const [shiftEnd, setShiftEnd] = useState('16:00');
  const [startDate, setStartDate] = useState('2026-11-02');
  const [endDate, setEndDate] = useState('2026-12-18');

  // Admin Attendance Table Filter State
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'flagged' | 'ontime'>('all');
  const [attendanceSearch, setAttendanceSearch] = useState('');

  const selectedSiteObj = useMemo(
    () => clinicalSites.find((s) => s.id === siteId) || clinicalSites[0],
    [clinicalSites, siteId]
  );

  const kpis = useMemo(
    () => summarizeAttendanceKpis(assignments, attendanceRecords),
    [assignments, attendanceRecords]
  );

  const filteredAttendance = useMemo(() => {
    const q = attendanceSearch.trim().toLowerCase();
    return attendanceRecords.filter((rec) => {
      const matchesFlagFilter =
        attendanceFilter === 'all' ||
        (attendanceFilter === 'flagged' && rec.flags.length > 0) ||
        (attendanceFilter === 'ontime' && rec.flags.length === 0);
      const matchesQuery =
        !q ||
        rec.studentName.toLowerCase().includes(q) ||
        rec.studentId.toLowerCase().includes(q) ||
        rec.proctorName.toLowerCase().includes(q) ||
        rec.siteName.toLowerCase().includes(q) ||
        rec.date.includes(q) ||
        rec.flags.some((f) => f.toLowerCase().includes(q));
      return matchesFlagFilter && matchesQuery;
    });
  }, [attendanceRecords, attendanceFilter, attendanceSearch]);

  const toggleDay = (day: Weekday) => {
    setAssignedDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return ALL_WEEKDAYS.filter((d) => prev.includes(d) || d === day);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !proctorId || !siteId || assignedDays.length === 0) return;
    onSaveAssignment({
      studentId,
      proctorId,
      siteId,
      assignedDays,
      shiftStart,
      shiftEnd,
      startDate,
      endDate,
    });
  };

  const siteMap = useMemo(() => {
    const map: Record<string, ClinicalSite> = {};
    clinicalSites.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [clinicalSites]);

  return (
    <div className="w-full space-y-6">
      {/* 4 Summary Attendance KPI Cards */}
      {showAttendance && (
      <div
        className={`grid ${
          isMobile ? 'grid-cols-2 gap-3' : 'grid-cols-2 xl:grid-cols-4 gap-4'
        } tabular-nums`}
      >
        <div
          className={`${
            isMobile ? 'p-3.5 rounded-2xl' : 'p-5 rounded-xl'
          } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none`}
        >
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
            Active Assignments
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {kpis.activeAssignments}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Geofenced rotations
          </div>
        </div>

        <div
          className={`${
            isMobile ? 'p-3.5 rounded-2xl' : 'p-5 rounded-xl'
          } bg-white dark:bg-[#071c46]/90 border border-rose-200 dark:border-rose-500/35 shadow-sm dark:shadow-none`}
        >
          <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">Missed Days</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {kpis.missedDays}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            No check-in recorded
          </div>
        </div>

        <div
          className={`${
            isMobile ? 'p-3.5 rounded-2xl' : 'p-5 rounded-xl'
          } bg-white dark:bg-[#071c46]/90 border border-amber-200 dark:border-amber-400/35 shadow-sm dark:shadow-none`}
        >
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            Late Arrivals
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {kpis.lateArrivals}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            &gt;5m after start
          </div>
        </div>

        <div
          className={`${
            isMobile ? 'p-3.5 rounded-2xl' : 'p-5 rounded-xl'
          } bg-white dark:bg-[#071c46]/90 border border-amber-200 dark:border-amber-400/35 shadow-sm dark:shadow-none`}
        >
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            Early Departures
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {kpis.earlyDepartures}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            &gt;5m before shift end
          </div>
        </div>
      </div>
      )}

      {/* Section 1: Clinical Site & Proctor Rotation Assignment Builder + Active Roster */}
      {showAssignments && (
      <div
        className={
          isMobile
            ? 'space-y-4'
            : 'w-full grid grid-cols-1 xl:grid-cols-12 gap-6 items-start'
        }
      >
        {/* Left 5 Columns: Assign Rotation Form */}
        <form
          onSubmit={handleSubmit}
          className={`${
            isMobile ? 'p-4 rounded-2xl' : 'xl:col-span-5 p-6 rounded-xl'
          } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-4`}
        >
          <div className="border-b border-slate-200 dark:border-sky-500/20 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Assign Clinical Site &amp; Shift Rotation</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Assign or update a student&apos;s site, lead proctor, weekly rotation days, and scheduled shift hours.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Student *
            </label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-medium"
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
              Lead Proctor *
            </label>
            <select
              value={proctorId}
              onChange={(e) => setProctorId(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-medium"
            >
              {proctors.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Clinical Site &amp; Geofence *
            </label>
            <select
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-medium"
            >
              {clinicalSites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.geofenceRadiusFeet ?? metersToFeet(s.geofenceRadiusMeters)} ft)
                </option>
              ))}
            </select>
            <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="truncate">
                {selectedSiteObj.address || selectedSiteObj.name} · Geofence{' '}
                {selectedSiteObj.geofenceRadiusFeet ??
                  metersToFeet(selectedSiteObj.geofenceRadiusMeters)}{' '}
                ft
              </span>
            </div>
          </div>

          {/* Assigned Days Multi-Select Toggles (Mon–Sun) */}
          <div>
            <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
              Assigned Days of the Week *
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {ALL_WEEKDAYS.map((day) => {
                const selected = assignedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    aria-pressed={selected}
                    className={`min-h-[40px] rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434]'
                        : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-sky-400 dark:bg-[#041434] dark:border-sky-500/25 dark:text-slate-300'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scheduled Shift Hours */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                Shift Start *
              </label>
              <input
                type="time"
                required
                value={shiftStart}
                onChange={(e) => setShiftStart(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                Shift End *
              </label>
              <input
                type="time"
                required
                value={shiftEnd}
                onChange={(e) => setShiftEnd(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Rotation Date Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                Rotation Start Date *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                Rotation End Date *
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-600 dark:hover:from-sky-300 dark:hover:to-blue-500 dark:text-[#041434] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save Rotation Assignment</span>
          </button>
        </form>

        {/* Right 7 Columns: Active Site Assignments Roster */}
        <div
          className={`${
            isMobile ? 'p-4 rounded-2xl' : 'xl:col-span-7 rounded-xl overflow-hidden'
          } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm dark:shadow-none`}
        >
          <div className={`${isMobile ? 'pb-3' : 'p-5'} border-b border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2`}>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Active Site &amp; Proctor Rotations ({assignments.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes site GPS geofence coordinates and scheduled shift windows
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-sky-500/15">
            {assignments.map((asg) => {
              const site = siteMap[asg.siteId];
              return (
                <div
                  key={asg.id}
                  className={`${isMobile ? 'py-3.5' : 'p-4'} flex flex-wrap items-start justify-between gap-3`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400">
                      <span>{asg.id}</span>
                      <span>·</span>
                      <span>
                        {asg.shiftStart} – {asg.shiftEnd}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {asg.studentName}{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        ({asg.studentId})
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-medium">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        {asg.siteName}
                      </span>
                      <span>·</span>
                      <span>Proctor: {asg.proctorName.split(',')[0]}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Days: {asg.assignedDays.join(', ')}
                      </span>
                      {asg.startDate && asg.endDate && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-[11px] text-sky-700 dark:text-sky-300">
                            {asg.startDate} → {asg.endDate}
                          </span>
                        </>
                      )}
                      {site && (
                        <>
                          <span>·</span>
                          <span className="text-[11px]">
                            {site.address || site.name} (
                            {site.geofenceRadiusFeet ?? metersToFeet(site.geofenceRadiusMeters)}{' '}
                            ft)
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveAssignment(asg.id)}
                    title="Remove Rotation Assignment"
                    aria-label={`Remove rotation ${asg.id}`}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-600 hover:text-rose-700 dark:bg-[#041434] dark:hover:bg-rose-950/60 dark:border-sky-500/20 dark:hover:border-rose-500/40 dark:text-slate-300 dark:hover:text-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Section 2: Filterable Admin Geolocation Attendance & Punctuality Table */}
      {showAttendance && (
      <div
        className={`w-full ${
          isMobile ? 'p-4 rounded-2xl space-y-3.5' : 'rounded-xl overflow-hidden'
        } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm dark:shadow-none`}
      >
        <div
          className={`${
            isMobile ? 'space-y-3' : 'p-5 border-b border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-4'
          }`}
        >
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Geolocation Shift Attendance &amp; Punctuality Flags ({filteredAttendance.length})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Automated detection for Missed Days, Late Arrivals (&gt;5m), Early Departures (&gt;5m), and Offsite GPS Check-Ins
            </p>
          </div>

          <div className={isMobile ? 'space-y-2' : 'flex flex-wrap items-center gap-2.5'}>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search student, site, flag..."
                value={attendanceSearch}
                onChange={(e) => setAttendanceSearch(e.target.value)}
                className={`${
                  isMobile ? 'w-full min-h-[42px] rounded-xl' : 'w-56 py-2 rounded-lg'
                } pl-9 pr-8 bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white placeholder:text-slate-400`}
              />
              {attendanceSearch && (
                <button
                  type="button"
                  onClick={() => setAttendanceSearch('')}
                  aria-label="Clear attendance search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'flagged', label: 'Flagged Only' },
                  { id: 'ontime', label: 'On-Time' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAttendanceFilter(tab.id)}
                  className={`flex-1 px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    attendanceFilter === tab.id
                      ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isMobile ? (
          <div className="space-y-2.5">
            {filteredAttendance.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No attendance records match this filter.
              </div>
            ) : (
              filteredAttendance.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2 text-xs tabular-nums"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[11px] text-sky-700 dark:text-sky-400">
                        {rec.date} ({rec.dayOfWeek}) · {rec.scheduledStart}–{rec.scheduledEnd}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {rec.studentName}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">{rec.siteName}</div>
                    </div>
                    {rec.proctorVerified ? (
                      <span className="text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                        Signed
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-300 font-bold shrink-0">
                        Pending
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-slate-800 dark:text-slate-200">
                    In: {rec.checkInTime || '—'} · Out: {rec.checkOutTime || (rec.status === 'Active' ? 'Active' : '—')}
                  </div>
                  <div>
                    {rec.gpsStatus === 'Verified Onsite' ? (
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        Verified Onsite ({formatDistanceLabel(rec.checkInDistanceMeters)})
                      </span>
                    ) : rec.gpsStatus === 'Out of Bounds' ? (
                      <span className="text-rose-700 dark:text-rose-300 font-semibold">
                        Out of Bounds ({formatDistanceLabel(rec.checkInDistanceMeters)} away)
                      </span>
                    ) : (
                      <span className="text-rose-700 dark:text-rose-300 font-semibold">
                        No GPS Check-In
                      </span>
                    )}
                  </div>
                  <div className="pt-1.5 border-t border-slate-200 dark:border-sky-500/15">
                    {rec.flags.length === 0 ? (
                      <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                        On-Time · Compliant
                      </span>
                    ) : (
                      <span className="text-amber-800 dark:text-amber-300 font-bold">
                        {rec.flags.join(' · ')}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#041434]/80 text-sky-800 dark:text-sky-300 border-b border-slate-200 dark:border-sky-500/20">
                  <th className="py-3 px-4">Date &amp; Student</th>
                  <th className="py-3 px-4">Clinical Site &amp; Proctor</th>
                  <th className="py-3 px-4">Scheduled vs. Actual</th>
                  <th className="py-3 px-4">GPS Verification</th>
                  <th className="py-3 px-4">Compliance Flags</th>
                  <th className="py-3 px-4">Proctor Sign-Off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-sky-500/15 tabular-nums">
                {filteredAttendance.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 px-4 text-center text-slate-500 dark:text-slate-400"
                    >
                      No attendance records match this filter.
                    </td>
                  </tr>
                )}
                {filteredAttendance.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50 dark:hover:bg-sky-950/25 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {rec.studentName}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {rec.date} ({rec.dayOfWeek}) · {rec.studentId}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-900 dark:text-white font-medium">
                        {rec.siteName}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">
                        Proctor: {rec.proctorName.split(',')[0]}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <div className="text-slate-500 dark:text-slate-400">
                        Sched {rec.scheduledStart}–{rec.scheduledEnd}
                      </div>
                      <div className="text-slate-900 dark:text-white font-semibold">
                        In {rec.checkInTime || '—'} · Out{' '}
                        {rec.checkOutTime || (rec.status === 'Active' ? 'Active' : '—')}
                      </div>
                      {rec.checkInTime && rec.checkOutTime && (() => {
                        const hrs = calculateShiftHoursWithMeal(rec.checkInTime, rec.checkOutTime);
                        return hrs.netHours > 0 ? (
                          <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
                            Net {hrs.netHours.toFixed(1)}h{hrs.mealDeducted ? ' (-30m meal)' : ''}
                          </div>
                        ) : null;
                      })()}
                    </td>
                    <td className="py-3.5 px-4">
                      {rec.gpsStatus === 'Verified Onsite' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Verified Onsite ({formatDistanceLabel(rec.checkInDistanceMeters)})
                        </span>
                      ) : rec.gpsStatus === 'Out of Bounds' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-300">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          Out of Bounds ({formatDistanceLabel(rec.checkInDistanceMeters)} away)
                        </span>
                      ) : (
                        <span className="font-semibold text-rose-700 dark:text-rose-300">
                          No Check-In
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {rec.flags.length === 0 ? (
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">
                          On-Time
                        </span>
                      ) : (
                        <span className="font-bold text-amber-800 dark:text-amber-300">
                          {rec.flags.join(' · ')}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {rec.proctorVerified ? (
                        <div>
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Verified
                          </span>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {rec.proctorVerifiedAt}
                          </div>
                          {rec.coveringTechName && (
                            <div className="text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                              Covering: {rec.coveringTechName.split(',')[0]}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="font-semibold text-amber-700 dark:text-amber-300">
                          Awaiting Proctor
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
      )}

      {/* Section 3: Student Make-Up Shift Requests Queue */}
      {showAttendance && makeUpRequests.length > 0 && (
        <div
          className={`w-full ${
            isMobile ? 'p-4 rounded-2xl' : 'p-5 rounded-xl'
          } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm dark:shadow-none space-y-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>
                  Student Make-Up Shift Requests (
                  {makeUpRequests.filter((m) => m.status === 'Pending Approval').length} Pending)
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Approve or decline proposed make-up shifts submitted for missed or shortened clinical rotations
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {makeUpRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50 dark:bg-[#041434] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-mono text-[11px] text-sky-700 dark:text-sky-400 tabular-nums">
                    {req.id} · Deficit: {req.deficitHours.toFixed(1)} hrs · Source: {req.sourceDate} (
                    {req.sourceFlag})
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {req.studentName}{' '}
                    <span className="font-normal text-slate-600 dark:text-slate-300">
                      → {req.proposedDate} ({req.proposedShiftStart}–{req.proposedShiftEnd}) at{' '}
                      {req.proposedSiteName}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">{req.reason}</p>
                </div>

                {req.status === 'Pending Approval' && onReviewMakeUpShift ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onReviewMakeUpShift(req.id, 'Approved')}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewMakeUpShift(req.id, 'Declined')}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <div className="text-right shrink-0">
                    <span
                      className={`font-bold ${
                        req.status === 'Approved'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : req.status === 'Declined'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {req.status}
                    </span>
                    {req.reviewedBy && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        By {req.reviewedBy.split(',')[0]}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
