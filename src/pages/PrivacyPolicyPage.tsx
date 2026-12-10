import React from 'react';
import { ArrowLeft, MapPin, ShieldCheck, Lock, FileCheck2, Bell } from 'lucide-react';
import { RadManagementLogo } from '../components/RadManagementLogo';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#041434] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 bg-white/90 dark:bg-[#071c46]/95 backdrop-blur border-b border-slate-200 dark:border-sky-500/25">
        <div className="max-w-4xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <RadManagementLogo size="sm" />
          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-[#041434] dark:hover:bg-[#0a2559] border border-slate-200 dark:border-sky-500/30 text-slate-700 dark:text-sky-300"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portal</span>
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-10 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-500/15 border border-sky-300/60 dark:border-sky-400/30 text-sky-800 dark:text-sky-300 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Google Play &amp; Clinical Compliance Disclosure</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            RadTeaching Privacy Policy
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Effective Date: December 9, 2026 · Operator: <strong>RADMANAGEMENT LLC</strong> · Domain:{' '}
            <span className="font-mono">radteaching.org</span> · Android App ID:{' '}
            <span className="font-mono">org.radteaching.app</span>
          </p>
        </div>

        <section className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Lock className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span>1. Information We Collect</span>
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <li>
              <strong>Google Account Identity (Firebase Authentication):</strong> When you sign in with Google, we receive your verified email address, display name, profile photo URL, and unique Firebase UID to authenticate you and enforce role-based access (Student, Proctor, or Program Administrator).
            </li>
            <li>
              <strong>Educational &amp; Clinical Competency Records:</strong> Exam procedure types, projection views, exposure parameters (kVp/mAs/SID), proctor attestations, shift attendance logs, onboarding credentials (such as BLS/ACLS cards and immunization PDFs), and quarterly dosimetry summaries.
            </li>
            <li>
              <strong>Strictly No Protected Health Information (No PHI):</strong> RadTeaching is an educational competency tracking platform. Users are strictly prohibited from entering patient names, dates of birth, medical record numbers (MRNs), or other HIPAA-regulated Protected Health Information. Only de-identified reference labels and de-identified clinical critique images are permitted.
            </li>
          </ul>
        </section>

        <section className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span>2. Precise Location (GPS Geofencing), Camera &amp; Notifications</span>
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <li>
              <strong>Foreground GPS Location (<code className="font-mono text-xs">ACCESS_FINE_LOCATION</code>):</strong> Accessed <em>only</em> at the moment a student taps Check-In or Check-Out to calculate distance against their assigned hospital clinical site geofence radius. RadTeaching does <strong>not</strong> track continuous background location.
            </li>
            <li>
              <strong>Camera (<code className="font-mono text-xs">CAMERA</code>):</strong> Used only when a Proctor scans a student&apos;s Bedside QR Fast-Pass code or when a user uploads BLS/ACLS credential cards, immunization documents, or de-identified clinical critique photos to Firebase Cloud Storage.
            </li>
            <li>
              <strong>Push Notifications (<code className="font-mono text-xs">POST_NOTIFICATIONS</code>):</strong> Used via Firebase Cloud Messaging (FCM) to deliver role-scoped alerts for pending competency sign-offs, urgent incident reports, evaluation windows, and program announcements. Device push tokens are stored securely under your user account and deleted upon request.
            </li>
            <li>
              <strong>Biometrics (<code className="font-mono text-xs">USE_BIOMETRIC</code>):</strong> Used optionally by Proctors for local device verification prior to signing off a competency. Biometric data never leaves your Android device.
            </li>
          </ul>
        </section>

        <section className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span>3. Data Storage, Security &amp; Sharing</span>
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            All data is encrypted in transit via TLS/HTTPS and stored in Google Cloud / Firebase (Cloud Firestore and Cloud Storage) governed by strict server-side Security Rules enforcing verified identity, PII isolation, and role-based permissions. Offline local caching (IndexedDB) is used on mobile devices so students can document exams inside shielded imaging rooms and sync automatically once reconnected.
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>We never sell your data or share it with third-party advertisers.</strong> Program data is accessible only to you, your assigned clinical proctors (for verification), and authorized Program Administrators for JRCERT/ARRT educational compliance.
          </p>
        </section>

        <section className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Bell className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span>4. Data Retention, Deletion &amp; Contact</span>
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            You may request deletion of your account, profile PII, uploaded documents, and FCM push tokens at any time using our{' '}
            <a href="/delete-account" className="text-sky-600 dark:text-sky-400 font-bold underline">
              Account &amp; Data Deletion page
            </a>{' '}
            or by emailing{' '}
            <a href="mailto:radiologymgmt@gmail.com" className="text-sky-600 dark:text-sky-400 font-bold underline">
              radiologymgmt@gmail.com
            </a>
            . Note that verified accreditation audit logs may be retained in de-identified form where required by institutional JRCERT/ARRT record-keeping policies.
          </p>
        </section>

        <footer className="pt-4 pb-8 text-center text-xs text-slate-500 dark:text-slate-400">
          © 2026 RADMANAGEMENT LLC · RadTeaching Clinical Competency Portal
        </footer>
      </main>
    </div>
  );
};
