import React from 'react';
import { CyberBrainLogo } from './CyberBrainLogo';

export const RadManagementLogo = ({
  size = 'md',
  compact = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
}) => {
  const dimensions =
    size === 'lg'
      ? 'w-36 h-24 rounded-xl'
      : size === 'sm'
      ? 'w-14 h-9 rounded-lg'
      : 'w-20 h-12 rounded-lg';

  return (
    <div className="flex items-center gap-2.5 select-none shrink-0">
      <CyberBrainLogo
        interactive={size === 'lg'}
        className={`${dimensions} border border-cyan-500/30 shadow-[0_0_12px_rgba(0,229,255,0.25)] shrink-0`}
      />

      <div className="flex flex-col leading-tight">
        <span
          className={`${
            compact ? 'text-base' : 'text-xl md:text-2xl'
          } font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap`}
        >
          Rad<span className="text-sky-600 dark:text-sky-400">Teaching</span>
        </span>
        {!compact && (
          <div className="text-[10px] font-bold tracking-[0.2em] text-slate-600 dark:text-slate-300 uppercase whitespace-nowrap">
            RADMANAGEMENT <span className="text-sky-600 dark:text-sky-400">LLC</span>
          </div>
        )}
      </div>
    </div>
  );
};
