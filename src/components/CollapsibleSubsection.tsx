import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

export type CollapsibleBadgeColor = 'slate' | 'sky' | 'teal' | 'amber' | 'rose' | 'emerald';

interface CollapsibleSubsectionProps {
  id?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: CollapsibleBadgeColor;
  icon?: React.ComponentType<{ className?: string }>;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  children: React.ReactNode;
}

export const CollapsibleSubsection: React.FC<CollapsibleSubsectionProps> = ({
  id,
  title,
  subtitle,
  badge,
  badgeColor = 'slate',
  icon: Icon,
  defaultOpen = false,
  forceOpen = false,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen || forceOpen);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      setTimeout(() => {
        containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [forceOpen]);

  const badgeStyles: Record<CollapsibleBadgeColor, string> = {
    slate:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#041434] dark:text-slate-300 dark:border-sky-500/25',
    sky:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/35',
    teal:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-500/20 dark:text-teal-200 dark:border-teal-400/35',
    amber:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/35',
    rose:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-400/35',
    emerald:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/35',
  };

  return (
    <div
      id={id}
      ref={containerRef}
      className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none overflow-hidden transition-all"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/90 dark:hover:bg-[#041434]/50 transition-colors cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          {Icon && (
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-500/15 border border-sky-200/70 dark:border-sky-400/25 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{title}</div>
            {subtitle && (
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {subtitle}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {badge && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${
                badgeStyles[badgeColor]
              }`}
            >
              {badge}
            </span>
          )}
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-slate-500 dark:text-sky-300" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-400" />
          )}
        </div>
      </button>
      {isOpen && (
        <div className="px-4 pb-4 pt-3 border-t border-slate-200/80 dark:border-sky-500/20 bg-slate-50/50 dark:bg-[#041434]/45">
          {children}
        </div>
      )}
    </div>
  );
};
