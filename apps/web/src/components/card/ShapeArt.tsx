import { CARD_SHAPE_FILL, CARD_SHAPE_RATIO, type CardShape } from "@hope/shared";

const STROKE = "#795C54";

/** Pontos de uma estrela de 5 pontas (viewBox 100 × 95). */
const star = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 47 : 19;
    const a = (-90 + i * 36) * (Math.PI / 180);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
})();

/** Desenho de uma forma geométrica: traço marrom do Alento e preenchimento próprio (ou o padrão da forma). */
export function ShapeArt({ shape, fill }: { shape: CardShape; fill?: string }) {
  const color = fill ?? CARD_SHAPE_FILL[shape];
  const h = CARD_SHAPE_RATIO[shape] * 100;
  const common = { fill: color, stroke: STROKE, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg className="cs-shape-art" viewBox={`0 0 100 ${h}`} width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {shape === "square" && <rect x="4" y="4" width="92" height="92" rx="4" {...common} />}
      {shape === "triangle" && <polygon points="50,5 96,85 4,85" {...common} />}
      {shape === "star" && <polygon points={star} {...common} />}
      {shape === "diamond" && <polygon points="50,4 96,50 50,96 4,50" {...common} />}
      {shape === "hexagon" && <polygon points="27,5 73,5 96,43.5 73,82 27,82 4,43.5" {...common} />}
      {shape === "rectangle" && <rect x="4" y="4" width="92" height="52" rx="4" {...common} />}
      {shape === "circle" && <circle cx="50" cy="50" r="46" {...common} />}
      {shape === "arrow" && (
        <g fill="none" stroke={fill ?? STROKE} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 25 H92" />
          <path d="M70 7 L92 25 L70 43" />
        </g>
      )}
    </svg>
  );
}
