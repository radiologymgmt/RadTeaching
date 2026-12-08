import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  UserCheck,
  ClipboardList,
  Activity,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  LogOut,
  Plus,
  Search,
  BarChart3,
  History,
  Award,
  Sliders,
  ChevronRight,
  Stethoscope,
  Sparkles,
  Bell,
  XCircle,
  HeartPulse,
  RotateCcw
} from 'lucide-react';

// ============================================================================
// CUSTOM BRANDING SVG COMPONENT (RADMANAGEMENT LLC / RadTeaching)
// ============================================================================
const RadManagementLogo = ({ size = 'md' }) => {
  const dimensions = size === 'lg' ? 'w-32 h-20' : 'w-20 h-12';
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        viewBox="0 0 260 140"
        className={`${dimensions} drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Circuit Traces Left */}
        <path d="M88 52H52L40 40H22" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="20" cy="40" r="3.5" fill="#38BDF8" />
        <path d="M84 70H72" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M36 70H22" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M88 88H52L40 100H22" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="20" cy="100" r="3.5" fill="#38BDF8" />

        {/* Outlined 'R' */}
        <text
          x="44"
          y="80"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
          fontSize="28"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          R
        </text>

        {/* Circuit Traces Right */}
        <path d="M172 52H208L220 40H238" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="240" cy="40" r="3.5" fill="#38BDF8" />
        <path d="M176 70H188" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M224 70H238" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M172 88H208L220 100H238" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="240" cy="100" r="3.5" fill="#38BDF8" />

        {/* Outlined 'M' */}
        <text
          x="193"
          y="80"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
          fontSize="28"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          M
        </text>

        {/* Outer Dashed Ring */}
        <circle
          cx="130"
          cy="70"
          r="54"
          stroke="#0284C7"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          opacity="0.8"
        />

        {/* Segmented Aperture Ring */}
        <circle cx="130" cy="70" r="42" stroke="#38BDF8" strokeWidth="9" strokeDasharray="36 8" opacity="0.85" />
        <circle cx="130" cy="70" r="42" stroke="#0EA5E9" strokeWidth="3" />
        <circle cx="130" cy="70" r="31" fill="#041434" stroke="#38BDF8" strokeWidth="2" />

        {/* Neural / Brain Icon */}
        <path
          d="M128 52C120 52 115 57 115 63C112 65 111 69 113 73C111 77 113 83 119 85C121 88 125 89 128 88V52Z"
          stroke="#7DD3FC"
          strokeWidth="2"
          fill="#082454"
        />
        <path
          d="M132 52C140 52 145 57 145 63C148 65 149 69 147 73C149 77 147 83 141 85C139 88 135 89 132 88V52Z"
          stroke="#7DD3FC"
          strokeWidth="2"
          fill="#082454"
        />
        {/* Neural Nodes */}
        <path d="M128 62H121M128 70H118M128 78H122" stroke="#38BDF8" strokeWidth="1.5" />
        <path d="M132 62H139M132 70H142M132 78H138" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="120" cy="62" r="1.8" fill="#38BDF8" />
        <circle cx="140" cy="62" r="1.8" fill="#38BDF8" />
        <circle cx="118" cy="70" r="1.8" fill="#38BDF8" />
        <circle cx="142" cy="70" r="1.8" fill="#38BDF8" />

        {/* Medical Plus Badge */}
        <circle cx="148" cy="88" r="11" fill="#041434" stroke="#38BDF8" strokeWidth="2" />
        <path d="M148 83V93M143 88H153" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
      </svg>

      <div className="flex flex-col">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl md:text-2xl font-extrabold tracking-tight text-white">
            Rad<span className="text-sky-400">Teaching</span>
          </span>
        </div>
        <div className="text-[10px] font-bold tracking-[0.2em] text-slate-300 uppercase">
          RADMANAGEMENT <span className="text-sky-400">LLC</span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// CLINICAL SITES, RADIOLOGY EXAMS & BLS/ACLS CERTIFICATIONS DATA
// ============================================================================
const CLINICAL_SITES = [
  { id: 'SITE-01', name: 'Memorial Regional Medical Center (Main)', type: 'Level I Trauma / Hospital' },
  { id: 'SITE-02', name: 'Westside Outpatient Imaging Center', type: 'Outpatient Clinic' },
  { id: 'SITE-03', name: 'St. Jude Surgical & Orthopedic Pavilion', type: 'OR / Fluoroscopy' },
  { id: 'SITE-04', name: "Children's Specialty Diagnostic Center", type: 'Pediatric Hospital' },
];

// Separated Certifications & Patient Care Requirements (BLS/ACLS & Vital Signs)
const PATIENT_CARE_CERTS = [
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

// Radiology Imaging Exams Catalog (Categorized by Anatomical Region)
const RADIOLOGY_EXAMS = [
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

const ANATOMICAL_REGIONS = [
  'ALL',
  'Chest & Thorax',
  'Upper Extremity',
  'Lower Extremity',
  'Head',
  'Spine & Pelvis',
  'Abdomen',
  'Fluoroscopy Studies',
  'Mobile & Surgical',
  'Pediatric & Geriatric'
];

const DEMO_USERS = {
  student: {
    id: 'STU-2027-04',
    name: 'Maya Lin, RT(S)',
    email: 'maya.lin@radteaching.edu',
    role: 'Student',
    cohort: 'Class of 2027 - Cohort A',
    assignedProctorId: 'PRC-109',
    assignedSite: 'Memorial Regional Medical Center (Main)'
  },
  proctor: {
    id: 'PRC-109',
    name: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    email: 'm.vance@radmanagement.com',
    role: 'Proctor',
    title: 'Lead Clinical Preceptor',
    assignedStudentIds: ['STU-2027-04'],
    assignedSite: 'Memorial Regional Medical Center (Main)'
  },
  admin: {
    id: 'ADM-001',
    name: 'Dr. Elena Rostova, M.Ed., R.T.(R)',
    email: 'director@radmanagement.com',
    role: 'Admin',
    title: 'Radiography Program Director'
  }
};

const INITIAL_CERT_RECORDS = [
  {
    id: 'CRT-501',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    certId: 'CERT-01',
    certName: 'BLS (Basic Life Support) Certification',
    credentialNumber: 'AHA-BLS-9948210',
    issueDate: '2026-08-15',
    expirationDate: '2028-08-31',
    siteName: 'Memorial Regional Medical Center (Main)',
    status: 'Verified',
    verifiedBy: 'Marcus Vance, BSRS, R.T.(R)(CT)'
  }
];

const INITIAL_LOGS = [
  {
    id: 'LOG-1001',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    assignedProctorId: 'PRC-109',
    procedureId: 'IMG-01',
    procedureName: 'Chest Routine (PA & Lateral)',
    region: 'Chest & Thorax',
    reqType: 'Mandatory',
    siteId: 'SITE-01',
    siteName: 'Memorial Regional Medical Center (Main)',
    datePerformed: '2026-11-18',
    patientRef: 'PT-8841',
    mode: 'Live Patient',
    viewsTaken: 'PA Upright, Left Lateral Upright',
    technique: { kVp: '115', mAs: '4.2', sid: '72"', grid: '10:1 Grid / AEC Center' },
    studentNotes: 'Proper collimation to 14x17, suspended full inspiration (10 posterior ribs). Shielding verified.',
    studentAttested: true,
    studentAttestTime: '2026-11-18 14:22 EST',
    status: 'Verified',
    proctorId: 'PRC-109',
    proctorName: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    competencyLevel: '4 - Independent & Consistent',
    proctorNotes: 'Demonstrated strong patient communication, accurate CR centering at T7, and thorough image critique.',
    proctorAttested: true,
    proctorAttestTime: '2026-11-18 16:05 EST',
    adminNotes: 'Verified for clinical compliance.',
    isNewNotification: false
  },
  {
    id: 'LOG-1002',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    assignedProctorId: 'PRC-109',
    procedureId: 'IMG-34',
    procedureName: 'Surgical C-Arm Procedure (Sterile Field)',
    region: 'Mobile & Surgical',
    reqType: 'Mandatory',
    siteId: 'SITE-03',
    siteName: 'St. Jude Surgical & Orthopedic Pavilion',
    datePerformed: '2026-11-24',
    patientRef: 'PT-9102',
    mode: 'Live Patient',
    viewsTaken: 'AP Hip, Frog-Leg Lateral ORIF',
    technique: { kVp: '82', mAs: '3.1 (Auto)', sid: '39"', grid: 'C-Arm II' },
    studentNotes: 'Maintained strict sterile field awareness while maneuvering C-arm into lateral projection. Low dose pulsed fluoro utilized.',
    studentAttested: true,
    studentAttestTime: '2026-11-24 11:40 EST',
    status: 'Verified',
    proctorId: 'PRC-109',
    proctorName: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    competencyLevel: '4 - Independent & Consistent',
    proctorNotes: 'Excellent sterile drape clearance and responsive adjustments to surgeon directives.',
    proctorAttested: true,
    proctorAttestTime: '2026-11-24 13:15 EST',
    adminNotes: '',
    isNewNotification: false
  },
  {
    id: 'LOG-1003',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    assignedProctorId: 'PRC-109',
    procedureId: 'IMG-15',
    procedureName: 'Skull',
    region: 'Head',
    reqType: 'Elective',
    siteId: 'SITE-02',
    siteName: 'Westside Outpatient Imaging Center',
    datePerformed: '2026-11-29',
    patientRef: 'SIM-LIVE-01',
    mode: 'Simulated',
    viewsTaken: 'PA Axial (Caldwell 15° caudad), AP Axial (Towne 30° caudad), Lateral',
    technique: { kVp: '78', mAs: '18', sid: '40"', grid: 'Bucky Grid / Manual' },
    studentNotes: 'Simulated on live volunteer without beam activation. Evaluated baseline cranial radiographs.',
    studentAttested: true,
    studentAttestTime: '2026-11-29 10:12 EST',
    status: 'Verified',
    proctorId: 'PRC-109',
    proctorName: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    competencyLevel: '3 - Competent with Minor Prompting',
    proctorNotes: 'Verified OML/IOML positioning landmarks accurately. Reviewed cranial anatomy on reference PACS images.',
    proctorAttested: true,
    proctorAttestTime: '2026-11-29 10:45 EST',
    adminNotes: 'Counts toward 1 required Head elective and 1/10 simulation cap.',
    isNewNotification: false
  },
  {
    id: 'LOG-1004',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    assignedProctorId: 'PRC-109',
    procedureId: 'IMG-19',
    procedureName: 'Cervical Spine',
    region: 'Spine & Pelvis',
    reqType: 'Mandatory',
    siteId: 'SITE-01',
    siteName: 'Memorial Regional Medical Center (Main)',
    datePerformed: '2026-12-05',
    patientRef: 'PT-9488',
    mode: 'Live Patient',
    viewsTaken: 'AP Axial (15° cephalad), AP Open-Mouth Odontoid, Lateral Upright (72" SID), RPO/LPO Obliques',
    technique: { kVp: '75', mAs: '12', sid: '72" / 40"', grid: 'Wall Bucky / Manual' },
    studentNotes: 'Cleared C7-T1 junction on lateral projection using gentle shoulder depression. Collimated tightly to soft tissue.',
    studentAttested: true,
    studentAttestTime: '2026-12-05 15:30 EST',
    status: 'Pending Proctor',
    proctorId: '',
    proctorName: '',
    competencyLevel: '',
    proctorNotes: '',
    proctorAttested: false,
    proctorAttestTime: '',
    adminNotes: '',
    isNewNotification: true
  },
  {
    id: 'LOG-1005',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    assignedProctorId: 'PRC-109',
    procedureId: 'IMG-29',
    procedureName: 'Upper GI Series (Single or Double Contrast)',
    region: 'Fluoroscopy Studies',
    reqType: 'Elective',
    siteId: 'SITE-01',
    siteName: 'Memorial Regional Medical Center (Main)',
    datePerformed: '2026-12-06',
    patientRef: 'PT-9512',
    mode: 'Live Patient',
    viewsTaken: 'RAO Esophagus/Stomach, PA Stomach, Right Lateral Retrogastric, LPO Duodenal Bulb',
    technique: { kVp: '110', mAs: '16', sid: '40"', grid: 'Fluoro Tower / AEC' },
    studentNotes: 'Prepared high-density barium and effervescent crystals. Captured overhead follow-up films post-fluoroscopy.',
    studentAttested: true,
    studentAttestTime: '2026-12-06 08:40 EST',
    status: 'Pending Proctor',
    proctorId: '',
    proctorName: '',
    competencyLevel: '',
    proctorNotes: '',
    proctorAttested: false,
    proctorAttestTime: '',
    adminNotes: '',
    isNewNotification: true
  }
];

const INITIAL_STUDENT_ASSESSMENTS = [
  {
    id: 'ASM-01',
    studentId: 'STU-2027-04',
    studentName: 'Maya Lin, RT(S)',
    authorRole: 'Proctor',
    authorName: 'Marcus Vance, BSRS, R.T.(R)(CT)',
    date: '2026-11-30',
    rating: 'Exceeds Expectations (4.6 / 5.0)',
    summary: 'Strong clinical initiative in trauma and surgical suites. Consistently verifies two patient identifiers and applies ALARA shielding without reminders. Needs 2 Fluoroscopy competencies scheduled before mid-term.'
  }
];

const INITIAL_AUDIT_LOG = [
  {
    id: 'AUD-901',
    timestamp: '2026-11-18 14:22:10 EST',
    actor: 'Maya Lin (Student)',
    role: 'Student',
    action: 'COMPETENCY_SUBMITTED',
    target: 'LOG-1001 (Chest Routine)',
    details: 'Logged views [PA, Left Lat], Technique [115 kVp, 4.2 mAs] at Memorial Regional. Student Attestation SIGNED.'
  },
  {
    id: 'AUD-902',
    timestamp: '2026-11-18 16:05:44 EST',
    actor: 'Marcus Vance (Proctor)',
    role: 'Proctor',
    action: 'PROCTOR_VERIFICATION_SIGNED',
    target: 'LOG-1001 (Chest Routine)',
    details: 'Rated Level 4 (Independent). Physical co-presence & direct observation attested. Record LOCKED.'
  },
  {
    id: 'AUD-903',
    timestamp: '2026-11-29 10:45:19 EST',
    actor: 'Marcus Vance (Proctor)',
    role: 'Proctor',
    action: 'SIMULATION_VERIFIED',
    target: 'LOG-1003 (Skull - Head Elective)',
    details: 'Verified live-human simulation (no beam activation). Simulation counter incremented (1/10).'
  },
  {
    id: 'AUD-904',
    timestamp: '2026-12-06 08:40:02 EST',
    actor: 'Maya Lin (Student)',
    role: 'Student',
    action: 'COMPETENCY_SUBMITTED',
    target: 'LOG-1005 (Upper GI Series)',
    details: 'Logged Fluoroscopy elective at Memorial Regional. Notification dispatched to Proctor PRC-109.'
  }
];

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Authentication & Navigation State
  const [currentUser, setCurrentUser] = useState(null);
  const [loginRoleTab, setLoginRoleTab] = useState('student');
  const [emailInput, setEmailInput] = useState('maya.lin@radteaching.edu');
  const [passwordInput, setPasswordInput] = useState('••••••••••••');
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core Application State
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [certRecords, setCertRecords] = useState(INITIAL_CERT_RECORDS);
  const [assessments, setAssessments] = useState(INITIAL_STUDENT_ASSESSMENTS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOG);
  const [toastMessage, setToastMessage] = useState(null);

  // Student Radiology Exam Search, Region Filter & Form State
  const [examSearchQuery, setExamSearchQuery] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState('ALL');
  const [selectedProcId, setSelectedProcId] = useState('IMG-06');
  const [selectedSiteId, setSelectedSiteId] = useState('SITE-01');
  const [datePerformed, setDatePerformed] = useState('2026-12-06');
  const [patientRef, setPatientRef] = useState('PT-9540');
  const [execMode, setExecMode] = useState('Live Patient');
  const [viewsTaken, setViewsTaken] = useState('PA, PA Oblique (45° Lateral Rotation), Lateral');
  const [kvp, setKvp] = useState('60');
  const [mas, setMas] = useState('3.2');
  const [sid, setSid] = useState('40"');
  const [gridMode, setGridMode] = useState('Tabletop / Non-Grid');
  const [studentNotes, setStudentNotes] = useState('');
  const [studentAttestChecked, setStudentAttestChecked] = useState(false);

  // Student BLS/ACLS & Patient Care Cert Form State
  const [selectedCertId, setSelectedCertId] = useState('CERT-02');
  const [certCredentialNum, setCertCredentialNum] = useState('AHA-ACLS-773190');
  const [certIssueDate, setCertIssueDate] = useState('2026-12-01');
  const [certExpDate, setCertExpDate] = useState('2028-12-01');
  const [certSiteId, setCertSiteId] = useState('SITE-01');

  // Proctor Modal / Review State (Supports Approve OR Reject & Send Back)
  const [reviewingLog, setReviewingLog] = useState(null);
  const [proctorDecision, setProctorDecision] = useState('approve'); // 'approve' | 'reject'
  const [proctorRating, setProctorRating] = useState('4 - Independent & Consistent');
  const [proctorNotes, setProctorNotes] = useState('');
  const [proctorAttestChecked, setProctorAttestChecked] = useState(false);

  // Overall Assessment Form State (Proctor & Admin)
  const [overallRating, setOverallRating] = useState('Exceeds Expectations (4.5 / 5.0)');
  const [overallSummary, setOverallSummary] = useState('');

  // Admin Filter & Note State
  const [adminSearch, setAdminSearch] = useState('');
  const [adminSiteFilter, setAdminSiteFilter] = useState('ALL');
  const [adminNoteDrafts, setAdminNoteDrafts] = useState({});

  const triggerToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  const appendAudit = (actor, role, action, target, details) => {
    const now = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }) + ' EST';
    setAuditLogs((prev) => [
      {
        id: `AUD-${900 + prev.length + 1}`,
        timestamp: now,
        actor,
        role,
        action,
        target,
        details
      },
      ...prev
    ]);
  };

  // Switch Login Role Helper
  const handleSelectLoginRole = (roleKey) => {
    setLoginRoleTab(roleKey);
    setEmailInput(DEMO_USERS[roleKey].email);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const user = DEMO_USERS[loginRoleTab];
    setCurrentUser(user);
    setActiveTab('dashboard');
    appendAudit(`${user.name}`, user.role, 'USER_SESSION_LOGIN', `${user.role} Portal`, 'Authenticated via RadTeaching SSO.');
  };

  const handleLogout = () => {
    if (currentUser) {
      appendAudit(currentUser.name, currentUser.role, 'USER_SESSION_LOGOUT', `${currentUser.role} Portal`, 'Session terminated.');
    }
    setCurrentUser(null);
    setReviewingLog(null);
  };

  // Filtered Radiology Exams for Student Search + Anatomical Region
  const filteredRadiologyExams = useMemo(() => {
    return RADIOLOGY_EXAMS.filter((exam) => {
      const matchesRegion = selectedRegionFilter === 'ALL' || exam.region === selectedRegionFilter;
      const matchesQuery =
        exam.name.toLowerCase().includes(examSearchQuery.toLowerCase()) ||
        exam.region.toLowerCase().includes(examSearchQuery.toLowerCase());
      return matchesRegion && matchesQuery;
    });
  }, [examSearchQuery, selectedRegionFilter]);

  // Computed Clinical Compliance Metrics for Student
  const studentStats = useMemo(() => {
    const verified = logs.filter((l) => l.status === 'Verified');
    const allSubmitted = logs;

    const mandatoryImgCount = verified.filter((l) => l.reqType === 'Mandatory').length;
    const electiveImgCount = verified.filter((l) => l.reqType === 'Elective').length;
    const headElectives = verified.filter((l) => l.region === 'Head').length;
    const verifiedFluoro = verified.filter((l) => l.region === 'Fluoroscopy Studies').length;
    const simCount = allSubmitted.filter((l) => l.mode === 'Simulated').length;
    const rejectedCount = logs.filter((l) => l.status === 'Rejected').length;

    return {
      verifiedCount: verified.length,
      pendingCount: logs.filter((l) => l.status === 'Pending Proctor').length,
      rejectedCount,
      mandatoryImgCount,
      certCount: certRecords.length,
      electiveImgCount,
      headElectives,
      verifiedFluoro,
      simCount
    };
  }, [logs, certRecords]);

  // Site Analytics Matrix
  const siteAnalytics = useMemo(() => {
    return CLINICAL_SITES.map((site) => {
      const siteLogs = logs.filter((l) => l.siteId === site.id);
      const procedures = siteLogs.map((l) => l.procedureName);
      return {
        ...site,
        totalExams: siteLogs.length,
        verifiedExams: siteLogs.filter((l) => l.status === 'Verified').length,
        pendingExams: siteLogs.filter((l) => l.status === 'Pending Proctor').length,
        procedures
      };
    });
  }, [logs]);

  // Submit New Student Radiology Competency
  const handleStudentSubmit = (e) => {
    e.preventDefault();
    const proc = RADIOLOGY_EXAMS.find((p) => p.id === selectedProcId);
    const site = CLINICAL_SITES.find((s) => s.id === selectedSiteId);

    if (!proc || !site) {
      triggerToast('Please select a valid radiology exam and clinical site.', 'error');
      return;
    }

    if (execMode === 'Simulated' && !proc.simEligible) {
      triggerToast(`Compliance Block: "${proc.name}" is NOT eligible for simulation.`, 'error');
      return;
    }
    if (execMode === 'Simulated' && studentStats.simCount >= 10) {
      triggerToast('Compliance Block: Maximum of 10 imaging simulations reached.', 'error');
      return;
    }

    const samePatientSameDay = logs.filter(
      (l) => l.patientRef.trim().toUpperCase() === patientRef.trim().toUpperCase() && l.datePerformed === datePerformed
    );
    if (samePatientSameDay.length >= 3) {
      triggerToast('Compliance Violation: Candidate cannot perform >3 competencies per day on the same patient.', 'error');
      return;
    }

    if (!studentAttestChecked) {
      triggerToast('You must sign the Student Truthfulness & In-Person Attestation before submitting.', 'error');
      return;
    }

    const newLog = {
      id: `LOG-${1000 + logs.length + 1}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      assignedProctorId: currentUser.assignedProctorId || 'PRC-109',
      procedureId: proc.id,
      procedureName: proc.name,
      region: proc.region,
      reqType: proc.type,
      siteId: site.id,
      siteName: site.name,
      datePerformed,
      patientRef,
      mode: execMode,
      viewsTaken,
      technique: { kVp: kvp, mAs: mas, sid, grid: gridMode },
      studentNotes,
      studentAttested: true,
      studentAttestTime: new Date().toLocaleString() + ' EST',
      status: 'Pending Proctor',
      proctorId: '',
      proctorName: '',
      competencyLevel: '',
      proctorNotes: '',
      proctorAttested: false,
      proctorAttestTime: '',
      adminNotes: '',
      isNewNotification: true
    };

    setLogs([newLog, ...logs]);
    appendAudit(
      currentUser.name,
      'Student',
      'COMPETENCY_LOGGED',
      `${newLog.id} (${proc.name})`,
      `Site: ${site.name} | Region: ${proc.region} | Mode: ${execMode} | Views: ${viewsTaken} | Tech: ${kvp}kVp/${mas}mAs | Notification dispatched to assigned Proctor.`
    );

    setStudentAttestChecked(false);
    setStudentNotes('');
    setActiveTab('dashboard');
    triggerToast(`Exam "${proc.name}" submitted! In-app notification sent to your assigned Proctor.`);
  };

  // Submit BLS/ACLS or Patient Care Certification
  const handleCertSubmit = (e) => {
    e.preventDefault();
    const certItem = PATIENT_CARE_CERTS.find((c) => c.id === selectedCertId);
    const siteItem = CLINICAL_SITES.find((s) => s.id === certSiteId);
    if (!certItem || !siteItem) return;

    const newCert = {
      id: `CRT-${500 + certRecords.length + 1}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      certId: certItem.id,
      certName: certItem.name,
      credentialNumber: certCredentialNum || 'Clinical Sign-off',
      issueDate: certIssueDate,
      expirationDate: certExpDate || 'N/A',
      siteName: siteItem.name,
      status: 'Pending Verification',
      verifiedBy: 'Awaiting Proctor'
    };

    setCertRecords([newCert, ...certRecords]);
    appendAudit(
      currentUser.name,
      'Student',
      'CERTIFICATION_LOGGED',
      `${newCert.id} (${certItem.name})`,
      `Credential: ${newCert.credentialNumber} | Site: ${siteItem.name}`
    );
    triggerToast(`${certItem.name} recorded under Certifications & Patient Care.`);
  };

  // Student Resubmit a Rejected Competency
  const handleResubmitRejected = (logId) => {
    setLogs((prev) =>
      prev.map((l) =>
        l.id === logId
          ? {
              ...l,
              status: 'Pending Proctor',
              isNewNotification: true,
              studentAttestTime: new Date().toLocaleString() + ' EST'
            }
          : l
      )
    );
    appendAudit(
      currentUser.name,
      'Student',
      'COMPETENCY_RESUBMITTED',
      logId,
      'Student revised and resubmitted rejected competency to Proctor queue.'
    );
    triggerToast(`Competency ${logId} resubmitted to your Proctor for review.`);
  };

  // Proctor Verification Sign-off OR Rejection
  const handleProctorDecisionSubmit = (e) => {
    e.preventDefault();
    if (!reviewingLog) return;

    if (proctorDecision === 'reject') {
      if (!proctorNotes.trim()) {
        triggerToast('Please provide clear remediation/rejection feedback for the student.', 'error');
        return;
      }

      const updatedLogs = logs.map((item) => {
        if (item.id === reviewingLog.id) {
          return {
            ...item,
            status: 'Rejected',
            proctorId: currentUser.id,
            proctorName: currentUser.name,
            competencyLevel: 'Returned for Revision / Repeat',
            proctorNotes: proctorNotes,
            proctorAttested: false,
            proctorAttestTime: new Date().toLocaleString() + ' EST',
            isNewNotification: false
          };
        }
        return item;
      });

      setLogs(updatedLogs);
      appendAudit(
        currentUser.name,
        'Proctor',
        'COMPETENCY_REJECTED_RETURNED',
        `${reviewingLog.id} (${reviewingLog.procedureName})`,
        `Rejected & sent back to ${reviewingLog.studentName}. Reason: "${proctorNotes}"`
      );

      setReviewingLog(null);
      setProctorNotes('');
      setProctorAttestChecked(false);
      triggerToast(`Competency ${reviewingLog.id} rejected and sent back to ${reviewingLog.studentName}.`, 'error');
      return;
    }

    // Approve Path
    if (!proctorAttestChecked) {
      triggerToast('Proctor Attestation confirming direct physical observation is required.', 'error');
      return;
    }

    const updatedLogs = logs.map((item) => {
      if (item.id === reviewingLog.id) {
        return {
          ...item,
          status: 'Verified',
          proctorId: currentUser.id,
          proctorName: currentUser.name,
          competencyLevel: proctorRating,
          proctorNotes: proctorNotes || 'Performed independently and effectively per clinical standards.',
          proctorAttested: true,
          proctorAttestTime: new Date().toLocaleString() + ' EST',
          isNewNotification: false
        };
      }
      return item;
    });

    setLogs(updatedLogs);
    appendAudit(
      currentUser.name,
      'Proctor',
      'PROCTOR_ATTESTATION_VERIFIED',
      `${reviewingLog.id} (${reviewingLog.procedureName})`,
      `Competency Level: ${proctorRating} | Physical observation attested. Record LOCKED.`
    );

    setReviewingLog(null);
    setProctorNotes('');
    setProctorAttestChecked(false);
    triggerToast(`Verified & locked ${reviewingLog.id} (${reviewingLog.procedureName}).`);
  };

  // Dismiss Proctor In-App Notification Badge
  const handleAcknowledgeNotifications = () => {
    setLogs((prev) => prev.map((l) => ({ ...l, isNewNotification: false })));
  };

  // Add Overall Student Assessment (Proctor or Admin)
  const handleAddOverallAssessment = (e) => {
    e.preventDefault();
    if (!overallSummary.trim()) return;
    const newAsm = {
      id: `ASM-0${assessments.length + 1}`,
      studentId: 'STU-2027-04',
      studentName: 'Maya Lin, RT(S)',
      authorRole: currentUser.role,
      authorName: currentUser.name,
      date: '2026-12-06',
      rating: overallRating,
      summary: overallSummary
    };
    setAssessments([newAsm, ...assessments]);
    appendAudit(
      currentUser.name,
      currentUser.role,
      'OVERALL_ASSESSMENT_ADDED',
      'Maya Lin (STU-2027-04)',
      `Rating: ${overallRating} — "${overallSummary.slice(0, 60)}..."`
    );
    setOverallSummary('');
    triggerToast('Overall clinical evaluation saved to student record.');
  };

  // Admin Save Review Note on Specific Competency
  const handleSaveAdminNote = (logId) => {
    const note = adminNoteDrafts[logId];
    if (!note) return;
    setLogs((prev) =>
      prev.map((l) => (l.id === logId ? { ...l, adminNotes: note } : l))
    );
    appendAudit(
      currentUser.name,
      'Admin',
      'ADMIN_REVIEW_NOTE_ADDED',
      logId,
      `Admin Note: "${note}"`
    );
    triggerToast(`Administrative review note saved on ${logId}.`);
  };

  // CSV Export Function
  const handleExportCSV = () => {
    const headers = [
      'Log ID',
      'Student',
      'Procedure',
      'Anatomical Region',
      'Requirement Type',
      'Clinical Site',
      'Date',
      'Mode',
      'Views Taken',
      'kVp',
      'mAs',
      'Status',
      'Competency Level',
      'Proctor',
      'Student Attested',
      'Proctor Attested'
    ];
    const rows = logs.map((l) => [
      l.id,
      `"${l.studentName}"`,
      `"${l.procedureName}"`,
      `"${l.region}"`,
      l.reqType,
      `"${l.siteName}"`,
      l.datePerformed,
      l.mode,
      `"${l.viewsTaken}"`,
      l.technique.kVp,
      l.technique.mAs,
      l.status,
      `"${l.competencyLevel}"`,
      `"${l.proctorName}"`,
      l.studentAttested ? 'YES' : 'NO',
      l.proctorAttested ? 'YES' : 'NO'
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RadTeaching_ClinicalCompetency_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    appendAudit(
      currentUser.name,
      currentUser.role,
      'DATA_EXPORT_CSV',
      'All Competency Records',
      `Exported ${logs.length} clinical competency records to CSV.`
    );
    triggerToast('Clinical Competency & Audit CSV exported.');
  };

  // ==========================================================================
  // RENDER: LOGIN PORTAL (SEPARATE STUDENT / PROCTOR / ADMIN LOGINS)
  // ==========================================================================
  if (!currentUser) {
    return (
      <div
        className="min-h-screen flex flex-col justify-between text-slate-100 relative overflow-hidden"
        style={{
          backgroundColor: '#041434',
          backgroundImage:
            'radial-gradient(circle at 50% 25%, rgba(14, 165, 233, 0.18), transparent 60%), linear-gradient(to right, rgba(56, 189, 248, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.05) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 36px 36px, 36px 36px'
        }}
      >
        {/* Top Brand Bar */}
        <header className="w-full px-6 py-5 border-b border-sky-500/20 bg-[#041434]/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
          <RadManagementLogo size="md" />
          <div className="flex items-center gap-2 text-xs text-sky-300 bg-sky-950/70 border border-sky-400/30 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>Clinical Competency Compliance & Verification Engine</span>
          </div>
        </header>

        {/* Center Auth Card */}
        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-lg rounded-2xl bg-[#071c46]/90 border border-sky-400/30 shadow-[0_0_50px_rgba(2,132,199,0.25)] backdrop-blur-xl p-6 sm:p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center mb-3">
                <RadManagementLogo size="lg" />
              </div>
              <h1 className="text-xl font-bold text-white mt-2">
                Clinical Competency & Verification Portal
              </h1>
              <p className="text-sm text-slate-300 mt-1">
                Select your role portal below to launch the interactive demo environment.
              </p>
            </div>

            {/* 3-Role Switcher Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-[#041434] border border-sky-500/25 mb-6">
              {[
                { key: 'student', label: 'Student', icon: Stethoscope },
                { key: 'proctor', label: 'Proctor / Lead', icon: UserCheck },
                { key: 'admin', label: 'Program Admin', icon: ShieldCheck }
              ].map((item) => {
                const Icon = item.icon;
                const active = loginRoleTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectLoginRole(item.key)}
                    className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-[0_0_15px_rgba(56,189,248,0.4)]'
                        : 'text-slate-400 hover:text-white hover:bg-sky-950/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1.5">
                  Institutional Email ({DEMO_USERS[loginRoleTab].role})
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1.5">
                  Security PIN / Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="p-3 rounded-xl bg-sky-950/60 border border-sky-400/20 text-xs text-slate-300 flex items-center justify-between">
                <span>
                  Demo Identity: <strong className="text-white">{DEMO_USERS[loginRoleTab].name}</strong>
                </span>
                <span className="text-sky-400 font-mono">{DEMO_USERS[loginRoleTab].id}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-300 hover:to-blue-500 text-[#041434] font-extrabold text-sm tracking-wide shadow-[0_0_25px_rgba(56,189,248,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Enter {DEMO_USERS[loginRoleTab].role} Portal</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </main>

        <footer className="py-4 px-6 text-center text-xs text-slate-400 border-t border-sky-500/15">
          © 2026 RADMANAGEMENT LLC • RadTeaching Clinical Education Suite
        </footer>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: AUTHENTICATED 3-PART WORKSPACE
  // ==========================================================================
  const assignedPendingLogs = logs.filter(
    (l) => l.status === 'Pending Proctor' && (l.assignedProctorId === currentUser.id || currentUser.role !== 'Proctor')
  );
  const unreadProctorNotifications = assignedPendingLogs.filter((l) => l.isNewNotification);

  const filteredAdminLogs = logs.filter((l) => {
    const matchesSite = adminSiteFilter === 'ALL' || l.siteId === adminSiteFilter;
    const matchesSearch =
      l.procedureName.toLowerCase().includes(adminSearch.toLowerCase()) ||
      l.siteName.toLowerCase().includes(adminSearch.toLowerCase()) ||
      l.region.toLowerCase().includes(adminSearch.toLowerCase());
    return matchesSite && matchesSearch;
  });

  return (
    <div
      className="min-h-screen flex flex-col text-slate-100"
      style={{
        backgroundColor: '#041434',
        backgroundImage:
          'linear-gradient(to right, rgba(56, 189, 248, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.04) 1px, transparent 1px)',
        backgroundSize: '32px 32px'
      }}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-3 text-sm font-medium backdrop-blur-md transition-all ${
            toastMessage.type === 'error'
              ? 'bg-rose-950/95 border-rose-500 text-rose-100'
              : 'bg-[#072154]/95 border-sky-400 text-sky-100 shadow-[0_0_25px_rgba(56,189,248,0.4)]'
          }`}
        >
          {toastMessage.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0" />
          )}
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#041434]/95 border-b border-sky-500/25 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <RadManagementLogo size="md" />

          {/* Quick Role Switcher for Demo Walkthroughs */}
          <div className="flex items-center gap-2 bg-[#071c46] p-1 rounded-xl border border-sky-500/25">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 px-2 hidden md:inline">
              Demo Role:
            </span>
            {(['student', 'proctor', 'admin']).map((rKey) => {
              const u = DEMO_USERS[rKey];
              const isCurrent = currentUser.role === u.role;
              return (
                <button
                  key={rKey}
                  onClick={() => {
                    setCurrentUser(u);
                    setActiveTab('dashboard');
                    setReviewingLog(null);
                  }}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-sky-400 text-[#041434] shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {u.role}
                  {rKey === 'proctor' && unreadProctorNotifications.length > 0 && (
                    <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                      {unreadProctorNotifications.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Current User Profile & Sign Out */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-white">{currentUser.name}</div>
              <div className="text-xs text-sky-400">{currentUser.role} Portal • {currentUser.id}</div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-sky-950/70 hover:bg-rose-950/70 border border-sky-500/30 hover:border-rose-500/50 text-slate-300 hover:text-rose-200 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ================================================================== */}
        {/* PART 1: STUDENT PORTAL                                             */}
        {/* ================================================================== */}
        {currentUser.role === 'Student' && (
          <>
            {/* Student Sub-Navigation (Audit Trail removed per instructions) */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-500/20 pb-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'dashboard', label: 'Radiology Exam Progress', icon: Activity },
                  { id: 'submit', label: 'Log Radiology Exam', icon: Plus },
                  { id: 'certifications', label: 'BLS / ACLS & Patient Care Certs', icon: HeartPulse },
                  { id: 'evaluations', label: 'Submitted Assessments', icon: Award }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                          : 'bg-[#071c46]/60 text-slate-400 hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="text-xs text-slate-300 bg-[#071c46] px-3 py-2 rounded-xl border border-sky-500/20">
                Primary Site: <span className="text-sky-400 font-semibold">{currentUser.assignedSite}</span>
              </div>
            </div>

            {/* TAB: STUDENT DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Rejected Competency Alert Banner for Student */}
                {studentStats.rejectedCount > 0 && (
                  <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/50 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-white">
                          Action Required: {studentStats.rejectedCount} Competency Returned by Proctor
                        </div>
                        <p className="text-xs text-rose-200">
                          Review your Proctor's feedback in the table below and resubmit once corrected.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Requirement Quota Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-[#071c46]/90 border border-sky-400/25 shadow-lg">
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-300 uppercase">
                      <span>Mandatory Imaging</span>
                      <ClipboardList className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">{studentStats.mandatoryImgCount}</span>
                      <span className="text-sm text-slate-400">/ 35 Required</span>
                    </div>
                    <div className="w-full h-2 bg-[#041434] rounded-full mt-3 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-400 to-blue-500"
                        style={{ width: `${Math.min(100, (studentStats.mandatoryImgCount / 35) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#071c46]/90 border border-sky-400/25 shadow-lg">
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-300 uppercase">
                      <span>Elective Imaging</span>
                      <Sparkles className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">{studentStats.electiveImgCount}</span>
                      <span className="text-sm text-slate-400">/ 17 Required</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Head: {studentStats.headElectives}/1
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Fluoro: {studentStats.verifiedFluoro}/2
                      </span>
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('certifications')}
                    className="p-5 rounded-2xl bg-[#071c46]/90 border border-sky-400/25 hover:border-sky-400/60 shadow-lg cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-300 uppercase">
                      <span>BLS/ACLS & Patient Care</span>
                      <HeartPulse className="w-4 h-4 text-rose-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">{studentStats.certCount}</span>
                      <span className="text-sm text-slate-400">/ 8 Logged</span>
                    </div>
                    <p className="text-xs text-sky-400 mt-2">Click to manage BLS/ACLS certs →</p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#071c46]/90 border border-sky-400/25 shadow-lg">
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-300 uppercase">
                      <span>Simulation Cap</span>
                      <Sliders className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">{studentStats.simCount}</span>
                      <span className="text-sm text-slate-400">/ 10 Max Allowed</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Live-Human Simulation Limit</p>
                  </div>
                </div>

                {/* Student Competency Log Table */}
                <div className="rounded-2xl bg-[#071c46]/90 border border-sky-500/25 overflow-hidden">
                  <div className="p-5 border-b border-sky-500/20 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-white">Documented Radiology Exam Competencies</h2>
                      <p className="text-xs text-slate-400">
                        Verified records are locked upon Proctor attestation. Rejected items may be revised and resubmitted.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('submit')}
                      className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#041434] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Document Radiology Exam</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#041434]/80 text-[11px] uppercase tracking-wider text-sky-300 border-b border-sky-500/20">
                          <th className="py-3.5 px-4">Exam & Anatomical Region</th>
                          <th className="py-3.5 px-4">Clinical Site</th>
                          <th className="py-3.5 px-4">Views & Technique</th>
                          <th className="py-3.5 px-4">Mode</th>
                          <th className="py-3.5 px-4">Status & Proctor Feedback</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sky-500/15 text-sm">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-sky-950/30 transition-colors">
                            <td className="py-4 px-4">
                              <div className="font-bold text-white">{log.procedureName}</div>
                              <div className="text-xs text-slate-400">
                                {log.region} • <span className="text-sky-400">{log.reqType}</span> • {log.datePerformed}
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-1.5 text-slate-200 text-xs font-medium">
                                <Building2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                <span>{log.siteName}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <div className="text-xs text-slate-200 font-medium">{log.viewsTaken}</div>
                              <div className="text-[11px] font-mono text-sky-300 mt-0.5">
                                {log.technique.kVp} kVp | {log.technique.mAs} mAs | SID {log.technique.sid}
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                  log.mode === 'Simulated'
                                    ? 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                                    : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                                }`}
                              >
                                {log.mode}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {log.status === 'Verified' && (
                                <div>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    <Lock className="w-3 h-3" /> Verified
                                  </span>
                                  <div className="text-[11px] text-slate-300 mt-1">{log.competencyLevel}</div>
                                </div>
                              )}
                              {log.status === 'Pending Proctor' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                  <Clock className="w-3 h-3" /> Awaiting Proctor
                                </span>
                              )}
                              {log.status === 'Rejected' && (
                                <div className="space-y-1.5">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                    <XCircle className="w-3 h-3" /> Returned / Rejected
                                  </span>
                                  <p className="text-[11px] text-rose-200 max-w-xs">
                                    Proctor Note: "{log.proctorNotes}"
                                  </p>
                                  <button
                                    onClick={() => handleResubmitRejected(log.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/40 text-[11px] font-bold cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" /> Resubmit to Proctor
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: STUDENT SUBMIT NEW RADIOLOGY EXAM (WITH SEARCH + ANATOMICAL REGION FILTER) */}
            {activeTab === 'submit' && (
              <form
                onSubmit={handleStudentSubmit}
                className="max-w-4xl mx-auto rounded-2xl bg-[#071c46]/95 border border-sky-400/30 p-6 sm:p-8 space-y-6 shadow-2xl"
              >
                <div className="border-b border-sky-500/20 pb-4">
                  <h2 className="text-xl font-bold text-white">Document Radiology Imaging Competency</h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Search by exam name or filter by anatomical region. (BLS/ACLS certifications are logged under the dedicated Certifications tab.)
                  </p>
                </div>

                {/* Search & Anatomical Region Filter Bar */}
                <div className="p-4 rounded-xl bg-[#041434] border border-sky-500/25 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                        Search Exam by Typing
                      </label>
                      <div className="relative">
                        <Search className="w-4 h-4 text-sky-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          placeholder="Type exam name (e.g., Wrist, Chest, Cervical, Hip)..."
                          value={examSearchQuery}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExamSearchQuery(val);
                            const firstMatch = RADIOLOGY_EXAMS.find(
                              (ex) =>
                                (selectedRegionFilter === 'ALL' || ex.region === selectedRegionFilter) &&
                                ex.name.toLowerCase().includes(val.toLowerCase())
                            );
                            if (firstMatch) setSelectedProcId(firstMatch.id);
                          }}
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm focus:outline-none focus:border-sky-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                        Filter by Anatomical Region
                      </label>
                      <select
                        value={selectedRegionFilter}
                        onChange={(e) => {
                          const reg = e.target.value;
                          setSelectedRegionFilter(reg);
                          const firstInRegion = RADIOLOGY_EXAMS.find(
                            (ex) =>
                              (reg === 'ALL' || ex.region === reg) &&
                              ex.name.toLowerCase().includes(examSearchQuery.toLowerCase())
                          );
                          if (firstInRegion) setSelectedProcId(firstInRegion.id);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm"
                      >
                        {ANATOMICAL_REGIONS.map((region) => (
                          <option key={region} value={region}>
                            {region === 'ALL' ? 'All Anatomical Regions' : region}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Matching Radiology Exam Selector */}
                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                      Select Radiology Exam ({filteredRadiologyExams.length} matching) *
                    </label>
                    <select
                      value={selectedProcId}
                      onChange={(e) => setSelectedProcId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#071c46] border border-sky-400/50 text-white text-sm font-medium"
                    >
                      {filteredRadiologyExams.length > 0 ? (
                        filteredRadiologyExams.map((p) => (
                          <option key={p.id} value={p.id}>
                            [{p.type}] {p.region} — {p.name} {p.simEligible ? '(Sim Eligible)' : ''}
                          </option>
                        ))
                      ) : (
                        <option value="">No radiology exams match your search/region filter</option>
                      )}
                    </select>
                  </div>
                </div>

                {/* Clinical Site, Date, Mode & Patient Ref */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1.5">
                      Clinical Site Name *
                    </label>
                    <select
                      value={selectedSiteId}
                      onChange={(e) => setSelectedSiteId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm"
                    >
                      {CLINICAL_SITES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.type})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1.5">
                      Date Completed *
                    </label>
                    <input
                      type="date"
                      required
                      value={datePerformed}
                      onChange={(e) => setDatePerformed(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1.5">
                      Execution Mode *
                    </label>
                    <select
                      value={execMode}
                      onChange={(e) => setExecMode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm"
                    >
                      <option value="Live Patient">Live Patient</option>
                      <option value="Simulated">Simulated (Live Human)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1.5">
                      De-ID Patient Ref *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., PT-9540"
                      value={patientRef}
                      onChange={(e) => setPatientRef(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm"
                    />
                  </div>
                </div>

                {/* Views Taken & Radiographic Technique */}
                <div className="p-5 rounded-xl bg-[#041434]/90 border border-sky-500/25 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                    <Sliders className="w-4 h-4" />
                    <span>Projections / Views Taken & Technical Factors</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Views / Projections Acquired *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., PA, Lateral, 45° Internal/External Oblique"
                      value={viewsTaken}
                      onChange={(e) => setViewsTaken(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">kVp *</label>
                      <input
                        type="text"
                        required
                        value={kvp}
                        onChange={(e) => setKvp(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">mAs *</label>
                      <input
                        type="text"
                        required
                        value={mas}
                        onChange={(e) => setMas(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">SID *</label>
                      <input
                        type="text"
                        required
                        value={sid}
                        onChange={(e) => setSid(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Grid / AEC</label>
                      <input
                        type="text"
                        value={gridMode}
                        onChange={(e) => setGridMode(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Positioning, Radiation Protection & Image Critique Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Describe collimation, shielding, SID, and anatomical landmarks evaluated..."
                      value={studentNotes}
                      onChange={(e) => setStudentNotes(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#071c46] border border-sky-500/30 text-white text-sm"
                    />
                  </div>
                </div>

                {/* Student Truthfulness Attestation */}
                <div className="p-4 rounded-xl bg-sky-950/60 border border-sky-400/40">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={studentAttestChecked}
                      onChange={(e) => setStudentAttestChecked(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-sky-400"
                    />
                    <span className="text-xs text-slate-200 leading-relaxed">
                      <strong className="text-sky-300 block mb-0.5">
                        STUDENT TRUTHFULNESS & IN-PERSON ATTESTATION (MANDATORY)
                      </strong>
                      I attest that all clinical information, views taken, and technical factors entered above are truthful and accurate, and that I physically performed this procedure at the selected clinical site under direct in-person observation.
                    </span>
                  </label>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('dashboard')}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 text-[#041434] font-extrabold text-sm shadow-[0_0_20px_rgba(56,189,248,0.4)] cursor-pointer"
                  >
                    Sign Attestation & Notify Proctor
                  </button>
                </div>
              </form>
            )}

            {/* TAB: SEPARATED BLS / ACLS & GENERAL PATIENT CARE CERTIFICATIONS */}
            {activeTab === 'certifications' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleCertSubmit}
                  className="rounded-2xl bg-[#071c46]/95 border border-sky-400/30 p-6 space-y-4 h-fit"
                >
                  <div className="flex items-center gap-2 text-rose-400 font-bold text-base">
                    <HeartPulse className="w-5 h-5" />
                    <span>Log BLS / ACLS or Patient Care Cert</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Separate tracking for Life Support certifications (BLS/ACLS) and mandatory general patient care competencies.
                  </p>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                      Certification / Patient Care Item *
                    </label>
                    <select
                      value={selectedCertId}
                      onChange={(e) => setSelectedCertId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs"
                    >
                      {PATIENT_CARE_CERTS.map((c) => (
                        <option key={c.id} value={c.id}>
                          [{c.category}] {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                      Certification / eCard ID (if BLS/ACLS)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., AHA-BLS-9948210"
                      value={certCredentialNum}
                      onChange={(e) => setCertCredentialNum(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                        Date Completed *
                      </label>
                      <input
                        type="date"
                        required
                        value={certIssueDate}
                        onChange={(e) => setCertIssueDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                        Expiration Date
                      </label>
                      <input
                        type="date"
                        value={certExpDate}
                        onChange={(e) => setCertExpDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                      Clinical Site / Training Facility
                    </label>
                    <select
                      value={certSiteId}
                      onChange={(e) => setCertSiteId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs"
                    >
                      {CLINICAL_SITES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#041434] font-extrabold text-xs cursor-pointer"
                  >
                    Save Certification Record
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-lg font-bold text-white">Active Certifications & Patient Care Records</h2>
                  {certRecords.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-5 rounded-2xl bg-[#071c46]/90 border border-sky-500/25 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-mono text-sky-400">{cert.id} • {cert.credentialNumber}</span>
                        <h3 className="text-base font-bold text-white">{cert.certName}</h3>
                        <p className="text-xs text-slate-300">
                          Facility: {cert.siteName} • Issued: {cert.issueDate} • Expires: {cert.expirationDate}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {cert.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PREVIOUSLY SUBMITTED ASSESSMENTS ONLY */}
            {activeTab === 'evaluations' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Previously Submitted Assessments & Evaluations</h2>
                  <p className="text-xs text-slate-400">
                    Read-only view of overall clinical evaluations submitted by your Proctor and Program Director.
                  </p>
                </div>
                {assessments.map((asm) => (
                  <div key={asm.id} className="p-5 rounded-2xl bg-[#071c46]/90 border border-sky-400/25 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sky-300">{asm.authorName} ({asm.authorRole})</span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                        {asm.rating}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200">{asm.summary}</p>
                    <div className="text-xs text-slate-400">Submitted on {asm.date}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ================================================================== */}
        {/* PART 2: LEAD TECH / PROCTOR PORTAL                                 */}
        {/* ================================================================== */}
        {currentUser.role === 'Proctor' && (
          <div className="space-y-6">
            {/* In-App Proctor Notification Alert for Assigned Students */}
            {unreadProctorNotifications.length > 0 && (
              <div className="p-4 rounded-2xl bg-sky-950/90 border border-sky-400 shadow-[0_0_25px_rgba(56,189,248,0.3)] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-sky-400/20 text-sky-300 mt-0.5">
                    <Bell className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <span>New Competency Notification ({unreadProctorNotifications.length})</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-sky-400 text-[#041434] font-extrabold">
                        ASSIGNED STUDENT
                      </span>
                    </div>
                    <p className="text-xs text-sky-200 mt-0.5">
                      Your assigned student <strong>{unreadProctorNotifications[0].studentName}</strong> completed{' '}
                      <strong>{unreadProctorNotifications[0].procedureName}</strong> at{' '}
                      {unreadProctorNotifications[0].siteName} and requires your review and sign-off.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setReviewingLog(unreadProctorNotifications[0]);
                      setProctorDecision('approve');
                      handleAcknowledgeNotifications();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#041434] font-bold text-xs cursor-pointer"
                  >
                    Review Now
                  </button>
                  <button
                    onClick={handleAcknowledgeNotifications}
                    className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-500/20 pb-4">
              <div>
                <h1 className="text-xl font-bold text-white">Lead Tech & Clinical Proctor Verification</h1>
                <p className="text-xs text-slate-300">
                  Review assigned student views/technique, approve & sign attestations, or reject & return for revision.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-sky-400 text-[#041434]'
                      : 'bg-[#071c46] text-slate-300 border border-sky-500/25'
                  }`}
                >
                  Verification Queue ({assignedPendingLogs.length})
                </button>
                <button
                  onClick={() => setActiveTab('overall')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    activeTab === 'overall'
                      ? 'bg-sky-400 text-[#041434]'
                      : 'bg-[#071c46] text-slate-300 border border-sky-500/25'
                  }`}
                >
                  Overall Student Assessment
                </button>
              </div>
            </div>

            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Pending Student Exams */}
                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                    Assigned Student Queue ({assignedPendingLogs.length})
                  </h2>
                  {assignedPendingLogs.length === 0 && (
                    <div className="p-6 rounded-2xl bg-[#071c46]/60 border border-sky-500/20 text-sm text-slate-300">
                      All assigned student submissions have been reviewed!
                    </div>
                  )}
                  {assignedPendingLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`p-5 rounded-2xl bg-[#071c46]/90 border transition-all ${
                        reviewingLog?.id === log.id
                          ? 'border-sky-400 shadow-[0_0_25px_rgba(56,189,248,0.25)]'
                          : 'border-amber-400/35'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-amber-300">{log.id} • {log.datePerformed}</span>
                            {log.isNewNotification && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/40">
                                New Submission
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-white mt-0.5">{log.procedureName}</h3>
                          <p className="text-xs text-slate-300">
                            Student: <strong className="text-white">{log.studentName}</strong> • Site:{' '}
                            <span className="text-sky-300">{log.siteName}</span>
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setReviewingLog(log);
                            setProctorDecision('approve');
                            setProctorNotes('');
                            setProctorAttestChecked(false);
                          }}
                          className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#041434] font-bold text-xs cursor-pointer"
                        >
                          Review / Sign Off
                        </button>
                      </div>

                      <div className="mt-4 p-3.5 rounded-xl bg-[#041434] border border-sky-500/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 block">Views Documented:</span>
                          <span className="text-white font-medium">{log.viewsTaken}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Technical Factors:</span>
                          <span className="text-sky-300 font-mono">
                            {log.technique.kVp} kVp • {log.technique.mAs} mAs • SID {log.technique.sid} ({log.technique.grid})
                          </span>
                        </div>
                        {log.studentNotes && (
                          <div className="sm:col-span-2 text-slate-300 border-t border-sky-500/15 pt-2">
                            <span className="text-slate-400">Student Note:</span> {log.studentNotes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right Column: Proctor Approve OR Reject & Send Back Drawer */}
                <div className="rounded-2xl bg-[#071c46]/95 border border-sky-400/30 p-5 h-fit sticky top-24">
                  {reviewingLog ? (
                    <form onSubmit={handleProctorDecisionSubmit} className="space-y-4">
                      <div className="border-b border-sky-500/20 pb-3">
                        <span className="text-xs font-bold uppercase text-sky-400">Evaluating Competency</span>
                        <h3 className="text-base font-bold text-white mt-0.5">{reviewingLog.procedureName}</h3>
                        <p className="text-xs text-slate-400">{reviewingLog.studentName} • {reviewingLog.id}</p>
                      </div>

                      {/* Approve vs Reject Toggle */}
                      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#041434] border border-sky-500/25">
                        <button
                          type="button"
                          onClick={() => setProctorDecision('approve')}
                          className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            proctorDecision === 'approve'
                              ? 'bg-emerald-500 text-[#041434]'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Sign</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setProctorDecision('reject')}
                          className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            proctorDecision === 'reject'
                              ? 'bg-rose-500 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject & Return</span>
                        </button>
                      </div>

                      {proctorDecision === 'approve' ? (
                        <>
                          <div>
                            <label className="block text-xs font-bold uppercase text-sky-300 mb-1.5">
                              Level of Competency Rating *
                            </label>
                            <select
                              value={proctorRating}
                              onChange={(e) => setProctorRating(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs font-semibold"
                            >
                              <option value="4 - Independent & Consistent">4 - Independent & Consistent (Pass)</option>
                              <option value="3 - Competent with Minor Prompting">3 - Competent with Minor Prompting (Pass)</option>
                              <option value="2 - Needs Additional Practice">2 - Needs Additional Practice</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase text-sky-300 mb-1.5">
                              Proctor Clinical Review & Critique Notes *
                            </label>
                            <textarea
                              rows={3}
                              required
                              placeholder="Assess positioning accuracy, technique selection, ALARA radiation safety, and patient care..."
                              value={proctorNotes}
                              onChange={(e) => setProctorNotes(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-xs"
                            />
                          </div>

                          <div className="p-3.5 rounded-xl bg-sky-950/70 border border-sky-400/40">
                            <label className="flex items-start gap-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={proctorAttestChecked}
                                onChange={(e) => setProctorAttestChecked(e.target.checked)}
                                className="mt-0.5 w-4 h-4 accent-sky-400"
                              />
                              <span className="text-[11px] text-slate-200 leading-relaxed">
                                <strong className="text-sky-300 block">PROCTOR IN-PERSON ATTESTATION</strong>
                                I attest that I was physically present at {reviewingLog.siteName} and directly observed the candidate perform this procedure independently, consistently, and effectively.
                              </span>
                            </label>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-[#041434] font-extrabold text-xs uppercase tracking-wider shadow-lg cursor-pointer"
                          >
                            Verify & Lock Competency Record
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
                            Rejecting this record will unlock it and send it back to <strong>{reviewingLog.studentName}</strong> with your required remediation notes.
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase text-rose-300 mb-1.5">
                              Reason for Rejection / Required Corrections *
                            </label>
                            <textarea
                              rows={4}
                              required
                              placeholder="Specify missing projections, incorrect technical factors, or positioning errors requiring repeat..."
                              value={proctorNotes}
                              onChange={(e) => setProctorNotes(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-rose-500/40 text-white text-xs"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg cursor-pointer"
                          >
                            Reject & Send Back to Student
                          </button>
                        </>
                      )}
                    </form>
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <UserCheck className="w-10 h-10 text-sky-400 mx-auto opacity-80" />
                      <h3 className="text-sm font-bold text-white">Select a Submission</h3>
                      <p className="text-xs text-slate-400">
                        Click "Review / Sign Off" on any pending student exam to approve and attest, or reject and return it to the student.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'overall' && (
              <div className="max-w-3xl space-y-6">
                <form
                  onSubmit={handleAddOverallAssessment}
                  className="p-6 rounded-2xl bg-[#071c46]/90 border border-sky-400/30 space-y-4"
                >
                  <h2 className="text-lg font-bold text-white">Submit Overall Student Rotation Assessment</h2>
                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                      Overall Clinical Readiness Rating
                    </label>
                    <select
                      value={overallRating}
                      onChange={(e) => setOverallRating(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm"
                    >
                      <option>Exceeds Expectations (4.8 / 5.0)</option>
                      <option>Meets Clinical Standards (4.0 / 5.0)</option>
                      <option>Developing — Requires Targeted Pacing (3.0 / 5.0)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-sky-300 mb-1">
                      Comprehensive Student Assessment Notes
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Summarize overall professionalism, technical adaptability, radiation safety habits, and readiness..."
                      value={overallSummary}
                      onChange={(e) => setOverallSummary(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-white text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-sky-400 text-[#041434] font-bold text-sm cursor-pointer"
                  >
                    Save Overall Assessment
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* PART 3: PROGRAM ADMINISTRATOR PORTAL                               */}
        {/* ================================================================== */}
        {currentUser.role === 'Admin' && (
          <div className="space-y-6">
            {/* Admin Top Action Header & Separate Tabs (Overview vs Audit Trail) */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-500/20 pb-4">
              <div>
                <h1 className="text-xl font-bold text-white">Program Director & Compliance Oversight</h1>
                <p className="text-xs text-slate-300">
                  Monitor cohort pacing alerts, clinical site competency distributions, audit logs, and exports.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                      : 'bg-[#071c46] text-slate-400 hover:text-white'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Analytics & Student Oversight</span>
                </button>
                <button
                  onClick={() => setActiveTab('audit')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    activeTab === 'audit'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/50'
                      : 'bg-[#071c46] text-slate-400 hover:text-white'
                  }`}
                >
                  <History className="w-4 h-4" />
                  <span>System Audit Trail ({auditLogs.length})</span>
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 text-[#041434] font-extrabold text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(56,189,248,0.35)] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* ADMIN TAB 1: ANALYTICS, ALERTS & COMPETENCY REVIEW */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Automated Deficiency & Compliance Alerts Banner */}
                <div className="p-5 rounded-2xl bg-amber-950/40 border border-amber-400/40 space-y-3">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Automated Student Deficiency & Pacing Alerts</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#041434]/90 border border-amber-500/30">
                      <div className="font-bold text-white">Maya Lin (STU-2027-04) — Mandatory Gap</div>
                      <p className="text-slate-300 mt-1">
                        Completed <strong className="text-amber-300">{studentStats.mandatoryImgCount}/35</strong> Mandatory Imaging &{' '}
                        <strong className="text-amber-300">{studentStats.certCount}/8</strong> BLS/ACLS & Patient Care items.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#041434]/90 border border-amber-500/30">
                      <div className="font-bold text-white">Fluoroscopy Elective Sub-Quota Alert</div>
                      <p className="text-slate-300 mt-1">
                        Verified <strong className="text-amber-300">{studentStats.verifiedFluoro}/2</strong> required Fluoroscopy electives (1 Upper GI pending proctor sign-off).
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#041434]/90 border border-sky-500/30">
                      <div className="font-bold text-white">Proctor Queue SLA Notice</div>
                      <p className="text-slate-300 mt-1">
                        <strong className="text-sky-300">{assignedPendingLogs.length}</strong> submitted exam(s) awaiting Lead Tech verification at Memorial Regional.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Clinical Site Analytics & Competency Mapping */}
                <div className="rounded-2xl bg-[#071c46]/90 border border-sky-400/25 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-sky-400" />
                      <h2 className="text-base font-bold text-white">
                        Clinical Site Analytics — Competency Distribution by Facility
                      </h2>
                    </div>
                    <span className="text-xs text-slate-400">Identifies where specific exams occur</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {siteAnalytics.map((site) => (
                      <div key={site.id} className="p-4 rounded-xl bg-[#041434] border border-sky-500/20 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-white text-sm">{site.name}</div>
                            <div className="text-[11px] text-sky-400">{site.type}</div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 font-mono text-xs font-bold">
                            {site.totalExams} Exams
                          </span>
                        </div>

                        <div className="w-full h-2 bg-[#071c46] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-sky-400 to-emerald-400"
                            style={{ width: `${Math.min(100, (site.totalExams / Math.max(1, logs.length)) * 100)}%` }}
                          />
                        </div>

                        <div className="text-xs text-slate-300">
                          <span className="text-slate-400">Competencies Performed Here: </span>
                          {site.procedures.length > 0 ? (
                            <span className="text-white font-medium">{site.procedures.join(', ')}</span>
                          ) : (
                            <span className="text-amber-300 italic">No competencies logged at this site yet (Rotation Opportunity)</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admin Competency Review & Notes Table */}
                <div className="rounded-2xl bg-[#071c46]/90 border border-sky-500/25 overflow-hidden">
                  <div className="p-5 border-b border-sky-500/20 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-base font-bold text-white">All Competency Records & Administrative Review</h2>
                    <div className="flex flex-wrap gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          placeholder="Filter procedure, region, or site..."
                          value={adminSearch}
                          onChange={(e) => setAdminSearch(e.target.value)}
                          className="pl-9 pr-3 py-1.5 rounded-xl bg-[#041434] border border-sky-500/30 text-xs text-white"
                        />
                      </div>
                      <select
                        value={adminSiteFilter}
                        onChange={(e) => setAdminSiteFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-xl bg-[#041434] border border-sky-500/30 text-xs text-white"
                      >
                        <option value="ALL">All Clinical Sites</option>
                        {CLINICAL_SITES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="divide-y divide-sky-500/15">
                    {filteredAdminLogs.map((log) => (
                      <div key={log.id} className="p-5 space-y-3 hover:bg-sky-950/20">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs text-sky-400 mr-2">{log.id}</span>
                            <span className="font-bold text-white">{log.procedureName}</span>
                            <span className="text-xs text-slate-400 ml-2">({log.siteName})</span>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              log.status === 'Verified'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : log.status === 'Rejected'
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {log.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-[#041434] p-3 rounded-xl border border-sky-500/15">
                          <div>
                            <span className="text-slate-400">Views & Technique: </span>
                            <span className="text-white">{log.viewsTaken} ({log.technique.kVp} kVp, {log.technique.mAs} mAs)</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Proctor Evaluation: </span>
                            <span className="text-sky-300">{log.competencyLevel || 'Pending'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Attestations: </span>
                            <span className="text-emerald-300">
                              Student {log.studentAttested ? '✓' : '✗'} | Proctor {log.proctorAttested ? '✓' : 'Pending'}
                            </span>
                          </div>
                        </div>

                        {/* Admin Review Note Input */}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder={log.adminNotes || 'Add Program Director review note...'}
                            value={adminNoteDrafts[log.id] ?? log.adminNotes}
                            onChange={(e) =>
                              setAdminNoteDrafts({ ...adminNoteDrafts, [log.id]: e.target.value })
                            }
                            className="flex-1 px-3 py-1.5 rounded-xl bg-[#041434] border border-sky-500/30 text-xs text-white"
                          />
                          <button
                            onClick={() => handleSaveAdminNote(log.id)}
                            className="px-4 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-300 text-xs font-bold cursor-pointer"
                          >
                            Save Admin Note
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admin Overall Student Assessment */}
                <form
                  onSubmit={handleAddOverallAssessment}
                  className="p-6 rounded-2xl bg-[#071c46]/90 border border-sky-400/25 space-y-3 max-w-3xl"
                >
                  <h3 className="text-base font-bold text-white">Program Director Overall Student Assessment</h3>
                  <select
                    value={overallRating}
                    onChange={(e) => setOverallRating(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#041434] border border-sky-500/30 text-xs text-white"
                  >
                    <option>Cleared for Program Verification</option>
                    <option>On Track — Satisfactory Clinical Progression</option>
                    <option>Academic / Clinical Remediation Plan Active</option>
                  </select>
                  <textarea
                    rows={3}
                    required
                    placeholder="Enter official administrative summary on student readiness..."
                    value={overallSummary}
                    onChange={(e) => setOverallSummary(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#041434] border border-sky-500/30 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-sky-400 text-[#041434] font-bold text-xs cursor-pointer"
                  >
                    Append Official Program Assessment
                  </button>
                </form>
              </div>
            )}

            {/* ADMIN TAB 2: DEDICATED COMPLETE SYSTEM AUDIT TRAIL */}
            {activeTab === 'audit' && (
              <div className="rounded-2xl bg-[#071c46]/90 border border-sky-400/30 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-500/20 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <History className="w-5 h-5 text-sky-400" />
                      <span>Complete System Audit Trail ({auditLogs.length} Events)</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Chronological, append-only compliance log of every submission, proctor approval/rejection, attestation, and export.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {auditLogs.map((a) => (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl bg-[#041434] border border-sky-500/20 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono font-bold">
                            {a.action}
                          </span>
                          <span className="font-bold text-white">{a.actor}</span>
                          <span className="text-slate-400">→ {a.target}</span>
                        </div>
                        <span className="font-mono text-slate-400">{a.timestamp}</span>
                      </div>
                      <div className="text-slate-300 pl-1">{a.details}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}