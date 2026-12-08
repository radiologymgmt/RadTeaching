import {
  ClinicalHourBankSummary,
  ClinicalSite,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  Weekday,
} from '../types';

export const ALL_WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MEAL_BREAK_THRESHOLD_HOURS = 6;
export const MEAL_BREAK_DEDUCTION_HOURS = 0.5; // 30 minutes
export const REQUIRED_SEMESTER_CLINICAL_HOURS = 240;

/**
 * Computes great-circle distance between two GPS coordinates in meters using the Haversine formula.
 */
export function calculateHaversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Generates simulated coordinates at an approximate target distance (meters) north of a site.
 */
export function getSimulatedCoordsForDistance(
  site: ClinicalSite,
  targetMeters: number
): { lat: number; lng: number } {
  // ~111,111 meters per degree latitude
  const deltaLat = targetMeters / 111111;
  return {
    lat: Number((site.lat + deltaLat).toFixed(6)),
    lng: Number(site.lng.toFixed(6)),
  };
}

export const METERS_PER_FOOT = 0.3048;

export function feetToMeters(feet: number): number {
  return Math.max(15, Math.round(feet * METERS_PER_FOOT));
}

export function metersToFeet(meters: number): number {
  return Math.max(50, Math.round(meters / METERS_PER_FOOT));
}

/**
 * Resolves a clinical facility street address to realistic GPS coordinates for geofence verification.
 */
export function resolveAddressToCoords(address: string): { lat: number; lng: number } {
  const normalized = address.trim().toLowerCase();
  if (normalized.includes('550 first') || normalized.includes('nyu')) {
    return { lat: 40.7421, lng: -73.974 };
  }
  if (normalized.includes('1275 york') || normalized.includes('sloan') || normalized.includes('msk')) {
    return { lat: 40.7641, lng: -73.9565 };
  }
  if (normalized.includes('77th') || normalized.includes('lenox')) {
    return { lat: 40.7681, lng: -73.9632 };
  }
  if (normalized.includes('mount kisco') || normalized.includes('westchester')) {
    return { lat: 41.2015, lng: -73.7268 };
  }
  if (normalized.includes('tenth') || normalized.includes('sinai') || normalized.includes('roosevelt')) {
    return { lat: 40.7697, lng: -73.9875 };
  }
  if (normalized.includes('168th') || normalized.includes('presbyterian')) {
    return { lat: 40.8405, lng: -73.9422 };
  }
  if (normalized.includes('brooklyn')) {
    return { lat: 40.6782, lng: -73.9442 };
  }
  if (normalized.includes('queens') || normalized.includes('astoria') || normalized.includes('long island city')) {
    return { lat: 40.7447, lng: -73.9485 };
  }
  if (normalized.includes('bronx')) {
    return { lat: 40.8448, lng: -73.8648 };
  }
  // Deterministic offset around Midtown Manhattan based on address hash
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % 10000;
  }
  const latOffset = ((hash % 200) - 100) * 0.0005;
  const lngOffset = (((Math.floor(hash / 200)) % 200) - 100) * 0.0005;
  return {
    lat: Number((40.7549 + latOffset).toFixed(5)),
    lng: Number((-73.984 + lngOffset).toFixed(5)),
  };
}

export function formatDistanceLabel(meters: number | null): string {
  if (meters === null) return '—';
  const feet = metersToFeet(meters);
  if (feet >= 5280) {
    return `${(feet / 5280).toFixed(2)} mi`;
  }
  return `${feet} ft`;
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getWeekdayFromDate(date: Date = new Date()): Weekday {
  const map: Weekday[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[date.getDay()];
}

/**
 * Calculates raw shift hours, automatic 30-minute meal deduction (>= 6 hours), and net credited hours.
 */
export function calculateShiftHoursWithMeal(
  startHHMM: string | null,
  endHHMM: string | null
): { rawHours: number; mealDeducted: boolean; netHours: number } {
  if (!startHHMM || !endHHMM) {
    return { rawHours: 0, mealDeducted: false, netHours: 0 };
  }
  const startMins = parseTimeToMinutes(startHHMM);
  const endMins = parseTimeToMinutes(endHHMM);
  if (endMins <= startMins) {
    return { rawHours: 0, mealDeducted: false, netHours: 0 };
  }
  const rawHours = (endMins - startMins) / 60;
  const mealDeducted = rawHours >= MEAL_BREAK_THRESHOLD_HOURS;
  const netHours = Math.max(0, rawHours - (mealDeducted ? MEAL_BREAK_DEDUCTION_HOURS : 0));
  return {
    rawHours: Number(rawHours.toFixed(2)),
    mealDeducted,
    netHours: Number(netHours.toFixed(2)),
  };
}

export function calculateShiftDeficitHours(record: ShiftAttendanceRecord): number {
  const scheduled = calculateShiftHoursWithMeal(record.scheduledStart, record.scheduledEnd);
  if (record.status === 'Missed' || !record.checkInTime) {
    return Number(scheduled.netHours.toFixed(1));
  }
  if (!record.checkOutTime) {
    return 0;
  }
  const actual = calculateShiftHoursWithMeal(record.checkInTime, record.checkOutTime);
  const diff = scheduled.netHours - actual.netHours;
  return diff > 0.15 ? Number(diff.toFixed(1)) : 0;
}

export function isCleanOnTimeShiftForBatch(record: ShiftAttendanceRecord): boolean {
  return (
    !record.proctorVerified &&
    record.status === 'Completed' &&
    record.gpsStatus === 'Verified Onsite' &&
    record.flags.length === 0
  );
}

/**
 * Computes a student's Clinical Hour Bank including verified hours (with 30-min meal break deductions
 * for shifts >= 6h), required semester hours, and deficit hours from missed or shortened shifts.
 */
export function computeClinicalHourBank(
  studentShifts: ShiftAttendanceRecord[],
  priorVerifiedSemesterHours = 160,
  requiredSemesterHours = REQUIRED_SEMESTER_CLINICAL_HOURS
): ClinicalHourBankSummary {
  let loggedVerifiedNet = 0;
  let mealBreaksDeductedCount = 0;
  let deficitHours = 0;
  const flaggedDeficitShifts: ShiftAttendanceRecord[] = [];

  studentShifts.forEach((rec) => {
    if (rec.status === 'Completed' && rec.checkInTime && rec.checkOutTime) {
      const calc = calculateShiftHoursWithMeal(rec.checkInTime, rec.checkOutTime);
      if (rec.proctorVerified) {
        loggedVerifiedNet += calc.netHours;
        if (calc.mealDeducted) {
          mealBreaksDeductedCount += 1;
        }
      }
    }

    const hasMakeUpEligibleFlag = rec.flags.some(
      (f) => f.includes('Missed Assigned Day') || f.includes('Left Early')
    );
    const shiftDeficit = calculateShiftDeficitHours(rec);
    if (shiftDeficit > 0) {
      deficitHours += shiftDeficit;
    }
    if (hasMakeUpEligibleFlag) {
      flaggedDeficitShifts.push(rec);
    }
  });

  // Prior semester shifts also reflect automatic 30m meal break deductions (approx 20 shifts * 0.5h)
  const verifiedHours = Number((priorVerifiedSemesterHours + loggedVerifiedNet).toFixed(1));

  return {
    verifiedHours,
    requiredSemesterHours,
    deficitHours: Number(deficitHours.toFixed(1)),
    mealBreaksDeductedCount,
    totalMealDeductionHours: Number((mealBreaksDeductedCount * MEAL_BREAK_DEDUCTION_HOURS).toFixed(1)),
    flaggedDeficitShifts,
  };
}

/**
 * Evaluates a shift attendance record against scheduled days, scheduled hours, and geofence radius
 * to generate automated compliance flags.
 */
export function evaluateAttendanceFlags(params: {
  scheduledStart: string;
  scheduledEnd: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  checkInDistanceMeters: number | null;
  geofenceRadiusMeters: number;
  status: 'Active' | 'Completed' | 'Missed';
}): string[] {
  const flags: string[] = [];

  if (params.status === 'Missed' || !params.checkInTime) {
    flags.push('Missed Assigned Day');
    return flags;
  }

  const schedStartMins = parseTimeToMinutes(params.scheduledStart);
  const schedEndMins = parseTimeToMinutes(params.scheduledEnd);
  const actualInMins = parseTimeToMinutes(params.checkInTime);

  if (actualInMins - schedStartMins > 5) {
    flags.push(`Late Arrival (+${actualInMins - schedStartMins}m)`);
  }

  if (params.checkOutTime) {
    const actualOutMins = parseTimeToMinutes(params.checkOutTime);
    if (schedEndMins - actualOutMins > 5) {
      flags.push(`Left Early (-${schedEndMins - actualOutMins}m)`);
    }
  }

  if (
    params.checkInDistanceMeters !== null &&
    params.checkInDistanceMeters > params.geofenceRadiusMeters
  ) {
    flags.push('Offsite GPS Check-In');
  }

  return flags;
}

export function summarizeAttendanceKpis(
  assignments: SiteRotationAssignment[],
  records: ShiftAttendanceRecord[]
) {
  return {
    activeAssignments: assignments.filter((a) => a.active).length,
    missedDays: records.filter((r) => r.flags.some((f) => f.includes('Missed Assigned Day'))).length,
    lateArrivals: records.filter((r) => r.flags.some((f) => f.includes('Late Arrival'))).length,
    earlyDepartures: records.filter((r) => r.flags.some((f) => f.includes('Left Early'))).length,
    offsiteCheckIns: records.filter((r) => r.flags.some((f) => f.includes('Offsite GPS'))).length,
  };
}
