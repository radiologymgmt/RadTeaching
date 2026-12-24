export type RoleKey = 'student' | 'proctor' | 'admin';

export type ClinicalRoleCode =
  | 'STUDENT'
  | 'SITE_PROCTOR'
  | 'STAFF_PROCTOR'
  | 'STAFF_PRECEPTOR'
  | 'STAFF_TECH'
  | 'CLINICAL_INSTRUCTOR'
  | 'STAFF_SUPERVISOR'
  | 'ADMIN';

export type FacilityTag =
  | 'Inpatient'
  | 'Outpatient'
  | 'Trauma / ED'
  | 'Surgical / OR'
  | 'Fluoroscopy'
  | 'CT'
  | 'MRI'
  | 'IR'
  | 'Mammography'
  | 'Pediatric'
  | 'Didactic';

export type ArrtStandardVersion = '2022' | '2027';

export type DemoUser = {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  shortName?: string;
  email: string;
  role: 'Student' | 'Proctor' | 'Admin';
  clinicalRole?: ClinicalRoleCode;
  cohort?: string;
  arrtStandardVersion?: ArrtStandardVersion;
  assignedProctorId?: string;
  assignedSite?: string;
  assignedSiteCode?: string;
  title?: string;
  assignedStudentIds?: string[];
  nysDohLicense?: string;
  arrtId?: string;
  blsExp?: string;
};

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type GpsSimMode = 'onsite' | 'offsite' | 'live';

export type ClinicalSite = {
  id: string;
  code: string;
  name: string;
  address?: string;
  type: string;
  facilityType?: string;
  modalities?: string[];
  lat: number;
  lng: number;
  geofenceRadiusMeters: number;
  geofenceRadiusFeet?: number;
  requiresSiteProctor?: boolean;
  studentCapacity?: number;
  tags?: FacilityTag[];
  competencyStrengths?: string[];
  distanceMiles?: number;
  contractEnd?: string;
  terminationNoticeDays?: number;
  terminationRules?: string;
  studentRequirements?: string[];
  siteCoordinatorName?: string;
  siteCoordinatorEmail?: string;
  archived?: boolean;
  honorarium?: SiteHonorariumConfig;
};

export type SiteHonorariumConfig = {
  enabled: boolean;
  ratePerStudent: number;
  billingCycle: 'Per Rotation' | 'Per Semester' | 'Per Shift' | 'Annual' | 'Annual Flat';
  payeeContact: string;
  invoiceStatus: 'Paid' | 'Invoiced' | 'Pending' | 'Pending Invoice' | 'Waived' | 'Not Applicable';
  lastInvoiceRef?: string;
};

export type SiteRotationAssignment = {
  id: string;
  studentId: string;
  studentName: string;
  cohort: string;
  proctorId: string;
  proctorName: string;
  siteId: string;
  siteName: string;
  startDate?: string;
  endDate?: string;
  assignedDays: Weekday[];
  shiftStart: string;
  shiftEnd: string;
  active: boolean;
};

export type ScheduleEventStudent = {
  id: string;
  shortName: string;
  fullName: string;
};

export type ScheduleEventAbsence = {
  studentId: string;
  shortName: string;
  reason: string;
  reportedAt: string;
};

export type ScheduleEvent = {
  id: string;
  date: string;
  dayLabel: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  siteAddress?: string;
  lat?: number;
  lng?: number;
  geofenceRadiusMeters?: number;
  shiftTime: string;
  students: ScheduleEventStudent[];
  proctorId: string;
  proctorName: string;
  proctorShortName: string;
  proctorRole: ClinicalRoleCode | '';
  status: 'Covered' | 'Shortfall' | 'Ratio Alert' | 'Didactic';
  isAdHoc: boolean;
  exceptionNote?: string;
  absentStudents?: ScheduleEventAbsence[];
};

export type ScheduledEvaluationAlert = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  siteId: string;
  siteCode: string;
  cohort: string;
  targetProctorId: string;
  instructions: string;
  createdBy: string;
  createdAt: string;
  active: boolean;
  acknowledgedByProctorIds: string[];
};

export type ClinicalAppRule = {
  id: string;
  name: string;
  category: 'Scheduling' | 'Attendance & GPS' | 'Compliance & ALARA' | 'Evaluations';
  condition: string;
  action: string;
  enabled: boolean;
  createdBy: string;
};

export type RolePermissionConfig = {
  roleCode: ClinicalRoleCode;
  label: string;
  canVerifyComps: boolean;
  canVerifyShifts: boolean;
  canDelegateCoveringTech: boolean;
  countsTowardRatio: boolean;
  canSubmitEvaluations: boolean;
  canManageSchedules: boolean;
};

export type NotificationReply = {
  id: string;
  senderRole: 'Student' | 'Proctor' | 'Admin';
  senderId: string;
  senderName: string;
  body: string;
  sentAt: string;
};

export type ProctorInAppNotification = {
  id: string;
  type: 'absence' | 'competency' | 'shift' | 'message' | 'evaluation' | 'alert';
  title: string;
  detail: string;
  siteCode: string;
  time: string;
  sentAt?: string;
  unread: boolean;
  readByUserIds?: Record<string, string>;
  deletedByUserIds?: Record<string, string>;
  replies?: NotificationReply[];
  senderRole?: 'Student' | 'Proctor' | 'Admin' | 'System';
  senderId?: string;
  senderName?: string;
  recipientRole?: 'Student' | 'Proctor' | 'Admin' | 'All';
  recipientScope?: 'individual' | 'all' | 'site' | 'cohort' | 'multi';
  recipientId?: string;
  recipientIds?: string[];
  recipientCohort?: string;
  recipientLabel?: string;
};

export type EmailTemplateRule = {
  id: string;
  code:
    | 'DAILY_ROTATION_DISPATCH'
    | 'PROCTOR_SUPERVISION_ASSIGNED'
    | 'SUPERVISION_SHORTFALL_ALERT'
    | 'STUDENT_ABSENCE_ALERT'
    | string;
  trigger: string;
  subject: string;
  body: string;
};

export type EmailDeliveryStatus = 'Sent' | 'Delivered' | 'Opened';

export type DispatchedEmailRecord = {
  id: string;
  templateCode: string;
  recipient: string;
  subject: string;
  bodyPreview: string;
  sentAt: string;
  triggerSource: 'Auto-Rule' | 'Manual Dispatch';
  deliveryStatus?: EmailDeliveryStatus;
  deliveredAt?: string;
  openedAt?: string;
  openedBy?: string;
};

export type EndOfSiteSurveyAssignment = {
  id: string;
  studentId: string;
  studentName: string;
  studentShort: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  assigned: boolean;
  autoAssigned?: boolean;
  rotationEndDate?: string;
  completed: boolean;
  score?: string;
  comment?: string;
  submittedAt?: string;
};

export type SharedDocumentItem = {
  id: string;
  name: string;
  audience: string;
  siteId?: string;
  category: string;
  uploadedBy: string;
  uploadedDate: string;
  fileName?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  downloadUrl?: string;
  storagePath?: string;
};

export type ShiftAttendanceRecord = {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  cohort: string;
  proctorId: string;
  proctorName: string;
  siteId: string;
  siteName: string;
  date: string;
  dayOfWeek: Weekday;
  scheduledStart: string;
  scheduledEnd: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  checkInLat: number | null;
  checkInLng: number | null;
  checkInDistanceMeters: number | null;
  checkOutDistanceMeters: number | null;
  gpsStatus: 'Verified Onsite' | 'Out of Bounds' | 'No Check-In';
  gpsSource: 'Simulated Onsite' | 'Simulated Offsite' | 'Live Browser GPS' | 'None';
  flags: string[];
  status: 'Active' | 'Completed' | 'Missed';
  proctorVerified: boolean;
  proctorVerifiedBy: string;
  proctorVerifiedAt: string;
  coveringTechId?: string;
  coveringTechName?: string;
};

export type MakeUpShiftRequest = {
  id: string;
  studentId: string;
  studentName: string;
  cohort: string;
  proctorId: string;
  sourceShiftId: string;
  sourceDate: string;
  sourceFlag: string;
  deficitHours: number;
  proposedDate: string;
  proposedSiteId: string;
  proposedSiteName: string;
  proposedShiftStart: string;
  proposedShiftEnd: string;
  reason: string;
  status: 'Pending Approval' | 'Approved' | 'Declined';
  submittedAt: string;
  reviewedBy: string;
  reviewedAt: string;
};

export type ClinicalHourBankSummary = {
  verifiedHours: number;
  requiredSemesterHours: number;
  deficitHours: number;
  mealBreaksDeductedCount: number;
  totalMealDeductionHours: number;
  flaggedDeficitShifts: ShiftAttendanceRecord[];
};

export type ProgramHoliday = {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  category:
    | 'Federal / National Holiday'
    | 'Academic Break'
    | 'Clinical Site Closure'
    | 'Custom Day Off';
  enabled: boolean;
  isNational?: boolean;
  notes?: string;
};

export type CoveringTechnologist = {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  credentials: string;
  siteId: string;
  siteIds?: string[];
  siteName: string;
  role: string;
  canSignOffStudies?: boolean;
  loginUsername?: string;
  authUid?: string;
  archived?: boolean;
  archivedAt?: string;
};

export type AdminUserProfile = {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  loginUsername?: string;
  authUid?: string;
  phone?: string;
  title: string;
  department?: string;
  role: 'ADMIN';
  createdAt?: string;
  archived?: boolean;
  archivedAt?: string;
};

export type ClinicalInstructorProfile = {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  loginUsername?: string;
  authUid?: string;
  phone?: string;
  title: string;
  department?: string;
  assignedCohorts: string[];
  role: 'CLINICAL_INSTRUCTOR';
  canReviewProgress: boolean;
  createdAt?: string;
  archived?: boolean;
  archivedAt?: string;
};

export type LikertDomainKey =
  | 'punctualityPreparedness'
  | 'radiationSafetyAlara'
  | 'patientCareCommunication'
  | 'positioningTechnicalAccuracy'
  | 'teamworkInitiative';

export type LikertRubricScores = Record<LikertDomainKey, number>;

export type StudentProfile = {
  id: string;
  isNumber?: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  shortName?: string;
  email: string;
  loginUsername?: string;
  authUid?: string;
  phone?: string;
  address?: string;
  pendingAssignment?: boolean;
  archived?: boolean;
  archivedAt?: string;
  role?: ClinicalRoleCode;
  title?: string;
  cohort: string;
  arrtStandardVersion?: ArrtStandardVersion;
  assignedProctorId: string;
  assignedSiteId: string;
  assignedSite: string;
  standing: 'On Track' | 'Needs Fluoroscopy' | 'Review Required';
  minRequiredHours?: number;
  loggedHours?: number;
};

export type ProctorProfile = {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  shortName?: string;
  email: string;
  loginUsername?: string;
  authUid?: string;
  phone?: string;
  proctorCategory?: 'Site Employee' | 'Internal Proctor';
  archived?: boolean;
  archivedAt?: string;
  role?: ClinicalRoleCode;
  title: string;
  assignedSiteId: string;
  assignedSite: string;
  assignedSiteIds?: string[];
  shift: string;
  nysDohLicense?: string;
  arrtId?: string;
  blsExp?: string;
};

export type PatientCareCert = {
  id: string;
  name: string;
  category: string;
  type: string;
  simEligible: boolean;
};

export type ExamCreditBucket = 'GENERAL' | 'FLUOROSCOPY' | 'MOBILE_C_ARM';

export type RadiologyExam = {
  id: string;
  name: string;
  region: string;
  type: string;
  type2022?: 'Mandatory' | 'Elective' | 'Removed';
  type2027?: 'Mandatory' | 'Elective' | 'Removed';
  simEligible: boolean;
  requiresDirectSupervisionAlways?: boolean;
  creditBucket?: ExamCreditBucket;
  standardNote?: string;
};

export type CertRecord = {
  id: string;
  studentId: string;
  studentName: string;
  certId: string;
  certName: string;
  credentialNumber: string;
  issueDate: string;
  expirationDate: string;
  siteName: string;
  status: string;
  verifiedBy: string;
};

export type RepeatReasonCategory =
  | 'Positioning Error'
  | 'Exposure Technique / Quantum Mottle'
  | 'Patient Motion'
  | 'Anatomical Marker Missing / Cutoff'
  | 'Equipment / Grid Artifact';

export type PracticeCaseRole =
  | 'Performed Under Direct Supervision'
  | 'Assisted Positioning & Collimation'
  | 'Observed Protocol';

export type PracticeCaseEntry = {
  id: string;
  studentId: string;
  studentName: string;
  procedureId?: string;
  examPerformed: string;
  region: string;
  siteName: string;
  date: string;
  studentRole: PracticeCaseRole;
  learningTakeaways: string;
  verified?: boolean;
  verificationStatus?: 'Pending Verification' | 'Verified';
  verifiedBy?: string;
  verifiedByRole?: string;
  verifiedAt?: string;
};

export type PracticeGateOverride = {
  id: string;
  studentId: string;
  studentName: string;
  procedureId: string;
  procedureName: string;
  requiredCount: number;
  verifiedCountAtOverride: number;
  reason: string;
  signedByName: string;
  signedByRole: 'ADMIN' | 'CLINICAL_INSTRUCTOR';
  signedById: string;
  signedAt: string;
};

export type StudentCredentialCategory =
  | 'BLS / ACLS Certification'
  | 'Immunization Record'
  | 'TB Screening'
  | 'N95 Mask Fit Test'
  | 'Background & Drug Screen'
  | 'Clinical Site Safety';

export type StudentCredentialStatus =
  | 'UPLOADED'
  | 'AI_REVIEWED'
  | 'NEEDS_REVISION'
  | 'APPROVED';

export type StudentCredentialAiReview = {
  reviewedAt: string;
  model: string;
  documentTypeDetected: string;
  holderNameDetected: string | null;
  matchesStudentName: boolean | null;
  issuingOrganization: string | null;
  isAccreditedAuthority: boolean | null;
  completionDate: string | null;
  expirationDate: string | null;
  isCurrentlyExpired: boolean | null;
  signatureOrApprovalPresent: boolean | null;
  signatureEvidence: string | null;
  confidence: 'high' | 'medium' | 'low';
  summary: string;
  reviewFlags: string[];
};

export type StudentCredentialRecord = {
  id: string;
  studentId: string;
  studentUid: string;
  studentName: string;
  cohort?: string;
  category: StudentCredentialCategory;
  title: string;
  providerOrSite: string;
  completedDate: string;
  expirationDate: string;
  credentialRef?: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storagePath: string;
  status: StudentCredentialStatus;
  uploadedAt: string;
  aiReview?: StudentCredentialAiReview | null;
  facultyReviewedBy?: string;
  facultyReviewedByRole?: 'ADMIN' | 'CLINICAL_INSTRUCTOR';
  facultyReviewedAt?: string;
  facultyNotes?: string;
};

export type DosimetryReading = {
  id: string;
  studentId: string;
  studentName: string;
  cohort: string;
  badgeSerial: string;
  quarter: string;
  recordedDate: string;
  deepMrem: number;
  lensMrem: number;
  shallowMrem: number;
  alaraLevel1Flag: boolean;
  siteName: string;
};

export type OnboardingCredential = {
  id: string;
  studentId: string;
  category: 'TB Screening' | 'Immunization' | 'Background & Drug' | 'Site Safety';
  title: string;
  providerOrSite: string;
  completedDate: string;
  expirationDate: string;
  credentialRef: string;
};

export type RemediationPlan = {
  id: string;
  studentId: string;
  studentName: string;
  cohort: string;
  triggerMetric: string;
  coachingSteps: string;
  targetCompletionDate: string;
  createdDate: string;
  createdBy: string;
  status: 'Active' | 'In Progress' | 'Completed';
};

export type ViewTechniqueRow = {
  id: string;
  viewName: string;
  kvp: string;
  mas: string;
  sid: string;
};

export type CompetencyLog = {
  id: string;
  studentId: string;
  studentName: string;
  assignedProctorId: string;
  procedureId: string;
  procedureName: string;
  region: string;
  reqType: string;
  siteId: string;
  siteCode?: string;
  siteName: string;
  datePerformed: string;
  patientRef: string;
  mode: string;
  viewsTaken: string;
  viewBreakdown?: ViewTechniqueRow[];
  technique: {
    kVp: string;
    mAs: string;
    sid: string;
    grid: string;
  };
  repeatRequired: boolean;
  repeatReason: RepeatReasonCategory | '';
  deIdCritiqueRef: string;
  studentNotes: string;
  studentAttested: boolean;
  studentAttestTime: string;
  status: 'Verified' | 'Pending Proctor' | 'Rejected' | string;
  proctorId: string;
  proctorName: string;
  coveringTechId?: string;
  coveringTechName?: string;
  competencyLevel: string;
  proctorNotes: string;
  proctorAttested: boolean;
  proctorAttestTime: string;
  adminNotes: string;
  isNewNotification: boolean;
  clinicalCaseId?: string;
  creditBucket?: ExamCreditBucket;
  supervisionMode?: 'Direct Supervision' | 'Indirect Supervision';
  physicalCoPresenceAttested?: boolean;
  arrtStandardVersion?: ArrtStandardVersion;
  practiceOverrideId?: string;
};

export type StudentAssessment = {
  id: string;
  studentId: string;
  studentName: string;
  authorRole: string;
  authorName: string;
  date: string;
  rating: string;
  summary: string;
  evaluationWeek?: string;
  rubricScores?: LikertRubricScores;
  professionalismGpa?: number;
};

export type AuditEvent = {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  details: string;
};

export type StudentStats = {
  verifiedCount: number;
  pendingCount: number;
  rejectedCount: number;
  mandatoryImgCount: number;
  certCount: number;
  electiveImgCount: number;
  headElectives: number;
  verifiedFluoro: number;
  verifiedCArm?: number;
  simCount: number;
  repeatCount: number;
  repeatRatePercent: number;
  arrtStandardVersion?: ArrtStandardVersion;
  mandatoryTarget?: number;
  electiveTarget?: number;
};

export type SiteAnalytic = ClinicalSite & {
  totalExams: number;
  verifiedExams: number;
  pendingExams: number;
  procedures: string[];
};

export type StudentFormState = {
  logMode: 'competency' | 'quick_case';
  setLogMode: (val: 'competency' | 'quick_case') => void;
  examSearchQuery: string;
  setExamSearchQuery: (val: string) => void;
  selectedRegionFilter: string;
  setSelectedRegionFilter: (val: string) => void;
  selectedProcId: string;
  setSelectedProcId: (val: string) => void;
  selectedSiteId: string;
  setSelectedSiteId: (val: string) => void;
  datePerformed: string;
  setDatePerformed: (val: string) => void;
  patientRef: string;
  setPatientRef: (val: string) => void;
  execMode: string;
  setExecMode: (val: string) => void;
  viewsTaken: string;
  setViewsTaken: (val: string) => void;
  viewEntries: ViewTechniqueRow[];
  setViewEntries: React.Dispatch<React.SetStateAction<ViewTechniqueRow[]>>;
  kvp: string;
  setKvp: (val: string) => void;
  mas: string;
  setMas: (val: string) => void;
  sid: string;
  setSid: (val: string) => void;
  gridMode: string;
  setGridMode: (val: string) => void;
  repeatRequired: boolean;
  setRepeatRequired: (val: boolean) => void;
  repeatReason: RepeatReasonCategory;
  setRepeatReason: (val: RepeatReasonCategory) => void;
  deIdCritiqueRef: string;
  setDeIdCritiqueRef: (val: string) => void;
  studentNotes: string;
  setStudentNotes: (val: string) => void;
  quickCaseRole: PracticeCaseRole;
  setQuickCaseRole: (val: PracticeCaseRole) => void;
  quickCaseTakeaways: string;
  setQuickCaseTakeaways: (val: string) => void;
  studentAttestChecked: boolean;
  setStudentAttestChecked: (val: boolean) => void;
  selectedCertId: string;
  setSelectedCertId: (val: string) => void;
  certCredentialNum: string;
  setCertCredentialNum: (val: string) => void;
  certIssueDate: string;
  setCertIssueDate: (val: string) => void;
  certExpDate: string;
  setCertExpDate: (val: string) => void;
  certSiteId: string;
  setCertSiteId: (val: string) => void;
};

export type ProctorReviewState = {
  reviewingLog: CompetencyLog | null;
  setReviewingLog: (log: CompetencyLog | null) => void;
  proctorDecision: string;
  setProctorDecision: (decision: string) => void;
  proctorRating: string;
  setProctorRating: (rating: string) => void;
  proctorNotes: string;
  setProctorNotes: (notes: string) => void;
  proctorAttestChecked: boolean;
  setProctorAttestChecked: (checked: boolean) => void;
  coveringTechId: string;
  setCoveringTechId: (techId: string) => void;
  overallRating: string;
  setOverallRating: (rating: string) => void;
  overallSummary: string;
  setOverallSummary: (summary: string) => void;
  evaluationWeek: string;
  setEvaluationWeek: (week: string) => void;
  likertScores: LikertRubricScores;
  setLikertScores: (scores: LikertRubricScores) => void;
};

// ============================================================================
// CORE HIGHER ED & EXXAT CLINICAL MANAGEMENT MODULES
// ============================================================================

export type SiteSlotRequestLink = {
  id: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  coordinatorName: string;
  coordinatorEmail: string;
  rotationBlock: string;
  token: string;
  shareUrl: string;
  createdAt: string;
  expiresAt: string;
  status: 'Awaiting Response' | 'Responded' | 'Applied to Scheduler';
};

export type SiteSlotResponse = {
  id: string;
  requestId: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  submittedBy: string;
  submittedAt: string;
  rotationBlock: string;
  startDate: string;
  endDate: string;
  modalityBreakdown: {
    generalRad: number;
    fluoroscopy: number;
    surgicalOr: number;
    ctMri: number;
  };
  totalCapacity: number;
  notes: string;
  appliedToScheduler: boolean;
};

export type WishlistSpecialtyFocus =
  | 'Trauma / ED'
  | 'Surgical / OR'
  | 'Fluoroscopy'
  | 'Outpatient'
  | 'CT / MRI';

export type StudentSiteWishlist = {
  id: string;
  studentId: string;
  studentName: string;
  cohort: string;
  rotationBlock: string;
  rankedSiteIds: [string, string, string];
  specialtyFocuses: WishlistSpecialtyFocus[];
  notes: string;
  submittedAt: string;
};

export type IncidentCategory =
  | 'Needle-Stick / Bodily Fluid Exposure'
  | 'Accidental Radiation Overexposure'
  | 'Patient Fall / Safety Event'
  | 'Contrast Reaction';

export type ClinicalIncidentReport = {
  id: string;
  category: IncidentCategory;
  severity: 'Urgent' | 'High' | 'Moderate';
  reportedByRole: 'Student' | 'Proctor';
  reportedById: string;
  reportedByName: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  incidentDate: string;
  involvedPreceptor: string;
  immediateActionTaken: string;
  description: string;
  confidential: boolean;
  status: 'Open — Urgent Review' | 'Under Investigation' | 'Resolved & Closed';
  submittedAt: string;
  adminReviewNotes?: string;
};

export type StudentSelfEvaluation = {
  id: string;
  studentId: string;
  studentName: string;
  evaluationWeek: string;
  date: string;
  rubricScores: LikertRubricScores;
  professionalismGpa: number;
  reflectiveJournal: string;
  clinicalTakeaway: string;
};

export type DidacticCourseMapping = {
  id: string;
  courseCode: string;
  courseTitle: string;
  term: string;
  credits: number;
  instructor: string;
  mappedRegions: string[];
  programCompleted: boolean;
  studentOverrides?: Record<string, boolean>;
};

export type CustomFormFieldType = 'checkbox' | 'yes_no' | 'text' | 'signature';

export type CustomFormField = {
  id: string;
  label: string;
  type: CustomFormFieldType;
  required: boolean;
};

export type CustomClinicalForm = {
  id: string;
  title: string;
  category: 'Safety Screening' | 'Site Orientation' | 'Observation Sign-Off' | 'Compliance';
  targetAudience: 'Student' | 'Proctor' | 'Both';
  siteCode: string;
  description: string;
  fields: CustomFormField[];
  publishedAt: string;
  createdBy: string;
  active: boolean;
};

export type CustomFormSubmission = {
  id: string;
  formId: string;
  formTitle: string;
  submittedByRole: 'Student' | 'Proctor';
  submittedById: string;
  submittedByName: string;
  submittedAt: string;
  responses: Record<string, string | boolean>;
};

export type CohortOutcomeRecord = {
  id: string;
  cohortName: string;
  graduationYear: number;
  graduatesCount: number;
  arrtFirstTimePassCount: number;
  arrtFirstTimePassRate: number;
  jobPlacement6MoRate: number;
  jobPlacement12MoRate: number;
  hiredByClinicalSiteCount: number;
  hiredByClinicalSiteRate: number;
  programCompletionRate: number;
};

export type PartnerJobPosting = {
  id: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  title: string;
  modality: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Per Diem' | 'New Grad Residency';
  shift: string;
  compensationRange: string;
  contactName: string;
  contactEmail: string;
  postedDate: string;
  newGradFriendly: boolean;
  summary: string;
  applicantIds: string[];
};

// ============================================================================
// ARRT REGISTRY PREP QUIZ & ADMIN ANALYTICS
// ============================================================================

export type QuizCategory = 'Patient Care' | 'Safety' | 'Image Production' | 'Procedures';

export type QuizQuestionSource = 'ARRT Baseline' | 'Clinical Expansion' | 'Admin Custom';

export type QuizQuestion = {
  id: string;
  questionNumber?: number;
  category: QuizCategory;
  subcategory: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  active: boolean;
  source?: QuizQuestionSource;
  updatedAt?: string;
  updatedBy?: string;
};

export type QuizDomainScore = {
  category: QuizCategory;
  correct: number;
  total: number;
  percentage: number;
};

export type QuizAttemptAnswer = {
  questionId: string;
  category: QuizCategory;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

export type QuizAttempt = {
  id: string;
  ownerUid?: string;
  studentId: string;
  studentName: string;
  cohort?: string;
  mode: 'Practice' | 'Mock Exam' | 'Domain Focus';
  categoryFilter: 'All' | QuizCategory;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
  durationSeconds: number;
  domainBreakdown: QuizDomainScore[];
  answers: QuizAttemptAnswer[];
  completedAt: string;
};
