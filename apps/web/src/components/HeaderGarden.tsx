import { useId } from "react";

/* Rabiscos do kit-design-hope (área 200×200, traço #795c54 2.5px), usados sem alteração de desenho. */
const S = { fill: "none", stroke: "#795c54", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const fillP = (fill: string, opacity: number) => ({ ...S, fill, fillOpacity: opacity });

function Flor({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 200 200">
      <path {...S} d="M100 112 C94 135 106 158 99 186" />
      <path {...fillP("#75816a", 0.5)} d="M100 152 C78 138 62 146 58 158 C76 168 94 164 100 152 Z" />
      <path {...fillP("#75816a", 0.5)} d="M101 138 C124 122 142 130 146 142 C128 152 108 150 101 138 Z" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} {...fillP("#c9afa0", 0.55)} cx="100" cy="58" rx="15" ry="26" transform={`rotate(${a} 100 88)`} />
      ))}
      <circle {...fillP("#843f4c", 0.75)} cx="100" cy="88" r="11" />
    </svg>
  );
}

function Borboleta({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 200 200">
      <path {...fillP("#e3b95f", 0.95)} d="M100 100 C70 40 20 50 36 100 C44 122 80 120 100 100 Z" />
      <path {...fillP("#c9afa0", 0.55)} d="M100 100 C130 40 180 50 164 100 C156 122 120 120 100 100 Z" />
      <path {...fillP("#75816a", 0.5)} d="M100 104 C76 128 52 160 78 168 C96 172 100 130 100 104 Z" />
      <path {...fillP("#75816a", 0.5)} d="M100 104 C124 128 148 160 122 168 C104 172 100 130 100 104 Z" />
      <path {...S} d="M100 70 V150" />
      <path {...S} d="M100 72 C94 52 84 46 78 44 M100 72 C106 52 116 46 122 44" />
    </svg>
  );
}

function Capim({ x, y, size, color = "#795c54", flip }: { x: number; y: number; size: number; color?: string; flip?: boolean }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 200 200">
      <g transform={flip ? "translate(0 200) scale(1 -1)" : undefined}>
        <path {...S} stroke={color} d="M60 190 C62 150 56 130 46 112 M80 190 C82 140 90 120 104 100 M100 190 C100 160 108 140 124 124 M120 190 C124 160 140 150 154 142" />
      </g>
    </svg>
  );
}

/**
 * Faixa decorativa do topo: capim, flores, borboleta e a linha vinho fina, tudo com os rabiscos do kit.
 * A frase curta (até 18 caracteres) fica à esquerda, entre aspas.
 */
export function HeaderGarden({ phrase }: { phrase: string }) {
  const id = useId();
  return (
    <div className="al-header" role="banner" aria-labelledby={id}>
      <svg className="al-garden" viewBox="0 0 1374 190" preserveAspectRatio="xMinYMin slice" aria-hidden="true" focusable="false">
        <Capim x={330} y={-86} size={200} />
        <Capim x={520} y={-48} size={160} />
        <Capim x={1010} y={-48} size={160} color="#75816a" />
        <Capim x={880} y={-44} size={170} color="#75816a" flip />
        <Flor x={230} y={2} size={110} />
        <Flor x={1230} y={2} size={110} />
        <Borboleta x={770} y={40} size={72} />
        <line x1="0" y1="104" x2="1374" y2="104" stroke="#843f4c" strokeOpacity="0.8" strokeWidth="1.5" />
      </svg>
      <p id={id} className="al-phrase">“{phrase}”</p>
    </div>
  );
}
