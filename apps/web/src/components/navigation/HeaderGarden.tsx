import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const PHRASES = ["É um belo dia.", "No seu tempo.", "Guarde carinho.", "Pequenos gestos.", "Com carinho."];

function GardenIllustration() {
  return (
    <svg className="garden-art" viewBox="0 0 560 92" role="img" aria-label="Ilustração de flores, folhas e uma borboleta">
      <path d="M8 78 C90 73 118 82 180 76 S290 72 360 78 S470 70 552 76" />
      <g className="garden-grass">
        <path d="M32 78 Q18 47 25 24 M35 78 Q49 50 55 36 M72 77 Q60 51 65 18 M95 78 Q110 49 105 28 M470 77 Q452 48 458 22 M490 78 Q505 48 503 30 M520 77 Q510 52 524 18" />
      </g>
      <g className="garden-flower">
        <path d="M145 76 Q140 47 148 31 M148 47 Q128 38 123 24 M147 54 Q166 42 171 27" />
        <circle cx="148" cy="26" r="5" /><circle cx="137" cy="22" r="5" /><circle cx="158" cy="19" r="5" /><circle cx="148" cy="12" r="5" />
        <path d="M148 31 Q135 34 129 29 M148 43 Q160 42 166 35" />
        <circle cx="148" cy="23" r="2.5" />
      </g>
      <g className="garden-flower garden-flower-two">
        <path d="M390 78 Q384 52 393 39" />
        <circle cx="393" cy="34" r="5" /><circle cx="383" cy="30" r="5" /><circle cx="403" cy="27" r="5" /><circle cx="393" cy="19" r="5" /><circle cx="393" cy="29" r="2.5" />
      </g>
      <g className="garden-butterfly">
        <path d="M275 28 Q250 5 247 25 Q247 40 273 34 Q295 10 302 26 Q305 40 277 35 M276 26 L276 43 M276 27 Q268 15 269 9 M279 27 Q287 15 286 9" />
      </g>
      <path className="garden-leaf" d="M65 70 Q45 56 43 43 Q61 48 65 70 M503 70 Q520 53 535 52 Q527 68 503 70 M180 76 Q187 60 202 58 Q198 73 180 76" />
    </svg>
  );
}

export function HeaderGarden() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setPhraseIndex((i) => (i + 1) % PHRASES.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="garden-header">
      <div className="garden-brand">
        <Link to="/app" aria-label="Alento — início">Alento</Link>
        <span>um lugar para guardar o que importa</span>
      </div>
      <div className="garden-scene">
        <span className="garden-phrase" aria-live="polite">{PHRASES[phraseIndex]}</span>
        <GardenIllustration />
      </div>
    </header>
  );
}
