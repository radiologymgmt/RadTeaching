import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import { COVERING_TECHNOLOGISTS } from '../data/clinicalData';
import {
  CoveringTechnologist,
  MakeUpShiftRequest,
  ShiftAttendanceRecord,
} from '../types';
import { isCleanOnTimeShiftForBatch } from '../utils/geofence';

interface ProctorShiftSignOffPanelProps {
  variant: 'desktop' | 'mobile';
  attendanceRecords: ShiftAttendanceRecord[];
  onVerifyShift: (recordId: string, coveringTechId?: string) => void;
  onBatchVerifyShifts?: (recordIds: string[], coveringTechId?: string) => void;
  coveringTechnologists?: CoveringTechnologist[];
  makeUpRequests?: MakeUpShiftRequest[];
  onReviewMakeUpShift?: (requestId: string, decision: 'Approved' | 'Declined') => void;
}

function getConciseShiftFlags(rec: ShiftAttendanceRecord): Array<{ label: string; tone: 'rose' | 'amber' }> {
  const out: Array<{ label: string; tone: 'rose' | 'amber' }> = [];
  if (rec.status === 'Missed' || rec.flags.some((f) => f.toLowerCase().includes('missed'))) {
    out.push({ label: 'Missing', tone: 'rose' });
  }
  if (rec.gpsStatus === 'No Check-In') {
    out.push({ label: 'No GPS', tone: 'rose' });
  } else if (rec.gpsStatus === 'Out of Bounds' || rec.flags.some((f) => f.toLowerCase().includes('offsite'))) {
    out.push({ label: 'GPS Failed', tone: 'rose' });
  }
  if (rec.flags.some((f) => f.toLowerCase().includes('late'))) {
    out.push({ label: 'Late Arrival', tone: 'amber' });
  }
  if (rec.flags.some((f) => f.toLowerCase().includes('left early') || f.toLowerCase().includes('early'))) {
    out.push({ label: 'Left Early', tone: 'amber' });
  }
  return out;
}

export const ProctorShiftSignOffPanel: React.FC<ProctorShiftSignOffPanelProps> = ({
  variant,
  attendanceRecords,
  onVerifyShift,
  onBatchVerifyShifts,
  coveringTechnologists = COVERING_TECHNOLOGISTS,
  makeUpRequests = [],
  onReviewMakeUpShift,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'flagged' | 'verified'>('all');
  const [search, setSearch] = useState('');
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const [shiftCoveringTechMap, setShiftCoveringTechMap] = useState<Record<string, string>>({});
  const [batchCoveringTechId, setBatchCoveringTechId] = useState<string>('');
  const isMobile = variant === 'mobile';

  const counts = useMemo(
    () => ({
      all: attendanceRecords.length,
      pending: attendanceRecords.filter((r) => !r.proctorVerified).length,
      flagged: attendanceRecords.filter((r) => getConciseShiftFlags(r).length > 0).length,
      verified: attendanceRecords.filter((r) => r.proctorVerified).length,
    }),
    [attendanceRecords]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendanceRecords.filter((r) => {
      const conciseFlags = getConciseShiftFlags(r);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'pending' && !r.proctorVerified) ||
        (filter === 'flagged' && conciseFlags.length > 0) ||
        (filter === 'verified' && r.proctorVerified);
      const matchesQuery =
        !q ||
        r.studentName.toLowerCase().includes(q) ||
        r.date.includes(q) ||
        conciseFlags.some((f) => f.label.toLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [attendanceRecords, filter, search]);

  const cleanEligibleRecords = useMemo(
    () => filtered.filter((rec) => isCleanOnTimeShiftForBatch(rec)),
    [filtered]
  );

  const validSelectedIds = useMemo(() => {
    const eligibleSet = new Set(cleanEligibleRecords.map((r) => r.id));
    return selectedBatchIds.filter((id) => eligibleSet.has(id));
  }, [cleanEligibleRecords, selectedBatchIds]);

  const allCleanSelected =
    cleanEligibleRecords.length > 0 && validSelectedIds.length === cleanEligibleRecords.length;

  const batchSelectedSiteId = useMemo(() => {
    if (validSelectedIds.length === 0) return null;
    const selectedRecs = attendanceRecords.filter((r) => validSelectedIds.includes(r.id));
    const uniqueSiteIds = Array.from(new Set(selectedRecs.map((r) => r.siteId)));
    return uniqueSiteIds.length === 1 ? uniqueSiteIds[0] : null;
  }, [attendanceRecords, validSelectedIds]);

  const batchEligibleCoveringTechs = useMemo(() => {
    if (!batchSelectedSiteId) return [];
    return coveringTechnologists.filter((t) => t.siteId === batchSelectedSiteId);
  }, [coveringTechnologists, batchSelectedSiteId]);

  const toggleSelectBatchId = (recordId: string) => {
    setSelectedBatchIds((prev) =>
      prev.includes(recordId) ? prev.filter((id) => id !== recordId) : [...prev, recordId]
    );
  };

  const handleToggleSelectAllClean = () => {
    if (allCleanSelected) {
      setSelectedBatchIds([]);
    } else {
      setSelectedBatchIds(cleanEligibleRecords.map((r) => r.id));
    }
  };

  const handleRunBatchVerify = () => {
    if (validSelectedIds.length === 0) return;
    const effectiveCoveringId =
      batchSelectedSiteId && batchEligibleCoveringTechs.some((t) => t.id === batchCoveringTechId)
        ? batchCoveringTechId
        : undefined;
    if (onBatchVerifyShifts) {
      onBatchVerifyShifts(validSelectedIds, effectiveCoveringId);
    } else {
      validSelectedIds.forEach((id) => onVerifyShift(id, effectiveCoveringId));
    }
    setSelectedBatchIds([]);
    setBatchCoveringTechId('');
  };

  const pendingMakeUps = useMemo(
    () => makeUpRequests.filter((m) => m.status === 'Pending Approval'),
    [makeUpRequests]
  );

  return (
    <div className="w-full space-y-3">
      {/* Compact Header & Filter Strip */}
      <div
        className={`${
          isMobile ? 'p-3 rounded-2xl' : 'p-3.5 rounded-xl'
        } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-2.5`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>Student Attendance</span>
          </h2>

          {cleanEligibleRecords.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleSelectAllClean}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-sky-500/35 bg-slate-50 dark:bg-[#041434] text-[11px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                {allCleanSelected ? (
                  <CheckSquare className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>Select Clean ({cleanEligibleRecords.length})</span>
              </button>

              {validSelectedIds.length > 0 && batchEligibleCoveringTechs.length > 0 && (
                <select
                  value={batchCoveringTechId}
                  onChange={(e) => setBatchCoveringTechId(e.target.value)}
                  aria-label="Covering Tech"
                  className="px-2 py-1 rounded-lg border border-slate-300 dark:border-sky-500/35 bg-white dark:bg-[#041434] text-[11px] text-slate-800 dark:text-slate-200"
                >
                  <option value="">Lead Proctor</option>
                  {batchEligibleCoveringTechs.map((tech) => (
                    <option key={tech.id} value={tech.id}>
                      Cover: {tech.name}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                disabled={validSelectedIds.length === 0}
                onClick={handleRunBatchVerify}
                className={`px-3 py-1 rounded-lg font-extrabold text-[11px] inline-flex items-center gap-1 transition ${
                  validSelectedIds.length > 0
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-400 dark:text-[#041434] cursor-pointer'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Batch Verify ({validSelectedIds.length})</span>
              </button>
            </div>
          )}
        </div>

        <div className={isMobile ? 'space-y-2' : 'grid grid-cols-1 lg:grid-cols-12 gap-2'}>
          <div className={isMobile ? 'relative' : 'lg:col-span-5 relative'}>
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter student, date, or flag..."
              className="w-full py-1.5 pl-8 pr-7 rounded-lg text-xs bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            className={`${
              isMobile ? 'grid grid-cols-4 gap-1' : 'lg:col-span-7 flex items-center gap-1'
            } p-0.5 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20`}
          >
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'flagged', label: `Flagged (${counts.flagged})` },
                { id: 'verified', label: `Verified (${counts.verified})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`flex-1 py-1 px-2 rounded-md text-[11px] font-bold whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                  filter === opt.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Attendance Rows (~Half Vertical Height: Student Name, Date, Check-In/Out & Flags Only) */}
      {filtered.length === 0 ? (
        <div className="p-6 rounded-xl bg-white dark:bg-[#071c46]/80 border border-slate-200 dark:border-sky-500/20 text-center text-xs text-slate-500 dark:text-slate-400">
          No shift attendance records match this filter.
        </div>
      ) : (
        <div className="rounded-xl bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-500/25 divide-y divide-slate-200 dark:divide-sky-500/15 overflow-hidden shadow-sm dark:shadow-none">
          {filtered.map((rec) => {
            const batchEligible = isCleanOnTimeShiftForBatch(rec);
            const isChecked = validSelectedIds.includes(rec.id);
            const siteCoveringTechs = coveringTechnologists.filter((t) => t.siteId === rec.siteId);
            const chosenCoveringId = shiftCoveringTechMap[rec.id] || '';
            const conciseFlags = getConciseShiftFlags(rec);

            return (
              <div
                key={rec.id}
                className={`px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs transition-colors ${
                  isChecked
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25'
                    : conciseFlags.length > 0 && !rec.proctorVerified
                    ? 'bg-amber-50/40 dark:bg-amber-950/15'
                    : 'hover:bg-slate-50/70 dark:hover:bg-sky-950/20'
                }`}
              >
                {/* Left: Checkbox + Student Name + Date */}
                <div className="flex items-center gap-2 min-w-[175px]">
                  {batchEligible ? (
                    <button
                      type="button"
                      onClick={() => toggleSelectBatchId(rec.id)}
                      aria-label={`Select ${rec.studentName} ${rec.date}`}
                      className="text-sky-600 dark:text-sky-400 cursor-pointer shrink-0"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  ) : (
                    <span className="w-4 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {rec.studentName}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {rec.date}
                    </div>
                  </div>
                </div>

                {/* Middle: Check-In / Out */}
                <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs font-semibold text-slate-800 dark:text-slate-200 min-w-[140px]">
                  <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>
                    {rec.checkInTime || '—'} – {rec.checkOutTime || (rec.status === 'Active' ? 'Active' : '—')}
                  </span>
                </div>

                {/* Flags: No GPS / GPS Failed / Missing / Late Arrival / Left Early */}
                <div className="flex flex-wrap items-center gap-1 min-w-[125px]">
                  {conciseFlags.length === 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <CheckCircle2 className="w-3 h-3" />
                      On-Time
                    </span>
                  ) : (
                    conciseFlags.map((flag) => (
                      <span
                        key={flag.label}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          flag.tone === 'rose'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/25 dark:text-rose-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/25 dark:text-amber-200'
                        }`}
                      >
                        <AlertTriangle className="w-2.5 h-2.5" />
                        {flag.label}
                      </span>
                    ))
                  )}
                </div>

                {/* Right: Compact Verify / Verified Action */}
                <div className="flex items-center gap-1.5 ml-auto shrink-0">
                  {rec.proctorVerified ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <>
                      {siteCoveringTechs.length > 0 && !isMobile && (
                        <select
                          value={chosenCoveringId}
                          onChange={(e) =>
                            setShiftCoveringTechMap((prev) => ({
                              ...prev,
                              [rec.id]: e.target.value,
                            }))
                          }
                          aria-label="Covering tech"
                          className="py-1 px-2 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] text-[11px] text-slate-800 dark:text-slate-100 max-w-[130px]"
                        >
                          <option value="">Lead</option>
                          {siteCoveringTechs.map((tech) => (
                            <option key={tech.id} value={tech.id}>
                              {tech.name}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() => onVerifyShift(rec.id, chosenCoveringId || undefined)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-400 dark:hover:bg-emerald-300 dark:text-[#041434] font-extrabold text-[11px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compact Make-Up Shift Proposals */}
      {makeUpRequests.length > 0 && (
        <div
          className={`${
            isMobile ? 'p-3 rounded-2xl' : 'p-3.5 rounded-xl'
          } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-2`}
        >
          <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <CalendarClock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Make-Up Shift Requests ({pendingMakeUps.length} Pending)</span>
          </h3>

          <div className="divide-y divide-slate-200 dark:divide-sky-500/15">
            {makeUpRequests.map((req) => (
              <div
                key={req.id}
                className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-slate-900 dark:text-white">{req.studentName}</span>{' '}
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    → {req.proposedDate} ({req.proposedShiftStart}–{req.proposedShiftEnd}) ·{' '}
                    {req.proposedSiteName}
                  </span>
                </div>

                {req.status === 'Pending Approval' && onReviewMakeUpShift ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onReviewMakeUpShift(req.id, 'Approved')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewMakeUpShift(req.id, 'Declined')}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <span
                    className={`text-[11px] font-bold shrink-0 ${
                      req.status === 'Approved'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {req.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
