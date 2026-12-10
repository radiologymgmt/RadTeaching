import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, ShieldAlert, Trash2 } from 'lucide-react';
import { RadManagementLogo } from '../components/RadManagementLogo';

export const DeleteAccountPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Student' | 'Proctor' | 'Admin'>('Student');
  const [scope, setScope] = useState<'full' | 'partial'>('full');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  const mailtoHref = `mailto:radiologymgmt@gmail.com?subject=${encodeURIComponent(
    `RadTeaching Account Deletion Request (${role})`
  )}&body=${encodeURIComponent(
    `Hello RADMANAGEMENT LLC Team,\n\nPlease process my ${
      scope === 'full' ? 'full account and data deletion' : 'partial data deletion (uploaded documents / push tokens)'
    } request for RadTeaching (org.radteaching.app).\n\nAccount Email: ${email || '[enter your Google sign-in email]'}\nPortal Role: ${role}\n\nThank you.`
  )}`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#041434] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 bg-white/90 dark:bg-[#071c46]/95 backdrop-blur border-b border-slate-200 dark:border-sky-500/25">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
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

      <main className="max-w-3xl mx-auto px-5 py-10 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-500/15 border border-rose-300/60 dark:border-rose-400/30 text-rose-800 dark:text-rose-300 text-xs font-bold">
            <Trash2 className="w-3.5 h-3.5" />
            <span>Self-Service Account &amp; Data Deletion</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Delete Your RadTeaching Account &amp; Data
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Applies to the <strong>RadTeaching</strong> web application (<span className="font-mono">radteaching.org</span>) and Android application (<span className="font-mono">org.radteaching.app</span>) published by <strong>RADMANAGEMENT LLC</strong>.
          </p>
        </div>

        <section className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-4">
          <h2 className="text-base font-bold">What Data Is Deleted vs. Retained</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 space-y-1.5">
              <div className="font-bold text-rose-800 dark:text-rose-300">Permanently Deleted (within 30 days)</div>
              <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <li>Firebase Authentication login credentials</li>
                <li>User profile &amp; isolated PII (<code className="font-mono">/users/&#123;uid&#125;/private</code>)</li>
                <li>Workspace drafts, shift records &amp; notifications</li>
                <li>Uploaded credential cards/PDFs in Cloud Storage (<code className="font-mono">clinical-vault/&#123;uid&#125;</code>)</li>
                <li>Mobile FCM push notification device tokens</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 space-y-1.5">
              <div className="font-bold text-amber-800 dark:text-amber-300">Retained for Accreditation Compliance</div>
              <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <li>Immutable compliance audit logs (required by JRCERT/ARRT program governance) are anonymized/retained without personal contact PII.</li>
                <li>If you are an actively enrolled radiography student, verify with your Program Director before deleting verified clinical competencies.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="p-6 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 space-y-5">
          <h2 className="text-base font-bold">Submit Deletion Request</h2>

          {submitted ? (
            <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-500/40 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Verification Email Prepared</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                To verify account ownership and prevent unauthorized deletion, click the button below to send your deletion request directly from <strong>{email}</strong> to{' '}
                <strong className="font-mono">radiologymgmt@gmail.com</strong>. Requests are completed within 7 business days (and no later than 30 days).
              </p>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 px-4 min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
              >
                <Mail className="w-4 h-4" />
                <span>Send Verified Deletion Email</span>
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                  Google Account Email Used in RadTeaching *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                    Portal Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'Student' | 'Proctor' | 'Admin')}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-sm"
                  >
                    <option value="Student">Student</option>
                    <option value="Proctor">Proctor / Preceptor</option>
                    <option value="Admin">Program Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                    Deletion Scope
                  </label>
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value as 'full' | 'partial')}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-sm"
                  >
                    <option value="full">Delete entire account &amp; personal data</option>
                    <option value="partial">Keep account, delete uploaded files &amp; push tokens</option>
                  </select>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-xs text-slate-600 dark:text-slate-300">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  You may also revoke Google Sign-In access at any time from your Google Account Security settings, and email{' '}
                  <a href="mailto:radiologymgmt@gmail.com" className="text-sky-600 dark:text-sky-400 underline font-semibold">
                    radiologymgmt@gmail.com
                  </a>{' '}
                  directly.
                </span>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm cursor-pointer"
              >
                Continue to Verified Deletion Request
              </button>
            </form>
          )}
        </section>

        <footer className="pt-4 pb-8 text-center text-xs text-slate-500 dark:text-slate-400">
          <a href="/privacy" className="text-sky-600 dark:text-sky-400 underline mr-3">
            Privacy Policy
          </a>
          © 2026 RADMANAGEMENT LLC · RadTeaching
        </footer>
      </main>
    </div>
  );
};
