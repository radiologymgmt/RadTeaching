import React from 'react';
import { Crosshair, Lock, RotateCcw } from 'lucide-react';
import { RADIOLOGY_EXAMS } from '../data/clinicalData';

export const BODY_MAP_REGIONS = [
  { key: 'Head', shortLabel: 'Head', cx: 90, cy: 34, r: 12 },
  { key: 'Chest & Thorax', shortLabel: 'Chest & Thorax', cx: 90, cy: 84, r: 15 },
  { key: 'Spine & Pelvis', shortLabel: 'Spine & Pelvis', cx: 90, cy: 132, r: 14 },
  { key: 'Abdomen', shortLabel: 'Abdomen', cx: 90, cy: 108, r: 12 },
  { key: 'Upper Extremity', shortLabel: 'Upper Extremity', cx: 42, cy: 104, r: 12 },
  { key: 'Lower Extremity', shortLabel: 'Lower Extremity', cx: 74, cy: 205, r: 14 },
  { key: 'Mobile Radiographic Studies', shortLabel: 'Mobile Rad', cx: 144, cy: 84, r: 12 },
  { key: 'Fluoroscopy Studies', shortLabel: 'Fluoroscopy (Elec)', cx: 144, cy: 40, r: 12 },
  { key: 'Mobile C-Arm Studies', shortLabel: 'Mobile C-Arm (Mand)', cx: 144, cy: 132, r: 12 },
  { key: 'Pediatric Patient', shortLabel: 'Pediatric (≤6)', cx: 36, cy: 40, r: 11 },
  { key: 'Geriatric Patient', shortLabel: 'Geriatric (≥65)', cx: 36, cy: 205, r: 11 },
] as const;

export function examMatchesRegionFilter(examRegion: string, filterRegion: string): boolean {
  if (filterRegion === 'ALL') return true;
  if (filterRegion === 'Mobile / Fluoro') {
    return (
      examRegion === 'Mobile Radiographic Studies' ||
      examRegion === 'Mobile C-Arm Studies' ||
      examRegion === 'Fluoroscopy Studies'
    );
  }
  return examRegion === filterRegion;
}

interface AnatomicalBodyMapFilterProps {
  variant: 'desktop' | 'mobile';
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
  labClearedRegions: Record<string, boolean>;
  exams?: { region: string }[];
}

export const AnatomicalBodyMapFilter: React.FC<AnatomicalBodyMapFilterProps> = ({
  variant,
  selectedRegion,
  onSelectRegion,
  labClearedRegions,
  exams = RADIOLOGY_EXAMS,
}) => {
  const isMobile = variant === 'mobile';

  const getRegionCount = (regionKey: string) =>
    exams.filter((ex) => examMatchesRegionFilter(ex.region, regionKey)).length;

  const isRegionPending = (regionKey: string) => {
    if (regionKey === 'Mobile / Fluoro') {
      return (
        labClearedRegions['Mobile Radiographic Studies'] === false ||
        labClearedRegions['Mobile C-Arm Studies'] === false ||
        labClearedRegions['Fluoroscopy Studies'] === false
      );
    }
    return labClearedRegions[regionKey] === false;
  };

  const handleToggleRegion = (regionKey: string) => {
    if (selectedRegion === regionKey) {
      onSelectRegion('ALL');
    } else {
      onSelectRegion(regionKey);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-gradient-to-br from-slate-50 via-white to-cyan-50/40 dark:from-[#061124] dark:via-[#08172E] dark:to-[#0A1F3C] p-3.5 sm:p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-600 dark:text-cyan-300">
            <Crosshair className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-cyan-200">
              Anatomical Region Quick-Map
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Tap a skeletal node or region to filter procedures
            </p>
          </div>
        </div>

        {selectedRegion !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectRegion('ALL')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-cyan-500/35 bg-white dark:bg-slate-900/80 text-slate-700 dark:text-cyan-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            All ({exams.length})
          </button>
        )}
      </div>

      <div
        className={`flex ${
          isMobile ? 'flex-col gap-3' : 'flex-col lg:flex-row items-center gap-4'
        }`}
      >
        {/* Stylized Glowing Cyan/Navy Skeletal Silhouette */}
        <div
          className={`${
            isMobile ? 'w-full h-[185px]' : 'w-44 h-[210px] shrink-0'
          } rounded-xl border border-slate-200/90 dark:border-cyan-500/25 bg-[#07152B] relative flex items-center justify-center overflow-hidden`}
        >
          {/* Subtle radiographic grid backdrop */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(34,211,238,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.22) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />

          <svg
            viewBox="0 0 180 265"
            className="w-full h-full max-w-[175px] relative z-10 select-none"
            role="img"
            aria-label="Interactive anatomical radiographic body map"
          >
            <defs>
              <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Skeletal Silhouette Lines */}
            <g stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* Cranium & Neck */}
              <ellipse cx="90" cy="34" rx="14" ry="17" fill="#0EA5E9" fillOpacity="0.08" />
              <line x1="90" y1="51" x2="90" y2="63" />
              {/* Clavicles & Shoulders */}
              <path d="M56 68 Q90 61 124 68" />
              {/* Ribcage / Thorax */}
              <path d="M68 68 C62 84, 65 100, 74 106 L106 106 C115 100, 118 84, 112 68" fill="#0EA5E9" fillOpacity="0.07" />
              <line x1="72" y1="77" x2="108" y2="77" strokeOpacity="0.3" />
              <line x1="70" y1="86" x2="110" y2="86" strokeOpacity="0.3" />
              <line x1="72" y1="95" x2="108" y2="95" strokeOpacity="0.3" />
              {/* Spine */}
              <line x1="90" y1="63" x2="90" y2="138" strokeDasharray="3 3" strokeOpacity="0.7" />
              {/* Pelvis */}
              <path d="M68 128 Q90 120 112 128 L106 146 Q90 151 74 146 Z" fill="#0EA5E9" fillOpacity="0.08" />
              {/* Upper Extremities */}
              <path d="M56 68 L44 105 L36 142" />
              <path d="M124 68 L136 105 L144 142" />
              {/* Lower Extremities */}
              <path d="M76 146 L72 198 L68 248" />
              <path d="M104 146 L108 198 L112 248" />
              {/* C-Arm / Mobile Fluoro Arc Icon at top-right */}
              <path d="M136 38 A14 14 0 1 1 154 62" stroke="#22D3EE" strokeOpacity="0.55" strokeWidth="1.8" />
            </g>

            {/* Clickable Anatomical Hotspot Nodes */}
            {BODY_MAP_REGIONS.map((node) => {
              const isActive = selectedRegion === node.key;
              const pending = isRegionPending(node.key);
              return (
                <g
                  key={node.key}
                  onClick={() => handleToggleRegion(node.key)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Filter by ${node.shortLabel}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleRegion(node.key);
                    }
                  }}
                >
                  {isActive && (
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={node.r + 3}
                      fill="#22D3EE"
                      fillOpacity="0.22"
                      stroke="#22D3EE"
                      strokeWidth="1.5"
                      filter="url(#cyanGlow)"
                    />
                  )}
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r={isActive ? 7.5 : 6}
                    fill={
                      isActive
                        ? '#22D3EE'
                        : pending
                        ? '#F59E0B'
                        : '#0C2A4A'
                    }
                    stroke={isActive ? '#ECFEFF' : pending ? '#FCD34D' : '#38BDF8'}
                    strokeWidth="1.8"
                  />
                  <title>{`${node.shortLabel} (${getRegionCount(node.key)} exams)`}</title>
                </g>
              );
            })}
          </svg>

          <span className="absolute bottom-1.5 left-2 text-[9px] font-mono uppercase tracking-widest text-cyan-300/75">
            {selectedRegion === 'ALL' ? 'FULL BODY' : selectedRegion}
          </span>
        </div>

        {/* Interactive Region Selector Buttons */}
        <div className="flex-1 w-full">
          <div className={`grid ${isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2'}`}>
            <button
              type="button"
              onClick={() => onSelectRegion('ALL')}
              className={`${
                isMobile ? 'min-h-[42px]' : 'min-h-[40px]'
              } px-3 py-2 rounded-lg border text-left transition cursor-pointer flex items-center justify-between gap-1.5 ${
                selectedRegion === 'ALL'
                  ? 'border-cyan-500 bg-cyan-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-cyan-400 dark:hover:border-cyan-500/50'
              }`}
            >
              <span className="text-xs font-semibold truncate">All Regions</span>
              <span
                className={`text-[10px] font-bold tabular-nums ${
                  selectedRegion === 'ALL' ? 'text-cyan-100' : 'text-slate-400 dark:text-slate-400'
                }`}
              >
                {exams.length}
              </span>
            </button>

            {BODY_MAP_REGIONS.map((node) => {
              const isActive = selectedRegion === node.key;
              const pending = isRegionPending(node.key);
              const count = getRegionCount(node.key);
              return (
                <button
                  key={node.key}
                  type="button"
                  onClick={() => handleToggleRegion(node.key)}
                  className={`${
                    isMobile ? 'min-h-[42px]' : 'min-h-[40px]'
                  } px-3 py-2 rounded-lg border text-left transition cursor-pointer flex items-center justify-between gap-1.5 ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-600 text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-cyan-400 dark:hover:border-cyan-500/50'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5">
                    {pending && (
                      <Lock
                        className={`w-3 h-3 shrink-0 ${
                          isActive ? 'text-amber-200' : 'text-amber-500 dark:text-amber-400'
                        }`}
                      />
                    )}
                    <span className="text-xs font-semibold truncate">{node.shortLabel}</span>
                  </div>
                  <span
                    className={`text-[10px] font-bold tabular-nums shrink-0 ${
                      isActive ? 'text-cyan-100' : 'text-slate-400 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
            Lock icon indicates regions currently set to{' '}
            <span className="font-semibold text-amber-700 dark:text-amber-300">
              Practice Only (Lab Pending)
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
