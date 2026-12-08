import React from "react";

export function BrandLogo({ size = 40, showText = false }) {
  if (showText) {
    return (
      <div className="inline-flex flex-col items-center select-none">
        <svg
          width={size * 1.6}
          height={size * 1.25}
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Deep Medical Blue M */}
          <path
            d="M16 86V12H36L60 44L84 12H104V86H86V42L60 76L34 42V86H16Z"
            fill="#0A4D9B"
          />
          {/* Teal Medical Cross in Center */}
          <rect x="52" y="24" width="16" height="46" rx="1.5" fill="#2EC4B6" />
          <rect x="37" y="39" width="46" height="16" rx="1.5" fill="#2EC4B6" />
        </svg>
        <span className="text-lg font-black tracking-[0.2em] text-slate-900 dark:text-white leading-none mt-1">
          MEDNEXUS
        </span>
        <span className="text-[9px] font-bold tracking-[0.18em] text-[#0A4D9B] dark:text-teal-400 mt-1">
          PRECISION CARE • TRUSTED HEALING
        </span>
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      {/* Deep Medical Blue M */}
      <path
        d="M16 88V12H36L60 44L84 12H104V88H86V42L60 76L34 42V88H16Z"
        fill="#0A4D9B"
      />
      {/* Teal Medical Cross in Center */}
      <rect x="52" y="24" width="16" height="46" rx="1.5" fill="#2EC4B6" />
      <rect x="37" y="39" width="46" height="16" rx="1.5" fill="#2EC4B6" />
    </svg>
  );
}
