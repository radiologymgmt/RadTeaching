import React from 'react';

export const RadManagementLogo = ({
  size = 'md',
  compact = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
}) => {
  const dimensions =
    size === 'lg' ? 'w-32 h-20' : size === 'sm' ? 'w-12 h-8' : 'w-20 h-12';

  return (
    <div className="flex items-center gap-2.5 select-none shrink-0">
      <svg
        viewBox="0 0 260 140"
        className={`${dimensions} drop-shadow-[0_0_8px_rgba(2,132,199,0.22)] dark:drop-shadow-[0_0_12px_rgba(56,189,248,0.45)] shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Circuit Traces Left */}
        <path
          d="M88 52H52L40 40H22"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="20" cy="40" r="3.5" className="fill-sky-600 dark:fill-sky-400" />
        <path
          d="M84 70H72"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M36 70H22"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M88 88H52L40 100H22"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="20" cy="100" r="3.5" className="fill-sky-600 dark:fill-sky-400" />

        {/* Outlined 'R' */}
        <text
          x="44"
          y="80"
          fill="none"
          className="stroke-sky-700 dark:stroke-sky-400"
          strokeWidth="2.2"
          fontSize="28"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          R
        </text>

        {/* Circuit Traces Right */}
        <path
          d="M172 52H208L220 40H238"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="240" cy="40" r="3.5" className="fill-sky-600 dark:fill-sky-400" />
        <path
          d="M176 70H188"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M224 70H238"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M172 88H208L220 100H238"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="240" cy="100" r="3.5" className="fill-sky-600 dark:fill-sky-400" />

        {/* Outlined 'M' */}
        <text
          x="193"
          y="80"
          fill="none"
          className="stroke-sky-700 dark:stroke-sky-400"
          strokeWidth="2.2"
          fontSize="28"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          M
        </text>

        {/* Outer Dashed Ring */}
        <circle
          cx="130"
          cy="70"
          r="54"
          stroke="#0284C7"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          opacity="0.8"
        />

        {/* Segmented Aperture Ring */}
        <circle
          cx="130"
          cy="70"
          r="42"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="9"
          strokeDasharray="36 8"
          opacity="0.85"
        />
        <circle cx="130" cy="70" r="42" stroke="#0EA5E9" strokeWidth="3" />
        <circle cx="130" cy="70" r="31" fill="#041434" stroke="#38BDF8" strokeWidth="2" />

        {/* Neural / Brain Icon */}
        <path
          d="M128 52C120 52 115 57 115 63C112 65 111 69 113 73C111 77 113 83 119 85C121 88 125 89 128 88V52Z"
          stroke="#7DD3FC"
          strokeWidth="2"
          fill="#082454"
        />
        <path
          d="M132 52C140 52 145 57 145 63C148 65 149 69 147 73C149 77 147 83 141 85C139 88 135 89 132 88V52Z"
          stroke="#7DD3FC"
          strokeWidth="2"
          fill="#082454"
        />
        {/* Neural Nodes */}
        <path d="M128 62H121M128 70H118M128 78H122" stroke="#38BDF8" strokeWidth="1.5" />
        <path d="M132 62H139M132 70H142M132 78H138" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="120" cy="62" r="1.8" fill="#38BDF8" />
        <circle cx="140" cy="62" r="1.8" fill="#38BDF8" />
        <circle cx="118" cy="70" r="1.8" fill="#38BDF8" />
        <circle cx="142" cy="70" r="1.8" fill="#38BDF8" />

        {/* Medical Plus Badge */}
        <circle cx="148" cy="88" r="11" fill="#041434" stroke="#38BDF8" strokeWidth="2" />
        <path d="M148 83V93M143 88H153" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
      </svg>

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
