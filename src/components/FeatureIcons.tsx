import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;
const base: IconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const MicIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="9" y="3.5" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" />
  </svg>
);
export const BarcodeIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 7V5.5A1.5 1.5 0 0 1 5.5 4H7M17 4h1.5A1.5 1.5 0 0 1 20 5.5V7M20 17v1.5a1.5 1.5 0 0 1-1.5 1.5H17M7 20H5.5A1.5 1.5 0 0 1 4 18.5V17M8 8.5v7M11 8.5v7M14 8.5v7M16.5 8.5v7" />
  </svg>
);
export const GripIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01" strokeWidth={3} />
  </svg>
);
export const RepeatIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M17 3.5l3 3-3 3M4 11V9.5A3 3 0 0 1 7 6.5h13M7 20.5l-3-3 3-3M20 13v1.5a3 3 0 0 1-3 3H4" />
  </svg>
);
export const SlidersIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9M13 4.5v5M7 14.5v5" />
  </svg>
);
export const FlameIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3c.5 3-1.5 4.5-3 6.5S7 13 7 15a5 5 0 0 0 10 0c0-2-1-3.2-2-4.5 0 1.5-.8 2.5-1.8 2.5C14 10 13 6 12 3z" />
  </svg>
);
