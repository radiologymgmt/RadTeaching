import {
  ClinicalSite,
  ProctorProfile,
  ProgramHoliday,
  ScheduleEvent,
  SiteRotationAssignment,
  StudentProfile,
  Weekday,
} from '../types';

const WEEKDAY_NAMES: Weekday[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseIsoDateLocal(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!match) return null;
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function formatIsoLocal(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDayLabel(dt: Date): string {
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function toShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName.trim();
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

/**
 * Expands enabled ProgramHoliday entries (single-day and multi-day ranges)
 * into a Set of YYYY-MM-DD strings excluded from clinical schedules.
 */
export function buildExcludedHolidayDateSet(holidays: ProgramHoliday[] = []): Set<string> {
  const excluded = new Set<string>();
  for (const h of holidays) {
    if (!h.enabled || !h.date) continue;
    const startDt = parseIsoDateLocal(h.date);
    if (!startDt) continue;
    const endDt = h.endDate ? parseIsoDateLocal(h.endDate) : startDt;
    const finalEnd = endDt && endDt >= startDt ? endDt : startDt;
    const cur = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate());
    let guard = 0;
    while (cur <= finalEnd && guard < 90) {
      guard += 1;
      excluded.add(formatIsoLocal(cur));
      cur.setDate(cur.getDate() + 1);
    }
  }
  return excluded;
}

/**
 * Projects every active SiteRotationAssignment (including newly added sites like MSK
 * and newly enrolled students like Nick Hopkins) into ScheduleEvent entries merged
 * cleanly with existing scheduleEvents so the Assignments → Schedule calendar always
 * displays live rotations and newly saved clinical sites immediately — while automatically
 * excluding enabled National Holidays and custom program days off.
 */
export function projectRotationsIntoScheduleEvents(
  baseEvents: ScheduleEvent[],
  rotationAssignments: SiteRotationAssignment[],
  clinicalSites: ClinicalSite[],
  students: StudentProfile[],
  proctors: ProctorProfile[],
  holidays: ProgramHoliday[] = []
): ScheduleEvent[] {
  const excludedDates = buildExcludedHolidayDateSet(holidays);

  // Exclude non-ad-hoc base events falling on excluded holidays & clone student arrays
  const merged: ScheduleEvent[] = baseEvents
    .filter((ev) => ev.isAdHoc || !excludedDates.has(ev.date))
    .map((ev) => ({
      ...ev,
      students: [...ev.students],
    }));

  const siteById = new Map<string, ClinicalSite>();
  const siteByName = new Map<string, ClinicalSite>();
  clinicalSites.forEach((s) => {
    siteById.set(s.id, s);
    siteByName.set(s.name.trim().toLowerCase(), s);
  });

  const studentById = new Map<string, StudentProfile>();
  students.forEach((s) => studentById.set(s.id, s));

  const proctorById = new Map<string, ProctorProfile>();
  proctors.forEach((p) => proctorById.set(p.id, p));

  // Lookup index by date + siteId and date + siteCode
  const eventByKey = new Map<string, ScheduleEvent>();
  merged.forEach((ev) => {
    eventByKey.set(`${ev.date}|${ev.siteId}`, ev);
    if (ev.siteCode) {
      eventByKey.set(`${ev.date}|CODE:${ev.siteCode.toUpperCase()}`, ev);
    }
  });

  const today = new Date();
  const defaultStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
  const defaultEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 45);

  for (const rot of rotationAssignments) {
    if (!rot.active) continue;
    if (
      !rot.siteId ||
      rot.siteId === 'SITE-UNASSIGNED' ||
      rot.siteId === 'PENDING' ||
      rot.siteName?.toLowerCase().includes('pending')
    ) {
      continue;
    }

    const site =
      siteById.get(rot.siteId) ||
      siteByName.get((rot.siteName || '').trim().toLowerCase());
    if (site?.code === 'NO_ASSIGNMENT') continue;

    const resolvedSiteId = site?.id || rot.siteId;
    const resolvedSiteCode =
      site?.code ||
      (rot.siteName || 'SITE')
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 6)
        .toUpperCase();
    const resolvedSiteName = site?.name || rot.siteName;

    const studentProfile = studentById.get(rot.studentId);
    // Skip students archived for historical records from generating future schedule shifts
    if (studentProfile?.archived) continue;
    const studentFullName = studentProfile?.name || rot.studentName;
    const studentShortName = studentProfile?.shortName || toShortName(studentFullName);

    const proctorProfile = proctorById.get(rot.proctorId);
    const proctorName = proctorProfile?.name || rot.proctorName || '';
    const proctorShortName =
      proctorProfile?.shortName || (proctorName ? toShortName(proctorName) : '');
    const proctorRole = proctorProfile?.role || (proctorName ? 'SITE_PROCTOR' : '');

    const startDt = parseIsoDateLocal(rot.startDate || '') || defaultStart;
    const endDt = parseIsoDateLocal(rot.endDate || '') || defaultEnd;
    if (endDt < startDt) continue;

    const daysSet = new Set<Weekday>(
      rot.assignedDays && rot.assignedDays.length > 0
        ? rot.assignedDays
        : ['Mon', 'Wed', 'Fri']
    );

    const cursor = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate());
    let guard = 0;
    while (cursor <= endDt && guard < 185) {
      guard += 1;
      const weekday = WEEKDAY_NAMES[cursor.getDay()];
      if (daysSet.has(weekday)) {
        const dateIso = formatIsoLocal(cursor);
        if (excludedDates.has(dateIso)) {
          cursor.setDate(cursor.getDate() + 1);
          continue;
        }
        const keyById = `${dateIso}|${resolvedSiteId}`;
        const keyByCode = `${dateIso}|CODE:${resolvedSiteCode.toUpperCase()}`;
        const existing = eventByKey.get(keyById) || eventByKey.get(keyByCode);

        if (existing) {
          if (!existing.students.some((st) => st.id === rot.studentId)) {
            existing.students.push({
              id: rot.studentId,
              shortName: studentShortName,
              fullName: studentFullName,
            });
          }
          if (!existing.proctorName && proctorName) {
            existing.proctorId = rot.proctorId;
            existing.proctorName = proctorName;
            existing.proctorShortName = proctorShortName;
            existing.proctorRole = proctorRole;
          }
          // Recompute coverage status after adding student
          const requiresProctor =
            site?.requiresSiteProctor !== undefined ? site.requiresSiteProctor : true;
          if (requiresProctor && existing.students.length > 4) {
            existing.status = 'Ratio Alert';
          } else if (requiresProctor && !existing.proctorName) {
            existing.status = 'Shortfall';
          } else if (existing.status !== 'Didactic') {
            existing.status = 'Covered';
          }
        } else {
          const requiresProctor =
            site?.requiresSiteProctor !== undefined ? site.requiresSiteProctor : true;
          const created: ScheduleEvent = {
            id: `ROT-EVT-${resolvedSiteCode}-${dateIso}`,
            date: dateIso,
            dayLabel: formatDayLabel(cursor),
            siteId: resolvedSiteId,
            siteCode: resolvedSiteCode,
            siteName: resolvedSiteName,
            siteAddress: site?.address,
            lat: site?.lat,
            lng: site?.lng,
            geofenceRadiusMeters: site?.geofenceRadiusMeters,
            shiftTime: `${rot.shiftStart || '07:30'} – ${rot.shiftEnd || '16:00'}`,
            students: [
              {
                id: rot.studentId,
                shortName: studentShortName,
                fullName: studentFullName,
              },
            ],
            proctorId: rot.proctorId || '',
            proctorName,
            proctorShortName,
            proctorRole,
            status: requiresProctor && !proctorName ? 'Shortfall' : 'Covered',
            isAdHoc: false,
          };
          merged.push(created);
          eventByKey.set(keyById, created);
          eventByKey.set(keyByCode, created);
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  return merged.sort((a, b) => a.date.localeCompare(b.date));
}
