import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  Building2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { formatDisplayLogin, TEST_LOGIN_DOMAIN } from '../lib/firebase';
import {
  AdminUserProfile,
  ArrtStandardVersion,
  ClinicalInstructorProfile,
  ClinicalSite,
  CoveringTechnologist,
  ProctorProfile,
  StudentProfile,
  Weekday,
} from '../types';
import { ALL_WEEKDAYS } from '../utils/geofence';
import {
  formatStructuredFullName,
  resolveStructuredName,
} from '../utils/userNames';

export type UserCreationCategory =
  | 'student'
  | 'proctor'
  | 'admin'
  | 'instructor'
  | 'staff-tech';

export interface CreateStudentFullPayload {
  id?: string;
  name: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  loginUsername?: string;
  initialPassword?: string;
  isNumber: string;
  phone: string;
  address: string;
  cohort: string;
  arrtStandardVersion: ArrtStandardVersion;
  standing: StudentProfile['standing'];
  pendingAssignment: boolean;
  assignedSiteId: string;
  assignedProctorId: string;
  createRotation: boolean;
  assignedDays: Weekday[];
  shiftStart: string;
  shiftEnd: string;
  startDate: string;
  endDate: string;
}

export interface CreateProctorFullPayload {
  id?: string;
  name: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  loginUsername?: string;
  initialPassword?: string;
  phone: string;
  title: string;
  proctorCategory: 'Site Employee' | 'Internal Proctor';
  assignedSiteIds: string[];
  shift: string;
  assignStudentIds: string[];
}

export interface CreateAdminUserPayload {
  id?: string;
  name: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  loginUsername?: string;
  initialPassword?: string;
  phone: string;
  title: string;
  department: string;
}

export interface CreateClinicalInstructorPayload {
  id?: string;
  name: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  loginUsername?: string;
  initialPassword?: string;
  phone: string;
  title: string;
  department: string;
  assignedCohorts: string[];
}

export interface CreateSiteStaffTechPayload {
  id?: string;
  name: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  loginUsername?: string;
  initialPassword?: string;
  phone: string;
  credentials: string;
  roleTitle: string;
  siteIds: string[];
}

interface AdminUserCreationPanelProps {
  students: StudentProfile[];
  proctors: ProctorProfile[];
  adminUsers: AdminUserProfile[];
  clinicalInstructors: ClinicalInstructorProfile[];
  siteStaffTechs: CoveringTechnologist[];
  clinicalSites: ClinicalSite[];
  onCreateStudent: (payload: CreateStudentFullPayload) => void;
  onUpdateStudentFull: (payload: CreateStudentFullPayload & { id: string }) => void;
  onCreateProctor: (payload: CreateProctorFullPayload) => void;
  onUpdateProctorFull: (payload: CreateProctorFullPayload & { id: string }) => void;
  onCreateAdminUser: (payload: CreateAdminUserPayload) => void;
  onUpdateAdminUser: (payload: CreateAdminUserPayload & { id: string }) => void;
  onCreateClinicalInstructor: (payload: CreateClinicalInstructorPayload) => void;
  onUpdateClinicalInstructor: (payload: CreateClinicalInstructorPayload & { id: string }) => void;
  onCreateSiteStaffTech: (payload: CreateSiteStaffTechPayload) => void;
  onUpdateSiteStaffTech: (payload: CreateSiteStaffTechPayload & { id: string }) => void;
  onToggleArchiveUser: (category: UserCreationCategory, id: string) => void;
  onDeleteUser: (category: UserCreationCategory, id: string) => void;
}

const COHORT_OPTIONS = [
  'Class of 2027 - Cohort A',
  'Class of 2027 - Cohort B',
  'Class of 2028 - Cohort A',
  'Class of 2028 - Cohort B',
];

export const AdminUserCreationPanel: React.FC<AdminUserCreationPanelProps> = ({
  students,
  proctors,
  adminUsers,
  clinicalInstructors,
  siteStaffTechs,
  clinicalSites,
  onCreateStudent,
  onUpdateStudentFull,
  onCreateProctor,
  onUpdateProctorFull,
  onCreateAdminUser,
  onUpdateAdminUser,
  onCreateClinicalInstructor,
  onUpdateClinicalInstructor,
  onCreateSiteStaffTech,
  onUpdateSiteStaffTech,
  onToggleArchiveUser,
  onDeleteUser,
}) => {
  const formTopRef = useRef<HTMLDivElement | null>(null);
  const assignableSites = useMemo(
    () => clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT' && !s.archived),
    [clinicalSites]
  );

  const [category, setCategory] = useState<UserCreationCategory>('student');
  const [directoryFilter, setDirectoryFilter] = useState<'all' | UserCreationCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'historical' | 'all'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Active edit IDs per category
  const [editingId, setEditingId] = useState<string | null>(null);
  // Shared optional Test Username & In-App Direct Password (no verification email required)
  const [loginUsername, setLoginUsername] = useState('');
  const [initialPassword, setInitialPassword] = useState('');
  const [showInitialPassword, setShowInitialPassword] = useState(false);

  // --- Student Form ---
  const [stuFirstName, setStuFirstName] = useState('');
  const [stuMiddleName, setStuMiddleName] = useState('');
  const [stuLastName, setStuLastName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuIsNumber, setStuIsNumber] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuAddress, setStuAddress] = useState('');
  const [stuCohort, setStuCohort] = useState(COHORT_OPTIONS[0]);
  const [stuStandardVersion, setStuStandardVersion] = useState<ArrtStandardVersion>('2027');
  const [stuStanding, setStuStanding] = useState<StudentProfile['standing']>('On Track');
  const [stuPendingAssignment, setStuPendingAssignment] = useState(false);
  const [stuSiteId, setStuSiteId] = useState(assignableSites[0]?.id || '');
  const [stuProctorId, setStuProctorId] = useState(proctors[0]?.id || '');
  const [stuCreateRotation, setStuCreateRotation] = useState(true);
  const [stuDays, setStuDays] = useState<Weekday[]>(['Mon', 'Wed', 'Fri']);
  const [stuShiftStart, setStuShiftStart] = useState('07:30');
  const [stuShiftEnd, setStuShiftEnd] = useState('16:00');
  const todayIso = new Date().toISOString().slice(0, 10);
  const defaultEndIso = (() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 60);
    return dt.toISOString().slice(0, 10);
  })();
  const [stuStartDate, setStuStartDate] = useState(todayIso);
  const [stuEndDate, setStuEndDate] = useState(defaultEndIso);

  // --- Proctor Form ---
  const [prcFirstName, setPrcFirstName] = useState('');
  const [prcMiddleName, setPrcMiddleName] = useState('');
  const [prcLastName, setPrcLastName] = useState('');
  const [prcEmail, setPrcEmail] = useState('');
  const [prcPhone, setPrcPhone] = useState('');
  const [prcTitle, setPrcTitle] = useState('Clinical Preceptor · R.T.(R)');
  const [prcCategory, setPrcCategory] = useState<'Site Employee' | 'Internal Proctor'>(
    'Site Employee'
  );
  const [prcSiteIds, setPrcSiteIds] = useState<string[]>(
    assignableSites[0]?.id ? [assignableSites[0].id] : []
  );
  const [prcShift, setPrcShift] = useState('Day Shift (07:00–15:30)');

  // --- Admin Form ---
  const [admFirstName, setAdmFirstName] = useState('');
  const [admMiddleName, setAdmMiddleName] = useState('');
  const [admLastName, setAdmLastName] = useState('');
  const [admEmail, setAdmEmail] = useState('');
  const [admPhone, setAdmPhone] = useState('');
  const [admTitle, setAdmTitle] = useState('Program Director');
  const [admDept, setAdmDept] = useState('Radiologic Technology Program');

  // --- Clinical Instructor / Professor Form ---
  const [insFirstName, setInsFirstName] = useState('');
  const [insMiddleName, setInsMiddleName] = useState('');
  const [insLastName, setInsLastName] = useState('');
  const [insEmail, setInsEmail] = useState('');
  const [insPhone, setInsPhone] = useState('');
  const [insTitle, setInsTitle] = useState('Clinical Instructor / Professor');
  const [insDept, setInsDept] = useState('Radiologic Sciences Faculty');
  const [insCohorts, setInsCohorts] = useState<string[]>([COHORT_OPTIONS[0]]);

  // --- Site Staff Tech Form ---
  const [techFirstName, setTechFirstName] = useState('');
  const [techMiddleName, setTechMiddleName] = useState('');
  const [techLastName, setTechLastName] = useState('');
  const [techEmail, setTechEmail] = useState('');
  const [techPhone, setTechPhone] = useState('');
  const [techCredentials, setTechCredentials] = useState('R.T.(R)');
  const [techRoleTitle, setTechRoleTitle] = useState('Senior Staff Technologist');
  const [techSiteIds, setTechSiteIds] = useState<string[]>(
    assignableSites[0]?.id ? [assignableSites[0].id] : []
  );

  const resetAllForms = () => {
    setEditingId(null);
    setLoginUsername('');
    setInitialPassword('');
    setShowInitialPassword(false);
    setStuFirstName('');
    setStuMiddleName('');
    setStuLastName('');
    setStuEmail('');
    setStuIsNumber('');
    setStuPhone('');
    setStuAddress('');
    setStuCohort(COHORT_OPTIONS[0]);
    setStuStandardVersion('2027');
    setStuStanding('On Track');
    setStuPendingAssignment(false);
    setStuSiteId(assignableSites[0]?.id || '');
    setStuProctorId(proctors[0]?.id || '');
    setStuCreateRotation(true);

    setPrcFirstName('');
    setPrcMiddleName('');
    setPrcLastName('');
    setPrcEmail('');
    setPrcPhone('');
    setPrcTitle('Clinical Preceptor · R.T.(R)');
    setPrcCategory('Site Employee');
    setPrcSiteIds(assignableSites[0]?.id ? [assignableSites[0].id] : []);
    setPrcShift('Day Shift (07:00–15:30)');

    setAdmFirstName('');
    setAdmMiddleName('');
    setAdmLastName('');
    setAdmEmail('');
    setAdmPhone('');
    setAdmTitle('Program Director');
    setAdmDept('Radiologic Technology Program');

    setInsFirstName('');
    setInsMiddleName('');
    setInsLastName('');
    setInsEmail('');
    setInsPhone('');
    setInsTitle('Clinical Instructor / Professor');
    setInsDept('Radiologic Sciences Faculty');
    setInsCohorts([COHORT_OPTIONS[0]]);

    setTechFirstName('');
    setTechMiddleName('');
    setTechLastName('');
    setTechEmail('');
    setTechPhone('');
    setTechCredentials('R.T.(R)');
    setTechRoleTitle('Senior Staff Technologist');
    setTechSiteIds(assignableSites[0]?.id ? [assignableSites[0].id] : []);
  };

  const scrollToForm = () => {
    window.setTimeout(() => {
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const extractEditableEmailAndUsername = (email?: string, explicitUsername?: string) => {
    const suffix = `@${TEST_LOGIN_DOMAIN}`;
    const lower = (email || '').trim().toLowerCase();
    if (lower.endsWith(suffix)) {
      return { email: '', username: explicitUsername || lower.slice(0, -suffix.length) };
    }
    return { email: email || '', username: explicitUsername || '' };
  };

  const startEditStudent = (s: StudentProfile) => {
    setCategory('student');
    setEditingId(s.id);
    const creds = extractEditableEmailAndUsername(s.email, s.loginUsername);
    const parts = resolveStructuredName(s);
    setStuFirstName(parts.firstName);
    setStuMiddleName(parts.middleName || '');
    setStuLastName(parts.lastName);
    setStuEmail(creds.email);
    setLoginUsername(creds.username);
    setInitialPassword('');
    setStuIsNumber(s.isNumber || s.id);
    setStuPhone(s.phone || '');
    setStuAddress(s.address || '');
    setStuCohort(s.cohort);
    setStuStandardVersion(s.arrtStandardVersion || '2027');
    setStuStanding(s.standing);
    const pending = Boolean(s.pendingAssignment || s.assignedSiteId === 'SITE-UNASSIGNED');
    setStuPendingAssignment(pending);
    setStuSiteId(pending ? assignableSites[0]?.id || '' : s.assignedSiteId || assignableSites[0]?.id || '');
    setStuProctorId(s.assignedProctorId || '');
    setStuCreateRotation(false);
    scrollToForm();
  };

  const startEditProctor = (p: ProctorProfile) => {
    setCategory('proctor');
    setEditingId(p.id);
    const creds = extractEditableEmailAndUsername(p.email, p.loginUsername);
    const parts = resolveStructuredName(p);
    setPrcFirstName(parts.firstName);
    setPrcMiddleName(parts.middleName || '');
    setPrcLastName(parts.lastName);
    setPrcEmail(creds.email);
    setLoginUsername(creds.username);
    setInitialPassword('');
    setPrcPhone(p.phone || '');
    setPrcTitle(p.title);
    setPrcCategory(
      p.proctorCategory || (p.role === 'STAFF_PROCTOR' ? 'Internal Proctor' : 'Site Employee')
    );
    setPrcSiteIds(
      p.assignedSiteIds && p.assignedSiteIds.length > 0
        ? p.assignedSiteIds
        : p.assignedSiteId
        ? [p.assignedSiteId]
        : []
    );
    setPrcShift(p.shift);
    scrollToForm();
  };

  const startEditAdmin = (a: AdminUserProfile) => {
    setCategory('admin');
    setEditingId(a.id);
    const creds = extractEditableEmailAndUsername(a.email, a.loginUsername);
    const parts = resolveStructuredName(a);
    setAdmFirstName(parts.firstName);
    setAdmMiddleName(parts.middleName || '');
    setAdmLastName(parts.lastName);
    setAdmEmail(creds.email);
    setLoginUsername(creds.username);
    setInitialPassword('');
    setAdmPhone(a.phone || '');
    setAdmTitle(a.title);
    setAdmDept(a.department || '');
    scrollToForm();
  };

  const startEditInstructor = (ins: ClinicalInstructorProfile) => {
    setCategory('instructor');
    setEditingId(ins.id);
    const creds = extractEditableEmailAndUsername(ins.email, ins.loginUsername);
    const parts = resolveStructuredName(ins);
    setInsFirstName(parts.firstName);
    setInsMiddleName(parts.middleName || '');
    setInsLastName(parts.lastName);
    setInsEmail(creds.email);
    setLoginUsername(creds.username);
    setInitialPassword('');
    setInsPhone(ins.phone || '');
    setInsTitle(ins.title);
    setInsDept(ins.department || '');
    setInsCohorts(ins.assignedCohorts.length > 0 ? ins.assignedCohorts : [COHORT_OPTIONS[0]]);
    scrollToForm();
  };

  const startEditStaffTech = (t: CoveringTechnologist) => {
    setCategory('staff-tech');
    setEditingId(t.id);
    const creds = extractEditableEmailAndUsername(t.email, t.loginUsername);
    const parts = resolveStructuredName(t);
    setTechFirstName(parts.firstName);
    setTechMiddleName(parts.middleName || '');
    setTechLastName(parts.lastName);
    setTechEmail(creds.email);
    setLoginUsername(creds.username);
    setInitialPassword('');
    setTechPhone(t.phone || '');
    setTechCredentials(t.credentials);
    setTechRoleTitle(t.role);
    setTechSiteIds(
      t.siteIds && t.siteIds.length > 0 ? t.siteIds : t.siteId ? [t.siteId] : []
    );
    scrollToForm();
  };

  const toggleMultiId = (
    id: string,
    current: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (current.includes(id)) {
      setter(current.filter((x) => x !== id));
    } else {
      setter([...current, id]);
    }
  };

  const toggleDay = (day: Weekday) => {
    if (stuDays.includes(day)) {
      if (stuDays.length > 1) setStuDays(stuDays.filter((d) => d !== day));
    } else {
      setStuDays(ALL_WEEKDAYS.filter((d) => stuDays.includes(d) || d === day));
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuFirstName.trim() || !stuLastName.trim()) return;
    const fullName = formatStructuredFullName({
      firstName: stuFirstName,
      middleName: stuMiddleName,
      lastName: stuLastName,
    });
    const basePayload: CreateStudentFullPayload = {
      name: fullName,
      firstName: stuFirstName.trim(),
      middleName: stuMiddleName.trim() || undefined,
      lastName: stuLastName.trim(),
      email: stuEmail.trim(),
      loginUsername: loginUsername.trim() || undefined,
      initialPassword: initialPassword.trim() || undefined,
      isNumber: stuIsNumber.trim() || `ID-${Date.now().toString().slice(-5)}`,
      phone: stuPhone.trim(),
      address: stuAddress.trim(),
      cohort: stuCohort.trim() || COHORT_OPTIONS[0],
      arrtStandardVersion: stuStandardVersion,
      standing: stuStanding,
      pendingAssignment: stuPendingAssignment,
      assignedSiteId: stuPendingAssignment ? 'SITE-UNASSIGNED' : stuSiteId || assignableSites[0]?.id || '',
      assignedProctorId: stuPendingAssignment ? '' : stuProctorId,
      createRotation: !stuPendingAssignment && stuCreateRotation,
      assignedDays: stuDays,
      shiftStart: stuShiftStart,
      shiftEnd: stuShiftEnd,
      startDate: stuStartDate,
      endDate: stuEndDate,
    };
    if (editingId) {
      onUpdateStudentFull({ ...basePayload, id: editingId });
    } else {
      onCreateStudent(basePayload);
    }
    resetAllForms();
  };

  const handleProctorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prcFirstName.trim() || !prcLastName.trim()) return;
    const fullName = formatStructuredFullName({
      firstName: prcFirstName,
      middleName: prcMiddleName,
      lastName: prcLastName,
    });
    const chosenSites =
      prcSiteIds.length > 0 ? prcSiteIds : assignableSites[0]?.id ? [assignableSites[0].id] : [];
    const basePayload: CreateProctorFullPayload = {
      name: fullName,
      firstName: prcFirstName.trim(),
      middleName: prcMiddleName.trim() || undefined,
      lastName: prcLastName.trim(),
      email: prcEmail.trim(),
      loginUsername: loginUsername.trim() || undefined,
      initialPassword: initialPassword.trim() || undefined,
      phone: prcPhone.trim(),
      title: prcTitle.trim() || 'Clinical Preceptor',
      proctorCategory: prcCategory,
      assignedSiteIds: chosenSites,
      shift: prcShift.trim() || 'Day Shift (07:00–15:30)',
      assignStudentIds: [],
    };
    if (editingId) {
      onUpdateProctorFull({ ...basePayload, id: editingId });
    } else {
      onCreateProctor(basePayload);
    }
    resetAllForms();
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admFirstName.trim() || !admLastName.trim()) return;
    const fullName = formatStructuredFullName({
      firstName: admFirstName,
      middleName: admMiddleName,
      lastName: admLastName,
    });
    const basePayload: CreateAdminUserPayload = {
      name: fullName,
      firstName: admFirstName.trim(),
      middleName: admMiddleName.trim() || undefined,
      lastName: admLastName.trim(),
      email: admEmail.trim(),
      loginUsername: loginUsername.trim() || undefined,
      initialPassword: initialPassword.trim() || undefined,
      phone: admPhone.trim(),
      title: admTitle.trim() || 'Program Administrator',
      department: admDept.trim() || 'Radiologic Technology Program',
    };
    if (editingId) {
      onUpdateAdminUser({ ...basePayload, id: editingId });
    } else {
      onCreateAdminUser(basePayload);
    }
    resetAllForms();
  };

  const handleInstructorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!insFirstName.trim() || !insLastName.trim()) return;
    const fullName = formatStructuredFullName({
      firstName: insFirstName,
      middleName: insMiddleName,
      lastName: insLastName,
    });
    const basePayload: CreateClinicalInstructorPayload = {
      name: fullName,
      firstName: insFirstName.trim(),
      middleName: insMiddleName.trim() || undefined,
      lastName: insLastName.trim(),
      email: insEmail.trim(),
      loginUsername: loginUsername.trim() || undefined,
      initialPassword: initialPassword.trim() || undefined,
      phone: insPhone.trim(),
      title: insTitle.trim() || 'Clinical Instructor',
      department: insDept.trim() || 'Radiologic Sciences Faculty',
      assignedCohorts: insCohorts.length > 0 ? insCohorts : [COHORT_OPTIONS[0]],
    };
    if (editingId) {
      onUpdateClinicalInstructor({ ...basePayload, id: editingId });
    } else {
      onCreateClinicalInstructor(basePayload);
    }
    resetAllForms();
  };

  const handleStaffTechSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!techFirstName.trim() || !techLastName.trim()) return;
    const fullName = formatStructuredFullName({
      firstName: techFirstName,
      middleName: techMiddleName,
      lastName: techLastName,
    });
    const chosenSites =
      techSiteIds.length > 0 ? techSiteIds : assignableSites[0]?.id ? [assignableSites[0].id] : [];
    const basePayload: CreateSiteStaffTechPayload = {
      name: fullName,
      firstName: techFirstName.trim(),
      middleName: techMiddleName.trim() || undefined,
      lastName: techLastName.trim(),
      email: techEmail.trim(),
      loginUsername: loginUsername.trim() || undefined,
      initialPassword: initialPassword.trim() || undefined,
      phone: techPhone.trim(),
      credentials: techCredentials.trim() || 'R.T.(R)',
      roleTitle: techRoleTitle.trim() || 'Site Staff Technologist',
      siteIds: chosenSites,
    };
    if (editingId) {
      onUpdateSiteStaffTech({ ...basePayload, id: editingId });
    } else {
      onCreateSiteStaffTech(basePayload);
    }
    resetAllForms();
  };

  const matchesStatus = (archived?: boolean) => {
    if (statusFilter === 'active') return !archived;
    if (statusFilter === 'historical') return Boolean(archived);
    return true;
  };

  const renderCardActions = (
    cat: UserCreationCategory,
    id: string,
    archived: boolean | undefined,
    onEdit: () => void
  ) => {
    const deleteKey = `${cat}:${id}`;
    const isConfirming = confirmDeleteKey === deleteKey;
    return (
      <div className="pt-2 mt-2 border-t border-slate-200 dark:border-sky-500/15 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onEdit}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-sky-400 inline-flex items-center gap-1 cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleArchiveUser(cat, id)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
              archived
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-500/20 dark:border-emerald-400/30 dark:text-emerald-200'
                : 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-500/15 dark:border-amber-400/30 dark:text-amber-200'
            }`}
          >
            {archived ? <RotateCcw className="w-3 h-3" /> : <Archive className="w-3 h-3" />}
            <span>{archived ? 'Restore Active' : 'Mark Historical'}</span>
          </button>
        </div>

        {isConfirming ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onDeleteUser(cat, id);
                if (editingId === id) resetAllForms();
                setConfirmDeleteKey(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold cursor-pointer"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteKey(null)}
              className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-[#071c46] text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteKey(deleteKey)}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </button>
        )}
      </div>
    );
  };

  const renderDirectLoginFields = (emailValue: string, nameValue: string) => {
    const autoPreview =
      emailValue.trim() ||
      (loginUsername.trim()
        ? loginUsername.trim().toLowerCase()
        : nameValue
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '.')
            .replace(/^\.+|\.+$/g, '') || 'auto-username');
    return (
      <div className="p-3.5 rounded-xl bg-white dark:bg-[#071c46] border border-sky-200 dark:border-sky-500/30 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Direct In-App Login &amp; Password (Testing — No Verification Email Sent)</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
            Login ID: <strong>{autoPreview}</strong>
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Test Username (Optional if Email is blank)</label>
            <input
              type="text"
              placeholder="e.g. student1 or nick.test (auto-generated if blank)"
              value={loginUsername}
              onChange={(e) => setLoginUsername(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <label className={labelClass}>
              {editingId
                ? 'Set New Direct Password (Optional, min 6 chars)'
                : 'Create Password in App (Optional, min 6 chars)'}
            </label>
            <div className="relative">
              <input
                type={showInitialPassword ? 'text' : 'password'}
                minLength={6}
                placeholder="e.g. Test1234! (enables instant sign-in)"
                value={initialPassword}
                onChange={(e) => setInitialPassword(e.target.value)}
                className={`${inputClass} pr-9`}
              />
              <button
                type="button"
                onClick={() => setShowInitialPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-sky-300 cursor-pointer"
              >
                {showInitialPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Leave <strong>Email Address</strong> blank to create an email-free test account. Setting a password here creates their login immediately with <strong>no verification email</strong> — they sign in right away using the username (or email) and password.
        </p>
      </div>
    );
  };

  const q = searchQuery.trim().toLowerCase();
  const inputClass =
    'w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500';
  const labelClass = 'block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1';

  const totalAccounts =
    students.length +
    proctors.length +
    adminUsers.length +
    clinicalInstructors.length +
    siteStaffTechs.length;

  const historicalCount =
    students.filter((s) => s.archived).length +
    proctors.filter((p) => p.archived).length +
    adminUsers.filter((a) => a.archived).length +
    clinicalInstructors.filter((i) => i.archived).length +
    siteStaffTechs.filter((t) => t.archived).length;

  return (
    <div className="space-y-5" ref={formTopRef}>
      {/* Header & Role Selector Cards */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>User Creation &amp; Account Provisioning</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Create, edit, delete, or archive (historical records) Students, Site/Internal Proctors, Admins, Clinical Instructors/Professors, and Site Staff Techs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 text-xs font-extrabold text-sky-800 dark:text-sky-200">
              {totalAccounts - historicalCount} Active · {historicalCount} Historical
            </span>
          </div>
        </div>

        {/* 5 User Type Creation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {(
            [
              {
                id: 'student',
                label: 'Student',
                sub: 'ID #, phone, address, site/pending',
                count: students.length,
                icon: Users,
              },
              {
                id: 'proctor',
                label: 'Proctor',
                sub: 'Multi-site · Site vs Internal',
                count: proctors.length,
                icon: UserCheck,
              },
              {
                id: 'admin',
                label: 'Admin',
                sub: 'Program & system admin',
                count: adminUsers.length,
                icon: ShieldCheck,
              },
              {
                id: 'instructor',
                label: 'Instructor / Prof',
                sub: 'Review student progress',
                count: clinicalInstructors.length,
                icon: GraduationCap,
              },
              {
                id: 'staff-tech',
                label: 'Site Staff Tech',
                sub: 'Backup study sign-off',
                count: siteStaffTechs.length,
                icon: Wrench,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCategory(tab.id);
                  setEditingId(null);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434] shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-400 dark:bg-[#041434] dark:border-sky-500/25 dark:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                      active
                        ? 'bg-white/20 text-white dark:bg-[#041434]/20 dark:text-[#041434]'
                        : 'bg-white dark:bg-[#071c46] text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </div>
                <div className="text-xs font-extrabold mt-1.5">{tab.label}</div>
                <div
                  className={`text-[10px] mt-0.5 leading-tight ${
                    active ? 'opacity-90' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* FORM 1: CREATE / EDIT STUDENT */}
        {category === 'student' && (
          <form
            onSubmit={handleStudentSubmit}
            className={`p-4 rounded-xl bg-slate-50/70 dark:bg-[#041434]/70 border space-y-4 ${
              editingId ? 'border-sky-500 ring-1 ring-sky-400/30' : 'border-slate-200 dark:border-sky-500/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {editingId ? `Edit Student Account (${editingId})` : 'Create Student Account'}
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nick"
                  value={stuFirstName}
                  onChange={(e) => setStuFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Middle Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. A."
                  value={stuMiddleName}
                  onChange={(e) => setStuMiddleName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hopkins"
                  value={stuLastName}
                  onChange={(e) => setStuLastName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Student ID Number (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 2027-88412 (auto-generated if blank)"
                  value={stuIsNumber}
                  onChange={(e) => setStuIsNumber(e.target.value)}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>

              <div>
                <label className={labelClass}>Email Address (Optional for Testing)</label>
                <input
                  type="email"
                  placeholder="Leave blank to use Test Username below"
                  value={stuEmail}
                  onChange={(e) => setStuEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Phone Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="(555) 234-5678"
                  value={stuPhone}
                  onChange={(e) => setStuPhone(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelClass}>Home Street Address (Optional)</label>
                <input
                  type="text"
                  placeholder="123 Main St, Apt 4B, New York, NY 10016"
                  value={stuAddress}
                  onChange={(e) => setStuAddress(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Cohort</label>
                <input
                  type="text"
                  list="user-creation-cohorts"
                  value={stuCohort}
                  onChange={(e) => setStuCohort(e.target.value)}
                  className={inputClass}
                />
                <datalist id="user-creation-cohorts">
                  {COHORT_OPTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className={labelClass}>ARRT Competency Standard *</label>
                <select
                  value={stuStandardVersion}
                  onChange={(e) => setStuStandardVersion(e.target.value as ArrtStandardVersion)}
                  className={inputClass}
                >
                  <option value="2027">2027 Standard (35 Mandatory / 17 Elective = 52)</option>
                  <option value="2022">2022 Standard (36 Mandatory / 15 Elective = 51)</option>
                </select>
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

              <div>
                <label className={labelClass}>Clinical Site Assignment *</label>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30">
                  <button
                    type="button"
                    onClick={() => setStuPendingAssignment(false)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      !stuPendingAssignment
                        ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Assign Site
                  </button>
                  <button
                    type="button"
                    onClick={() => setStuPendingAssignment(true)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      stuPendingAssignment
                        ? 'bg-amber-500 text-white dark:bg-amber-400 dark:text-[#041434]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Pending Assignment
                  </button>
                </div>
              </div>
            </div>

            {!stuPendingAssignment && (
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#071c46] border border-sky-200 dark:border-sky-500/25 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Clinical Site *</label>
                    <select
                      value={stuSiteId}
                      onChange={(e) => setStuSiteId(e.target.value)}
                      className={inputClass}
                    >
                      {assignableSites.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Lead Proctor</label>
                    <select
                      value={stuProctorId}
                      onChange={(e) => setStuProctorId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Unassigned (Triggers Shortfall Alert)</option>
                      {proctors
                        .filter((p) => !p.archived)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.proctorCategory || (p.role === 'STAFF_PROCTOR' ? 'Internal Proctor' : 'Site Employee')})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stuCreateRotation}
                    onChange={(e) => setStuCreateRotation(e.target.checked)}
                    className="w-4 h-4 accent-sky-600"
                  />
                  <span>
                    {editingId
                      ? 'Update / publish clinical rotation to Assignments Schedule'
                      : 'Create clinical rotation & publish immediately to Assignments Schedule'}
                  </span>
                </label>

                {stuCreateRotation && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className={labelClass}>Start Date</label>
                      <input
                        type="date"
                        value={stuStartDate}
                        onChange={(e) => setStuStartDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>End Date</label>
                      <input
                        type="date"
                        value={stuEndDate}
                        onChange={(e) => setStuEndDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Shift Start</label>
                      <input
                        type="time"
                        value={stuShiftStart}
                        onChange={(e) => setStuShiftStart(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Shift End</label>
                      <input
                        type="time"
                        value={stuShiftEnd}
                        onChange={(e) => setStuShiftEnd(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-4 flex flex-wrap gap-1.5">
                      {ALL_WEEKDAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                            stuDays.includes(day)
                              ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                              : 'bg-slate-50 border-slate-300 text-slate-600 dark:bg-[#041434] dark:border-sky-500/25 dark:text-slate-300'
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {renderDirectLoginFields(
              stuEmail,
              formatStructuredFullName({
                firstName: stuFirstName,
                middleName: stuMiddleName,
                lastName: stuLastName,
              })
            )}

            <div className="flex justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {editingId
                    ? 'Save Student Changes'
                    : stuPendingAssignment
                    ? 'Create Student (Pending Assignment)'
                    : 'Create Student & Assign'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* FORM 2: CREATE / EDIT PROCTOR */}
        {category === 'proctor' && (
          <form
            onSubmit={handleProctorSubmit}
            className={`p-4 rounded-xl bg-slate-50/70 dark:bg-[#041434]/70 border space-y-4 ${
              editingId ? 'border-emerald-500 ring-1 ring-emerald-400/30' : 'border-slate-200 dark:border-sky-500/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {editingId ? `Edit Proctor Account (${editingId})` : 'Create Proctor Account (Multi-Site Capable)'}
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className={labelClass}>Proctor Affiliation / Classification *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      value: 'Site Employee',
                      title: 'Site Employee Proctor',
                      desc: 'Employed directly by the clinical hospital/site(s) (SITE_PROCTOR).',
                    },
                    {
                      value: 'Internal Proctor',
                      title: 'Internal Program Proctor',
                      desc: 'Employed internally by the school/program; roves across assigned sites (STAFF_PROCTOR).',
                    },
                  ] as const
                ).map((opt) => {
                  const active = prcCategory === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPrcCategory(opt.value)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 dark:bg-emerald-500/15 dark:border-emerald-400'
                          : 'bg-white border-slate-200 dark:bg-[#071c46] dark:border-sky-500/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {opt.title}
                        </span>
                        {active && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Elena"
                  value={prcFirstName}
                  onChange={(e) => setPrcFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Middle Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. M."
                  value={prcMiddleName}
                  onChange={(e) => setPrcMiddleName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rostova"
                  value={prcLastName}
                  onChange={(e) => setPrcLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Email Address (Optional for Testing)</label>
                <input
                  type="email"
                  placeholder="Leave blank to use Test Username below"
                  value={prcEmail}
                  onChange={(e) => setPrcEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  placeholder="(555) 310-8900"
                  value={prcPhone}
                  onChange={(e) => setPrcPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Credentials / Title *</label>
                <input
                  type="text"
                  required
                  value={prcTitle}
                  onChange={(e) => setPrcTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelClass}>Standard Shift</label>
                <input
                  type="text"
                  value={prcShift}
                  onChange={(e) => setPrcShift(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Assign Clinical Site(s) — Select One or Multiple ({prcSiteIds.length} selected) *
              </label>
              <div className="flex flex-wrap gap-2">
                {assignableSites.map((s) => {
                  const selected = prcSiteIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleMultiId(s.id, prcSiteIds, setPrcSiteIds)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434]'
                          : 'bg-white border-slate-300 text-slate-700 dark:bg-[#071c46] dark:border-sky-500/25 dark:text-slate-200'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      <span>
                        {s.code} — {s.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {renderDirectLoginFields(
              prcEmail,
              formatStructuredFullName({
                firstName: prcFirstName,
                middleName: prcMiddleName,
                lastName: prcLastName,
              })
            )}

            <div className="flex justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingId ? 'Save Proctor Changes' : `Create ${prcCategory}`}</span>
              </button>
            </div>
          </form>
        )}

        {/* FORM 3: CREATE / EDIT ADMIN */}
        {category === 'admin' && (
          <form
            onSubmit={handleAdminSubmit}
            className={`p-4 rounded-xl bg-slate-50/70 dark:bg-[#041434]/70 border space-y-4 ${
              editingId ? 'border-indigo-500 ring-1 ring-indigo-400/30' : 'border-slate-200 dark:border-sky-500/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {editingId ? `Edit Admin Account (${editingId})` : 'Create Program Administrator Account'}
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marcus"
                  value={admFirstName}
                  onChange={(e) => setAdmFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Middle Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. R."
                  value={admMiddleName}
                  onChange={(e) => setAdmMiddleName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vance"
                  value={admLastName}
                  onChange={(e) => setAdmLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Login Email (Optional for Testing)</label>
                <input
                  type="email"
                  placeholder="Leave blank to use Test Username below"
                  value={admEmail}
                  onChange={(e) => setAdmEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  placeholder="(555) 890-1234"
                  value={admPhone}
                  onChange={(e) => setAdmPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Admin Title *</label>
                <input
                  type="text"
                  required
                  value={admTitle}
                  onChange={(e) => setAdmTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelClass}>Department / Organization Unit</label>
                <input
                  type="text"
                  value={admDept}
                  onChange={(e) => setAdmDept(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            {renderDirectLoginFields(
              admEmail,
              formatStructuredFullName({
                firstName: admFirstName,
                middleName: admMiddleName,
                lastName: admLastName,
              })
            )}
            <div className="flex justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingId ? 'Save Admin Changes' : 'Create Admin User'}</span>
              </button>
            </div>
          </form>
        )}

        {/* FORM 4: CREATE / EDIT CLINICAL INSTRUCTOR / PROFESSOR */}
        {category === 'instructor' && (
          <form
            onSubmit={handleInstructorSubmit}
            className={`p-4 rounded-xl bg-slate-50/70 dark:bg-[#041434]/70 border space-y-4 ${
              editingId ? 'border-purple-500 ring-1 ring-purple-400/30' : 'border-slate-200 dark:border-sky-500/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {editingId
                    ? `Edit Clinical Instructor (${editingId})`
                    : 'Create Clinical Instructor / Professor Account'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Faculty reviewers who monitor student ARRT competency progress, clinical hour banks, and didactic readiness.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer shrink-0"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah"
                  value={insFirstName}
                  onChange={(e) => setInsFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Middle Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. L."
                  value={insMiddleName}
                  onChange={(e) => setInsMiddleName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jenkins"
                  value={insLastName}
                  onChange={(e) => setInsLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Faculty Email (Optional for Testing)</label>
                <input
                  type="email"
                  placeholder="Leave blank to use Test Username below"
                  value={insEmail}
                  onChange={(e) => setInsEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  placeholder="(555) 442-1190"
                  value={insPhone}
                  onChange={(e) => setInsPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Academic Title *</label>
                <input
                  type="text"
                  required
                  value={insTitle}
                  onChange={(e) => setInsTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className={labelClass}>Department / Course Focus</label>
                <input
                  type="text"
                  value={insDept}
                  onChange={(e) => setInsDept(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Cohorts Authorized to Review</label>
              <div className="flex flex-wrap gap-2">
                {COHORT_OPTIONS.map((c) => {
                  const selected = insCohorts.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleMultiId(c, insCohorts, setInsCohorts)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                        selected
                          ? 'bg-purple-600 border-purple-600 text-white'
                          : 'bg-white border-slate-300 text-slate-700 dark:bg-[#071c46] dark:border-sky-500/25 dark:text-slate-200'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {renderDirectLoginFields(
              insEmail,
              formatStructuredFullName({
                firstName: insFirstName,
                middleName: insMiddleName,
                lastName: insLastName,
              })
            )}

            <div className="flex justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {editingId ? 'Save Instructor Changes' : 'Create Clinical Instructor / Professor'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* FORM 5: CREATE / EDIT SITE STAFF TECH */}
        {category === 'staff-tech' && (
          <form
            onSubmit={handleStaffTechSubmit}
            className={`p-4 rounded-xl bg-slate-50/70 dark:bg-[#041434]/70 border space-y-4 ${
              editingId ? 'border-amber-500 ring-1 ring-amber-400/30' : 'border-slate-200 dark:border-sky-500/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {editingId
                    ? `Edit Site Staff Technologist (${editingId})`
                    : 'Create Site Staff Technologist (Backup Study Sign-Off)'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Authorized site staff technologists who sign off on student clinical studies when the assigned proctor is unavailable.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer shrink-0"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan"
                  value={techFirstName}
                  onChange={(e) => setTechFirstName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Middle Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. T."
                  value={techMiddleName}
                  onChange={(e) => setTechMiddleName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alvarez"
                  value={techLastName}
                  onChange={(e) => setTechLastName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Credentials *</label>
                <input
                  type="text"
                  required
                  placeholder="R.T.(R)(CT)"
                  value={techCredentials}
                  onChange={(e) => setTechCredentials(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Role Title</label>
                <input
                  type="text"
                  value={techRoleTitle}
                  onChange={(e) => setTechRoleTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="tech@hospital.org"
                  value={techEmail}
                  onChange={(e) => setTechEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  placeholder="(555) 778-2210"
                  value={techPhone}
                  onChange={(e) => setTechPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Authorized Clinical Site(s) for Backup Sign-Off ({techSiteIds.length} selected) *
              </label>
              <div className="flex flex-wrap gap-2">
                {assignableSites.map((s) => {
                  const selected = techSiteIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleMultiId(s.id, techSiteIds, setTechSiteIds)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                        selected
                          ? 'bg-amber-600 border-amber-600 text-white'
                          : 'bg-white border-slate-300 text-slate-700 dark:bg-[#071c46] dark:border-sky-500/25 dark:text-slate-200'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      <span>
                        {s.code} — {s.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {renderDirectLoginFields(
              techEmail,
              formatStructuredFullName({
                firstName: techFirstName,
                middleName: techMiddleName,
                lastName: techLastName,
              })
            )}

            <div className="flex justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetAllForms}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-[#071c46] text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingId ? 'Save Staff Tech Changes' : 'Create Site Staff Tech'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Unified Provisioned Users Directory with Active / Historical Filter + Edit / Archive / Delete */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${totalAccounts})` },
                { id: 'student', label: `Students (${students.length})` },
                { id: 'proctor', label: `Proctors (${proctors.length})` },
                { id: 'admin', label: `Admins (${adminUsers.length})` },
                { id: 'instructor', label: `Instructors (${clinicalInstructors.length})` },
                { id: 'staff-tech', label: `Staff Techs (${siteStaffTechs.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDirectoryFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  directoryFilter === f.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'bg-slate-100 text-slate-600 dark:bg-[#041434] dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Active vs Historical Record Filter */}
            <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25 text-[11px] font-bold">
              {(
                [
                  { id: 'active', label: 'Active' },
                  { id: 'historical', label: `Historical (${historicalCount})` },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    statusFilter === st.id
                      ? st.id === 'historical'
                        ? 'bg-amber-500 text-white'
                        : 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, ID #, site..."
                className="w-full min-h-[36px] pl-9 pr-8 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {(directoryFilter === 'all' || directoryFilter === 'student') &&
            students
              .filter((s) => matchesStatus(s.archived))
              .filter(
                (s) =>
                  !q ||
                  s.name.toLowerCase().includes(q) ||
                  s.email.toLowerCase().includes(q) ||
                  (s.isNumber || '').toLowerCase().includes(q) ||
                  s.assignedSite.toLowerCase().includes(q)
              )
              .map((s) => (
                <div
                  key={s.id}
                  className={`p-3.5 rounded-xl border space-y-1 ${
                    s.archived
                      ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/70 dark:border-amber-500/35 opacity-90'
                      : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-900 dark:text-white">{s.name}</span>
                    <div className="flex items-center gap-1">
                      {s.archived && (
                        <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold">
                          HISTORICAL {s.archivedAt ? `· ${s.archivedAt}` : ''}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 text-[10px] font-extrabold">
                        STUDENT
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-1.5">
                    <span>
                      {formatDisplayLogin(s.email)} · Record: <span className="font-mono">{s.id}</span>
                      {s.isNumber ? (
                        <>
                          {' '}
                          · Student ID: <strong className="font-mono">{s.isNumber}</strong>
                        </>
                      ) : null}
                    </span>
                    {s.authUid && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                        Direct Login Ready
                      </span>
                    )}
                  </div>
                  {(s.phone || s.address) && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-0.5">
                      {s.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {s.phone}
                        </span>
                      )}
                      {s.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {s.address}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        s.pendingAssignment || s.assignedSiteId === 'SITE-UNASSIGNED'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      }`}
                    >
                      {s.pendingAssignment || s.assignedSiteId === 'SITE-UNASSIGNED'
                        ? 'Pending Assignment'
                        : s.assignedSite}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {s.cohort}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 text-[10px] font-bold">
                      ARRT {s.arrtStandardVersion || '2027'}
                    </span>
                  </div>
                  {renderCardActions('student', s.id, s.archived, () => startEditStudent(s))}
                </div>
              ))}

          {(directoryFilter === 'all' || directoryFilter === 'proctor') &&
            proctors
              .filter((p) => matchesStatus(p.archived))
              .filter(
                (p) =>
                  !q ||
                  p.name.toLowerCase().includes(q) ||
                  p.email.toLowerCase().includes(q) ||
                  p.assignedSite.toLowerCase().includes(q)
              )
              .map((p) => {
                const affiliation =
                  p.proctorCategory ||
                  (p.role === 'STAFF_PROCTOR' ? 'Internal Proctor' : 'Site Employee');
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 rounded-xl border space-y-1 ${
                      p.archived
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/70 dark:border-amber-500/35 opacity-90'
                        : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-900 dark:text-white">{p.name}</span>
                      <div className="flex items-center gap-1">
                        {p.archived && (
                          <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold">
                            HISTORICAL
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            affiliation === 'Internal Proctor'
                              ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                          }`}
                        >
                          {affiliation}
                        </span>
                      </div>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-1.5">
                      <span>
                        {formatDisplayLogin(p.email)} · {p.title}
                      </span>
                      {p.authUid && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                          Direct Login Ready
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-sky-500" />
                        {p.assignedSite}
                      </span>
                      {p.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {p.phone}
                        </span>
                      )}
                    </div>
                    {renderCardActions('proctor', p.id, p.archived, () => startEditProctor(p))}
                  </div>
                );
              })}

          {(directoryFilter === 'all' || directoryFilter === 'admin') &&
            adminUsers
              .filter((a) => matchesStatus(a.archived))
              .filter(
                (a) =>
                  !q ||
                  a.name.toLowerCase().includes(q) ||
                  a.email.toLowerCase().includes(q) ||
                  a.title.toLowerCase().includes(q)
              )
              .map((a) => (
                <div
                  key={a.id}
                  className={`p-3.5 rounded-xl border space-y-1 ${
                    a.archived
                      ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/70 dark:border-amber-500/35 opacity-90'
                      : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-900 dark:text-white">{a.name}</span>
                    <div className="flex items-center gap-1">
                      {a.archived && (
                        <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold">
                          HISTORICAL
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 text-[10px] font-extrabold">
                        ADMIN
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-1.5">
                    <span>
                      {formatDisplayLogin(a.email)} · {a.title}
                    </span>
                    {a.authUid && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                        Direct Login Ready
                      </span>
                    )}
                  </div>
                  {a.department && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {a.department}
                      {a.phone ? ` · ${a.phone}` : ''}
                    </div>
                  )}
                  {renderCardActions('admin', a.id, a.archived, () => startEditAdmin(a))}
                </div>
              ))}

          {(directoryFilter === 'all' || directoryFilter === 'instructor') &&
            clinicalInstructors
              .filter((ins) => matchesStatus(ins.archived))
              .filter(
                (ins) =>
                  !q ||
                  ins.name.toLowerCase().includes(q) ||
                  ins.email.toLowerCase().includes(q) ||
                  ins.title.toLowerCase().includes(q)
              )
              .map((ins) => (
                <div
                  key={ins.id}
                  className={`p-3.5 rounded-xl border space-y-1 ${
                    ins.archived
                      ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/70 dark:border-amber-500/35 opacity-90'
                      : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-900 dark:text-white">{ins.name}</span>
                    <div className="flex items-center gap-1">
                      {ins.archived && (
                        <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold">
                          HISTORICAL
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-200 text-[10px] font-extrabold">
                        INSTRUCTOR · REVIEW PROGRESS
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-1.5">
                    <span>
                      {formatDisplayLogin(ins.email)} · {ins.title}
                    </span>
                    {ins.authUid && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                        Direct Login Ready
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Cohorts: {ins.assignedCohorts.join(', ')}
                    {ins.phone ? ` · ${ins.phone}` : ''}
                  </div>
                  {renderCardActions('instructor', ins.id, ins.archived, () =>
                    startEditInstructor(ins)
                  )}
                </div>
              ))}

          {(directoryFilter === 'all' || directoryFilter === 'staff-tech') &&
            siteStaffTechs
              .filter((t) => matchesStatus(t.archived))
              .filter(
                (t) =>
                  !q ||
                  t.name.toLowerCase().includes(q) ||
                  t.siteName.toLowerCase().includes(q) ||
                  (t.email || '').toLowerCase().includes(q)
              )
              .map((t) => (
                <div
                  key={t.id}
                  className={`p-3.5 rounded-xl border space-y-1 ${
                    t.archived
                      ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/70 dark:border-amber-500/35 opacity-90'
                      : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {t.name}, {t.credentials}
                    </span>
                    <div className="flex items-center gap-1">
                      {t.archived && (
                        <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold">
                          HISTORICAL
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 text-[10px] font-extrabold inline-flex items-center gap-1">
                        <Stethoscope className="w-3 h-3" />
                        STAFF TECH · BACKUP SIGN-OFF
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {t.role} · {t.siteName}
                  </div>
                  {(t.email || t.phone || t.authUid) && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>
                        {[t.email ? formatDisplayLogin(t.email) : '', t.phone]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                      {t.authUid && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                          Direct Login Ready
                        </span>
                      )}
                    </div>
                  )}
                  {renderCardActions('staff-tech', t.id, t.archived, () => startEditStaffTech(t))}
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};
