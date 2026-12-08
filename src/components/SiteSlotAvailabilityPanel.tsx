import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ClinicalSite, SiteSlotRequestLink, SiteSlotResponse } from '../types';

interface SiteSlotAvailabilityPanelProps {
  clinicalSites: ClinicalSite[];
  slotRequests: SiteSlotRequestLink[];
  slotResponses: SiteSlotResponse[];
  onCreateSlotRequest: (payload: {
    siteId: string;
    coordinatorName: string;
    coordinatorEmail: string;
    rotationBlock: string;
    expiresAt: string;
  }) => void;
  onSimulateCoordinatorResponse: (payload: {
    requestId: string;
    submittedBy: string;
    startDate: string;
    endDate: string;
    generalRad: number;
    fluoroscopy: number;
    surgicalOr: number;
    ctMri: number;
    notes: string;
  }) => void;
  onApplyResponseToScheduler: (responseId: string) => void;
  compact?: boolean;
}

export const SiteSlotAvailabilityPanel: React.FC<SiteSlotAvailabilityPanelProps> = ({
  clinicalSites,
  slotRequests,
  slotResponses,
  onCreateSlotRequest,
  onSimulateCoordinatorResponse,
  onApplyResponseToScheduler,
  compact = false,
}) => {
  const activeSites = clinicalSites.filter((s) => !s.archived);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState(activeSites[0]?.id ?? '');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [coordinatorEmail, setCoordinatorEmail] = useState('');
  const [rotationBlock, setRotationBlock] = useState('Summer 2026 Clinical Block');
  const [expiresAt, setExpiresAt] = useState('2026-04-30');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Interactive "No-Login" Coordinator Portal Simulator modal state
  const [simulatingRequest, setSimulatingRequest] = useState<SiteSlotRequestLink | null>(null);
  const [simStartDate, setSimStartDate] = useState('2026-06-01');
  const [simEndDate, setSimEndDate] = useState('2026-08-28');
  const [simGeneralRad, setSimGeneralRad] = useState(3);
  const [simFluoro, setSimFluoro] = useState(1);
  const [simSurgicalOr, setSimSurgicalOr] = useState(1);
  const [simCtMri, setSimCtMri] = useState(1);
  const [simNotes, setSimNotes] = useState(
    'Confirmed clinical slot capacity for upcoming rotation block. Morning 07:00 shift preferred.'
  );

  const handleOpenRequestModal = () => {
    const defaultSite = activeSites[0];
    if (defaultSite) {
      setSelectedSiteId(defaultSite.id);
      setCoordinatorName(defaultSite.siteCoordinatorName || `${defaultSite.code} Clinical Coordinator`);
      setCoordinatorEmail(
        defaultSite.siteCoordinatorEmail ||
          `clinical.${defaultSite.code.toLowerCase()}@radteaching-partner.org`
      );
    }
    setShowRequestModal(true);
  };

  const handleSiteSelectChange = (siteId: string) => {
    setSelectedSiteId(siteId);
    const found = activeSites.find((s) => s.id === siteId);
    if (found) {
      setCoordinatorName(found.siteCoordinatorName || `${found.code} Clinical Coordinator`);
      setCoordinatorEmail(
        found.siteCoordinatorEmail ||
          `clinical.${found.code.toLowerCase()}@radteaching-partner.org`
      );
    }
  };

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiteId || !coordinatorEmail.trim()) return;
    onCreateSlotRequest({
      siteId: selectedSiteId,
      coordinatorName: coordinatorName.trim() || 'Clinical Coordinator',
      coordinatorEmail: coordinatorEmail.trim(),
      rotationBlock: rotationBlock.trim() || 'Summer 2026 Clinical Block',
      expiresAt,
    });
    setShowRequestModal(false);
  };

  const handleCopyUrl = (req: SiteSlotRequestLink) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(req.shareUrl).catch(() => {});
    }
    setCopiedId(req.id);
    setTimeout(() => setCopiedId((prev) => (prev === req.id ? null : prev)), 2000);
  };

  const handleSubmitSimulatedPortal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatingRequest) return;
    onSimulateCoordinatorResponse({
      requestId: simulatingRequest.id,
      submittedBy: simulatingRequest.coordinatorName,
      startDate: simStartDate,
      endDate: simEndDate,
      generalRad: Math.max(0, Number(simGeneralRad) || 0),
      fluoroscopy: Math.max(0, Number(simFluoro) || 0),
      surgicalOr: Math.max(0, Number(simSurgicalOr) || 0),
      ctMri: Math.max(0, Number(simCtMri) || 0),
      notes: simNotes.trim(),
    });
    setSimulatingRequest(null);
  };

  const pendingCount = slotRequests.filter((r) => r.status === 'Awaiting Response').length;
  const unappliedResponses = slotResponses.filter((r) => !r.appliedToScheduler).length;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Preceptor &amp; Site Slot Availability (&ldquo;No-Login&rdquo; Links)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Send token-authenticated slot request links to hospital coordinators (NYU, MSK, LHR, NWH,
            MSR, NY) and sync incoming modality capacity directly into Auto-Scheduler limits.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            {pendingCount} awaiting · {unappliedResponses} ready to apply
          </span>
          <button
            type="button"
            onClick={handleOpenRequestModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 text-xs font-bold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Request Site Slot Availability
          </button>
        </div>
      </div>

      {/* Shareable No-Login Links List */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Active Token-Authenticated Coordinator Links ({slotRequests.length})
        </div>
        <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-2.5`}>
          {slotRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                      {req.siteCode}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {req.siteName}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {req.coordinatorName} · {req.coordinatorEmail}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {req.rotationBlock} · Expires {req.expiresAt}
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    req.status === 'Applied to Scheduler'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30'
                      : req.status === 'Responded'
                      ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30'
                      : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30'
                  }`}
                >
                  {req.status}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 px-2.5 py-1.5">
                <code className="text-[11px] font-mono text-slate-700 dark:text-sky-200 truncate flex-1">
                  {req.shareUrl}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyUrl(req)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:underline shrink-0 cursor-pointer"
                >
                  {copiedId === req.id ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  Token: {req.token}
                </span>
                <button
                  type="button"
                  onClick={() => setSimulatingRequest(req)}
                  className="inline-flex items-center gap-1 font-bold text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" />
                  {req.status === 'Awaiting Response'
                    ? 'Open Coordinator Slot Form'
                    : 'Submit Updated Slots'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Incoming Slot Response Table */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live Incoming Slot Responses ({slotResponses.length})
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Updates <code className="font-mono">studentCapacity</code> in Auto-Scheduler
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-sky-500/20">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#041434] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-sky-500/20">
                <th className="py-2.5 px-3 font-bold">Site &amp; Block</th>
                <th className="py-2.5 px-3 font-bold">Dates</th>
                <th className="py-2.5 px-3 font-bold text-right">Gen Rad</th>
                <th className="py-2.5 px-3 font-bold text-right">Fluoro</th>
                <th className="py-2.5 px-3 font-bold text-right">OR</th>
                <th className="py-2.5 px-3 font-bold text-right">CT/MRI</th>
                <th className="py-2.5 px-3 font-bold text-right">Total</th>
                <th className="py-2.5 px-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-sky-500/15 bg-white dark:bg-[#071c46]/60">
              {slotResponses.map((resp) => {
                const liveSite = clinicalSites.find((s) => s.id === resp.siteId);
                return (
                  <tr key={resp.id} className="hover:bg-slate-50/80 dark:hover:bg-[#041434]/40">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {resp.siteCode} · {resp.siteName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {resp.submittedBy} · {resp.rotationBlock}
                      </div>
                      {resp.notes && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                          {resp.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300">
                      {resp.startDate} → {resp.endDate}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {resp.modalityBreakdown.generalRad}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {resp.modalityBreakdown.fluoroscopy}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {resp.modalityBreakdown.surgicalOr}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {resp.modalityBreakdown.ctMri}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      <span className="font-extrabold text-sky-700 dark:text-sky-300">
                        {resp.totalCapacity}
                      </span>
                      {liveSite && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Now: {liveSite.studentCapacity}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      {resp.appliedToScheduler ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Synced ({resp.totalCapacity})
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyResponseToScheduler(resp.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-1 text-[11px] font-bold transition cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          Apply to Scheduler
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {slotResponses.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-6 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    No clinical coordinator slot responses received yet. Generate a link above to
                    collect availability.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Generate New No-Login Slot Request Link */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-400/30 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Request Site Slot Availability (No-Login Link)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleGenerateLink} className="p-5 space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Clinical Site
                </label>
                <select
                  value={selectedSiteId}
                  onChange={(e) => handleSiteSelectChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  {activeSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name} (Current Cap: {s.studentCapacity})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Clinical Coordinator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={coordinatorName}
                    onChange={(e) => setCoordinatorName(e.target.value)}
                    placeholder="e.g., Sandra Morales, RT(R)"
                    className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Coordinator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={coordinatorEmail}
                    onChange={(e) => setCoordinatorEmail(e.target.value)}
                    placeholder="coordinator@hospital.org"
                    className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Target Rotation Block
                  </label>
                  <input
                    type="text"
                    required
                    value={rotationBlock}
                    onChange={(e) => setRotationBlock(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Link Expiration Date
                  </label>
                  <input
                    type="date"
                    required
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Generate &amp; Dispatch Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Interactive "No-Login" Coordinator Submission Preview */}
      {simulatingRequest && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#071c46] border border-teal-300 dark:border-teal-400/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-500/20 bg-teal-50/70 dark:bg-teal-950/30 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  No-Login External Coordinator Portal · Token {simulatingRequest.token}
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {simulatingRequest.siteCode} — {simulatingRequest.siteName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSimulatingRequest(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitSimulatedPortal} className="p-5 space-y-3.5">
              <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                Submitting as <strong>{simulatingRequest.coordinatorName}</strong> for{' '}
                <strong>{simulatingRequest.rotationBlock}</strong>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Block Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={simStartDate}
                    onChange={(e) => setSimStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Block End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={simEndDate}
                    onChange={(e) => setSimEndDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'General Rad', value: simGeneralRad, set: setSimGeneralRad },
                  { label: 'Fluoroscopy', value: simFluoro, set: setSimFluoro },
                  { label: 'Surgical / OR', value: simSurgicalOr, set: setSimSurgicalOr },
                  { label: 'CT / MRI', value: simCtMri, set: setSimCtMri },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-slate-200 dark:border-sky-500/20 bg-slate-50 dark:bg-[#041434] p-2.5"
                  >
                    <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                      {item.label}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={item.value}
                      onChange={(e) => item.set(Number(e.target.value))}
                      className="w-full rounded border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2 py-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 px-3 py-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-sky-900 dark:text-sky-200">
                  Total Student Slots Offered
                </span>
                <span className="text-base font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
                  {(Number(simGeneralRad) || 0) +
                    (Number(simFluoro) || 0) +
                    (Number(simSurgicalOr) || 0) +
                    (Number(simCtMri) || 0)}{' '}
                  students
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Coordinator Notes / Onboarding Remarks
                </label>
                <textarea
                  rows={2}
                  value={simNotes}
                  onChange={(e) => setSimNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSimulatingRequest(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Submit Site Capacity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
