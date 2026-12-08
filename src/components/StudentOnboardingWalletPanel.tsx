import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { CLINICAL_SITES } from '../data/clinicalData';
import { OnboardingCredential } from '../types';

interface StudentOnboardingWalletPanelProps {
  variant: 'desktop' | 'mobile';
  credentials: OnboardingCredential[];
  onAddCredential: (payload: {
    category: OnboardingCredential['category'];
    title: string;
    providerOrSite: string;
    completedDate: string;
    expirationDate: string;
    credentialRef: string;
  }) => void;
}

export function getDaysUntilExpiration(expirationDate: string): number {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = expirationDate.split('-').map((n) => parseInt(n, 10));
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return 999;
  const expMidnight = new Date(y, m - 1, d).getTime();
  return Math.ceil((expMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
}

export const StudentOnboardingWalletPanel: React.FC<StudentOnboardingWalletPanelProps> = ({
  variant,
  credentials,
  onAddCredential,
}) => {
  const isMobile = variant === 'mobile';
  const [category, setCategory] = useState<OnboardingCredential['category']>('TB Screening');
  const [title, setTitle] = useState('Annual PPD / QuantiFERON-TB Gold');
  const [providerOrSite, setProviderOrSite] = useState(CLINICAL_SITES[0].name);
  const [completedDate, setCompletedDate] = useState('2026-12-06');
  const [expirationDate, setExpirationDate] = useState('2027-12-06');
  const [credentialRef, setCredentialRef] = useState('');
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

  const enriched = useMemo(() => {
    return credentials.map((cred) => {
      const daysLeft = getDaysUntilExpiration(cred.expirationDate);
      const status: 'Expired' | 'Expiring Soon' | 'Active' =
        daysLeft < 0 ? 'Expired' : daysLeft <= 30 ? 'Expiring Soon' : 'Active';
      return { ...cred, daysLeft, status };
    });
  }, [credentials]);

  const expiringSoonCount = enriched.filter((c) => c.status === 'Expiring Soon' || c.status === 'Expired').length;
  const activeCount = enriched.filter((c) => c.status === 'Active').length;

  const handlePresetCategory = (cat: OnboardingCredential['category']) => {
    setCategory(cat);
    if (cat === 'TB Screening') setTitle('Annual PPD / QuantiFERON-TB Gold');
    if (cat === 'Immunization') setTitle('Seasonal Influenza Immunization (2026–2027)');
    if (cat === 'Background & Drug') setTitle('10-Panel Criminal Background & Drug Screen');
    if (cat === 'Site Safety') setTitle('Radiation & MRI Safety Module (Zone I–IV)');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !expirationDate) return;
    onAddCredential({
      category,
      title: title.trim(),
      providerOrSite: providerOrSite.trim() || CLINICAL_SITES[0].name,
      completedDate,
      expirationDate,
      credentialRef: credentialRef.trim() || `ONB-REF-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setCredentialRef('');
    if (isMobile) setMobileFormOpen(false);
  };

  const formCard = (
    <form
      onSubmit={handleSubmit}
      className={`${
        isMobile ? 'p-4 rounded-2xl' : 'p-6 rounded-xl sticky top-20'
      } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-bold text-base">
        <ShieldCheck className="w-5 h-5" />
        <span>Add / Renew Onboarding Credential</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Maintain hospital onboarding compliance (TB screening, seasonal flu, 10-panel drug screen, and site Radiation &amp; MRI safety).
      </p>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Compliance Category *
        </label>
        <select
          value={category}
          onChange={(e) => handlePresetCategory(e.target.value as OnboardingCredential['category'])}
          className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        >
          <option value="TB Screening">TB Screening (PPD / QuantiFERON-TB Gold)</option>
          <option value="Immunization">Immunization (Seasonal Influenza)</option>
          <option value="Background & Drug">10-Panel Background &amp; Drug Screen</option>
          <option value="Site Safety">Site Radiation &amp; MRI Safety Module</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Credential / Module Title *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Hospital Site / Provider *
        </label>
        <input
          type="text"
          required
          value={providerOrSite}
          onChange={(e) => setProviderOrSite(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Completed Date *
          </label>
          <input
            type="date"
            required
            value={completedDate}
            onChange={(e) => setCompletedDate(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Expiration Date *
          </label>
          <input
            type="date"
            required
            value={expirationDate}
            onChange={(e) => setExpirationDate(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Verification / Clearance ID
        </label>
        <input
          type="text"
          placeholder="e.g., QFT-GOLD-2026-9910"
          value={credentialRef}
          onChange={(e) => setCredentialRef(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono"
        />
      </div>

      <button
        type="submit"
        className="w-full min-h-[44px] py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs cursor-pointer"
      >
        Save Onboarding Credential
      </button>
    </form>
  );

  return (
    <div className="w-full space-y-5">
      {/* 30-Day Renewal Countdown Alert */}
      {expiringSoonCount > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-300 dark:border-amber-400/50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-bold text-amber-950 dark:text-white">
              30-Day Renewal Countdown: {expiringSoonCount} Hospital Credential
              {expiringSoonCount === 1 ? '' : 's'} Expiring Soon
            </div>
            <p className="text-xs text-amber-900 dark:text-amber-200 mt-0.5">
              Upload updated clinical onboarding documentation before expiration to avoid automatic site-access holds.
            </p>
          </div>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Tracked Credentials</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {enriched.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Active &amp; Cleared</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {activeCount}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-amber-300 dark:border-amber-400/40 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            Expiring Soon (&le; 30d)
          </div>
          <div className="text-2xl font-extrabold text-amber-800 dark:text-amber-300 mt-1">
            {expiringSoonCount}
          </div>
        </div>
      </div>

      {isMobile && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setMobileFormOpen((prev) => !prev)}
            className="w-full min-h-[46px] rounded-xl bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{mobileFormOpen ? 'Close Credential Form' : 'Add / Renew Credential'}</span>
          </button>
          {mobileFormOpen && formCard}
        </div>
      )}

      <div className={`w-full grid grid-cols-1 ${isMobile ? '' : 'xl:grid-cols-12'} gap-6 items-start`}>
        {!isMobile && <div className="xl:col-span-4">{formCard}</div>}

        <div className={`${isMobile ? '' : 'xl:col-span-8'} space-y-3`}>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Hospital Onboarding &amp; Immunization Wallet
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enriched.map((cred) => {
              const isExpiringSoon = cred.status === 'Expiring Soon';
              const isExpired = cred.status === 'Expired';
              return (
                <div
                  key={cred.id}
                  className={`p-5 rounded-xl bg-white dark:bg-[#071c46]/90 border shadow-sm dark:shadow-none flex flex-col justify-between gap-3 ${
                    isExpired
                      ? 'border-rose-400 dark:border-rose-500/60'
                      : isExpiringSoon
                      ? 'border-amber-400 dark:border-amber-400/60'
                      : 'border-slate-200 dark:border-sky-500/25'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400">
                        {cred.category}
                      </span>
                      {isExpired ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/50 text-[11px] font-extrabold text-rose-800 dark:text-rose-200">
                          <AlertTriangle className="w-3 h-3" /> Expired
                        </span>
                      ) : isExpiringSoon ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-400/50 text-[11px] font-extrabold text-amber-800 dark:text-amber-200 tabular-nums">
                          <Clock className="w-3 h-3" /> Expiring Soon ({cred.daysLeft}d left)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Cleared ({cred.daysLeft}d)
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {cred.title}
                    </h3>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {cred.providerOrSite}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 dark:border-sky-500/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>Ref: {cred.credentialRef}</span>
                    <span>
                      Exp:{' '}
                      <strong
                        className={
                          isExpired
                            ? 'text-rose-700 dark:text-rose-300'
                            : isExpiringSoon
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {cred.expirationDate}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
