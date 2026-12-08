import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CalendarX2,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut as LogOutIcon,
  MapPin,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import {
  ClinicalSite,
  GpsSimMode,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
} from '../types';
import { formatDistanceLabel, metersToFeet } from '../utils/geofence';

interface StudentGeofenceCardProps {
  variant: 'desktop' | 'mobile';
  assignment: SiteRotationAssignment | undefined;
  site: ClinicalSite | undefined;
  activeShift: ShiftAttendanceRecord | undefined;
  latestShift: ShiftAttendanceRecord | undefined;
  gpsSimMode: GpsSimMode;
  setGpsSimMode: (mode: GpsSimMode) => void;
  onGeofenceCheckIn: () => Promise<void> | void;
  onGeofenceCheckOut: (shiftId: string) => Promise<void> | void;
  onReportUnableToAttendFromCheckIn?: () => void;
}

export const StudentGeofenceCard: React.FC<StudentGeofenceCardProps> = ({
  variant,
  assignment,
  site,
  activeShift,
  latestShift,
  gpsSimMode,
  setGpsSimMode,
  onGeofenceCheckIn,
  onGeofenceCheckOut,
  onReportUnableToAttendFromCheckIn,
}) => {
  const [locating, setLocating] = useState(false);
  const isMobile = variant === 'mobile';

  if (!assignment || !site) {
    return (
      <div
        className={`${
          isMobile ? 'p-4 rounded-2xl' : 'p-5 rounded-xl'
        } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none`}
      >
        <div className="text-sm font-bold text-slate-900 dark:text-white">
          No Active Clinical Site Rotation Assigned
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Your Program Director has not assigned a scheduled clinical rotation yet.
        </p>
      </div>
    );
  }

  const displayedShift = activeShift || latestShift;
  const radiusFeet = site.geofenceRadiusFeet ?? metersToFeet(site.geofenceRadiusMeters);

  const handleAction = async () => {
    setLocating(true);
    try {
      if (activeShift) {
        await onGeofenceCheckOut(activeShift.id);
      } else {
        await onGeofenceCheckIn();
      }
    } finally {
      setLocating(false);
    }
  };

  return (
    <div
      className={`w-full ${
        isMobile ? 'p-4 rounded-2xl space-y-3.5' : 'p-5 rounded-xl space-y-4'
      } bg-white dark:bg-[#071c46]/95 border border-sky-300 dark:border-sky-400/35 shadow-sm dark:shadow-[0_0_25px_rgba(14,165,233,0.12)]`}
    >
      {/* Top Row: Assignment Metadata + GPS Mode Selector & Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>Clinical Site Shift &amp; Geolocation Check-In</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
              Geofence {radiusFeet} ft
            </span>
          </div>

          <h2
            className={`${
              isMobile ? 'text-base' : 'text-lg'
            } font-bold text-slate-900 dark:text-white flex items-center gap-2`}
          >
            <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="truncate">{assignment.siteName}</span>
          </h2>

          {site.address && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {site.address}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              {assignment.assignedDays.join(' · ')}
            </span>
            {assignment.startDate && assignment.endDate && (
              <>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {assignment.startDate} → {assignment.endDate}
                </span>
              </>
            )}
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-sky-800 dark:text-sky-300">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {assignment.shiftStart} – {assignment.shiftEnd}
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="truncate">
              Proctor:{' '}
              <strong className="text-slate-900 dark:text-white font-semibold">
                {assignment.proctorName.split(',')[0]}
              </strong>
            </span>
          </div>
        </div>

        {/* GPS Demo Mode Selector + Check-In / Check-Out + Unable to Attend */}
        <div className={isMobile ? 'space-y-2.5' : 'flex flex-wrap items-center gap-2.5 shrink-0'}>
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <select
              aria-label="Demo GPS location mode"
              value={gpsSimMode}
              onChange={(e) => setGpsSimMode(e.target.value as GpsSimMode)}
              className={`${
                isMobile ? 'flex-1 min-h-[44px] rounded-xl text-xs' : 'py-2.5 rounded-lg text-xs'
              } px-3 bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-slate-900 dark:text-white font-medium`}
            >
              <option value="onsite">Simulate Onsite (138 ft)</option>
              <option value="offsite">Simulate Offsite (1.1 mi)</option>
              <option value="live">Live Browser Location</option>
            </select>
          </div>

          <div className={isMobile ? 'grid grid-cols-2 gap-2' : 'flex items-center gap-2'}>
            <button
              type="button"
              disabled={locating}
              onClick={handleAction}
              className={`${
                isMobile ? 'w-full h-11 rounded-xl text-xs' : 'px-5 py-2.5 rounded-lg text-xs'
              } font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-sm ${
                activeShift
                  ? 'bg-amber-600 hover:bg-amber-700 text-white dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-[#041434]'
                  : 'bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-600 dark:hover:from-sky-300 dark:hover:to-blue-500 dark:text-[#041434]'
              }`}
            >
              {activeShift ? (
                <>
                  <LogOutIcon className="w-4 h-4" />
                  <span>{locating ? 'Verifying...' : 'Check Out'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{locating ? 'Locating...' : 'GPS Check In'}</span>
                </>
              )}
            </button>

            {onReportUnableToAttendFromCheckIn && !activeShift && (
              <button
                type="button"
                onClick={onReportUnableToAttendFromCheckIn}
                className={`${
                  isMobile ? 'w-full h-11 rounded-xl text-xs' : 'px-3.5 py-2.5 rounded-lg text-xs'
                } bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-200 font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap`}
              >
                <CalendarX2 className="w-4 h-4 shrink-0" />
                <span>Unable to Attend</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Shift / Latest Geolocation Status Strip */}
      {displayedShift && (
        <div
          className={`pt-3.5 border-t border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums`}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {activeShift ? 'Active Shift:' : `Latest Shift (${displayedShift.date}):`}
            </span>
            <span className="font-mono text-slate-900 dark:text-white font-semibold">
              In {displayedShift.checkInTime || '—'} · Out {displayedShift.checkOutTime || 'Active'}
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            {displayedShift.gpsStatus === 'Verified Onsite' ? (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Onsite ({formatDistanceLabel(displayedShift.checkInDistanceMeters)})
              </span>
            ) : displayedShift.gpsStatus === 'Out of Bounds' ? (
              <span className="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-3.5 h-3.5" />
                Out of Bounds ({formatDistanceLabel(displayedShift.checkInDistanceMeters)} away)
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">No GPS Check-In</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {displayedShift.flags.length === 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                On-Time &amp; Compliant
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Flags: {displayedShift.flags.join(' · ')}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
