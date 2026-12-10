import {
  AuditEvent,
  CertRecord,
  ClinicalAppRule,
  ClinicalIncidentReport,
  ClinicalRoleCode,
  ClinicalSite,
  CohortOutcomeRecord,
  CompetencyLog,
  CoveringTechnologist,
  CustomClinicalForm,
  CustomFormSubmission,
  DemoUser,
  DidacticCourseMapping,
  DispatchedEmailRecord,
  DosimetryReading,
  EmailTemplateRule,
  EndOfSiteSurveyAssignment,
  FacilityTag,
  LikertDomainKey,
  LikertRubricScores,
  MakeUpShiftRequest,
  OnboardingCredential,
  PartnerJobPosting,
  PatientCareCert,
  PracticeCaseEntry,
  PracticeCaseRole,
  ProctorInAppNotification,
  ProctorProfile,
  RadiologyExam,
  RemediationPlan,
  RepeatReasonCategory,
  RoleKey,
  RolePermissionConfig,
  ScheduledEvaluationAlert,
  ScheduleEvent,
  SharedDocumentItem,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  SiteSlotRequestLink,
  SiteSlotResponse,
  StudentAssessment,
  StudentProfile,
  StudentSelfEvaluation,
  StudentSiteWishlist,
  ViewTechniqueRow,
} from '../types';

export const CLINICAL_ROLE_OPTIONS: { code: ClinicalRoleCode; label: string }[] = [
  { code: 'STUDENT', label: 'Student' },
  { code: 'SITE_PROCTOR', label: 'Site Proctor' },
  { code: 'STAFF_PROCTOR', label: 'Staff Proctor' },
  { code: 'STAFF_PRECEPTOR', label: 'Staff Preceptor' },
  { code: 'STAFF_TECH', label: 'Staff Tech' },
  { code: 'CLINICAL_INSTRUCTOR', label: 'Clinical Instructor' },
  { code: 'STAFF_SUPERVISOR', label: 'Staff Supervisor' },
  { code: 'ADMIN', label: 'Admin' },
];

export const ALL_FACILITY_TAGS: FacilityTag[] = [
  'Inpatient',
  'Outpatient',
  'Trauma / ED',
  'Surgical / OR',
  'Fluoroscopy',
  'CT',
  'MRI',
  'IR',
  'Mammography',
  'Pediatric',
  'Didactic',
];

export const SITE_FILTER_CODES = ['ALL', 'NYU', 'NO_ASSIGNMENT'] as const;

export const DEFAULT_VIEW_ENTRIES: ViewTechniqueRow[] = [
  { id: 'VW-1', viewName: 'PA Projection', kvp: '60', mas: '3.2', sid: '40"' },
  { id: 'VW-2', viewName: 'PA Oblique (45°)', kvp: '62', mas: '3.6', sid: '40"' },
  { id: 'VW-3', viewName: 'Lateral', kvp: '64', mas: '4.0', sid: '40"' },
];

export const LIKERT_RUBRIC_DOMAINS: {
  key: LikertDomainKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'punctualityPreparedness',
    label: 'Punctuality & Preparedness',
    description: 'Arrives on time with dosimeter, markers, and room readiness checks completed.',
  },
  {
    key: 'radiationSafetyAlara',
    label: 'Radiation Safety & ALARA Habits',
    description: 'Consistent collimation, shielding, technique optimization, and low-dose protocols.',
  },
  {
    key: 'patientCareCommunication',
    label: 'Patient Care & Communication',
    description: 'Two-identifier verification, clear breathing instructions, and empathetic bedside manner.',
  },
  {
    key: 'positioningTechnicalAccuracy',
    label: 'Positioning & Technical Accuracy',
    description: 'Accurate CR centering, anatomical landmarking, SID/grid selection, and image critique.',
  },
  {
    key: 'teamworkInitiative',
    label: 'Teamwork & Initiative',
    description: 'Proactive clinical workflow support, receptiveness to feedback, and room turnover.',
  },
];

export const LIKERT_SCALE_LABELS: Record<number, string> = {
  1: 'Unsatisfactory',
  2: 'Developing',
  3: 'Satisfactory',
  4: 'Proficient',
  5: 'Exceeds Expectations',
};

export const DEFAULT_LIKERT_SCORES: LikertRubricScores = {
  punctualityPreparedness: 4,
  radiationSafetyAlara: 5,
  patientCareCommunication: 5,
  positioningTechnicalAccuracy: 4,
  teamworkInitiative: 5,
};

export const INITIAL_LAB_CLEARED_REGIONS: Record<string, boolean> = {
  'Chest & Thorax': true,
  'Upper Extremity': true,
  'Lower Extremity': true,
  Head: false,
  'Spine & Pelvis': true,
  Abdomen: true,
  'Fluoroscopy Studies': false,
  'Mobile & Surgical': true,
  'Pediatric & Geriatric': true,
};

export const REPEAT_REASON_CATEGORIES: RepeatReasonCategory[] = [
  'Positioning Error',
  'Exposure Technique / Quantum Mottle',
  'Patient Motion',
  'Anatomical Marker Missing / Cutoff',
  'Equipment / Grid Artifact',
];

export const PRACTICE_CASE_ROLES: PracticeCaseRole[] = [
  'Performed Under Direct Supervision',
  'Assisted Positioning & Collimation',
  'Observed Protocol',
];

export const LEAD_PROCTOR_FASTPASS_PIN = '1090';
export const ALARA_LEVEL_1_THRESHOLD_MREM = 125;

// ============================================================================
// CLINICAL SITES (MINIMAL SEED FOR THE 1 KEPT STUDENT & 1 KEPT PROCTOR)
// ============================================================================
export const CLINICAL_SITES: ClinicalSite[] = [
  {
    id: 'SITE-NYU',
    code: 'NYU',
    name: 'NYU Langone Clinical Center',
    address: '550 First Avenue, New York, NY 10016',
    type: 'Level I Trauma / Inpatient Hospital',
    lat: 40.7421,
    lng: -73.974,
    geofenceRadiusMeters: 244,
    geofenceRadiusFeet: 800,
    requiresSiteProctor: true,
    studentCapacity: 4,
    tags: ['Inpatient', 'Trauma / ED', 'Fluoroscopy', 'CT', 'MRI'],
    competencyStrengths: ['Cervical Spine', 'Upper GI Fluoro', 'Mobile Chest'],
    distanceMiles: 3.2,
    contractEnd: '2027-08-31',
    terminationNoticeDays: 90,
    terminationRules:
      '90-day written notice prior to semester start; immediate suspension for patient safety/HIPAA breach.',
    studentRequirements: [
      'Annual QuantiFERON-TB Gold & Seasonal Flu Vaccine',
      'Active Luxel/TLD Radiation Badge & Lead Apron Inspection',
      'AHA BLS Healthcare Provider Certification',
    ],
  },
  {
    id: 'SITE-NO_ASSIGNMENT',
    code: 'NO_ASSIGNMENT',
    name: 'Didactic Study / Board Prep / Float Reserve',
    address: 'RadTeaching Academic Center, 350 Fifth Ave, New York, NY 10118',
    type: 'Campus Didactic / Reserve',
    lat: 40.7505,
    lng: -73.9934,
    geofenceRadiusMeters: 305,
    geofenceRadiusFeet: 1000,
    requiresSiteProctor: false,
    studentCapacity: 25,
    tags: ['Didactic'],
    competencyStrengths: ['Registry Review'],
    distanceMiles: 0,
    contractEnd: 'N/A',
    terminationNoticeDays: 0,
    terminationRules: 'Internal campus didactic or float reserve.',
    studentRequirements: ['Campus ID Badge & Didactic Lab Attendance'],
  },
];

export const COVERING_TECHNOLOGISTS: CoveringTechnologist[] = [];

export const PATIENT_CARE_CERTS: PatientCareCert[] = [
  { id: 'CERT-01', name: 'BLS (Basic Life Support) Certification', category: 'Life Support Certification', type: 'Mandatory', simEligible: false },
  { id: 'CERT-02', name: 'ACLS (Advanced Cardiovascular Life Support) Certification', category: 'Life Support Certification', type: 'Mandatory', simEligible: false },
  { id: 'GPC-02', name: 'Vital Signs - Blood Pressure', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
  { id: 'GPC-03', name: 'Vital Signs - Pulse Rate', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
  { id: 'GPC-04', name: 'Vital Signs - Respiration Rate', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
  { id: 'GPC-05', name: 'Vital Signs - Pulse Oximetry', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
  { id: 'GPC-06', name: 'Sterile and Medical Aseptic Technique', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
  { id: 'GPC-07', name: 'Assisted Patient Transfer (Slider/Lift/Gait Belt)', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
  { id: 'GPC-08', name: 'Care of Patient Medical Equipment (O2/IV)', category: 'General Patient Care', type: 'Mandatory', simEligible: true },
];

export const RADIOLOGY_EXAMS: RadiologyExam[] = [
  // Chest & Thorax
  { id: 'IMG-01', name: 'Chest Routine (PA & Lateral)', region: 'Chest & Thorax', type: 'Mandatory', simEligible: false },
  { id: 'IMG-02', name: 'Chest AP (Wheelchair or Stretcher)', region: 'Chest & Thorax', type: 'Mandatory', simEligible: false },
  { id: 'IMG-03', name: 'Ribs (Unilateral/Bilateral)', region: 'Chest & Thorax', type: 'Mandatory', simEligible: true },
  { id: 'IMG-04', name: 'Sternum', region: 'Chest & Thorax', type: 'Elective', simEligible: true },

  // Upper Extremity
  { id: 'IMG-05', name: 'Hand', region: 'Upper Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-06', name: 'Wrist', region: 'Upper Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-07', name: 'Elbow', region: 'Upper Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-08', name: 'Shoulder', region: 'Upper Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-09', name: 'Trauma: Shoulder or Humerus (Scapular Y/Axial)', region: 'Upper Extremity', type: 'Mandatory', simEligible: true },

  // Lower Extremity
  { id: 'IMG-10', name: 'Foot', region: 'Lower Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-11', name: 'Ankle', region: 'Lower Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-12', name: 'Knee', region: 'Lower Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-13', name: 'Femur', region: 'Lower Extremity', type: 'Mandatory', simEligible: false },
  { id: 'IMG-14', name: 'Patella', region: 'Lower Extremity', type: 'Elective', simEligible: true },

  // Head
  { id: 'IMG-15', name: 'Skull', region: 'Head', type: 'Elective', simEligible: true },
  { id: 'IMG-16', name: 'Facial Bones', region: 'Head', type: 'Elective', simEligible: true },
  { id: 'IMG-17', name: 'Orbits', region: 'Head', type: 'Elective', simEligible: true },
  { id: 'IMG-18', name: 'Paranasal Sinuses', region: 'Head', type: 'Elective', simEligible: true },

  // Spine & Pelvis
  { id: 'IMG-19', name: 'Cervical Spine', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: false },
  { id: 'IMG-20', name: 'Thoracic Spine', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: true },
  { id: 'IMG-21', name: 'Lumbar Spine', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: false },
  { id: 'IMG-22', name: 'Cross-Table Lateral Spine (Recumbent)', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: true },
  { id: 'IMG-23', name: 'Pelvis', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: false },
  { id: 'IMG-24', name: 'Hip', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: false },
  { id: 'IMG-25', name: 'Cross-Table Lateral Hip (Recumbent)', region: 'Spine & Pelvis', type: 'Mandatory', simEligible: true },

  // Abdomen
  { id: 'IMG-26', name: 'Abdomen Supine (KUB)', region: 'Abdomen', type: 'Mandatory', simEligible: false },
  { id: 'IMG-27', name: 'Abdomen Upright', region: 'Abdomen', type: 'Mandatory', simEligible: true },
  { id: 'IMG-28', name: 'NG/OG Enteric Tube Placement', region: 'Abdomen', type: 'Elective', simEligible: true },

  // Fluoroscopy Studies
  { id: 'IMG-29', name: 'Upper GI Series (Single or Double Contrast)', region: 'Fluoroscopy Studies', type: 'Elective', simEligible: false },
  { id: 'IMG-30', name: 'Esophagus (Non-Swallowing Dysfunction)', region: 'Fluoroscopy Studies', type: 'Elective', simEligible: false },
  { id: 'IMG-31', name: 'Arthrography / Joint Injection', region: 'Fluoroscopy Studies', type: 'Elective', simEligible: false },
  { id: 'IMG-32', name: 'Myelography / Lumbar Puncture', region: 'Fluoroscopy Studies', type: 'Elective', simEligible: false },

  // Mobile, Surgical & Specialty
  { id: 'IMG-33', name: 'C-Arm Procedure (>1 Projection)', region: 'Mobile & Surgical', type: 'Mandatory', simEligible: true },
  { id: 'IMG-34', name: 'Surgical C-Arm Procedure (Sterile Field)', region: 'Mobile & Surgical', type: 'Mandatory', simEligible: true },
  { id: 'IMG-35', name: 'Mobile Chest', region: 'Mobile & Surgical', type: 'Mandatory', simEligible: false },
  { id: 'IMG-36', name: 'Mobile Abdomen', region: 'Mobile & Surgical', type: 'Mandatory', simEligible: false },
  { id: 'IMG-37', name: 'Mobile Upper or Lower Extremity', region: 'Mobile & Surgical', type: 'Mandatory', simEligible: false },
  { id: 'IMG-38', name: 'Pediatric Chest Routine (Age <= 6)', region: 'Pediatric & Geriatric', type: 'Mandatory', simEligible: false },
  { id: 'IMG-39', name: 'Geriatric Chest Routine (Age >= 65 Impaired)', region: 'Pediatric & Geriatric', type: 'Mandatory', simEligible: false },
  { id: 'IMG-40', name: 'Geriatric Hip or Spine (Age >= 65 Impaired)', region: 'Pediatric & Geriatric', type: 'Mandatory', simEligible: false },
];

export const ANATOMICAL_REGIONS = [
  'ALL',
  'Chest & Thorax',
  'Upper Extremity',
  'Lower Extremity',
  'Head',
  'Spine & Pelvis',
  'Abdomen',
  'Fluoroscopy Studies',
  'Mobile & Surgical',
  'Pediatric & Geriatric',
];

// Role view templates (paired with the 1 kept student and 1 kept proctor)
export const DEMO_USERS: Record<RoleKey, DemoUser> = {
  student: {
    id: 'STU-2027-04',
    name: 'Maya Lin, RT(S)',
    shortName: 'Maya L.',
    email: 'maya.lin@radteaching.edu',
    role: 'Student',
    clinicalRole: 'STUDENT',
    cohort: 'Class of 2027 - Cohort A',
    assignedProctorId: 'PRC-109',
    assignedSite: 'NYU Langone Clinical Center',
    assignedSiteCode: 'NYU',
    title: 'Senior Radiography Student',
  },
  proctor: {
    id: 'PRC-109',
    name: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    shortName: 'Marcus V.',
    email: 'm.vance@radmanagement.com',
    role: 'Proctor',
    clinicalRole: 'SITE_PROCTOR',
    title: 'Lead Site Preceptor & Staff Supervisor',
    assignedStudentIds: ['STU-2027-04'],
    assignedSite: 'NYU Langone Clinical Center',
    assignedSiteCode: 'NYU',
    nysDohLicense: 'NYS-RT-074118 (Exp 2027-11-30)',
    arrtId: 'ARRT-389210 • R.T.(R)(CT) Active',
    blsExp: '2027-06-01',
  },
  admin: {
    id: 'ADM-001',
    name: 'Program Administrator',
    shortName: 'Admin',
    email: 'radiologymgmt@gmail.com',
    role: 'Admin',
    clinicalRole: 'ADMIN',
    title: 'Program Director & Clinical Coordinator',
  },
};

// 1 Proctor kept per user request
export const PROCTORS_DIRECTORY: ProctorProfile[] = [
  {
    id: 'PRC-109',
    name: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    shortName: 'Marcus V.',
    email: 'm.vance@radmanagement.com',
    role: 'SITE_PROCTOR',
    title: 'Lead Site Preceptor & Staff Supervisor',
    assignedSiteId: 'SITE-NYU',
    assignedSite: 'NYU Langone Clinical Center',
    assignedSiteIds: ['SITE-NYU'],
    shift: 'Day Shift (07:30 – 16:00)',
    nysDohLicense: 'NYS-RT-074118 (Exp 2027-11-30)',
    arrtId: 'ARRT-389210 (Active)',
    blsExp: '2027-06-01',
  },
];

// 1 Student kept per user request
export const STUDENTS_DIRECTORY: StudentProfile[] = [
  {
    id: 'STU-2027-04',
    name: 'Maya Lin, RT(S)',
    shortName: 'Maya L.',
    email: 'maya.lin@radteaching.edu',
    phone: '(917) 555-0142',
    address: '42-15 Crescent St, Long Island City, NY',
    role: 'STUDENT',
    title: 'Senior Radiography Student',
    cohort: 'Class of 2027 - Cohort A',
    assignedProctorId: 'PRC-109',
    assignedSiteId: 'SITE-NYU',
    assignedSite: 'NYU Langone Clinical Center',
    standing: 'On Track',
    minRequiredHours: 240,
    loggedHours: 0,
  },
];

export const INITIAL_CLINICAL_RULES: ClinicalAppRule[] = [
  {
    id: 'RULE-01',
    name: 'JRCERT 4:1 Student-to-Proctor Supervision Cap',
    category: 'Scheduling',
    condition: 'Active students per clinical shift > 4 OR 0 assigned Site/Staff Proctors',
    action: 'Trigger rose-red Supervision Shortfall Alert & dispatch SUPERVISION_SHORTFALL_ALERT email',
    enabled: true,
    createdBy: 'Program Admin',
  },
  {
    id: 'RULE-02',
    name: 'Geofence Radius & Punctuality Auto-Flagging',
    category: 'Attendance & GPS',
    condition: 'Check-in > site radius OR >10m late OR check-out >15m early OR no GPS',
    action: 'Flag shift for mandatory individual Proctor review (block from batch verify)',
    enabled: true,
    createdBy: 'Program Admin',
  },
  {
    id: 'RULE-03',
    name: 'Automatic 30-Minute Meal Break Deduction',
    category: 'Attendance & GPS',
    condition: 'Completed clinical shift duration ≥ 6.0 hours',
    action: 'Automatically deduct 0.5 hrs from Clinical Hour Bank net verified hours',
    enabled: true,
    createdBy: 'Program Admin',
  },
  {
    id: 'RULE-04',
    name: 'ALARA Level I Dosimetry Escalation',
    category: 'Compliance & ALARA',
    condition: 'Quarterly Luxel TLD Deep Dose ≥ 125 mrem',
    action: 'Raise ALARA Level I Alert badge, log ALARA_LEVEL_1_NOTICE, notify RSO & Admin',
    enabled: true,
    createdBy: 'Program Admin',
  },
  {
    id: 'RULE-05',
    name: 'Weekly Proctor Clinical Evaluation Reminder',
    category: 'Evaluations',
    condition: 'Active Admin-scheduled evaluation window date range matches current week',
    action: 'Display pinned evaluation window alert banner in Proctor Comps workspace',
    enabled: true,
    createdBy: 'Program Admin',
  },
];

export const INITIAL_ROLE_PERMISSIONS: RolePermissionConfig[] = [
  {
    roleCode: 'STUDENT',
    label: 'Student',
    canVerifyComps: false,
    canVerifyShifts: false,
    canDelegateCoveringTech: false,
    countsTowardRatio: false,
    canSubmitEvaluations: false,
    canManageSchedules: false,
  },
  {
    roleCode: 'SITE_PROCTOR',
    label: 'Site Proctor',
    canVerifyComps: true,
    canVerifyShifts: true,
    canDelegateCoveringTech: true,
    countsTowardRatio: true,
    canSubmitEvaluations: true,
    canManageSchedules: false,
  },
  {
    roleCode: 'STAFF_PROCTOR',
    label: 'Staff Proctor',
    canVerifyComps: true,
    canVerifyShifts: true,
    canDelegateCoveringTech: true,
    countsTowardRatio: true,
    canSubmitEvaluations: true,
    canManageSchedules: false,
  },
  {
    roleCode: 'STAFF_PRECEPTOR',
    label: 'Staff Preceptor',
    canVerifyComps: true,
    canVerifyShifts: true,
    canDelegateCoveringTech: false,
    countsTowardRatio: true,
    canSubmitEvaluations: true,
    canManageSchedules: false,
  },
  {
    roleCode: 'STAFF_TECH',
    label: 'Staff Tech',
    canVerifyComps: true,
    canVerifyShifts: false,
    canDelegateCoveringTech: false,
    countsTowardRatio: true,
    canSubmitEvaluations: false,
    canManageSchedules: false,
  },
  {
    roleCode: 'CLINICAL_INSTRUCTOR',
    label: 'Clinical Instructor',
    canVerifyComps: true,
    canVerifyShifts: true,
    canDelegateCoveringTech: true,
    countsTowardRatio: true,
    canSubmitEvaluations: true,
    canManageSchedules: true,
  },
  {
    roleCode: 'STAFF_SUPERVISOR',
    label: 'Staff Supervisor',
    canVerifyComps: true,
    canVerifyShifts: true,
    canDelegateCoveringTech: true,
    countsTowardRatio: true,
    canSubmitEvaluations: true,
    canManageSchedules: true,
  },
  {
    roleCode: 'ADMIN',
    label: 'Program Admin',
    canVerifyComps: true,
    canVerifyShifts: true,
    canDelegateCoveringTech: true,
    countsTowardRatio: false,
    canSubmitEvaluations: true,
    canManageSchedules: true,
  },
];

export const INITIAL_EMAIL_TEMPLATES: EmailTemplateRule[] = [
  {
    id: 'TPL-01',
    code: 'DAILY_ROTATION_DISPATCH',
    trigger: 'On Student Site Assignment',
    subject: 'Clinical Rotation Confirmed: {Site} on {Date}',
    body: 'Hello {StudentName}, you are assigned to {Site} ({Hours}) under supervision of {ProctorName} ({ProctorType}). Please check in via geofence upon arrival.',
  },
  {
    id: 'TPL-02',
    code: 'PROCTOR_SUPERVISION_ASSIGNED',
    trigger: 'On Proctor Pairing',
    subject: 'Supervision Duty Assigned: {Site} • {Date}',
    body: 'Hello {ProctorName}, you have been assigned as {ProctorType} at {Site} on {Date} supervising {StudentName}.',
  },
  {
    id: 'TPL-03',
    code: 'SUPERVISION_SHORTFALL_ALERT',
    trigger: 'Missing Proctor Coverage (>4:1 or 0 Proctors)',
    subject: 'URGENT: Supervision Shortfall at {Site} on {Date}',
    body: 'Coordinator Alert: {StudentName} is scheduled at {Site} on {Date} ({Hours}) without compliant 4:1 Site or Staff Proctor coverage.',
  },
  {
    id: 'TPL-04',
    code: 'STUDENT_ABSENCE_ALERT',
    trigger: 'On Student Unable to Attend',
    subject: 'Absence Notice: {StudentName} unable to attend {Site} on {Date}',
    body: 'Alert: {StudentName} reported unable to attend {Site} on {Date} ({Hours}). Reason: {Details}. Missed shift recorded for Clinical Hour Bank & Make-Up scheduling.',
  },
];

// All demo operational records removed (empty initial state)
export const INITIAL_SCHEDULE_EVENTS: ScheduleEvent[] = [];
export const INITIAL_SCHEDULED_EVAL_ALERTS: ScheduledEvaluationAlert[] = [];
export const INITIAL_PROCTOR_NOTIFICATIONS: ProctorInAppNotification[] = [];
export const INITIAL_DISPATCHED_EMAILS: DispatchedEmailRecord[] = [];
export const INITIAL_SURVEY_ASSIGNMENTS: EndOfSiteSurveyAssignment[] = [];
export const INITIAL_SHARED_DOCUMENTS: SharedDocumentItem[] = [];
export const INITIAL_CERT_RECORDS: CertRecord[] = [];
export const INITIAL_LOGS: CompetencyLog[] = [];
export const INITIAL_STUDENT_ASSESSMENTS: StudentAssessment[] = [];
export const INITIAL_AUDIT_LOG: AuditEvent[] = [];
export const INITIAL_ROTATION_ASSIGNMENTS: SiteRotationAssignment[] = [];
export const INITIAL_ATTENDANCE_RECORDS: ShiftAttendanceRecord[] = [];
export const INITIAL_MAKEUP_SHIFT_REQUESTS: MakeUpShiftRequest[] = [];
export const INITIAL_PRACTICE_CASES: PracticeCaseEntry[] = [];
export const INITIAL_DOSIMETRY_READINGS: DosimetryReading[] = [];
export const INITIAL_ONBOARDING_CREDENTIALS: OnboardingCredential[] = [];
export const INITIAL_REMEDIATION_PLANS: RemediationPlan[] = [];
export const INITIAL_SLOT_REQUEST_LINKS: SiteSlotRequestLink[] = [];
export const INITIAL_SLOT_RESPONSES: SiteSlotResponse[] = [];
export const INITIAL_STUDENT_WISHLISTS: StudentSiteWishlist[] = [];
export const INITIAL_INCIDENT_REPORTS: ClinicalIncidentReport[] = [];
export const INITIAL_STUDENT_SELF_EVALUATIONS: StudentSelfEvaluation[] = [];
export const INITIAL_DIDACTIC_COURSES: DidacticCourseMapping[] = [];
export const INITIAL_CUSTOM_FORMS: CustomClinicalForm[] = [];
export const INITIAL_CUSTOM_FORM_SUBMISSIONS: CustomFormSubmission[] = [];
export const INITIAL_COHORT_OUTCOMES: CohortOutcomeRecord[] = [];
export const INITIAL_PARTNER_JOBS: PartnerJobPosting[] = [];
