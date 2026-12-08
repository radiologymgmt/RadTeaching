import React, { useEffect, useState } from 'react';
import { CheckCircle2, Heart, MapPin, Sparkles, Star } from 'lucide-react';
import { ClinicalSite, StudentSiteWishlist, WishlistSpecialtyFocus } from '../types';
import { CollapsibleSubsection } from './CollapsibleSubsection';

const SPECIALTY_FOCUSES: WishlistSpecialtyFocus[] = [
  'Trauma / ED',
  'Surgical / OR',
  'Fluoroscopy',
  'Outpatient',
  'CT / MRI',
];

interface StudentWishlistAccordionProps {
  studentId: string;
  studentName: string;
  cohort: string;
  clinicalSites: ClinicalSite[];
  existingWishlist?: StudentSiteWishlist;
  onSaveWishlist: (payload: {
    studentId: string;
    studentName: string;
    cohort: string;
    rotationBlock: string;
    rankedSiteIds: [string, string, string];
    specialtyFocuses: WishlistSpecialtyFocus[];
    notes: string;
  }) => void;
}

export const StudentWishlistAccordion: React.FC<StudentWishlistAccordionProps> = ({
  studentId,
  studentName,
  cohort,
  clinicalSites,
  existingWishlist,
  onSaveWishlist,
}) => {
  const activeSites = clinicalSites.filter((s) => !s.archived);
  const [rotationBlock, setRotationBlock] = useState(
    existingWishlist?.rotationBlock || 'Summer 2026 Clinical Block'
  );
  const [rank1, setRank1] = useState(
    existingWishlist?.rankedSiteIds[0] || activeSites[0]?.id || ''
  );
  const [rank2, setRank2] = useState(
    existingWishlist?.rankedSiteIds[1] || activeSites[1]?.id || activeSites[0]?.id || ''
  );
  const [rank3, setRank3] = useState(
    existingWishlist?.rankedSiteIds[2] || activeSites[2]?.id || activeSites[0]?.id || ''
  );
  const [specialties, setSpecialties] = useState<WishlistSpecialtyFocus[]>(
    existingWishlist?.specialtyFocuses || ['Trauma / ED', 'Surgical / OR']
  );
  const [notes, setNotes] = useState(existingWishlist?.notes || '');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (existingWishlist) {
      setRotationBlock(existingWishlist.rotationBlock);
      setRank1(existingWishlist.rankedSiteIds[0]);
      setRank2(existingWishlist.rankedSiteIds[1]);
      setRank3(existingWishlist.rankedSiteIds[2]);
      setSpecialties(existingWishlist.specialtyFocuses);
      setNotes(existingWishlist.notes);
    }
  }, [existingWishlist]);

  const toggleSpecialty = (focus: WishlistSpecialtyFocus) => {
    setSpecialties((prev) =>
      prev.includes(focus) ? prev.filter((item) => item !== focus) : [...prev, focus]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rank1 || !rank2 || !rank3) return;
    onSaveWishlist({
      studentId,
      studentName,
      cohort,
      rotationBlock,
      rankedSiteIds: [rank1, rank2, rank3],
      specialtyFocuses: specialties.length > 0 ? specialties : ['Trauma / ED'],
      notes: notes.trim(),
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const siteCodeById = (id: string) => activeSites.find((s) => s.id === id)?.code || '—';

  return (
    <CollapsibleSubsection
      title="Clinical Site Wishlist & Preference Bidding"
      subtitle={
        existingWishlist
          ? `Top 3 Ranked: #1 ${siteCodeById(existingWishlist.rankedSiteIds[0])} · #2 ${siteCodeById(
              existingWishlist.rankedSiteIds[1]
            )} · #3 ${siteCodeById(existingWishlist.rankedSiteIds[2])}`
          : 'Rank your top 3 preferred clinical sites and specialty focus areas for upcoming rotations'
      }
      badge={existingWishlist ? 'Bid Submitted' : 'Open for Bidding'}
      badgeColor={existingWishlist ? 'emerald' : 'sky'}
      icon={Heart}
      defaultOpen={false}
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Preferences feed directly into the program&apos;s Fair Cohort Auto-Scheduler when
            matching upcoming clinical placements.
          </div>
          <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
            {rotationBlock}
          </span>
        </div>

        {/* Top 3 Site Rankings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { rank: 1, label: '1st Choice Clinical Site', value: rank1, setter: setRank1 },
            { rank: 2, label: '2nd Choice Clinical Site', value: rank2, setter: setRank2 },
            { rank: 3, label: '3rd Choice Clinical Site', value: rank3, setter: setRank3 },
          ].map((slot) => (
            <div
              key={slot.rank}
              className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-white dark:bg-[#071c46]/80 p-3"
            >
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500" />
                {slot.label}
              </label>
              <select
                value={slot.value}
                onChange={(e) => slot.setter(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {activeSites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.code} — {site.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Specialty Focus Areas */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
            Preferred Specialty Focus Areas
          </div>
          <div className="flex flex-wrap gap-2">
            {SPECIALTY_FOCUSES.map((focus) => {
              const active = specialties.includes(focus);
              return (
                <button
                  key={focus}
                  type="button"
                  onClick={() => toggleSpecialty(focus)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-white dark:bg-[#071c46] border-slate-300 dark:border-sky-500/30 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {focus}
                </button>
              );
            })}
          </div>
        </div>

        {/* Student Statement / Commute / Competency Goal */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
            Rotation Goals or Commute Notes (Optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Need remaining C-Arm surgical and trauma spine competencies before Fall graduation..."
            className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {savedBanner ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              Wishlist preferences saved for Auto-Scheduler matching.
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {existingWishlist ? `Last updated: ${existingWishlist.submittedAt}` : 'Not submitted yet'}
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Save Clinical Wishlist Bid
          </button>
        </div>
      </form>
    </CollapsibleSubsection>
  );
};

interface AdminWishlistSummaryCardProps {
  wishlists: StudentSiteWishlist[];
  clinicalSites: ClinicalSite[];
}

export const AdminWishlistSummaryCard: React.FC<AdminWishlistSummaryCardProps> = ({
  wishlists,
  clinicalSites,
}) => {
  const siteCodeById = (id: string) => clinicalSites.find((s) => s.id === id)?.code || id;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Student Clinical Wishlist Bids ({wishlists.length})
          </h3>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Ranked Top-3 site &amp; specialty preferences for upcoming Auto-Scheduler runs
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {wishlists.map((w) => (
          <div
            key={w.id}
            className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {w.studentName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {w.cohort} · {w.rotationBlock}
                </div>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {w.submittedAt}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200">
                #1 {siteCodeById(w.rankedSiteIds[0])}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                #2 {siteCodeById(w.rankedSiteIds[1])}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                #3 {siteCodeById(w.rankedSiteIds[2])}
              </span>
            </div>

            <div className="text-[11px] text-teal-700 dark:text-teal-300 font-semibold">
              Focus: {w.specialtyFocuses.join(' · ')}
            </div>

            {w.notes && (
              <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                {w.notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
