import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarOff,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FilePlus2,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  Mail,
  Printer,
  Search,
  ShieldCheck,
  Sliders,
  Smartphone,
  UserCog,
  UserPlus,
} from 'lucide-react';
import { AdminMainTabId } from './AdminDashboardTilesPanel';
import { AdminWalkthroughVideosSection } from './TrainingVideosModal';

interface AdminHelpGuidePanelProps {
  onNavigateCategory: (mainTab: AdminMainTabId, subTab: string) => void;
}

type GuideCategory =
  | 'All'
  | 'Apps & Setup'
  | 'Sites, Users & Schedules'
  | 'Quizzes & Comms'
  | 'Forms, Rules & Roles'
  | 'Dashboards & Compliance';

interface GuideTopic {
  id: string;
  title: string;
  category: Exclude<GuideCategory, 'All'>;
  location: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
  targetMain?: AdminMainTabId;
  targetSub?: string;
  ctaLabel?: string;
  steps: string[];
  proTip: string;
}

const PORTAL_URL = 'https://radteaching.org';
const MOBILE_PWA_URL = 'https://radteaching.org/mobile';
const ANDROID_PILOT_URL =
  'https://appdistribution.firebase.google.com/testerapps/1:168214298353:android:ce0004546867474d99f350/releases/6iva2fejrqmm0';

const QUICK_START_STEPS: Array<{
  id: string;
  title: string;
  detail: string;
  targetMain: AdminMainTabId;
  targetSub: string;
}> = [
  {
    id: 'qs-sites',
    title: '1. Add Clinical Sites & Geofences',
    detail: 'Set facility type, modalities, address, GPS coordinates, and geofence radius (ft).',
    targetMain: 'app-config',
    targetSub: 'sites',
  },
  {
    id: 'qs-holidays',
    title: '2. Review National Holidays & Days Off',
    detail: 'Verify auto-excluded national holidays and add school breaks or clinical closures.',
    targetMain: 'app-config',
    targetSub: 'holidays',
  },
  {
    id: 'qs-users',
    title: '3. Provision Students, Proctors & Staff',
    detail: 'Add student IDs/demographics, multi-site proctors, clinical instructors, and site techs.',
    targetMain: 'app-config',
    targetSub: 'user-creation',
  },
  {
    id: 'qs-schedule',
    title: '4. Build Rotations & Check Schedule',
    detail: 'Assign students to sites/proctors or run the Fair Cohort Auto-Scheduler.',
    targetMain: 'assignments',
    targetSub: 'schedule',
  },
  {
    id: 'qs-quiz',
    title: '5. Review ARRT Quiz Bank & Rules',
    detail: 'Customize the 120-question ARRT bank, rules, email templates, and custom checklists.',
    targetMain: 'app-config',
    targetSub: 'quiz-bank',
  },
  {
    id: 'qs-test',
    title: '6. Test All Roles & Share Mobile Apps',
    detail: 'Use "View As: Admin | Proctor | Student" in the header and share Android/iPhone links.',
    targetMain: 'dashboard',
    targetSub: 'overview',
  },
];

const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: 'mobile-downloads',
    title: 'Android & iPhone App Download & Setup',
    category: 'Apps & Setup',
    location: 'Mobile Distribution (Android Pilot & iPhone Home Screen App)',
    summary:
      'How students, proctors, and admins install RadTeaching on Android and iPhone with offline clinical logging.',
    icon: Smartphone,
    steps: [
      'Android (Pilot Release via Firebase App Distribution): Send pilot testers the Android Tester Link above. Testers open it on their Android phone, sign in with their invited Google email, install Firebase App Tester, and tap Download on the latest RadTeaching release (v1.0.5+).',
      'Android (Google Play Production — once D-U-N-S verification finishes): Users search "RadTeaching" (org.radteaching.app) in the Google Play Store and install directly.',
      'iPhone / iPad (Live Today — Add to Home Screen App): Open Safari on iPhone, go to https://radteaching.org/mobile, tap the Share button (square with upward arrow), and select "Add to Home Screen" → "Add".',
      'iPhone (Native App Store / TestFlight — once Apple Developer D-U-N-S finishes): Users install via Apple TestFlight invite or the iOS App Store.',
      'Signing In: All mobile users sign in with their verified Google account. Offline Firestore persistence automatically caches shift check-ins and exam logs inside lead-lined rooms and syncs once signal returns.',
    ],
    proTip:
      'Ask students to accept Location ("While Using App") and Camera permissions on first launch so GPS check-in and Proctor QR Fast-Pass scanning work immediately.',
  },
  {
    id: 'sites',
    title: 'Site Creation & Edits (Address, Geofence, Facility Type & Modalities)',
    category: 'Sites, Users & Schedules',
    location: 'App Configuration → Sites (Address & Geofence ft)',
    summary:
      'Add new hospital/clinic affiliates, set discrete Facility Type and Modalities, adjust geofence boundaries, and manage capacity.',
    icon: Building2,
    targetMain: 'app-config',
    targetSub: 'sites',
    ctaLabel: 'Open Sites',
    steps: [
      'Go to App Configuration → Sites (Address & Geofence ft).',
      'To create a site: Fill in Site Code (e.g., MSK, NYU), Site Name, Street Address, Latitude/Longitude, Geofence Radius (in feet), Student Capacity, discrete Facility Type (e.g., Trauma Center, Outpatient Imaging), and select all Available Modalities chips.',
      'Click "Add Clinical Site". The new site immediately appears in User Creation, Schedule filters, and Assignments.',
      'To edit an existing site: Click "Edit Site" on any site card to update address, geofence feet, facility type, modalities, or capacity, then click "Save Changes".',
      'Optional: Use the Site Slot Availability Request panel below the site cards to generate coordinator links for upcoming rotation block capacities.',
    ],
    proTip:
      'For large hospital campuses with parking garages, set the Geofence Radius to 800–1,200 ft so students checking in near radiology suites are not flagged as off-site.',
  },
  {
    id: 'users',
    title: 'User Creation, Editing, Archiving (Historical) & Deletion',
    category: 'Sites, Users & Schedules',
    location: 'App Configuration → User Creation',
    summary:
      'Provision and manage Students, Proctors, Admins, Clinical Instructors/Professors, and Site Staff Techs.',
    icon: UserPlus,
    targetMain: 'app-config',
    targetSub: 'user-creation',
    ctaLabel: 'Open User Creation',
    steps: [
      'Go to App Configuration → User Creation and select the user category tab: Students, Proctors, Admins, Clinical Instructors / Professors, or Site Staff Techs.',
      'Creating a Student: Enter Full Name, Email, Student ID Number (Identification), Phone, Address, Cohort, and Academic Standing. Choose either an Assigned Clinical Site (with shift days/times & dates) or leave as "Pending Assignment".',
      'Creating a Proctor: Assign one or multiple clinical sites and explicitly choose "Site Employee (Proctor)" vs. "Internal Proctor".',
      'Creating Clinical Instructors / Professors: Grants cohort progress review visibility. Creating Site Staff Techs: Assigns multi-site backup technologists who can sign off on studies when a lead proctor is unavailable.',
      'Editing, Archiving & Deleting: Use the Active / Historical / All filter. Click "Edit" on any user card to update details, "Mark Historical" to archive graduated/inactive users (preserving audit & schedule history while hiding them from active schedules), "Restore" to reactivate, or "Delete" (2-step confirm) to permanently remove.',
    ],
    proTip:
      'Prefer "Mark Historical" over Delete for graduated students or former proctors so JRCERT competency logs, hours, and audit records stay intact.',
  },
  {
    id: 'schedule-holidays',
    title: 'Schedule & Holiday Creation (Excluded Clinical Days)',
    category: 'Sites, Users & Schedules',
    location: 'App Configuration → Holidays  &  Assignments → Schedule',
    summary:
      'Automatically exclude National Holidays and custom school breaks from projected rotation schedules.',
    icon: CalendarOff,
    targetMain: 'app-config',
    targetSub: 'holidays',
    ctaLabel: 'Open Holidays',
    steps: [
      'Go to App Configuration → Holidays to review pre-loaded 2026–2027 US National Holidays (automatically excluded from clinical schedules by default).',
      'Toggle any holiday switch Off if your program runs clinicals on that day, or On to block scheduling.',
      'To add custom days off (e.g., Spring Break, In-Service Day, Weather Closure): Enter Title, Start Date (and optional End Date for multi-day breaks), Category, and click "Add Holiday / Day Off".',
      'Open Assignments → Schedule: The calendar automatically projects every active rotation onto weekly/monthly dates, automatically skips enabled holidays and historical students, and displays all clinical site filter pills.',
      'Use the "All Scheduled" toggle on the Schedule view to view every scheduled student shift across the rotation window.',
    ],
    proTip:
      'Configure your semester holidays BEFORE running the Auto-Scheduler so students and proctors immediately see an accurate no-clinical holiday calendar.',
  },
  {
    id: 'assignments',
    title: 'Assignments, Rotations, Auto-Scheduler & Ad-Hoc Shifts',
    category: 'Sites, Users & Schedules',
    location: 'Assignments → Schedule / Auto-Scheduler / Ad-Hoc Shifts / Staff, Students & Rotations',
    summary:
      'Manage student-to-site rotations, proctor coverage, 4:1 ratio alerts, automated fair placement, and one-off shift changes.',
    icon: Calendar,
    targetMain: 'assignments',
    targetSub: 'directory',
    ctaLabel: 'Open Assignments',
    steps: [
      'Staff, Students & Rotations: Assign or reassign any student to a clinical site, lead proctor, weekday pattern (Mon–Sun), shift start/end, and rotation date range. Every active assignment automatically projects onto the Schedule calendar.',
      'Auto-Scheduler: Click Assignments → Auto-Scheduler to distribute a cohort fairly across clinical sites respecting site capacities and modality balance.',
      'Ad-Hoc Shifts: Click Assignments → Ad-Hoc Shifts to add one-time coverage, make-up days, or special modality rotations without altering the base semester block.',
      'Supervision Alerts: On Assignments → Schedule, any shift exceeding the 4:1 student-to-proctor ratio or lacking a proctor displays a warning banner with a 1-click "Assign Proctor" action.',
    ],
    proTip:
      'Whenever you save a new site or student rotation, check Assignments → Schedule (Weekly view or "All Scheduled") to confirm the student appears under the new site pill.',
  },
  {
    id: 'arrt-quizzes',
    title: 'ARRT Quizzes — Managing Questions & Running Student Reports',
    category: 'Quizzes & Comms',
    location: 'App Configuration → ARRT Quiz Bank  &  Student Review → Quiz Results & Reports',
    summary:
      'Manage the 120-question ARRT Radiography Registry bank and generate CSV/PDF student readiness reports.',
    icon: BookOpen,
    targetMain: 'app-config',
    targetSub: 'quiz-bank',
    ctaLabel: 'Open ARRT Quiz Bank',
    steps: [
      'Adding/Editing Questions: Go to App Configuration → ARRT Quiz Bank. Click "Add Quiz Question" to create a new item (select ARRT Domain: Patient Care, Safety, Image Production, or Procedures; enter Subcategory, Question Stem, 4 options A–D, mark the correct radio button, and write the Clinical Rationale).',
      'Click "Edit" on any of the 120 pre-loaded or custom questions to revise wording or answers. Click "Archive" to hide a question without deleting historical results, or "Delete" to remove it.',
      'Student Experience: Students open the "ARRT Quiz" tab (web) or Profile Drawer → "ARRT Registry Prep Quiz" (mobile) to take Study Mode (instant rationales) or Board Exam Mode drills across any domain or previously missed questions.',
      'Running Reports: Go to Student Review → Quiz Results & Reports. Filter by Student, Cohort, Quiz Scope, Pass/Needs Review (≥75% benchmark), or Date Range (7d / 30d / All Time).',
      'Inspect Cohort Accuracy by ARRT Domain, expand any student row for individual attempts, review the "Most Missed Questions" lecture targets, and click "Export CSV" or "Print / PDF Report".',
    ],
    proTip:
      'Check the "Most Missed Questions" section at the bottom of Quiz Results & Reports each week to pick high-yield review topics for didactic class.',
  },
  {
    id: 'notifications',
    title: 'Notification Center (Broadcasts, Role Scopes & Audit Trail)',
    category: 'Quizzes & Comms',
    location: 'App Configuration → Notifications Center',
    summary:
      'Send targeted in-app alerts to All Users, by Site, by Cohort, or selected individuals with full read/reply/delete tracking.',
    icon: Bell,
    targetMain: 'app-config',
    targetSub: 'notifications',
    ctaLabel: 'Open Notifications',
    steps: [
      'Go to App Configuration → Notifications Center.',
      'Select your target audience: All Users, By Clinical Site, By Cohort, or Multi-Select Specific Users.',
      'Enter Subject/Title, Priority/Category, and Message Body, then click Send. Recipients see the badge immediately in their Inbox/Notifications tab.',
      'Role Boundaries: Admins can broadcast to any scope; Proctors can send 1-to-1 notifications only; Students can read, reply, and individually delete their own inbox items (students cannot create top-level broadcasts).',
      'Every send, read, reply, and delete timestamp is preserved in the Audit Trail for compliance.',
    ],
    proTip:
      'Use By Site broadcasts for weather closures, parking updates, or sudden protocol changes at a single hospital affiliate.',
  },
  {
    id: 'rules',
    title: 'Rules Creation (Clinical Compliance & Guardrails)',
    category: 'Forms, Rules & Roles',
    location: 'App Configuration → Rules Creation',
    summary:
      'Toggle built-in program compliance guardrails or create custom clinical enforcement rules.',
    icon: Sliders,
    targetMain: 'app-config',
    targetSub: 'rules',
    ctaLabel: 'Open Rules Creation',
    steps: [
      'Go to App Configuration → Rules Creation.',
      'Review active program rules (such as Lab Clearance before Live Patient Comp, Geofence Check-In Enforcement, Repeat Image Documentation, and 4:1 Ratio Limits).',
      'Toggle any existing rule On/Off using its status switch.',
      'To create a custom program rule: Fill in Rule Name, Category/Scope, Trigger Condition, and Enforcement Description, then click "Create Rule".',
    ],
    proTip:
      'Pair Rules Creation with Student Review → Lab Readiness Gate to enforce didactic lab sign-offs before students can log live patient competencies in a region.',
  },
  {
    id: 'email-templates',
    title: 'Creating & Editing Email Templates & Dispatch Log',
    category: 'Quizzes & Comms',
    location: 'App Configuration → Email Templates',
    summary:
      'Standardize automated or manual program emails (onboarding, evaluation windows, credential alerts) and track read/open receipts.',
    icon: Mail,
    targetMain: 'app-config',
    targetSub: 'emails',
    ctaLabel: 'Open Email Templates',
    steps: [
      'Go to App Configuration → Email Templates.',
      'Review existing templates for student onboarding, proctor reminders, evaluation windows, and compliance notices.',
      'To create a new template: Enter Template Name, Trigger / Audience, Subject Line, and Body Text (using placeholders for student/site details), then click "Save Template".',
      'To send immediately: Click "Manual Dispatch" on any template card to log a dispatched email and monitor delivery/open status in the Dispatched Email Log below.',
    ],
    proTip:
      'Use standardized templates for mid-semester and final clinical evaluation windows so proctors receive consistent grading reminders.',
  },
  {
    id: 'custom-forms',
    title: 'Creating, Uploading & Editing Forms & Checklists',
    category: 'Forms, Rules & Roles',
    location: 'App Configuration → Custom Forms  &  Dashboard → Site Contracts & Docs',
    summary:
      'Build interactive electronic checklists/forms (checkbox, yes/no, text, signature) or upload static PDF forms for students and proctors.',
    icon: FilePlus2,
    targetMain: 'app-config',
    targetSub: 'custom-forms',
    ctaLabel: 'Open Custom Forms',
    steps: [
      'Electronic Forms (App Configuration → Custom Forms): Enter Form Title, Category (Safety Screening, Site Orientation, Observation Sign-Off, Compliance), Target Audience (Student, Proctor, or Both), and Site Scope (All or specific site).',
      'Add fields one by one: Choose Field Type (Checkbox, Yes/No, Text Input, or Electronic Signature), enter the field label, mark Required if needed, and click "Add Field".',
      'Click "Publish Form" to make it live for your target audience. Toggle any existing form Active/Paused to control availability, and review completed entries in the Submissions list below.',
      'Uploading PDF / Static Forms: Go to Dashboard → Site Contracts & Docs, choose a PDF or image file (up to 25 MB), select the category and site/general audience, and upload to Firebase Cloud Storage so students and proctors can open/download it.',
    ],
    proTip:
      'Use Custom Forms for MRI Zone-IV safety screening, first-day clinical site orientation sign-offs, and fluoroscopy room checklists.',
  },
  {
    id: 'user-roles',
    title: 'Creating & Editing User Roles, Permissions & Admin Testing Mode',
    category: 'Forms, Rules & Roles',
    location: 'App Configuration → User Roles  &  Top Header ("View As")',
    summary:
      'Configure role-level permissions, update regulatory credentials, and switch between Admin, Proctor, and Student views for testing.',
    icon: UserCog,
    targetMain: 'app-config',
    targetSub: 'roles',
    ctaLabel: 'Open User Roles',
    steps: [
      'Go to App Configuration → User Roles to inspect and toggle granular feature permissions across Student, Proctor, Clinical Instructor, and Admin roles.',
      'Scroll down on the same screen to update Regulatory Credentials & Student Demographics (NYS DOH License, ARRT ID, Cohort, Site Assignment) in place.',
      'Admin Role Testing ("View As"): Authenticated Program Admins see a "View As: Admin | Proctor | Student" switcher in the top header bar (on both desktop and mobile). Click Proctor or Student to test workflows exactly as those users see them, then click Admin to return.',
      'Security Guarantee: Non-admin logins (real Students and Proctors) never see the role switcher and are locked strictly to their assigned role in Firestore.',
    ],
    proTip:
      'After adding a new custom form, holiday, or ARRT quiz question, click "View As: Student" in the header to verify how it appears to students in 5 seconds.',
  },
  {
    id: 'dashboards',
    title: 'Dashboards & Module Filtering (All · Cohort · Site · Student)',
    category: 'Dashboards & Compliance',
    location: 'Dashboard → Level Dashboards  &  Dashboard → PDF Reports',
    summary:
      'Monitor program-wide KPIs, filter tiles by module or alerts only, drill down into any issue in 1 click, and export PDF packets.',
    icon: LayoutGrid,
    targetMain: 'dashboard',
    targetSub: 'overview',
    ctaLabel: 'Open Dashboard',
    steps: [
      'Go to Dashboard → Level Dashboards (positioned directly to the left of App Configuration).',
      'Use the 4-Level Selector at the top (All | Cohort | Site | Student) to narrow every KPI tile down to a specific graduating class, hospital affiliate, or individual student.',
      'Use the "Filter Tiles by Module" pills (All Modules, Assignments, Student Review, Dashboard, App Configuration, Audit) to focus only on the area you are reviewing.',
      'Click any Dashboard tile to jump directly to that underlying operational screen (including ARRT Quiz Results & Reports, Holidays, Incidents, and Attendance).',
      'Open Dashboard → PDF Reports to generate printable JRCERT/ARRT compliance packets, student summaries, and clinical hour transcripts.',
    ],
    proTip:
      'Switch the Dashboard focus to "Alerts Only" on Monday mornings to triage urgent incidents, ALARA badge flags, ratio shortfalls, and expiring credentials first.',
  },
  {
    id: 'credentials',
    title: 'NYS DOH, ARRT & BLS Credentials Tracking',
    category: 'Dashboards & Compliance',
    location: 'Dashboard → NYS DOH / ARRT / BLS',
    summary:
      'Track proctor licensure (NYS DOH / ARRT), student BLS/ACLS cards, immunizations, and upcoming expiration alerts.',
    icon: ShieldCheck,
    targetMain: 'dashboard',
    targetSub: 'credentials',
    ctaLabel: 'Open Credentials',
    steps: [
      'Go to Dashboard → NYS DOH / ARRT / BLS.',
      'Review proctor regulatory records (NYS DOH license numbers, ARRT registry IDs, expiration dates) and update any renewed license inline.',
      'Review student BLS/ACLS certifications and onboarding immunization uploads submitted from the student Onboarding Wallet (stored in Firebase Cloud Storage clinical-vault).',
      'Use App Configuration → Notifications Center or Email Templates to notify staff or students 30–60 days before credential expiration.',
    ],
    proTip:
      'Students can photograph their physical BLS card directly with the Android/iPhone camera in their Onboarding & BLS Wallet to upload it straight to the secure vault.',
  },
  {
    id: 'contracts',
    title: 'Site Contracts, Honorariums & Shared Clinical Documents',
    category: 'Dashboards & Compliance',
    location: 'Dashboard → Site Contracts & Docs',
    summary:
      'Manage hospital affiliation agreements, clinical site honorariums, student handbooks, and site-specific radiology protocols.',
    icon: Briefcase,
    targetMain: 'dashboard',
    targetSub: 'contracts',
    ctaLabel: 'Open Contracts & Docs',
    steps: [
      'Go to Dashboard → Site Contracts & Docs.',
      'Track affiliation agreement status, renewal dates, and clinical site honorarium configurations per affiliate.',
      'To upload a Student Handbook, Policy PDF, or Site-Specific Protocol: Click Upload, select your PDF or image (up to 25 MB), enter a clear Title, choose Category, and set Audience (All Students/Proctors or a specific Clinical Site).',
      'Uploaded files appear immediately in the Student Shared Documents / Handbooks drawer with clickable "Open File" links.',
    ],
    proTip:
      'Tag hospital-specific protocols (e.g., Trauma X-Ray Series or Portable ICU rules) to that exact Clinical Site so students rotating there can filter directly to their site.',
  },
  {
    id: 'outcomes-jobs',
    title: 'Program Outcomes (JRCERT) & Partner Hospital Job Board',
    category: 'Dashboards & Compliance',
    location: 'Dashboard → Outcomes & Job Board',
    summary:
      'Log annual JRCERT cohort outcomes (ARRT pass rates, 6/12-month job placement) and post clinical affiliate job openings for graduates.',
    icon: GraduationCap,
    targetMain: 'dashboard',
    targetSub: 'outcomes-jobs',
    ctaLabel: 'Open Outcomes & Jobs',
    steps: [
      'Go to Dashboard → Outcomes & Job Board.',
      'Cohort Outcomes: Add or review graduating cohort records including Graduates Count, ARRT First-Time Pass Rate, 6-Month and 12-Month Job Placement Rates, Site Hire Rate, and Program Completion Rate (automatically rolls up to the Dashboard Outcomes tile).',
      'Partner Job Board: Click "Post Job Opening" to list Full-Time, Part-Time, Per Diem, or New Grad Residency openings from affiliate hospitals (with modality, shift, compensation range, and contact email).',
      'Students browse active postings in their Partner Hospital Job Board module and can express interest directly.',
    ],
    proTip:
      'Mark entry-level openings as "New Grad Friendly" so graduating senior cohorts can easily spot residency and affiliate job opportunities.',
  },
];

const CATEGORIES: GuideCategory[] = [
  'All',
  'Apps & Setup',
  'Sites, Users & Schedules',
  'Quizzes & Comms',
  'Forms, Rules & Roles',
  'Dashboards & Compliance',
];

const CHECKLIST_STORAGE_KEY = 'radteaching_admin_setup_checklist_v1';

export const AdminHelpGuidePanel: React.FC<AdminHelpGuidePanelProps> = ({
  onNavigateCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory>('All');
  const [expandedTopicIds, setExpandedTopicIds] = useState<Record<string, boolean>>({
    'mobile-downloads': true,
    sites: true,
    users: true,
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [completedChecklist, setCompletedChecklist] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const toggleChecklistItem = (id: string) => {
    setCompletedChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors in private browsing
      }
      return next;
    });
  };

  const toggleTopic = (id: string) => {
    setExpandedTopicIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyLink = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GUIDE_TOPICS.filter((topic) => {
      if (selectedCategory !== 'All' && topic.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q) ||
        topic.location.toLowerCase().includes(q) ||
        topic.steps.some((s) => s.toLowerCase().includes(q)) ||
        topic.proTip.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const checklistDoneCount = QUICK_START_STEPS.filter((s) => completedChecklist[s.id]).length;
  const checklistPercent = Math.round((checklistDoneCount / QUICK_START_STEPS.length) * 100);

  const handlePrintManual = () => {
    const win = window.open('', '_blank', 'width=960,height=800');
    if (!win) {
      window.print();
      return;
    }
    const sectionsHtml = GUIDE_TOPICS.map(
      (t, idx) => `
      <div class="topic">
        <h2>${idx + 1}. ${t.title}</h2>
        <div class="loc">Where: ${t.location}</div>
        <p>${t.summary}</p>
        <ol>${t.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
        <div class="tip"><strong>Best Practice Tip:</strong> ${t.proTip}</div>
      </div>`
    ).join('');

    win.document.write(`<!doctype html>
<html>
<head>
  <title>RadTeaching Admin Setup, Training & Help Guide</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 28px; line-height: 1.45; }
    h1 { margin: 0 0 4px; font-size: 22px; }
    .sub { color: #475569; font-size: 12px; margin-bottom: 18px; }
    .links { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 18px; font-size: 12px; }
    .topic { border-top: 1px solid #e2e8f0; padding-top: 12px; margin-bottom: 14px; page-break-inside: avoid; }
    h2 { margin: 0 0 4px; font-size: 15px; color: #0369a1; }
    .loc { font-size: 11px; font-weight: 700; color: #475569; margin-bottom: 6px; }
    ol { margin: 6px 0 8px 18px; font-size: 12px; }
    li { margin-bottom: 4px; }
    .tip { background: #ecfeff; border-left: 3px solid #0284c7; padding: 6px 10px; font-size: 11px; }
  </style>
</head>
<body>
  <h1>RADMANAGEMENT LLC · RadTeaching Admin Setup, Training &amp; Help Guide</h1>
  <div class="sub">Printed ${new Date().toLocaleString()} · Complete Program Coordinator &amp; Admin Manual</div>
  <div class="links">
    <strong>Quick Links:</strong><br/>
    Web Portal: ${PORTAL_URL}<br/>
    iPhone / iPad App (Add to Home Screen in Safari): ${MOBILE_PWA_URL}<br/>
    Android Pilot App (Firebase App Distribution): ${ANDROID_PILOT_URL}
  </div>
  ${sectionsHtml}
</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="space-y-5">
      {/* Top Hero Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 text-xs font-extrabold mb-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              Admin Setup, Training &amp; Help Center
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              RadTeaching Quick-Start &amp; Coordinator Handbook
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Step-by-step setup checklists, Android &amp; iPhone app download instructions, and plain-English guides for every Admin tool.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const allExpanded: Record<string, boolean> = {};
                GUIDE_TOPICS.forEach((t) => {
                  allExpanded[t.id] = true;
                });
                setExpandedTopicIds(allExpanded);
              }}
              className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] text-xs font-bold text-slate-700 dark:text-sky-200 cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={handlePrintManual}
              className="min-h-[40px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF Guide
            </button>
          </div>
        </div>

        {/* Mobile App Download Cards (Android & iPhone) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100 dark:border-sky-500/15">
          {/* Android Card */}
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Android App Download (Pilot v1.0.5)
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Native Android app (`org.radteaching.app`) via Firebase App Distribution
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                LIVE
              </span>
            </div>
            <ol className="text-xs text-slate-700 dark:text-slate-200 list-decimal ml-4 space-y-1">
              <li>Open the Android Tester link below on an Android phone (invited Google email).</li>
              <li>Install <strong>Firebase App Tester</strong> when prompted, then tap <strong>Download</strong>.</li>
              <li>Sign in with Google and allow Location (GPS Check-In) &amp; Camera (QR Fast-Pass).</li>
            </ol>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={ANDROID_PILOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1"
              >
                Open Android Download
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => copyLink('android', ANDROID_PILOT_URL)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#041434] border border-emerald-300 dark:border-emerald-500/40 text-xs font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'android' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'android' ? 'Copied Link!' : 'Copy Android Link'}
              </button>
            </div>
          </div>

          {/* iPhone Card */}
          <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-500/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    iPhone / iPad App Install (Live PWA)
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Full-screen Home Screen app today · Native App Store / TestFlight ready post-D-U-N-S
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300">
                LIVE
              </span>
            </div>
            <ol className="text-xs text-slate-700 dark:text-slate-200 list-decimal ml-4 space-y-1">
              <li>Open <strong>Safari</strong> on iPhone or iPad and visit <strong>{MOBILE_PWA_URL}</strong>.</li>
              <li>Tap the <strong>Share</strong> icon (square with arrow) at the bottom of Safari.</li>
              <li>Tap <strong>Add to Home Screen</strong> → <strong>Add</strong>, then launch RadTeaching from your Home Screen.</li>
            </ol>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={MOBILE_PWA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1"
              >
                Open iPhone App URL
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => copyLink('iphone', MOBILE_PWA_URL)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#041434] border border-sky-300 dark:border-sky-500/40 text-xs font-bold text-sky-800 dark:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'iphone' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'iphone' ? 'Copied Link!' : 'Copy iPhone Link'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Narrated HD Walkthrough Videos Section (Student, Proctor, Admin) */}
      <AdminWalkthroughVideosSection />

      {/* Interactive 6-Step Program Setup Checklist */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-sky-500" />
              New Program Setup Checklist ({checklistDoneCount} / {QUICK_START_STEPS.length} Complete)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Follow these 6 steps in order to onboard a new clinical program or semester in under 15 minutes.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300">
            {checklistPercent}% Ready
          </span>
        </div>

        <div className="h-2 rounded-full bg-slate-100 dark:bg-[#041434] overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all"
            style={{ width: `${checklistPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {QUICK_START_STEPS.map((step) => {
            const done = Boolean(completedChecklist[step.id]);
            return (
              <div
                key={step.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition ${
                  done
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-500/40'
                    : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                }`}
              >
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleChecklistItem(step.id)}
                    className="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
                  />
                  <div>
                    <div
                      className={`text-xs font-extrabold ${
                        done
                          ? 'line-through text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {step.title}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {step.detail}
                    </p>
                  </div>
                </label>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigateCategory(step.targetMain, step.targetSub)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:border-sky-500 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Open Module
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any topic (e.g., geofence, holiday, quiz, BLS, email, iPhone, role)..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Showing {filteredTopics.length} of {GUIDE_TOPICS.length} guides
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/25 hover:border-sky-400'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step-by-Step Training Cards */}
      <div className="space-y-3">
        {filteredTopics.map((topic) => {
          const Icon = topic.icon;
          const isOpen = Boolean(expandedTopicIds[topic.id]) || searchQuery.trim().length > 0;
          return (
            <div
              key={topic.id}
              className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleTopic(topic.id)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-sky-500/10 cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                        {topic.title}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-[#041434] text-slate-600 dark:text-sky-300">
                        {topic.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {topic.summary}
                    </p>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 dark:border-sky-500/15 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-sky-700 dark:text-sky-300">
                      Where to find it: {topic.location}
                    </span>
                    {topic.targetMain && topic.targetSub && (
                      <button
                        type="button"
                        onClick={() => onNavigateCategory(topic.targetMain!, topic.targetSub!)}
                        className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {topic.ctaLabel || 'Open Tool'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-decimal ml-5 leading-relaxed">
                    {topic.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>

                  <div className="p-3 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-500/30 text-xs text-sky-950 dark:text-sky-100 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold">Best Practice Tip: </span>
                      {topic.proTip}
                    </div>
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
