import React, { useState } from 'react';
import {
  Building2,
  Check,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ALL_FACILITY_TAGS } from '../data/clinicalData';
import {
  ClinicalSite,
  FacilityTag,
  ProctorProfile,
  StudentProfile,
} from '../types';
import { feetToMeters, metersToFeet, resolveAddressToCoords } from '../utils/geofence';

const FACILITY_TYPE_OPTIONS = [
  'Level 1 Trauma Center',
  'Academic Medical Center',
  'Oncology / Cancer Center',
  'Community Hospital',
  'Outpatient Imaging Center',
  'Specialty / Orthopedic Clinic',
  'Pediatric Hospital',
  'Urgent Care / Ambulatory',
  'VA / Federal Medical Center',
];

const MODALITY_OPTIONS = [
  'General Radiography',
  'Fluoroscopy',
  'Surgical / OR C-Arm',
  'Portable / Mobile',
  'CT',
  'MRI',
  'Interventional Radiology (IR)',
  'Mammography',
  'Ultrasound',
  'Nuclear Medicine',
];

interface FairCohortAutoSchedulerProps {
  students: StudentProfile[];
  onRunAutoScheduler: (config: {
    cohortName: string;
    minHoursTarget: number;
    noRepeatSite: boolean;
    facilityDiversity: boolean;
    competencyMatching: boolean;
    balanceDistance: boolean;
    factorStudentWishlist: boolean;
  }) => void;
}

export const FairCohortAutoSchedulerPanel: React.FC<FairCohortAutoSchedulerProps> = ({
  students,
  onRunAutoScheduler,
}) => {
  const cohorts = Array.from(new Set(students.map((s) => s.cohort)));
  const [cohortName, setCohortName] = useState(cohorts[0] || 'Class of 2027 - Cohort A');
  const [minHoursTarget, setMinHoursTarget] = useState(240);
  const [noRepeatSite, setNoRepeatSite] = useState(true);
  const [facilityDiversity, setFacilityDiversity] = useState(true);
  const [competencyMatching, setCompetencyMatching] = useState(true);
  const [balanceDistance, setBalanceDistance] = useState(true);
  const [factorStudentWishlist, setFactorStudentWishlist] = useState(true);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Target Cohort
          </label>
          <select
            value={cohortName}
            onChange={(e) => setCohortName(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
          >
            {cohorts.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Minimum Required Hours
          </label>
          <input
            type="number"
            min={80}
            max={500}
            value={minHoursTarget}
            onChange={(e) => setMinHoursTarget(Number(e.target.value))}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-bold tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {[
          {
            label: 'Enforce No-Repeat Site Rule',
            checked: noRepeatSite,
            onChange: setNoRepeatSite,
          },
          {
            label: 'Facility-Type Diversity (Inpatient / Outpatient / OR)',
            checked: facilityDiversity,
            onChange: setFacilityDiversity,
          },
          {
            label: 'Competency Gap Matching (Fluoro / Surgical / Trauma)',
            checked: competencyMatching,
            onChange: setCompetencyMatching,
          },
          {
            label: 'Balance Home-Address Commute Distance',
            checked: balanceDistance,
            onChange: setBalanceDistance,
          },
          {
            label: 'Factor Student Wishlist Preferences (Top-3 Site & Specialty Bids)',
            checked: factorStudentWishlist,
            onChange: setFactorStudentWishlist,
          },
        ].map((rule) => (
          <label
            key={rule.label}
            className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={rule.checked}
              onChange={(e) => rule.onChange(e.target.checked)}
              className="accent-sky-600 dark:accent-sky-400"
            />
            <span className="text-slate-700 dark:text-slate-200 font-medium">{rule.label}</span>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          onRunAutoScheduler({
            cohortName,
            minHoursTarget,
            noRepeatSite,
            facilityDiversity,
            competencyMatching,
            balanceDistance,
            factorStudentWishlist,
          })
        }
        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-500 dark:text-[#041434] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Generate Fair &amp; Balanced Rotation</span>
      </button>
    </div>
  );
};

export type AdHocSchedulePayload = {
  title: string;
  siteId: string;
  siteName: string;
  siteAddress: string;
  lat: number;
  lng: number;
  geofenceRadiusMeters: number;
  geofenceRadiusFeet: number;
  date: string;
  shiftTime: string;
  targetScope: 'student' | 'cohort' | 'all';
  studentId: string;
  cohortName: string;
  proctorId: string;
};

interface AdHocScheduleExceptionProps {
  clinicalSites: ClinicalSite[];
  students: StudentProfile[];
  proctors: ProctorProfile[];
  onCreateAdHoc: (payload: AdHocSchedulePayload) => void;
}

export const AdHocScheduleExceptionPanel: React.FC<AdHocScheduleExceptionProps> = ({
  clinicalSites,
  students,
  proctors,
  onCreateAdHoc,
}) => {
  const cohorts = Array.from(new Set(students.map((s) => s.cohort)));
  const defaultSite = clinicalSites[0];

  const [title, setTitle] = useState('Trauma Bay Shadowing Exception');
  const [siteId, setSiteId] = useState<string>(defaultSite?.id || 'SITE-NYU');
  const [siteName, setSiteName] = useState<string>(defaultSite?.name || '');
  const [siteAddress, setSiteAddress] = useState<string>(defaultSite?.address || '');
  const [geofenceRadiusFeet, setGeofenceRadiusFeet] = useState<string>(
    String(
      defaultSite?.geofenceRadiusFeet ??
        metersToFeet(defaultSite?.geofenceRadiusMeters ?? 250)
    )
  );
  const [date, setDate] = useState('2026-12-08');
  const [shiftTime, setShiftTime] = useState('07:00 – 15:30');
  const [targetScope, setTargetScope] = useState<'student' | 'cohort' | 'all'>('student');
  const [studentId, setStudentId] = useState(students[0]?.id || 'STU-2027-04');
  const [cohortName, setCohortName] = useState(cohorts[0] || 'Class of 2027 - Cohort A');
  const [proctorId, setProctorId] = useState(
    proctors.find((p) => p.role === 'STAFF_PROCTOR')?.id || proctors[0]?.id || ''
  );

  const handleSiteSelectChange = (nextSiteId: string) => {
    setSiteId(nextSiteId);
    if (nextSiteId === 'CUSTOM_ADHOC') {
      setSiteName('');
      setSiteAddress('');
      setGeofenceRadiusFeet('800');
      return;
    }
    const found = clinicalSites.find((s) => s.id === nextSiteId);
    if (found) {
      setSiteName(found.name);
      setSiteAddress(found.address || '');
      setGeofenceRadiusFeet(
        String(found.geofenceRadiusFeet ?? metersToFeet(found.geofenceRadiusMeters))
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !siteName.trim() || !siteAddress.trim()) return;
    const foundSite = clinicalSites.find((s) => s.id === siteId);
    const coords =
      foundSite && foundSite.address === siteAddress.trim()
        ? { lat: foundSite.lat, lng: foundSite.lng }
        : resolveAddressToCoords(siteAddress.trim());
    const feet = Math.max(150, Number(geofenceRadiusFeet) || 800);
    onCreateAdHoc({
      title: title.trim(),
      siteId,
      siteName: siteName.trim(),
      siteAddress: siteAddress.trim(),
      lat: coords.lat,
      lng: coords.lng,
      geofenceRadiusFeet: feet,
      geofenceRadiusMeters: feetToMeters(feet),
      date,
      shiftTime,
      targetScope,
      studentId,
      cohortName,
      proctorId,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Exception / Event Note *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Site Preset or Custom Ad-Hoc Location
          </label>
          <select
            value={siteId}
            onChange={(e) => handleSiteSelectChange(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-bold"
          >
            {clinicalSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.name}
              </option>
            ))}
            <option value="CUSTOM_ADHOC">+ Custom Ad-Hoc Location</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Date &amp; Hours *
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[38px] px-2 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
            />
            <input
              type="text"
              required
              value={shiftTime}
              onChange={(e) => setShiftTime(e.target.value)}
              className="min-h-[38px] px-2 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Site Name (GPS Check-In) *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Bellevue Trauma Imaging Annex"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Street Address (Auto-Geocoded) *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. 462 First Avenue, New York, NY 10016"
            value={siteAddress}
            onChange={(e) => setSiteAddress(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Geofence Radius (feet) *
          </label>
          <input
            type="number"
            min={150}
            max={5280}
            step={50}
            value={geofenceRadiusFeet}
            onChange={(e) => setGeofenceRadiusFeet(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
          />
        </div>

        {/* Target Audience Selector: Individual Student, Cohort, or All Students */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Assign To *
          </label>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25">
            {(
              [
                { id: 'student', label: 'Student' },
                { id: 'cohort', label: 'Cohort' },
                { id: 'all', label: 'All' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTargetScope(opt.id)}
                className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  targetScope === opt.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            {targetScope === 'student'
              ? 'Select Individual Student'
              : targetScope === 'cohort'
              ? 'Select Student Cohort'
              : 'Selected Students'}
          </label>
          {targetScope === 'student' && (
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.shortName || st.name} ({st.cohort})
                </option>
              ))}
            </select>
          )}
          {targetScope === 'cohort' && (
            <select
              value={cohortName}
              onChange={(e) => setCohortName(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
            >
              {cohorts.map((c) => (
                <option key={c} value={c}>
                  {c} ({students.filter((s) => s.cohort === c).length} students)
                </option>
              ))}
            </select>
          )}
          {targetScope === 'all' && (
            <div className="min-h-[38px] px-3 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 text-sky-900 dark:text-sky-200 font-bold flex items-center">
              All Active Students ({students.length})
            </div>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
            Assigned Proctor (Optional)
          </label>
          <select
            value={proctorId}
            onChange={(e) => setProctorId(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          >
            <option value="">Unassigned (Triggers Shortfall Alert)</option>
            {proctors.map((p) => (
              <option key={p.id} value={p.id}>
                {p.shortName || p.name} ({p.role || 'SITE_PROCTOR'})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="min-h-[40px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-[#041434] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create GPS-Enabled Ad-Hoc Shift</span>
        </button>
      </div>
    </form>
  );
};

interface ClinicalSitesTagsCapacityPanelProps {
  variant: 'desktop' | 'mobile';
  clinicalSites: ClinicalSite[];
  onToggleSiteTag: (siteId: string, tag: FacilityTag) => void;
  onUpdateSiteCapacity: (siteId: string, nextCapacity: number) => void;
  onCreateSite?: (payload: {
    name: string;
    code: string;
    type: string;
    facilityType: string;
    modalities: string[];
    address: string;
    geofenceRadiusFeet: number;
    studentCapacity: number;
  }) => void;
  onUpdateSite?: (payload: {
    id: string;
    name: string;
    code: string;
    type: string;
    facilityType: string;
    modalities: string[];
    address: string;
    geofenceRadiusFeet: number;
    studentCapacity: number;
  }) => void;
}

export const ClinicalSitesTagsCapacityPanel: React.FC<ClinicalSitesTagsCapacityPanelProps> = ({
  variant,
  clinicalSites,
  onToggleSiteTag,
  onUpdateSiteCapacity,
  onCreateSite,
  onUpdateSite,
}) => {
  const [editingTagsSiteId, setEditingTagsSiteId] = useState<string | null>(null);
  const [showSiteForm, setShowSiteForm] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);

  const [siteName, setSiteName] = useState('');
  const [siteCode, setSiteCode] = useState('');
  const [facilityType, setFacilityType] = useState(FACILITY_TYPE_OPTIONS[0]);
  const [modalities, setModalities] = useState<string[]>(['General Radiography']);
  const [siteAddress, setSiteAddress] = useState('');
  const [siteRadiusFeet, setSiteRadiusFeet] = useState('800');
  const [siteCapacity, setSiteCapacity] = useState('4');

  const isMobile = variant === 'mobile';

  const toggleModality = (mod: string) => {
    setModalities((prev) =>
      prev.includes(mod) ? (prev.length > 1 ? prev.filter((m) => m !== mod) : prev) : [...prev, mod]
    );
  };

  const resetSiteForm = () => {
    setEditingSiteId(null);
    setSiteName('');
    setSiteCode('');
    setFacilityType(FACILITY_TYPE_OPTIONS[0]);
    setModalities(['General Radiography']);
    setSiteAddress('');
    setSiteRadiusFeet('800');
    setSiteCapacity('4');
    setShowSiteForm(false);
  };

  const handleStartCreate = () => {
    resetSiteForm();
    setShowSiteForm(true);
  };

  const handleStartEdit = (site: ClinicalSite) => {
    setEditingSiteId(site.id);
    setSiteName(site.name);
    setSiteCode(site.code);
    setFacilityType(site.facilityType || site.type.split('·')[0].trim() || FACILITY_TYPE_OPTIONS[0]);
    setModalities(
      site.modalities && site.modalities.length > 0
        ? site.modalities
        : site.competencyStrengths && site.competencyStrengths.length > 0
        ? site.competencyStrengths
        : ['General Radiography']
    );
    setSiteAddress(site.address || '');
    setSiteRadiusFeet(
      String(site.geofenceRadiusFeet ?? metersToFeet(site.geofenceRadiusMeters))
    );
    setSiteCapacity(String(site.studentCapacity ?? 4));
    setShowSiteForm(true);
  };

  const handleSubmitSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !siteAddress.trim()) return;
    const feet = Math.max(150, Number(siteRadiusFeet) || 800);
    const cap = Math.max(1, Math.min(25, Number(siteCapacity) || 4));
    const derivedCode =
      siteCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) ||
      siteName
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 4);
    const cleanFacilityType = facilityType.trim() || FACILITY_TYPE_OPTIONS[0];
    const cleanModalities = modalities.length > 0 ? modalities : ['General Radiography'];
    const combinedSummary = `${cleanFacilityType} · ${cleanModalities.join(', ')}`;

    if (editingSiteId && onUpdateSite) {
      onUpdateSite({
        id: editingSiteId,
        name: siteName.trim(),
        code: derivedCode,
        type: combinedSummary,
        facilityType: cleanFacilityType,
        modalities: cleanModalities,
        address: siteAddress.trim(),
        geofenceRadiusFeet: feet,
        studentCapacity: cap,
      });
    } else if (onCreateSite) {
      onCreateSite({
        name: siteName.trim(),
        code: derivedCode,
        type: combinedSummary,
        facilityType: cleanFacilityType,
        modalities: cleanModalities,
        address: siteAddress.trim(),
        geofenceRadiusFeet: feet,
        studentCapacity: cap,
      });
    }
    resetSiteForm();
  };

  const inputClass =
    'w-full min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white';

  return (
    <div
      className={`${
        isMobile ? 'p-4' : 'p-5'
      } rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Clinical Sites — Address, Geofence (Feet), Tags &amp; Capacity</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure clinical site street addresses, geofence radius in feet, modality tags &amp; student caps.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/30 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{clinicalSites.length} Sites</span>
          </span>
          {(onCreateSite || onUpdateSite) && (
            <button
              type="button"
              onClick={() => (showSiteForm ? resetSiteForm() : handleStartCreate())}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              {showSiteForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showSiteForm ? 'Close Form' : 'Add Clinical Site'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Add / Edit Clinical Site Form (Street Address + Geofence in Feet) */}
      {showSiteForm && (
        <form
          onSubmit={handleSubmitSite}
          className="p-4 rounded-xl bg-sky-50/75 dark:bg-[#041434] border border-sky-300 dark:border-sky-400/40 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              {editingSiteId ? <Pencil className="w-3.5 h-3.5 text-sky-600" /> : <Plus className="w-3.5 h-3.5 text-sky-600" />}
              <span>{editingSiteId ? `Edit Clinical Site (${siteCode})` : 'Register New Clinical Site'}</span>
            </div>
            <button
              type="button"
              onClick={resetSiteForm}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-white font-bold cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                Facility Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mount Sinai West Imaging"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                Site Code *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="e.g. MSW"
                value={siteCode}
                onChange={(e) => setSiteCode(e.target.value.toUpperCase())}
                className={`${inputClass} font-mono font-bold uppercase`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                Facility Type *
              </label>
              <select
                required
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value)}
                className={inputClass}
              >
                {FACILITY_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                {!FACILITY_TYPE_OPTIONS.includes(facilityType) && facilityType && (
                  <option value={facilityType}>{facilityType}</option>
                )}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Available Modalities (Discrete Multi-Select — {modalities.length} selected) *
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MODALITY_OPTIONS.map((mod) => {
                  const active = modalities.includes(mod);
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => toggleModality(mod)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400'
                          : 'bg-white dark:bg-[#071c46] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>{mod}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                Street Address (Used for Geofenced Check-In) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 1000 Tenth Avenue, New York, NY 10019"
                value={siteAddress}
                onChange={(e) => setSiteAddress(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                  Geofence (ft) *
                </label>
                <input
                  type="number"
                  min={150}
                  max={5280}
                  step={50}
                  required
                  value={siteRadiusFeet}
                  onChange={(e) => setSiteRadiusFeet(e.target.value)}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
                  Student Cap
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  required
                  value={siteCapacity}
                  onChange={(e) => setSiteCapacity(e.target.value)}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{editingSiteId ? 'Save Site Changes' : 'Create Clinical Site'}</span>
            </button>
          </div>
        </form>
      )}

      <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {clinicalSites.map((site) => {
          const isEditingTags = editingTagsSiteId === site.id;
          const tags = site.tags || [];
          const capacity = site.studentCapacity ?? 4;
          const radiusFeet =
            site.geofenceRadiusFeet ?? metersToFeet(site.geofenceRadiusMeters);

          return (
            <div
              key={site.id}
              className={`p-3.5 rounded-xl bg-slate-50/80 dark:bg-[#041434]/75 border space-y-2.5 ${
                editingSiteId === site.id
                  ? 'border-sky-500 ring-1 ring-sky-400/40'
                  : 'border-slate-200 dark:border-sky-500/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[11px] font-extrabold bg-slate-900 text-white dark:bg-sky-500/25 dark:text-sky-200">
                      {site.code}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {site.name}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-200 font-semibold mt-1">
                    Facility Type:{' '}
                    <span className="text-slate-900 dark:text-white font-bold">
                      {site.facilityType || site.type.split('·')[0].trim()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>{site.address || 'Street address pending'}</span>
                  </div>
                  <div className="text-[11px] text-sky-700 dark:text-sky-300 font-semibold mt-0.5 tabular-nums">
                    Geofence Radius: <strong>{radiusFeet.toLocaleString()} ft</strong>
                    {site.distanceMiles !== undefined && site.distanceMiles > 0
                      ? ` · ${site.distanceMiles} mi avg commute`
                      : ''}
                  </div>
                  {site.modalities && site.modalities.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {site.modalities.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 text-[10px] font-bold"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 inline-flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Cap: {capacity}
                  </span>
                  {onUpdateSite && (
                    <button
                      type="button"
                      onClick={() => handleStartEdit(site)}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingTagsSiteId(isEditingTags ? null : site.id)}
                    className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 hover:bg-sky-50 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>{isEditingTags ? 'Done' : 'Tags'}</span>
                  </button>
                </div>
              </div>

              {/* Active Facility Tags */}
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-md bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-[10px] font-bold text-slate-700 dark:text-sky-200"
                  >
                    {t}
                  </span>
                ))}
                {site.competencyStrengths && site.competencyStrengths.length > 0 && (
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 self-center">
                    Strengths: {site.competencyStrengths.join(', ')}
                  </span>
                )}
              </div>

              {/* Inline Multi-Select Facility Tag & Capacity Editor */}
              {isEditingTags && (
                <div className="pt-2.5 border-t border-slate-200 dark:border-sky-500/20 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-700 dark:text-sky-300">
                      Student Capacity Cap (4:1 max per proctor)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateSiteCapacity(site.id, Math.max(1, capacity - 1))}
                        className="w-7 h-7 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 font-extrabold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-extrabold tabular-nums text-slate-900 dark:text-white">
                        {capacity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateSiteCapacity(site.id, Math.min(25, capacity + 1))}
                        className="w-7 h-7 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 font-extrabold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_FACILITY_TAGS.map((tag) => {
                      const active = tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onToggleSiteTag(site.id, tag)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            active
                              ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400'
                              : 'bg-white dark:bg-[#071c46] text-slate-600 dark:text-slate-300 border-slate-300 dark:border-sky-500/25'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
