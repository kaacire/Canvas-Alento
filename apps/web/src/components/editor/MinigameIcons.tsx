import type { ReactNode } from "react";

/**
 * Ícone de cada mini-game do painel: traço #795C54 de 2.6px, pontas arredondadas,
 * preenchimentos rosa/sálvia. Forca, Labirinto, Jardim, Fechadura, Jogo da Memória e
 * Quebra-cabeça seguem os mockups; os outros cinco foram desenhados no mesmo estilo.
 */
const L = { stroke: "#795C54", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ROSE = "#C9AFA0";
const SAGE = "#B9C0AE";
const WINE = "#843F4C";
const PAPER = "#FFFDF7";

const ART: Record<string, ReactNode> = {
  hangman: (
    <g {...L} fill="none">
      <path d="M22 90 V12 H56 V24 M12 90 H44" />
      <circle cx="56" cy="32" r="8" fill={PAPER} />
      <path d="M56 40 V64 M56 48 L46 58 M56 48 L66 58 M56 64 L47 80 M56 64 L65 80" />
    </g>
  ),
  maze: (
    <g {...L}>
      <rect x="12" y="12" width="76" height="76" rx="8" fill={SAGE} />
      <path d="M26 74 V26 H74 V62 H40 V40 H60" fill="none" />
      <circle cx="62" cy="40" r="4" fill={WINE} stroke="none" />
    </g>
  ),
  garden: (
    <g {...L}>
      <path d="M50 52 V74" fill="none" />
      <path d="M50 68 C38 66 30 60 32 52 C42 52 48 58 50 68 Z" fill={SAGE} />
      <circle cx="50" cy="34" r="6" fill={WINE} />
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="22" rx="5.5" ry="8" fill={PAPER} transform={`rotate(${a} 50 34)`} />)}
      <path d="M30 74 H70 L64 94 H36 Z" fill={ROSE} />
    </g>
  ),
  lock: (
    <g {...L}>
      <path d="M34 44 V32 C34 14 66 14 66 32 V44" fill="none" />
      <rect x="22" y="44" width="56" height="44" rx="10" fill={ROSE} />
      <circle cx="50" cy="62" r="5" fill={WINE} stroke="none" />
      <path d="M50 64 V76" stroke={WINE} />
    </g>
  ),
  memory: (
    <g {...L}>
      <rect x="12" y="26" width="42" height="54" rx="6" fill={SAGE} transform="rotate(-8 33 53)" />
      <rect x="44" y="20" width="42" height="54" rx="6" fill={PAPER} transform="rotate(8 65 47)" />
      <path d="M65 60 C52 51 52 41 58 40 C62 39 65 43 65 43 C65 43 68 39 72 40 C78 41 78 51 65 60 Z" fill={WINE} />
    </g>
  ),
  puzzle: (
    <g {...L}>
      <path d="M22 30 H40 C36 20 44 14 50 14 C56 14 64 20 60 30 H78 V46 C68 42 62 50 68 56 C72 61 78 62 78 62 V80 H60 C64 70 56 64 50 64 C44 64 36 70 40 80 H22 Z" fill={SAGE} />
    </g>
  ),
  "match-pairs": (
    <g {...L}>
      <path d="M30 28 L70 72 M30 72 L70 28" fill="none" stroke={WINE} />
      <circle cx="26" cy="28" r="9" fill={ROSE} />
      <circle cx="26" cy="72" r="9" fill={ROSE} />
      <circle cx="74" cy="28" r="9" fill={SAGE} />
      <circle cx="74" cy="72" r="9" fill={SAGE} />
    </g>
  ),
  "spot-differences": (
    <g {...L}>
      <rect x="8" y="24" width="38" height="38" rx="5" fill={PAPER} />
      <rect x="54" y="24" width="38" height="38" rx="5" fill={PAPER} />
      <circle cx="27" cy="43" r="8" fill={SAGE} />
      <circle cx="73" cy="43" r="8" fill={SAGE} />
      <circle cx="82" cy="31" r="3.5" fill={WINE} stroke="none" />
      <circle cx="42" cy="72" r="11" fill="none" stroke={WINE} />
      <path d="M50 80 L62 92" stroke={WINE} />
    </g>
  ),
  tangram: (
    <g {...L}>
      <path d="M14 14 H86 V86 H14 Z" fill="none" />
      <path d="M14 14 L50 50 L14 86 Z" fill={ROSE} />
      <path d="M14 14 H50 V50 Z" fill={SAGE} />
      <path d="M50 50 L86 14 V50 Z" fill={WINE} fillOpacity=".7" />
      <path d="M50 50 L86 50 L68 68 Z" fill={SAGE} />
      <path d="M50 50 L86 86 H50 Z" fill={ROSE} />
      <path d="M14 86 L32 68 L50 86 Z" fill={PAPER} />
    </g>
  ),
  silhouette: (
    <g {...L}>
      <path d="M50 12 L60 38 L88 40 L66 58 L74 86 L50 70 L26 86 L34 58 L12 40 L40 38 Z" fill="#795C54" fillOpacity=".78" />
      <path d="M43 44 C43 36 57 36 57 44 C57 51 50 51 50 58" fill="none" stroke={PAPER} />
      <circle cx="50" cy="66" r="1.6" fill={PAPER} stroke={PAPER} />
    </g>
  ),
  "whack-a-mole": (
    <g {...L}>
      <ellipse cx="50" cy="76" rx="36" ry="12" fill={ROSE} />
      <path d="M28 74 C26 40 36 28 50 28 C64 28 74 40 72 74 Z" fill="#B9A092" />
      <circle cx="42" cy="46" r="2.6" fill="#4A362F" stroke="none" />
      <circle cx="58" cy="46" r="2.6" fill="#4A362F" stroke="none" />
      <ellipse cx="50" cy="55" rx="5.5" ry="4" fill={WINE} />
      <path d="M12 76 C30 86 70 86 88 76" fill="none" />
    </g>
  ),
};

export function MinigameIcon({ game, size = 72 }: { game: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {ART[game] ?? null}
    </svg>
  );
}
