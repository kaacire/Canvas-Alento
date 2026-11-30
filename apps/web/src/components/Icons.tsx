import type { ReactNode, SVGProps } from "react";

/** Ícones de traço usados na barra lateral e nos painéis (herdam a cor do texto). */
function Svg({ children, size = 32, ...rest }: { children: ReactNode; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {children}
    </svg>
  );
}
type P = { size?: number; className?: string };

export const IconHome = (p: P) => <Svg {...p}><path d="M5 15 16 5l11 10v12H5Z" /><path d="M13 27v-8h6v8" /></Svg>;
export const IconFolder = (p: P) => <Svg {...p}><path d="M4 8h9l3 3h12v15H4Z" /><path d="M17 11v7l2.5-1.8L22 18v-7" /></Svg>;
export const IconGamepad = (p: P) => <Svg {...p}><rect x="3" y="9" width="26" height="15" rx="7" /><path d="M9 14v5M6.5 16.5h5" /><circle cx="21" cy="15" r=".6" /><circle cx="24" cy="18" r=".6" /></Svg>;
export const IconUsers = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="4" /><path d="M4 26c1-5 4-7 8-7s7 2 8 7" /><circle cx="23" cy="13" r="3" /><path d="M23 19c3 0 5 2 5.5 6" /></Svg>;
export const IconPlus = (p: P) => <Svg {...p}><path d="M16 6v20M6 16h20" /></Svg>;
export const IconUser = (p: P) => <Svg {...p} strokeWidth="1.8"><circle cx="16" cy="16" r="13" /><circle cx="16" cy="13" r="4" /><path d="M9 24c0-4 3-6 7-6s7 2 7 6" /></Svg>;
export const IconSearch = (p: P) => <Svg {...p}><circle cx="14" cy="14" r="8" /><path d="m20 20 7 7" /></Svg>;
export const IconUndo = (p: P) => <Svg {...p}><path d="M9 11 4 16l5 5" /><path d="M4 16h17a6 6 0 0 1 6 6v3" /></Svg>;
export const IconRedo = (p: P) => <Svg {...p}><path d="m23 11 5 5-5 5" /><path d="M28 16H11a6 6 0 0 0-6 6v3" /></Svg>;
export const IconCollapse = (p: P) => <Svg {...p}><path d="M6 6v20" /><path d="M26 16H11M16 10l-6 6 6 6" /></Svg>;
export const IconExpand = (p: P) => <Svg {...p}><path d="M6 6v20" /><path d="M10 16h15M20 10l6 6-6 6" /></Svg>;
export const IconText = (p: P) => <Svg {...p}><path d="M6 7h20M16 7v20" /></Svg>;
export const IconCards = (p: P) => <Svg {...p}><rect x="5" y="9" width="14" height="18" rx="3" transform="rotate(-10 12 18)" /><rect x="13" y="6" width="14" height="18" rx="3" transform="rotate(10 20 15)" /></Svg>;
export const IconPalette = (p: P) => <Svg {...p}><circle cx="16" cy="16" r="12" /><path d="M16 4v12l9 8" /></Svg>;
export const IconShapes = (p: P) => <Svg {...p}><path d="M6 24 12 8l6 10" /><circle cx="22" cy="21" r="6" /></Svg>;
export const IconPhoto = (p: P) => <Svg {...p}><rect x="4" y="7" width="24" height="18" rx="3" /><circle cx="12" cy="14" r="2.5" /><path d="m5 23 7-6 5 4 4-3 7 6" /></Svg>;
export const IconStar = ({ filled, ...p }: P & { filled?: boolean }) => <Svg {...p} fill={filled ? "currentColor" : "none"}><path d="m16 5 3.4 7 7.6 1-5.5 5.4 1.3 7.6L16 22.2 9.2 26l1.3-7.6L5 13l7.6-1Z" /></Svg>;
export const IconHeart = ({ filled, ...p }: P & { filled?: boolean }) => <Svg {...p} fill={filled ? "currentColor" : "none"}><path d="M16 27C6 20 4 14 4 10.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 12 2.5C28 14 26 20 16 27Z" /></Svg>;
export const IconDots = (p: P) => <Svg {...p}><circle cx="7" cy="16" r="1.4" /><circle cx="16" cy="16" r="1.4" /><circle cx="25" cy="16" r="1.4" /></Svg>;
export const IconEyeOff = (p: P) => <Svg {...p}><path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16Z" /><circle cx="16" cy="16" r="3.5" /><path d="m5 5 22 22" /></Svg>;
export const IconCheck = (p: P) => <Svg {...p}><path d="m6 17 7 7 13-14" /></Svg>;
export const IconMessage = (p: P) => <Svg {...p}><path d="M5 7h22v15H15l-6 5v-5H5Z" /><path d="M16 19c-4-3-5-5-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 1.5-1 3.5-5 6.5Z" /></Svg>;
export const IconPuzzle = (p: P) => <Svg {...p}><path d="M5 12h5a3 3 0 1 1 6 0h5v5a3 3 0 1 1 0 6v5H5Z" /></Svg>;
export const IconFlash = (p: P) => <Svg {...p}><rect x="7" y="5" width="18" height="22" rx="3" /><path d="m16 10 4 6-4 6-4-6Z" /></Svg>;
