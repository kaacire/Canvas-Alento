import { useEffect, useRef, useState } from "react";
import {
  ALENTO_COLORS,
  CARD_FONTS,
  CARD_FONT_FAMILY,
  CARD_ICONS,
  CARD_ICON_LABELS,
  CARD_SHAPES,
  CARD_SHAPE_LABELS,
  CARD_SHAPE_RATIO,
  HEX_COLOR,
  MINIGAME_CATALOG,
  THEMES,
  THEME_LABELS,
  type CardFont,
  type CardIcon,
  type CardShape,
  type ThemeKey,
} from "@hope/shared";
import { CardIconArt } from "../card/CardIcon";
import { ShapeArt } from "../card/ShapeArt";
import { IconCheck, IconSearch } from "../Icons";
import { MinigameIcon } from "./MinigameIcons";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function Search({ value, onChange, label }: { value: string; onChange(v: string): void; label: string }) {
  return (
    <label className="ed-search">
      <IconSearch size={20} />
      <input type="search" value={value} placeholder={label} aria-label={label} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/* ---------------------------------------------------------------- Texto */

export type TextStyleKind = "title" | "subtitle" | "body";

export function TextPanel({ onAdd, activeFont, onFont, disabled }: { onAdd(kind: TextStyleKind): void; activeFont: CardFont | null; onFont(f: CardFont): void; disabled: boolean }) {
  const [q, setQ] = useState("");
  const fonts = CARD_FONTS.filter((f) => norm(f).includes(norm(q)));
  return (
    <div className="ed-tp">
      <Search value={q} onChange={setQ} label="Buscar fontes" />
      <h3>Estilos de texto</h3>
      <div className="ed-textpanel">
        <button className="t1" disabled={disabled} onClick={() => onAdd("title")}>Adicionar um título</button>
        <button className="t2" disabled={disabled} onClick={() => onAdd("subtitle")}>Adicionar um subtítulo</button>
        <button className="t3" disabled={disabled} onClick={() => onAdd("body")}>Adicionar um texto de corpo</button>
      </div>
      <h3>Fontes do Alento</h3>
      <ul className="ed-fonts">
        {fonts.map((f) => (
          <li key={f}>
            <button className={activeFont === f ? "on" : ""} aria-pressed={activeFont === f} onClick={() => onFont(f)}>
              <span className="ed-fontcheck">{activeFont === f && <IconCheck size={20} />}</span>
              <span className="ed-fontname">{f}</span>
              <span className="ed-fontsample" style={{ fontFamily: CARD_FONT_FAMILY[f] }}>Aa Bb Cc</span>
            </button>
          </li>
        ))}
        {fonts.length === 0 && <li className="ed-empty">Nenhuma fonte com esse nome.</li>}
      </ul>
      <p className="ed-placeholder">[ mais fontes — a definir ]</p>
    </div>
  );
}

/* ------------------------------------------------------------ Elementos */

export function ElementsPanel({ onAdd, disabled }: { onAdd(icon: CardIcon): void; disabled: boolean }) {
  const [q, setQ] = useState("");
  return (
    <div>
      <Search value={q} onChange={setQ} label="Buscar elementos" />
      <div className="ed-icons">
        {CARD_ICONS.filter((i) => norm(CARD_ICON_LABELS[i]).includes(norm(q))).map((i) => (
          <button key={i} title={CARD_ICON_LABELS[i]} aria-label={`Adicionar ${CARD_ICON_LABELS[i]}`} onClick={() => onAdd(i)} disabled={disabled}>
            <div data-theme="romantic-diary"><CardIconArt icon={i} /></div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Cores */

type Hsv = { h: number; s: number; v: number };
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function hsvToHex({ h, s, v }: Hsv): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`.toUpperCase();
}

function hexToHsv(hex: string): Hsv {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: Math.round(h * 60), s: max ? d / max : 0, v: max };
}

export interface ColorTarget { kind: "text" | "shape"; id: string; hex?: string }

type EyeDropperCtor = new () => { open(): Promise<{ sRGBHex: string }> };

export function ColorsPanel({ target, onPick, onEnd }: { target: ColorTarget | null; onPick(hex: string, key: string): void; onEnd(): void }) {
  const current = target?.hex?.toUpperCase();
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(current && HEX_COLOR.test(current) ? current : "#843F4C"));
  const [hexText, setHexText] = useState(current ?? "#843F4C");
  const squareRef = useRef<HTMLDivElement>(null);
  const canPick = !!target;
  const key = `color:${target?.id ?? ""}`;
  const dropper = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;

  // quando a seleção ou a cor do elemento muda por fora, o seletor acompanha
  useEffect(() => {
    if (current && HEX_COLOR.test(current)) { setHsv(hexToHsv(current)); setHexText(current); }
  }, [current, target?.id]);

  const set = (next: Hsv) => {
    setHsv(next);
    const hex = hsvToHex(next);
    setHexText(hex);
    if (canPick) onPick(hex, key);
  };
  const fromPointer = (e: React.PointerEvent) => {
    const r = squareRef.current!.getBoundingClientRect();
    set({ ...hsv, s: clamp01((e.clientX - r.left) / r.width), v: 1 - clamp01((e.clientY - r.top) / r.height) });
  };
  const commitHex = (text: string) => {
    const t = (text.startsWith("#") ? text : `#${text}`).toUpperCase();
    setHexText(t);
    if (HEX_COLOR.test(t)) { setHsv(hexToHsv(t)); if (canPick) { onPick(t, key); onEnd(); } }
  };
  const eyedrop = async () => {
    if (!dropper) return;
    try { commitHex((await new dropper().open()).sRGBHex); } catch { /* cancelado */ }
  };

  return (
    <div className="ed-colors">
      <h3>Cores do Alento</h3>
      <div className="ed-swatches" role="group" aria-label="Cores do Alento">
        {ALENTO_COLORS.map((c) => (
          <button key={c.id} className={current === c.hex ? "on" : ""} disabled={!canPick} aria-pressed={current === c.hex}
            aria-label={c.label} title={c.label} onClick={() => { onPick(c.hex, `color:${target!.id}:${c.id}`); onEnd(); }}>
            <i style={{ background: c.hex }} />
            <span>{c.label}</span>
          </button>
        ))}
      </div>
      {!canPick && <p className="ed-hint-panel">Selecione um texto ou uma forma na folha para colorir.</p>}
      <h3>Cor personalizada</h3>
      <div
        ref={squareRef}
        className="ed-sv"
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
        role="slider" aria-label="Saturação e brilho" aria-valuetext={hsvToHex(hsv)} tabIndex={0}
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => e.buttons === 1 && fromPointer(e)}
        onPointerUp={onEnd}
        onKeyDown={(e) => {
          const d = e.shiftKey ? 0.1 : 0.02;
          const m: Record<string, Partial<Hsv>> = { ArrowLeft: { s: clamp01(hsv.s - d) }, ArrowRight: { s: clamp01(hsv.s + d) }, ArrowUp: { v: clamp01(hsv.v + d) }, ArrowDown: { v: clamp01(hsv.v - d) } };
          if (m[e.key]) { e.preventDefault(); set({ ...hsv, ...m[e.key] }); }
        }}
      >
        <span className="ed-sv-knob" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
      </div>
      <input className="ed-hue" type="range" min={0} max={359} value={hsv.h} aria-label="Matiz"
        onChange={(e) => set({ ...hsv, h: Number(e.target.value) })} onPointerUp={onEnd} onKeyUp={onEnd} />
      <div className="ed-hexrow">
        <label className="ed-hex">
          <i style={{ background: HEX_COLOR.test(hexText) ? hexText : "transparent" }} />
          <input value={hexText} maxLength={7} aria-label="Código da cor (hex)" spellCheck={false}
            onChange={(e) => setHexText(e.target.value.toUpperCase())} onBlur={(e) => commitHex(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && commitHex((e.target as HTMLInputElement).value)} />
        </label>
        <button className="ed-dropper" disabled={!dropper || !canPick} onClick={eyedrop} aria-label="Conta-gotas"
          title={dropper ? "Pegar uma cor da tela" : "Seu navegador não tem conta-gotas"}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 20 1-4 9-9 3 3-9 9Z" /><path d="m13 5 2-2 6 6-2 2" /></svg>
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- Mini-games */

/** Ordem dos mockups (os 6 primeiros) e depois os cinco novos. */
const GAME_ORDER = ["hangman", "maze", "garden", "lock", "memory", "puzzle", "match-pairs", "spot-differences", "tangram", "silhouette", "whack-a-mole"];
const GAMES = [...MINIGAME_CATALOG].sort((a, b) => GAME_ORDER.indexOf(a.id) - GAME_ORDER.indexOf(b.id));

export function MinigamesPanel({ onAdd, disabled, full }: { onAdd(game: string): void; disabled: boolean; full: boolean }) {
  return (
    <div>
      <div className="ed-tiles">
        {GAMES.map((m) => (
          <button key={m.id} className="ed-tile" disabled={disabled || !m.available} title={m.description} onClick={() => onAdd(m.id)}>
            <MinigameIcon game={m.id} />
            <span>{m.label}</span>
          </button>
        ))}
      </div>
      {full && <p className="ed-hint-panel">O card já tem o máximo de páginas. Mini-game também conta como página.</p>}
    </div>
  );
}

/* --------------------------------------------------------------- Formas */

export function ShapesPanel({ onAdd, disabled }: { onAdd(shape: CardShape): void; disabled: boolean }) {
  return (
    <div className="ed-tiles light">
      {CARD_SHAPES.map((s) => (
        <button key={s} className="ed-tile" disabled={disabled} aria-label={`Adicionar ${CARD_SHAPE_LABELS[s]}`} onClick={() => onAdd(s)}>
          <span className="ed-shapeart" style={{ height: 50 * CARD_SHAPE_RATIO[s] }}><ShapeArt shape={s} /></span>
          <span>{CARD_SHAPE_LABELS[s]}</span>
        </button>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- Modelos */

const THEME_GRADIENT: Record<ThemeKey, string> = {
  ROMANTIC_DIARY: "linear-gradient(90deg, #6b4c48, #8a9578)",
  MONOCHROME: "linear-gradient(90deg, #c8d2ff, #2b2d33)",
  DOODLE: "linear-gradient(90deg, #f3c978, #795c54)",
  MODERN_PASTEL: "linear-gradient(90deg, #d08ea8, #7f87e0)",
};

export function ThemesPanel({ theme, onPick }: { theme: ThemeKey; onPick(t: ThemeKey): void }) {
  return (
    <div className="ed-themes">
      {THEMES.map((t) => (
        <button key={t} className={theme === t ? "on" : ""} aria-pressed={theme === t} onClick={() => onPick(t)}>
          <i style={{ background: THEME_GRADIENT[t] }} />
          <span>{THEME_LABELS[t]}</span>
        </button>
      ))}
    </div>
  );
}
