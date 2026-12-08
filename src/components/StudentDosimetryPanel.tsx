import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Radiation, ShieldAlert } from 'lucide-react';
import { ALARA_LEVEL_1_THRESHOLD_MREM, CLINICAL_SITES } from '../data/clinicalData';
import { ClinicalSite, DosimetryReading } from '../types';

interface StudentDosimetryPanelProps {
  variant: 'desktop' | 'mobile';
  readings: DosimetryReading[];
  clinicalSites?: ClinicalSite[];
  onAddReading: (payload: {
    quarter: string;
    badgeSerial: string;
    recordedDate: string;
    deepMrem: number;
    lensMrem: number;
    shallowMrem: number;
    siteName: string;
  }) => void;
}

export const StudentDosimetryPanel: React.FC<StudentDosimetryPanelProps> = ({
  variant,
  readings,
  clinicalSites = CLINICAL_SITES,
  onAddReading,
}) => {
  const isMobile = variant === 'mobile';
  const [quarter, setQuarter] = useState('2026 Q4');
  const [badgeSerial, setBadgeSerial] = useState('LUX-44019-A');
  const [recordedDate, setRecordedDate] = useState('2026-12-06');
  const [deepMrem, setDeepMrem] = useState('42');
  const [lensMrem, setLensMrem] = useState('46');
  const [shallowMrem, setShallowMrem] = useState('50');
  const [siteId, setSiteId] = useState(clinicalSites[0]?.id || 'SITE-01');
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

  const stats = useMemo(() => {
    const cumulativeDeep = readings.reduce((acc, r) => acc + r.deepMrem, 0);
    const alaraAlerts = readings.filter((r) => r.alaraLevel1Flag).length;
    const maxDeep = readings.reduce((max, r) => Math.max(max, r.deepMrem), 0);
    return { cumulativeDeep, alaraAlerts, maxDeep };
  }, [readings]);

  const parsedDeepPreview = Number(deepMrem) || 0;
  const previewTriggersAlara = parsedDeepPreview >= ALARA_LEVEL_1_THRESHOLD_MREM;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const deep = Math.max(0, Number(deepMrem) || 0);
    const lens = Math.max(0, Number(lensMrem) || 0);
    const shallow = Math.max(0, Number(shallowMrem) || 0);
    const site = clinicalSites.find((s) => s.id === siteId) || clinicalSites[0];
    onAddReading({
      quarter: quarter.trim() || '2026 Q4',
      badgeSerial: badgeSerial.trim() || 'LUX-44019-A',
      recordedDate,
      deepMrem: deep,
      lensMrem: lens,
      shallowMrem: shallow,
      siteName: site.name,
    });
    if (isMobile) setMobileFormOpen(false);
  };

  const formBlock = (
    <form
      onSubmit={handleSubmit}
      className={`${
        isMobile ? 'p-4 rounded-2xl' : 'p-6 rounded-xl sticky top-20'
      } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-base">
        <Radiation className="w-5 h-5" />
        <span>Log Quarterly Luxel / TLD Badge</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Enter quarterly dosimetry report values in <strong>mrem</strong>. Deep dose readings{' '}
        <strong className="text-rose-700 dark:text-rose-300">&ge; {ALARA_LEVEL_1_THRESHOLD_MREM} mrem</strong> automatically trigger an ALARA Level I Notice.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Monitoring Quarter *
          </label>
          <select
            value={quarter}
            onChange={(e) => setQuarter(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
          >
            <option value="2026 Q4">2026 Q4</option>
            <option value="2026 Q3">2026 Q3</option>
            <option value="2026 Q2">2026 Q2</option>
            <option value="2026 Q1">2026 Q1</option>
            <option value="2027 Q1">2027 Q1</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Luxel Badge Serial *
          </label>
          <input
            type="text"
            required
            value={badgeSerial}
            onChange={(e) => setBadgeSerial(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Deep (mrem) *
          </label>
          <input
            type="number"
            min={0}
            step={1}
            required
            value={deepMrem}
            onChange={(e) => setDeepMrem(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Lens (mrem) *
          </label>
          <input
            type="number"
            min={0}
            step={1}
            required
            value={lensMrem}
            onChange={(e) => setLensMrem(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-sm font-mono tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Shallow (mrem) *
          </label>
          <input
            type="number"
            min={0}
            step={1}
            required
            value={shallowMrem}
            onChange={(e) => setShallowMrem(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-sm font-mono tabular-nums"
          />
        </div>
      </div>

      {previewTriggersAlara && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 flex items-start gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-rose-900 dark:text-rose-200">
            <strong>ALARA Level I Alert (&gt;125 mrem):</strong> Submitting this reading will automatically flag your record, notify the Program Director, and log an <span className="font-mono">ALARA_LEVEL_1_NOTICE</span> audit event.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Primary Clinical Site
          </label>
          <select
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
          >
            {clinicalSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Report Date *
          </label>
          <input
            type="date"
            required
            value={recordedDate}
            onChange={(e) => setRecordedDate(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full min-h-[44px] py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs cursor-pointer"
      >
        Record Quarterly Dosimetry Reading
      </button>
    </form>
  );

  return (
    <div className="w-full space-y-5">
      {/* ALARA Alert Banner if triggered */}
      {stats.alaraAlerts > 0 && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-sm font-bold text-rose-950 dark:text-white">
              ALARA Level I Alert (&gt;125 mrem) Active on Your Dosimetry Record
            </div>
            <p className="text-xs text-rose-800 dark:text-rose-200">
              One or more quarterly deep dose readings reached or exceeded 125 mrem. Contact your Radiation Safety Officer and Program Director to review shielding and distance protocols.
            </p>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-3'} gap-3 tabular-nums`}>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Cumulative Deep Dose</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats.cumulativeDeep}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">mrem (YTD)</span>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">Peak Quarterly Deep</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-extrabold ${
                stats.maxDeep >= ALARA_LEVEL_1_THRESHOLD_MREM
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {stats.maxDeep}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">/ 125 mrem ALARA I</span>
          </div>
        </div>
        <div
          className={`${
            isMobile ? 'col-span-2' : ''
          } p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none`}
        >
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">ALARA Compliance Status</div>
          <div className="mt-1.5">
            {stats.alaraAlerts > 0 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/50 text-xs font-extrabold text-rose-800 dark:text-rose-200">
                <AlertTriangle className="w-3.5 h-3.5" /> ALARA Level I Alert (&gt;125 mrem)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" /> Within ALARA Level I Limit
              </span>
            )}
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
            <span>{mobileFormOpen ? 'Close Dosimetry Form' : 'Log Quarterly Luxel Reading'}</span>
          </button>
          {mobileFormOpen && formBlock}
        </div>
      )}

      <div className={`w-full grid grid-cols-1 ${isMobile ? '' : 'xl:grid-cols-12'} gap-6 items-start`}>
        {!isMobile && <div className="xl:col-span-5">{formBlock}</div>}

        <div className={`${isMobile ? '' : 'xl:col-span-7'} space-y-3`}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Quarterly TLD / Luxel Badge History ({readings.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">ALARA Level I &ge; 125 mrem</span>
          </div>

          <div className="space-y-3">
            {readings.map((r) => (
              <div
                key={r.id}
                className={`p-4 sm:p-5 rounded-xl bg-white dark:bg-[#071c46]/90 border shadow-sm dark:shadow-none space-y-3 ${
                  r.alaraLevel1Flag
                    ? 'border-rose-400 dark:border-rose-500/60'
                    : 'border-slate-200 dark:border-sky-500/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-sky-700 dark:text-sky-400 tabular-nums">
                      {r.quarter} · Badge {r.badgeSerial} · {r.recordedDate}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {r.siteName}
                    </div>
                  </div>
                  {r.alaraLevel1Flag ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/50 text-xs font-extrabold text-rose-800 dark:text-rose-200">
                      <AlertTriangle className="w-3.5 h-3.5" /> ALARA Level I Alert (&gt;125 mrem)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ALARA Compliant
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-1 tabular-nums">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Deep (DDE)</div>
                    <div
                      className={`text-base font-extrabold font-mono mt-0.5 ${
                        r.alaraLevel1Flag
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {r.deepMrem} <span className="text-[11px] font-sans font-normal">mrem</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Lens of Eye</div>
                    <div className="text-base font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                      {r.lensMrem} <span className="text-[11px] font-sans font-normal">mrem</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Shallow (SDE)</div>
                    <div className="text-base font-extrabold font-mono text-slate-900 dark:text-white mt-0.5">
                      {r.shallowMrem} <span className="text-[11px] font-sans font-normal">mrem</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
