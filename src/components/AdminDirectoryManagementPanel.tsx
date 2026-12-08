import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Link2,
  Pencil,
  Plus,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CLINICAL_ROLE_OPTIONS } from '../data/clinicalData';
import {
  ClinicalRoleCode,
  ClinicalSite,
  ProctorProfile,
  SiteRotationAssignment,
  StudentProfile,
  Weekday,
} from '../types';
import { ALL_WEEKDAYS } from '../utils/geofence';

interface AdminDirectoryManagementPanelProps {
  variant: 'desktop' | 'mobile';
  initialSection?: 'students' | 'proctors' | 'assignments';
  students: StudentProfile[];
  proctors: ProctorProfile[];
  sites: ClinicalSite[];
  rotationAssignments: SiteRotationAssignment[];
  onCreateStudent: (payload: {
    name: string;
    email: string;
    cohort: string;
    standing: StudentProfile['standing'];
    assignedSiteId: string;
    assignedProctorId: string;
    createRotation: boolean;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate: string;
    endDate: string;
  }) => void;
  onUpdateStudent: (payload: {
    id: string;
    name: string;
    email: string;
    cohort: string;
    standing: StudentProfile['standing'];
    assignedSiteId: string;
    assignedProctorId: string;
    syncRotation: boolean;
    assignedDays: Weekday[];
    shiftStart: string;
    shiftEnd: string;
    startDate: string;
    endDate: string;
  }) => void;
  onCreateProctor: (payload: {
    name: string;
    email: string;
    title: string;
    role: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds: string[];
    shift: string;
    assignStudentIds: string[];
  }) => void;
  onUpdateProctor: (payload: {
    id: string;
    name: string;
    email: string;
    title: string;
    role: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds: string[];
    shift: string;
    assignStudentIds: string[];
  }) => void;
  onAssignStudentRole: (payload: {
    studentId: string;
    assignedSiteId: string;
    assignedProctorId: string;
    syncRotation: boolean;
    assignedDays?: Weekday[];
    shiftStart?: string;
    shiftEnd?: string;
    startDate?: string;
    endDate?: string;
  }) => void;
  onAssignProctorSite: (payload: {
    proctorId: string;
    role?: ClinicalRoleCode;
    assignedSiteId: string;
    assignedSiteIds?: string[];
    shift: string;
    assignedStudentIds?: string[];
  }) => void;
}

const COHORT_PRESETS = [
  'Class of 2027 - Cohort A',
  'Class of 2027 - Cohort B',
  'Class of 2028 - Cohort A',
  'Class of 2028 - Cohort B',
];

const PROCTOR_ROLES: { code: ClinicalRoleCode; label: string }[] = CLINICAL_ROLE_OPTIONS.filter(
  (r) => r.code !== 'STUDENT' && r.code !== 'ADMIN'
).map((r) => ({ code: r.code, label: r.label }));

const getProctorSiteIds = (p: ProctorProfile): string[] => {
  if (p.role === 'STAFF_PROCTOR' && p.assignedSiteIds && p.assignedSiteIds.length > 0) {
    return p.assignedSiteIds;
  }
  return p.assignedSiteId ? [p.assignedSiteId] : [];
};

export const AdminDirectoryManagementPanel: React.FC<AdminDirectoryManagementPanelProps> = ({
  variant,
  initialSection = 'students',
  students,
  proctors,
  sites,
  rotationAssignments,
  onCreateStudent,
  onUpdateStudent,
  onCreateProctor,
  onUpdateProctor,
  onAssignStudentRole,
  onAssignProctorSite,
}) => {
  const isMobile = variant === 'mobile';
  const studentFormRef = useRef<HTMLFormElement | null>(null);
  const proctorFormRef = useRef<HTMLFormElement | null>(null);
  const [subTab, setSubTab] = useState<'students' | 'proctors' | 'assignments'>(initialSection);
  const [rosterSearch, setRosterSearch] = useState('');

  const assignableSites = useMemo(
    () => sites.filter((s) => s.code !== 'NO_ASSIGNMENT'),
    [sites]
  );

  // --- ADD / EDIT STUDENT STATE ---
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuCohort, setStuCohort] = useState(COHORT_PRESETS[0]);
  const [stuStanding, setStuStanding] = useState<StudentProfile['standing']>('On Track');
  const [stuSiteId, setStuSiteId] = useState(assignableSites[0]?.id || sites[0]?.id || 'SITE-NYU');
  const [stuProctorId, setStuProctorId] = useState(proctors[0]?.id || 'PRC-109');
  const [stuCreateRotation, setStuCreateRotation] = useState(true);
  const [stuDays, setStuDays] = useState<Weekday[]>(['Mon', 'Wed', 'Fri']);
  const [stuShiftStart, setStuShiftStart] = useState('07:30');
  const [stuShiftEnd, setStuShiftEnd] = useState('16:00');
  const [stuStartDate, setStuStartDate] = useState('2026-10-05');
  const [stuEndDate, setStuEndDate] = useState('2026-12-18');

  // --- ADD / EDIT PROCTOR STATE ---
  const [editingProctorId, setEditingProctorId] = useState<string | null>(null);
  const [prcName, setPrcName] = useState('');
  const [prcEmail, setPrcEmail] = useState('');
  const [prcTitle, setPrcTitle] = useState('Lead Clinical Preceptor · R.T.(R)');
  const [prcRole, setPrcRole] = useState<ClinicalRoleCode>('SITE_PROCTOR');
  const [prcSiteId, setPrcSiteId] = useState(assignableSites[0]?.id || 'SITE-NYU');
  const [prcSiteIds, setPrcSiteIds] = useState<string[]>([assignableSites[0]?.id || 'SITE-NYU']);
  const [prcShift, setPrcShift] = useState('Day Shift (07:00–15:30)');
  const [prcAssignStudentIds, setPrcAssignStudentIds] = useState<string[]>([]);

  // --- INLINE ROW REASSIGNMENT DRAFTS ---
  const [studentDrafts, setStudentDrafts] = useState<
    Record<string, { siteId: string; proctorId: string; startDate: string; endDate: string }>
  >({});
  const [proctorDrafts, setProctorDrafts] = useState<
    Record<string, { role: ClinicalRoleCode; siteIds: string[]; shift: string }>
  >({});

  // --- ROLE & SITE ASSIGNMENTS HUB STATE ---
  const [assignTargetStudentId, setAssignTargetStudentId] = useState(students[0]?.id || '');
  const [assignStudentSiteId, setAssignStudentSiteId] = useState(
    students[0]?.assignedSiteId || assignableSites[0]?.id || 'SITE-NYU'
  );
  const [assignStudentProctorId, setAssignStudentProctorId] = useState(
    students[0]?.assignedProctorId || proctors[0]?.id || 'PRC-109'
  );
  const [assignSyncRotation, setAssignSyncRotation] = useState(true);
  const [assignStudentDays, setAssignStudentDays] = useState<Weekday[]>(['Mon', 'Wed', 'Fri']);
  const [assignStudentStart, setAssignStudentStart] = useState('07:30');
  const [assignStudentEnd, setAssignStudentEnd] = useState('16:00');
  const [assignStudentStartDate, setAssignStudentStartDate] = useState(
    rotationAssignments.find((r) => r.studentId === students[0]?.id)?.startDate || '2026-10-05'
  );
  const [assignStudentEndDate, setAssignStudentEndDate] = useState(
    rotationAssignments.find((r) => r.studentId === students[0]?.id)?.endDate || '2026-12-18'
  );

  const [assignTargetProctorId, setAssignTargetProctorId] = useState(proctors[0]?.id || '');
  const [assignProctorRole, setAssignProctorRole] = useState<ClinicalRoleCode>(
    proctors[0]?.role || 'SITE_PROCTOR'
  );
  const [assignProctorSiteIds, setAssignProctorSiteIds] = useState<string[]>(
    proctors[0] ? getProctorSiteIds(proctors[0]) : [assignableSites[0]?.id || 'SITE-NYU']
  );
  const [assignProctorShift, setAssignProctorShift] = useState(
    proctors[0]?.shift || 'Day Shift (07:00–15:30)'
  );
  const [assignProctorStudentIds, setAssignProctorStudentIds] = useState<string[]>(() =>
    students.filter((s) => s.assignedProctorId === proctors[0]?.id).map((s) => s.id)
  );

  const proctorById = useMemo(() => {
    const map: Record<string, ProctorProfile> = {};
    proctors.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [proctors]);

  const siteById = useMemo(() => {
    const map: Record<string, ClinicalSite> = {};
    sites.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [sites]);

  const rotationByStudentId = useMemo(() => {
    const map: Record<string, SiteRotationAssignment> = {};
    rotationAssignments.forEach((r) => {
      map[r.studentId] = r;
    });
    return map;
  }, [rotationAssignments]);

  const filteredStudents = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.cohort.toLowerCase().includes(q) ||
        s.assignedSite.toLowerCase().includes(q)
    );
  }, [students, rosterSearch]);

  const filteredProctors = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return proctors;
    return proctors.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        (p.role || '').toLowerCase().includes(q) ||
        p.assignedSite.toLowerCase().includes(q)
    );
  }, [proctors, rosterSearch]);

  const toggleDayInList = (
    day: Weekday,
    current: Weekday[],
    setter: React.Dispatch<React.SetStateAction<Weekday[]>>
  ) => {
    if (current.includes(day)) {
      if (current.length > 1) setter(current.filter((d) => d !== day));
    } else {
      setter(ALL_WEEKDAYS.filter((d) => current.includes(d) || d === day));
    }
  };

  const toggleIdSelection = (
    id: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    minOne = false
  ) => {
    if (list.includes(id)) {
      if (minOne && list.length <= 1) return;
      setter(list.filter((item) => item !== id));
    } else {
      setter([...list, id]);
    }
  };

  const handleSelectAssignStudent = (id: string) => {
    setAssignTargetStudentId(id);
    const stu = students.find((s) => s.id === id);
    if (stu) {
      setAssignStudentSiteId(stu.assignedSiteId);
      setAssignStudentProctorId(stu.assignedProctorId);
    }
    const existingRot = rotationAssignments.find((r) => r.studentId === id);
    if (existingRot) {
      setAssignStudentDays(existingRot.assignedDays);
      setAssignStudentStart(existingRot.shiftStart);
      setAssignStudentEnd(existingRot.shiftEnd);
      setAssignStudentStartDate(existingRot.startDate || '2026-10-05');
      setAssignStudentEndDate(existingRot.endDate || '2026-12-18');
    }
  };

  const handleSelectAssignProctor = (id: string) => {
    setAssignTargetProctorId(id);
    const prc = proctors.find((p) => p.id === id);
    if (prc) {
      setAssignProctorRole(prc.role || 'SITE_PROCTOR');
      setAssignProctorSiteIds(getProctorSiteIds(prc));
      setAssignProctorShift(prc.shift);
    }
    setAssignProctorStudentIds(
      students.filter((s) => s.assignedProctorId === id).map((s) => s.id)
    );
  };

  const resetStudentForm = () => {
    setEditingStudentId(null);
    setStuName('');
    setStuEmail('');
    setStuCohort(COHORT_PRESETS[0]);
    setStuStanding('On Track');
    setStuSiteId(assignableSites[0]?.id || 'SITE-NYU');
    setStuProctorId(proctors[0]?.id || 'PRC-109');
    setStuCreateRotation(true);
    setStuDays(['Mon', 'Wed', 'Fri']);
    setStuShiftStart('07:30');
    setStuShiftEnd('16:00');
    setStuStartDate('2026-10-05');
    setStuEndDate('2026-12-18');
  };

  const handleStartEditStudent = (stu: StudentProfile) => {
    setSubTab('students');
    setEditingStudentId(stu.id);
    setStuName(stu.name);
    setStuEmail(stu.email);
    setStuCohort(stu.cohort);
    setStuStanding(stu.standing);
    setStuSiteId(stu.assignedSiteId || assignableSites[0]?.id || '');
    setStuProctorId(stu.assignedProctorId || proctors[0]?.id || '');
    const rot = rotationAssignments.find((r) => r.studentId === stu.id);
    if (rot) {
      setStuCreateRotation(true);
      setStuDays(rot.assignedDays);
      setStuShiftStart(rot.shiftStart);
      setStuShiftEnd(rot.shiftEnd);
      setStuStartDate(rot.startDate || '2026-10-05');
      setStuEndDate(rot.endDate || '2026-12-18');
    } else {
      setStuCreateRotation(true);
      setStuStartDate('2026-10-05');
      setStuEndDate('2026-12-18');
    }
    setTimeout(() => {
      studentFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const resetProctorForm = () => {
    setEditingProctorId(null);
    setPrcName('');
    setPrcEmail('');
    setPrcTitle('Lead Clinical Preceptor · R.T.(R)');
    setPrcRole('SITE_PROCTOR');
    const defaultSite = assignableSites[0]?.id || 'SITE-NYU';
    setPrcSiteId(defaultSite);
    setPrcSiteIds([defaultSite]);
    setPrcShift('Day Shift (07:00–15:30)');
    setPrcAssignStudentIds([]);
  };

  const handleStartEditProctor = (prc: ProctorProfile) => {
    setSubTab('proctors');
    setEditingProctorId(prc.id);
    setPrcName(prc.name);
    setPrcEmail(prc.email);
    setPrcTitle(prc.title);
    const nextRole = prc.role || 'SITE_PROCTOR';
    setPrcRole(nextRole);
    const ids = getProctorSiteIds(prc);
    setPrcSiteId(ids[0] || assignableSites[0]?.id || '');
    setPrcSiteIds(ids.length > 0 ? ids : [assignableSites[0]?.id || '']);
    setPrcShift(prc.shift);
    setPrcAssignStudentIds(
      students.filter((s) => s.assignedProctorId === prc.id).map((s) => s.id)
    );
    setTimeout(() => {
      proctorFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleStudentFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || !stuEmail.trim()) return;
    if (editingStudentId) {
      onUpdateStudent({
        id: editingStudentId,
        name: stuName.trim(),
        email: stuEmail.trim(),
        cohort: stuCohort.trim() || COHORT_PRESETS[0],
        standing: stuStanding,
        assignedSiteId: stuSiteId,
        assignedProctorId: stuProctorId,
        syncRotation: stuCreateRotation,
        assignedDays: stuDays,
        shiftStart: stuShiftStart,
        shiftEnd: stuShiftEnd,
        startDate: stuStartDate,
        endDate: stuEndDate,
      });
      setStudentDrafts((prev) => {
        const next = { ...prev };
        delete next[editingStudentId];
        return next;
      });
      resetStudentForm();
      return;
    }
    onCreateStudent({
      name: stuName.trim(),
      email: stuEmail.trim(),
      cohort: stuCohort.trim() || COHORT_PRESETS[0],
      standing: stuStanding,
      assignedSiteId: stuSiteId,
      assignedProctorId: stuProctorId,
      createRotation: stuCreateRotation,
      assignedDays: stuDays,
      shiftStart: stuShiftStart,
      shiftEnd: stuShiftEnd,
      startDate: stuStartDate,
      endDate: stuEndDate,
    });
    resetStudentForm();
  };

  const handleProctorFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prcName.trim() || !prcEmail.trim()) return;
    const finalSiteIds =
      prcRole === 'STAFF_PROCTOR'
        ? prcSiteIds.length > 0
          ? prcSiteIds
          : [prcSiteId]
        : [prcSiteId];
    const primarySiteId = finalSiteIds[0];

    if (editingProctorId) {
      onUpdateProctor({
        id: editingProctorId,
        name: prcName.trim(),
        email: prcEmail.trim(),
        title: prcTitle.trim() || 'Clinical Preceptor',
        role: prcRole,
        assignedSiteId: primarySiteId,
        assignedSiteIds: finalSiteIds,
        shift: prcShift.trim() || 'Day Shift (07:00–15:30)',
        assignStudentIds: prcAssignStudentIds,
      });
      setProctorDrafts((prev) => {
        const next = { ...prev };
        delete next[editingProctorId];
        return next;
      });
      setStudentDrafts({});
      resetProctorForm();
      return;
    }
    onCreateProctor({
      name: prcName.trim(),
      email: prcEmail.trim(),
      title: prcTitle.trim() || 'Clinical Preceptor',
      role: prcRole,
      assignedSiteId: primarySiteId,
      assignedSiteIds: finalSiteIds,
      shift: prcShift.trim() || 'Day Shift (07:00–15:30)',
      assignStudentIds: prcAssignStudentIds,
    });
    setStudentDrafts({});
    resetProctorForm();
  };

  const coveredSitesCount = useMemo(
    () =>
      assignableSites.filter((site) =>
        proctors.some((p) => getProctorSiteIds(p).includes(site.id))
      ).length,
    [assignableSites, proctors]
  );

  const staffProctorCount = useMemo(
    () => proctors.filter((p) => p.role === 'STAFF_PROCTOR').length,
    [proctors]
  );

  const cardShell = isMobile
    ? 'p-4 rounded-2xl bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none'
    : 'p-5 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none';

  const inputClass =
    'w-full min-h-[40px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400';

  const labelClass = 'block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5';

  return (
    <div className="w-full space-y-6">
      {/* 3-Column Summary KPI Strip (Sites managed under App Configuration → Sites) */}
      <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-3 gap-4'} tabular-nums`}>
        <div className={cardShell}>
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Students</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {students.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enrolled across {new Set(students.map((s) => s.cohort)).size} cohorts
          </div>
        </div>

        <div className={cardShell}>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Proctors / Clinical Staff
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {proctors.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {staffProctorCount} Multi-Site Staff · Covering {coveredSitesCount}/{assignableSites.length} sites
          </div>
        </div>

        <div className={cardShell}>
          <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Date-Bounded Rotations
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {rotationAssignments.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Auto-assigns site surveys at rotation end date
          </div>
        </div>
      </div>

      {/* Sub-Section Segmented Control (Students | Proctors | Assignments — Sites Removed) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25">
          {(
            [
              { id: 'students', label: `Students (${students.length})`, icon: Users },
              { id: 'proctors', label: `Proctors (${proctors.length})`, icon: UserCheck },
              { id: 'assignments', label: 'Assignments', icon: Link2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {subTab !== 'assignments' && (
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
              placeholder={`Search ${subTab}...`}
              className="w-full min-h-[42px] pl-9 pr-8 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
            {rosterSearch && (
              <button
                type="button"
                onClick={() => setRosterSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* SUB-TAB 1: STUDENT CREATION & ROTATION DATE RANGE ASSIGNMENT         */}
      {/* ==================================================================== */}
      {subTab === 'students' && (
        <div
          className={`grid grid-cols-1 ${isMobile ? 'gap-5' : 'xl:grid-cols-12 gap-6 items-start'}`}
        >
          {/* Left: Add or Edit Student Form */}
          <form
            ref={studentFormRef}
            onSubmit={handleStudentFormSubmit}
            className={`${isMobile ? '' : 'xl:col-span-5 sticky top-20'} ${cardShell} ${
              editingStudentId
                ? 'border-sky-500 dark:border-sky-400 ring-1 ring-sky-500/30'
                : ''
            } space-y-4`}
          >
            <div className="border-b border-slate-200 dark:border-sky-500/20 pb-3 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  {editingStudentId ? (
                    <Pencil className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  ) : (
                    <UserPlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  )}
                  <span>
                    {editingStudentId ? `Edit Student (${editingStudentId})` : 'Add Student'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Enroll or update a student, clinical site, proctor, and rotation date range.
                </p>
              </div>
              {editingStudentId && (
                <button
                  type="button"
                  onClick={resetStudentForm}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#041434] dark:hover:bg-sky-950 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Sofia Alvarez"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Institutional Email *</label>
                <input
                  type="email"
                  required
                  placeholder="sofia.alvarez@radteaching.edu"
                  value={stuEmail}
                  onChange={(e) => setStuEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Cohort</label>
                <input
                  type="text"
                  list="cohort-presets-list"
                  value={stuCohort}
                  onChange={(e) => setStuCohort(e.target.value)}
                  className={inputClass}
                />
                <datalist id="cohort-presets-list">
                  {COHORT_PRESETS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className={labelClass}>Clinical Standing</label>
                <select
                  value={stuStanding}
                  onChange={(e) => setStuStanding(e.target.value as StudentProfile['standing'])}
                  className={inputClass}
                >
                  <option value="On Track">On Track</option>
                  <option value="Needs Fluoroscopy">Needs Fluoroscopy</option>
                  <option value="Review Required">Review Required</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Assign Clinical Site *</label>
                <select
                  value={stuSiteId}
                  onChange={(e) => {
                    const nextSiteId = e.target.value;
                    setStuSiteId(nextSiteId);
                    const matchingProctor = proctors.find((p) =>
                      getProctorSiteIds(p).includes(nextSiteId)
                    );
                    if (matchingProctor) setStuProctorId(matchingProctor.id);
                  }}
                  className={inputClass}
                >
                  {assignableSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name} ({s.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Assign Lead Proctor *</label>
                <select
                  value={stuProctorId}
                  onChange={(e) => setStuProctorId(e.target.value)}
                  className={inputClass}
                >
                  {proctors.map((p) => {
                    const coversSite = getProctorSiteIds(p).includes(stuSiteId);
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.role || 'SITE_PROCTOR'}
                        {coversSite ? ' (Covers Selected Site)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-sky-500/20 space-y-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stuCreateRotation}
                  onChange={(e) => setStuCreateRotation(e.target.checked)}
                  className="w-4 h-4 accent-sky-600 dark:accent-sky-400"
                />
                <span>
                  {editingStudentId
                    ? 'Sync geofenced rotation schedule & date range'
                    : 'Create geofenced rotation schedule & date range'}
                </span>
              </label>

              {stuCreateRotation && (
                <div className="space-y-3">
                  {/* Rotation Date Range */}
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-sky-50/70 dark:bg-[#041434] border border-sky-200 dark:border-sky-500/25">
                    <div>
                      <label className="block text-[11px] font-bold text-sky-800 dark:text-sky-300 mb-1">
                        Rotation Start Date *
                      </label>
                      <input
                        type="date"
                        required={stuCreateRotation}
                        value={stuStartDate}
                        onChange={(e) => setStuStartDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-sky-800 dark:text-sky-300 mb-1">
                        Rotation End Date *
                      </label>
                      <input
                        type="date"
                        required={stuCreateRotation}
                        value={stuEndDate}
                        onChange={(e) => setStuEndDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <p className="col-span-2 text-[11px] text-slate-600 dark:text-slate-300">
                      End-of-Site Survey is automatically assigned to the student once the Rotation End Date is reached.
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      Assigned Rotation Days
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_WEEKDAYS.map((day) => {
                        const active = stuDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDayInList(day, stuDays, setStuDays)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                              active
                                ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434]'
                                : 'bg-slate-50 border-slate-300 text-slate-600 dark:bg-[#041434] dark:border-sky-500/25 dark:text-slate-300'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        Shift Start
                      </label>
                      <input
                        type="time"
                        value={stuShiftStart}
                        onChange={(e) => setStuShiftStart(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        Shift End
                      </label>
                      <input
                        type="time"
                        value={stuShiftEnd}
                        onChange={(e) => setStuShiftEnd(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {editingStudentId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {editingStudentId ? 'Save Student Changes' : 'Add Student & Assign'}
                </span>
              </button>
              {editingStudentId && (
                <button
                  type="button"
                  onClick={resetStudentForm}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#041434] dark:hover:bg-sky-950 text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Right: Live Student Roster with Inline Site, Proctor & Rotation Date Range */}
          <div className={`${isMobile ? '' : 'xl:col-span-7'} ${cardShell} p-0 overflow-hidden`}>
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Student Directory &amp; Rotation Date Ranges ({filteredStudents.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Reassign clinical site, lead proctor, or rotation start/end dates inline.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-sky-500/15">
              {filteredStudents.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No students match &ldquo;{rosterSearch}&rdquo;.
                </div>
              )}
              {filteredStudents.map((stu) => {
                const rot = rotationByStudentId[stu.id];
                const curStart = rot?.startDate || '2026-10-05';
                const curEnd = rot?.endDate || '2026-12-18';
                const draft = studentDrafts[stu.id] || {
                  siteId: stu.assignedSiteId,
                  proctorId: stu.assignedProctorId,
                  startDate: curStart,
                  endDate: curEnd,
                };
                const hasChanges =
                  draft.siteId !== stu.assignedSiteId ||
                  draft.proctorId !== stu.assignedProctorId ||
                  draft.startDate !== curStart ||
                  draft.endDate !== curEnd;
                const currentProctor = proctorById[stu.assignedProctorId];
                const isEditingThis = editingStudentId === stu.id;
                return (
                  <div
                    key={stu.id}
                    className={`p-4 sm:p-5 space-y-3 transition-colors ${
                      isEditingThis ? 'bg-sky-50/70 dark:bg-sky-950/35' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          <span className="text-sky-700 dark:text-sky-400 font-bold">{stu.id}</span>
                          <span>·</span>
                          <span className="font-sans">{stu.cohort}</span>
                          <span>·</span>
                          <span
                            className={`font-sans font-semibold ${
                              stu.standing === 'On Track'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : stu.standing === 'Needs Fluoroscopy'
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {stu.standing}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 flex flex-wrap items-center gap-2">
                          <span>{stu.name}</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-200 font-mono text-[11px] font-semibold">
                            <Calendar className="w-3 h-3" />
                            {curStart} → {curEnd}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {stu.email} · Proctor: {currentProctor?.name || 'Unassigned'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartEditStudent(stu)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 border cursor-pointer shrink-0 transition-colors ${
                          isEditingThis
                            ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434]'
                            : 'bg-slate-50 hover:bg-sky-50 border-slate-300 text-slate-700 hover:text-sky-700 dark:bg-[#041434] dark:border-sky-500/30 dark:text-sky-300 dark:hover:border-sky-400'
                        }`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>{isEditingThis ? 'Editing' : 'Edit'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <div className="sm:col-span-6">
                        <select
                          aria-label={`Assign clinical site for ${stu.name}`}
                          value={draft.siteId}
                          onChange={(e) =>
                            setStudentDrafts((prev) => ({
                              ...prev,
                              [stu.id]: { ...draft, siteId: e.target.value },
                            }))
                          }
                          className={inputClass}
                        >
                          {!draft.siteId && <option value="">Unassigned Site</option>}
                          {assignableSites.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.code} — {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-6">
                        <select
                          aria-label={`Assign lead proctor for ${stu.name}`}
                          value={draft.proctorId}
                          onChange={(e) =>
                            setStudentDrafts((prev) => ({
                              ...prev,
                              [stu.id]: { ...draft, proctorId: e.target.value },
                            }))
                          }
                          className={inputClass}
                        >
                          {!draft.proctorId && <option value="">Unassigned Proctor</option>}
                          {proctors.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name.split(',')[0]} ({p.role === 'STAFF_PROCTOR' ? 'Multi-Site' : p.assignedSite})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="date"
                          aria-label={`Rotation start date for ${stu.name}`}
                          value={draft.startDate}
                          onChange={(e) =>
                            setStudentDrafts((prev) => ({
                              ...prev,
                              [stu.id]: { ...draft, startDate: e.target.value },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="date"
                          aria-label={`Rotation end date for ${stu.name}`}
                          value={draft.endDate}
                          onChange={(e) =>
                            setStudentDrafts((prev) => ({
                              ...prev,
                              [stu.id]: { ...draft, endDate: e.target.value },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          disabled={!hasChanges}
                          onClick={() => {
                            onAssignStudentRole({
                              studentId: stu.id,
                              assignedSiteId: draft.siteId,
                              assignedProctorId: draft.proctorId,
                              syncRotation: true,
                              startDate: draft.startDate,
                              endDate: draft.endDate,
                            });
                            setStudentDrafts((prev) => {
                              const next = { ...prev };
                              delete next[stu.id];
                              return next;
                            });
                          }}
                          className={`w-full min-h-[40px] px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                            hasChanges
                              ? 'bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434]'
                              : 'bg-slate-100 text-slate-400 dark:bg-[#041434] dark:text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {hasChanges ? 'Save' : 'Saved'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SUB-TAB 2: PROCTOR CREATION & MULTI-SITE VS SINGLE-SITE ASSIGNMENT   */}
      {/* ==================================================================== */}
      {subTab === 'proctors' && (
        <div
          className={`grid grid-cols-1 ${isMobile ? 'gap-5' : 'xl:grid-cols-12 gap-6 items-start'}`}
        >
          {/* Left: Add or Edit Proctor Form */}
          <form
            ref={proctorFormRef}
            onSubmit={handleProctorFormSubmit}
            className={`${isMobile ? '' : 'xl:col-span-5 sticky top-20'} ${cardShell} ${
              editingProctorId
                ? 'border-emerald-500 dark:border-emerald-400 ring-1 ring-emerald-500/30'
                : ''
            } space-y-4`}
          >
            <div className="border-b border-slate-200 dark:border-sky-500/20 pb-3 flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  {editingProctorId ? (
                    <Pencil className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span>
                    {editingProctorId
                      ? `Edit Proctor (${editingProctorId})`
                      : 'Add Proctor / Lead Tech'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Staff Proctors can cover multiple sites; Site Proctors are assigned to one site.
                </p>
              </div>
              {editingProctorId && (
                <button
                  type="button"
                  onClick={resetProctorForm}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#041434] dark:hover:bg-sky-950 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className={labelClass}>Full Name &amp; Credentials *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Jordan Patel, BSRS, R.T.(R)(MR)"
                  value={prcName}
                  onChange={(e) => setPrcName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Institutional Email *</label>
                <input
                  type="email"
                  required
                  placeholder="j.patel@clinicalsite.org"
                  value={prcEmail}
                  onChange={(e) => setPrcEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Proctor Role *</label>
                  <select
                    value={prcRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as ClinicalRoleCode;
                      setPrcRole(nextRole);
                      if (nextRole !== 'STAFF_PROCTOR') {
                        const single = prcSiteIds[0] || prcSiteId || assignableSites[0]?.id || '';
                        setPrcSiteId(single);
                        setPrcSiteIds(single ? [single] : []);
                      } else if (prcSiteIds.length === 0 && prcSiteId) {
                        setPrcSiteIds([prcSiteId]);
                      }
                    }}
                    className={inputClass}
                  >
                    {PROCTOR_ROLES.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.label} ({r.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Clinical Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="Lead Clinical Preceptor"
                    value={prcTitle}
                    onChange={(e) => setPrcTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Site Assignment: Multi-site checkboxes for STAFF_PROCTOR; single dropdown for SITE_PROCTOR */}
              {prcRole === 'STAFF_PROCTOR' ? (
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-[#041434] border border-emerald-200 dark:border-emerald-500/30 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300">
                      Assigned Clinical Sites (Multi-Site Staff Proctor) *
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {prcSiteIds.length} site{prcSiteIds.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {assignableSites.map((s) => {
                      const checked = prcSiteIds.includes(s.id);
                      return (
                        <label
                          key={s.id}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                            checked
                              ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500/25 dark:border-emerald-400 dark:text-white'
                              : 'bg-white dark:bg-[#071c46] border-slate-200 dark:border-sky-500/20 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleIdSelection(s.id, prcSiteIds, setPrcSiteIds, true)
                            }
                            className="w-3.5 h-3.5 accent-emerald-600"
                          />
                          <span className="font-bold truncate">
                            {s.code} — {s.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <label className={labelClass}>
                    Assign Clinical Site (Single-Site Proctor) *
                  </label>
                  <select
                    value={prcSiteId}
                    onChange={(e) => {
                      setPrcSiteId(e.target.value);
                      setPrcSiteIds([e.target.value]);
                    }}
                    className={inputClass}
                  >
                    {assignableSites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name} ({s.type})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className={labelClass}>Shift Schedule *</label>
                <input
                  type="text"
                  required
                  placeholder="Day Shift (07:00–15:30)"
                  value={prcShift}
                  onChange={(e) => setPrcShift(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-sky-500/20 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-800 dark:text-sky-300">
                    Assign Students to This Proctor (Optional)
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {prcAssignStudentIds.length} selected
                  </span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {students.map((stu) => {
                    const checked = prcAssignStudentIds.includes(stu.id);
                    return (
                      <label
                        key={stu.id}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-sky-50 border-sky-400 text-slate-900 dark:bg-sky-500/20 dark:border-sky-400 dark:text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#041434] dark:border-sky-500/20 dark:text-slate-300'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleIdSelection(stu.id, prcAssignStudentIds, setPrcAssignStudentIds)
                            }
                            className="w-3.5 h-3.5 accent-sky-600 dark:accent-sky-400 shrink-0"
                          />
                          <span className="font-semibold truncate">{stu.name}</span>
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                          {stu.assignedSite}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-400 dark:hover:bg-emerald-300 dark:text-[#041434] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {editingProctorId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {editingProctorId ? 'Save Proctor Changes' : 'Add Proctor & Assign Site(s)'}
                </span>
              </button>
              {editingProctorId && (
                <button
                  type="button"
                  onClick={resetProctorForm}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#041434] dark:hover:bg-sky-950 text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Right: Live Proctor Directory */}
          <div className={`${isMobile ? '' : 'xl:col-span-7'} ${cardShell} p-0 overflow-hidden`}>
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-sky-500/20">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Proctor &amp; Preceptor Directory ({filteredProctors.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Staff Proctors can be assigned multiple sites; Site Proctors are locked to 1 site.
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-sky-500/15">
              {filteredProctors.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No proctors match &ldquo;{rosterSearch}&rdquo;.
                </div>
              )}
              {filteredProctors.map((prc) => {
                const supervised = students.filter((s) => s.assignedProctorId === prc.id);
                const curSiteIds = getProctorSiteIds(prc);
                const curRole = prc.role || 'SITE_PROCTOR';
                const draft = proctorDrafts[prc.id] || {
                  role: curRole,
                  siteIds: curSiteIds,
                  shift: prc.shift,
                };
                const hasChanges =
                  draft.role !== curRole ||
                  draft.shift !== prc.shift ||
                  draft.siteIds.join(',') !== curSiteIds.join(',');
                const isEditingThis = editingProctorId === prc.id;
                const assignedSiteCodes = curSiteIds
                  .map((sid) => siteById[sid]?.code || sid)
                  .join(', ');

                return (
                  <div
                    key={prc.id}
                    className={`p-4 sm:p-5 space-y-3 transition-colors ${
                      isEditingThis ? 'bg-emerald-50/70 dark:bg-emerald-950/30' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                            {prc.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-sans text-[10px] font-extrabold ${
                              curRole === 'STAFF_PROCTOR'
                                ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                            }`}
                          >
                            {curRole} {curRole === 'STAFF_PROCTOR' ? '(Multi-Site)' : '(Single-Site)'}
                          </span>
                          <span className="font-sans text-sky-700 dark:text-sky-300 font-semibold">
                            {supervised.length} Student{supervised.length === 1 ? '' : 's'}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                          {prc.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Sites: <strong className="text-slate-700 dark:text-sky-200">{assignedSiteCodes}</strong> ·{' '}
                          {prc.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartEditProctor(prc)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 border cursor-pointer shrink-0 transition-colors ${
                          isEditingThis
                            ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-400 dark:border-emerald-400 dark:text-[#041434]'
                            : 'bg-slate-50 hover:bg-emerald-50 border-slate-300 text-slate-700 hover:text-emerald-700 dark:bg-[#041434] dark:border-emerald-500/30 dark:text-emerald-300 dark:hover:border-emerald-400'
                        }`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>{isEditingThis ? 'Editing' : 'Edit'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                      <div className="sm:col-span-4">
                        <select
                          aria-label={`Role for ${prc.name}`}
                          value={draft.role}
                          onChange={(e) => {
                            const nextRole = e.target.value as ClinicalRoleCode;
                            const nextSites =
                              nextRole === 'STAFF_PROCTOR'
                                ? draft.siteIds
                                : [draft.siteIds[0] || assignableSites[0]?.id || 'SITE-NYU'];
                            setProctorDrafts((prev) => ({
                              ...prev,
                              [prc.id]: { ...draft, role: nextRole, siteIds: nextSites },
                            }));
                          }}
                          className={inputClass}
                        >
                          {PROCTOR_ROLES.map((r) => (
                            <option key={r.code} value={r.code}>
                              {r.code}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-6">
                        {draft.role === 'STAFF_PROCTOR' ? (
                          <div className="flex flex-wrap gap-1 p-1.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30">
                            {assignableSites.map((s) => {
                              const active = draft.siteIds.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    let next: string[];
                                    if (active) {
                                      if (draft.siteIds.length <= 1) return;
                                      next = draft.siteIds.filter((id) => id !== s.id);
                                    } else {
                                      next = [...draft.siteIds, s.id];
                                    }
                                    setProctorDrafts((prev) => ({
                                      ...prev,
                                      [prc.id]: { ...draft, siteIds: next },
                                    }));
                                  }}
                                  className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                    active
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-white dark:bg-[#071c46] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-sky-500/20'
                                  }`}
                                >
                                  {s.code}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <select
                            aria-label={`Assign clinical site for ${prc.name}`}
                            value={draft.siteIds[0] || ''}
                            onChange={(e) =>
                              setProctorDrafts((prev) => ({
                                ...prev,
                                [prc.id]: { ...draft, siteIds: [e.target.value] },
                              }))
                            }
                            className={inputClass}
                          >
                            {assignableSites.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.code} — {s.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          disabled={!hasChanges}
                          onClick={() => {
                            onAssignProctorSite({
                              proctorId: prc.id,
                              role: draft.role,
                              assignedSiteId: draft.siteIds[0] || prc.assignedSiteId,
                              assignedSiteIds: draft.siteIds,
                              shift: draft.shift.trim() || prc.shift,
                            });
                            setProctorDrafts((prev) => {
                              const next = { ...prev };
                              delete next[prc.id];
                              return next;
                            });
                          }}
                          className={`w-full min-h-[40px] px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                            hasChanges
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-400 dark:hover:bg-emerald-300 dark:text-[#041434]'
                              : 'bg-slate-100 text-slate-400 dark:bg-[#041434] dark:text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {hasChanges ? 'Save' : 'Active'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SUB-TAB 3: UNIFIED ROLE & SITE ASSIGNMENT HUB                        */}
      {/* ==================================================================== */}
      {subTab === 'assignments' && (
        <div className="space-y-6">
          <div className={`grid grid-cols-1 ${isMobile ? 'gap-5' : 'xl:grid-cols-2 gap-6'}`}>
            {/* Card 1: Assign Student Role → Site, Proctor & Rotation Date Range */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!assignTargetStudentId || !assignStudentSiteId || !assignStudentProctorId) {
                  return;
                }
                onAssignStudentRole({
                  studentId: assignTargetStudentId,
                  assignedSiteId: assignStudentSiteId,
                  assignedProctorId: assignStudentProctorId,
                  syncRotation: assignSyncRotation,
                  assignedDays: assignStudentDays,
                  shiftStart: assignStudentStart,
                  shiftEnd: assignStudentEnd,
                  startDate: assignStudentStartDate,
                  endDate: assignStudentEndDate,
                });
              }}
              className={`${cardShell} space-y-4`}
            >
              <div className="border-b border-slate-200 dark:border-sky-500/20 pb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>Assign Student to Clinical Site, Proctor &amp; Date Range</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Updates the student&apos;s site, proctor, rotation dates, and geofenced shift.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Select Student</label>
                  <select
                    value={assignTargetStudentId}
                    onChange={(e) => handleSelectAssignStudent(e.target.value)}
                    className={inputClass}
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.id}) · Currently at {s.assignedSite}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Target Clinical Site</label>
                  <select
                    value={assignStudentSiteId}
                    onChange={(e) => {
                      const nextSite = e.target.value;
                      setAssignStudentSiteId(nextSite);
                      const matchingProctor = proctors.find((p) =>
                        getProctorSiteIds(p).includes(nextSite)
                      );
                      if (matchingProctor) setAssignStudentProctorId(matchingProctor.id);
                    }}
                    className={inputClass}
                  >
                    {assignableSites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name} ({s.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Supervising Lead Proctor</label>
                  <select
                    value={assignStudentProctorId}
                    onChange={(e) => setAssignStudentProctorId(e.target.value)}
                    className={inputClass}
                  >
                    {proctors.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.role || 'SITE_PROCTOR'}
                        {getProctorSiteIds(p).includes(assignStudentSiteId)
                          ? ' (Covers Target Site)'
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rotation Date Range Assignment */}
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-sky-50/70 dark:bg-[#041434] border border-sky-200 dark:border-sky-500/25">
                  <div>
                    <label className="block text-[11px] font-bold text-sky-800 dark:text-sky-300 mb-1">
                      Rotation Start Date
                    </label>
                    <input
                      type="date"
                      value={assignStudentStartDate}
                      onChange={(e) => setAssignStudentStartDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-sky-800 dark:text-sky-300 mb-1">
                      Rotation End Date
                    </label>
                    <input
                      type="date"
                      value={assignStudentEndDate}
                      onChange={(e) => setAssignStudentEndDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={assignSyncRotation}
                    onChange={(e) => setAssignSyncRotation(e.target.checked)}
                    className="w-4 h-4 accent-sky-600 dark:accent-sky-400"
                  />
                  <span>Sync geofenced rotation days &amp; shift hours</span>
                </label>

                {assignSyncRotation && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_WEEKDAYS.map((day) => {
                        const active = assignStudentDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() =>
                              toggleDayInList(day, assignStudentDays, setAssignStudentDays)
                            }
                            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold border cursor-pointer ${
                              active
                                ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434]'
                                : 'bg-slate-50 border-slate-300 text-slate-600 dark:bg-[#041434] dark:border-sky-500/25 dark:text-slate-300'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Shift Start
                        </label>
                        <input
                          type="time"
                          value={assignStudentStart}
                          onChange={(e) => setAssignStudentStart(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Shift End
                        </label>
                        <input
                          type="time"
                          value={assignStudentEnd}
                          onChange={(e) => setAssignStudentEnd(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Student Assignment</span>
              </button>
            </form>

            {/* Card 2: Assign Proctor Role → Site(s) & Supervised Students */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!assignTargetProctorId || assignProctorSiteIds.length === 0) return;
                const finalSites =
                  assignProctorRole === 'STAFF_PROCTOR'
                    ? assignProctorSiteIds
                    : [assignProctorSiteIds[0]];
                onAssignProctorSite({
                  proctorId: assignTargetProctorId,
                  role: assignProctorRole,
                  assignedSiteId: finalSites[0],
                  assignedSiteIds: finalSites,
                  shift: assignProctorShift.trim() || 'Day Shift (07:00–15:30)',
                  assignedStudentIds: assignProctorStudentIds,
                });
              }}
              className={`${cardShell} space-y-4`}
            >
              <div className="border-b border-slate-200 dark:border-sky-500/20 pb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Assign Proctor to Clinical Site(s) &amp; Students</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Staff Proctors may cover multiple clinical sites; Site Proctors cover one site.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Select Proctor / Lead Tech</label>
                  <select
                    value={assignTargetProctorId}
                    onChange={(e) => handleSelectAssignProctor(e.target.value)}
                    className={inputClass}
                  >
                    {proctors.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id}) · {p.role || 'SITE_PROCTOR'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Proctor Role</label>
                    <select
                      value={assignProctorRole}
                      onChange={(e) => {
                        const nextRole = e.target.value as ClinicalRoleCode;
                        setAssignProctorRole(nextRole);
                        if (nextRole !== 'STAFF_PROCTOR' && assignProctorSiteIds.length > 1) {
                          setAssignProctorSiteIds([assignProctorSiteIds[0]]);
                        }
                      }}
                      className={inputClass}
                    >
                      {PROCTOR_ROLES.map((r) => (
                        <option key={r.code} value={r.code}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Shift Schedule</label>
                    <input
                      type="text"
                      value={assignProctorShift}
                      onChange={(e) => setAssignProctorShift(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                {assignProctorRole === 'STAFF_PROCTOR' ? (
                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-[#041434] border border-emerald-200 dark:border-emerald-500/30 space-y-1.5">
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      Multi-Site Assignment ({assignProctorSiteIds.length} selected)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {assignableSites.map((s) => {
                        const checked = assignProctorSiteIds.includes(s.id);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() =>
                              toggleIdSelection(
                                s.id,
                                assignProctorSiteIds,
                                setAssignProctorSiteIds,
                                true
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                              checked
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/20'
                            }`}
                          >
                            {s.code} — {s.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className={labelClass}>Target Clinical Site (Single-Site)</label>
                    <select
                      value={assignProctorSiteIds[0] || ''}
                      onChange={(e) => setAssignProctorSiteIds([e.target.value])}
                      className={inputClass}
                    >
                      {assignableSites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-sky-800 dark:text-sky-300">
                      Students Supervised by This Proctor
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {assignProctorStudentIds.length} assigned
                    </span>
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                    {students.map((stu) => {
                      const checked = assignProctorStudentIds.includes(stu.id);
                      return (
                        <label
                          key={stu.id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                            checked
                              ? 'bg-emerald-50 border-emerald-400 text-slate-900 dark:bg-emerald-500/20 dark:border-emerald-400 dark:text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#041434] dark:border-sky-500/20 dark:text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleIdSelection(
                                  stu.id,
                                  assignProctorStudentIds,
                                  setAssignProctorStudentIds
                                )
                              }
                              className="w-3.5 h-3.5 accent-emerald-600 dark:accent-emerald-400 shrink-0"
                            />
                            <span className="font-semibold truncate">{stu.name}</span>
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                            {siteById[stu.assignedSiteId]?.code || stu.assignedSite}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-400 dark:hover:bg-emerald-300 dark:text-[#041434] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Proctor &amp; Student Roster</span>
              </button>
            </form>
          </div>

          {/* Site-by-Site Coverage Overview Matrix */}
          <div className={`${cardShell} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Site Coverage &amp; Role Assignment Matrix ({assignableSites.length} Facilities)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real-time view of every Site Proctor, Multi-Site Staff Proctor, and Student per facility.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
              {assignableSites.map((site) => {
                const sProctors = proctors.filter((p) => getProctorSiteIds(p).includes(site.id));
                const sStudents = students.filter((s) => s.assignedSiteId === site.id);
                return (
                  <div
                    key={site.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/15 pb-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {site.code} — {site.name}
                      </span>
                      <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                        {sStudents.length}/{site.studentCapacity ?? 4} cap
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        Proctors ({sProctors.length})
                      </div>
                      {sProctors.length > 0 ? (
                        sProctors.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-1 text-slate-700 dark:text-slate-200"
                          >
                            <span className="truncate">{p.name.split(',')[0]}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 font-bold shrink-0">
                              {p.role === 'STAFF_PROCTOR' ? 'Multi-Site' : 'Site'}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-amber-600 dark:text-amber-300 italic">None assigned</div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                        Students ({sStudents.length})
                      </div>
                      {sStudents.length > 0 ? (
                        sStudents.map((st) => {
                          const rot = rotationByStudentId[st.id];
                          return (
                            <div
                              key={st.id}
                              className="flex items-center justify-between gap-1 text-slate-700 dark:text-slate-200"
                            >
                              <span className="truncate">{st.name}</span>
                              {rot?.endDate && (
                                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                                  → {rot.endDate}
                                </span>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-slate-500 italic">No students assigned</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
