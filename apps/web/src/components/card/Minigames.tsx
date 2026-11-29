import { useEffect, useMemo, useRef, useState } from "react";
import {
  CARD_ICON_LABELS,
  GARDEN_STAGES,
  WHACK_HOLES,
  buildMatchBoard,
  buildMemoryDeck,
  buildSilhouetteRounds,
  buildSpotScene,
  canMove,
  canPlace,
  cellsAt,
  checkLock,
  createRng,
  gardenStage,
  generateMaze,
  hangmanGuess,
  hangmanLost,
  hangmanMasked,
  hangmanStart,
  hangmanWon,
  hashSeed,
  isPuzzleSolved,
  nextWhackHole,
  rotateTimes,
  shufflePuzzle,
  spinDigit,
  swapPieces,
  tangramBoard,
  tangramStart,
  type Cell,
  type GardenConfig,
  type HangmanConfig,
  type LockConfig,
  type MatchPairsConfig,
  type MazeConfig,
  type MemoryConfig,
  type MinigamePage,
  type PuzzleConfig,
  type SilhouetteConfig,
  type SpotDifferencesConfig,
  type TangramConfig,
  type WhackConfig,
} from "@hope/shared";
import { CardIconArt } from "./CardIcon";

/**
 * Os mini-games jogáveis. Cada um recebe `seed` (id da página) para sortear sempre
 * do mesmo jeito mesmo se a tela remontar, e chama `onSolved` uma vez ao vencer.
 */

interface GameProps<C> {
  config: C;
  seed: string;
  onSolved: () => void;
}

function Head({ title, instruction }: { title: string; instruction: string }) {
  return (
    <header className="mg-head">
      <h2>{title}</h2>
      {instruction && <p>{instruction}</p>}
    </header>
  );
}

/* ---------------- labirinto ---------------- */
function Maze({ config, seed, onSolved }: GameProps<MazeConfig>) {
  const maze = useMemo(() => generateMaze(config.cols, config.rows, createRng(hashSeed(seed))), [config.cols, config.rows, seed]);
  const [pos, setPos] = useState(maze.start);
  const [done, setDone] = useState(false);
  const boardRef = useRef<SVGSVGElement>(null);

  useEffect(() => setPos(maze.start), [maze]);

  const step = (dir: "up" | "right" | "down" | "left") =>
    setPos((p) => {
      if (!canMove(maze, p.col, p.row, dir)) return p;
      const d = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] }[dir];
      const next = { col: p.col + d[0], row: p.row + d[1] };
      if (next.col === maze.end.col && next.row === maze.end.row && !done) {
        setDone(true);
        onSolved();
      }
      return next;
    });

  // Arrastar o dedo: anda célula por célula em direção ao ponteiro, respeitando as paredes.
  const onMove = (e: React.PointerEvent) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const rect = boardRef.current!.getBoundingClientRect();
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * maze.cols);
    const row = Math.floor(((e.clientY - rect.top) / rect.height) * maze.rows);
    for (let guard = 0; guard < 4; guard++) {
      const dc = col - pos.col, dr = row - pos.row;
      if (dc === 0 && dr === 0) break;
      step(Math.abs(dc) >= Math.abs(dr) ? (dc > 0 ? "right" : "left") : dr > 0 ? "down" : "up");
      break;
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    const k = { ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left" } as const;
    const dir = k[e.key as keyof typeof k];
    if (dir) {
      e.preventDefault();
      step(dir);
    }
  };

  const W = 100, cw = W / maze.cols, ch = (W * (maze.rows / maze.cols)) / maze.rows;
  const H = ch * maze.rows;
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <svg ref={boardRef} className="mg-maze" viewBox={`0 0 ${W} ${H}`} tabIndex={0} onKeyDown={onKey} onPointerMove={onMove} onPointerDown={onMove} aria-label="Labirinto">
        <rect x={maze.end.col * cw + 0.8} y={maze.end.row * ch + 0.8} width={cw - 1.6} height={ch - 1.6} fill="var(--art-leaf)" opacity="0.35" />
        <g stroke="var(--art-line)" strokeWidth="1.1" strokeLinecap="round">
          {maze.cells.flatMap((rowCells, r) =>
            rowCells.flatMap((c, col) => [
              c.top && <line key={`t${r}-${col}`} x1={col * cw} y1={r * ch} x2={(col + 1) * cw} y2={r * ch} />,
              c.left && <line key={`l${r}-${col}`} x1={col * cw} y1={r * ch} x2={col * cw} y2={(r + 1) * ch} />,
              r === maze.rows - 1 && c.bottom && <line key={`b${r}-${col}`} x1={col * cw} y1={H} x2={(col + 1) * cw} y2={H} />,
              col === maze.cols - 1 && c.right && <line key={`r${r}-${col}`} x1={W} y1={r * ch} x2={W} y2={(r + 1) * ch} />,
            ]),
          )}
        </g>
        <circle cx={(pos.col + 0.5) * cw} cy={(pos.row + 0.5) * ch} r={Math.min(cw, ch) * 0.28} fill="var(--art-accent)" />
      </svg>
      <div className="mg-pad" aria-hidden={false}>
        <button onClick={() => step("up")} aria-label="Cima">▲</button>
        <button onClick={() => step("left")} aria-label="Esquerda">◀</button>
        <button onClick={() => step("down")} aria-label="Baixo">▼</button>
        <button onClick={() => step("right")} aria-label="Direita">▶</button>
      </div>
      {done && <p className="mg-win">Você achou a porta!</p>}
    </div>
  );
}

/* ---------------- quebra-cabeça ---------------- */
function Puzzle({ config, seed, onSolved }: GameProps<PuzzleConfig>) {
  const initial = useMemo(() => shufflePuzzle(config, createRng(hashSeed(seed))), [config, seed]);
  const [order, setOrder] = useState(initial);
  const [sel, setSel] = useState<number | null>(null);
  const done = isPuzzleSolved(order);
  const fired = useRef(false);
  useEffect(() => setOrder(initial), [initial]);
  useEffect(() => {
    if (done && !fired.current) {
      fired.current = true;
      onSolved();
    }
  }, [done, onSolved]);

  const click = (slot: number) => {
    if (done) return;
    if (sel === null) return setSel(slot);
    if (sel !== slot) setOrder((o) => swapPieces(o, sel, slot));
    setSel(null);
  };
  const pw = 100 / config.cols, ph = 100 / config.rows;
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-puzzle" style={{ gridTemplateColumns: `repeat(${config.cols}, 1fr)`, aspectRatio: "1 / 1" }}>
        {order.map((piece, slot) => {
          const pc = piece % config.cols, pr = Math.floor(piece / config.cols);
          return (
            <button key={slot} className={`mg-piece${sel === slot ? " sel" : ""}${done ? " done" : ""}`} onClick={() => click(slot)} aria-label={`Peça ${slot + 1}`}>
              <CardIconArt icon={config.icon} viewBox={`${pc * pw} ${pr * ph} ${pw} ${ph}`} />
            </button>
          );
        })}
      </div>
      {done && <p className="mg-win">Lembrança montada!</p>}
    </div>
  );
}

/* ---------------- jardim ---------------- */
function Pot({ stage, onHold, onRelease }: { stage: number; onHold: () => void; onRelease: () => void }) {
  return (
    <button className="mg-pot" onPointerDown={onHold} onPointerUp={onRelease} onPointerLeave={onRelease} onPointerCancel={onRelease} aria-label={`Vaso, estágio ${stage + 1} de ${GARDEN_STAGES}`}>
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <path d="M30 70 H70 L64 94 H36 Z" fill="var(--art-paper)" stroke="var(--art-line)" strokeWidth="2.2" strokeLinejoin="round" />
        {stage === 0 && <circle cx="50" cy="66" r="3.5" fill="var(--art-line)" />}
        {stage >= 1 && <path d="M50 70 V46 M50 56 C40 54 36 48 38 42 C46 42 50 48 50 56 Z" stroke="var(--art-line)" strokeWidth="2.2" fill="var(--art-leaf)" strokeLinecap="round" />}
        {stage === 2 && <ellipse cx="50" cy="38" rx="7" ry="10" fill="var(--art-accent)" stroke="var(--art-line)" strokeWidth="2.2" />}
        {stage >= 3 && (
          <g transform="translate(25 0) scale(0.5)">
            <CardIconArtInline />
          </g>
        )}
      </svg>
    </button>
  );
}
// Flor completa desenhada dentro do vaso (reaproveita o desenho da biblioteca).
function CardIconArtInline() {
  return (
    <foreignObject x="0" y="0" width="100" height="100">
      <div style={{ width: 100, height: 100 }}>
        <CardIconArt icon="flower" />
      </div>
    </foreignObject>
  );
}

function Garden({ config, onSolved }: GameProps<GardenConfig>) {
  const count = config.cols * config.rows;
  const [water, setWater] = useState<number[]>(() => Array(count).fill(0));
  const holding = useRef<number | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      const h = holding.current;
      if (h === null) return;
      setWater((w) => w.map((v, i) => (i === h && gardenStage(config, v) < GARDEN_STAGES - 1 ? v + 0.1 : v)));
    }, 100);
    return () => clearInterval(id);
  }, [config]);

  const all = water.every((v) => gardenStage(config, v) >= GARDEN_STAGES - 1);
  useEffect(() => {
    if (all && !fired.current) {
      fired.current = true;
      onSolved();
    }
  }, [all, onSolved]);

  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-garden" style={{ gridTemplateColumns: `repeat(${config.cols}, 1fr)` }}>
        {water.map((v, i) => (
          <Pot key={i} stage={gardenStage(config, v)} onHold={() => (holding.current = i)} onRelease={() => (holding.current = null)} />
        ))}
      </div>
      {all && <p className="mg-win">Tudo floresceu!</p>}
    </div>
  );
}

/* ---------------- fechadura ---------------- */
function Lock({ config, onSolved }: GameProps<LockConfig>) {
  const [digits, setDigits] = useState<number[]>(() => config.code.map(() => 0));
  const open = checkLock(config, digits);
  const fired = useRef(false);
  useEffect(() => {
    if (open && !fired.current) {
      fired.current = true;
      onSolved();
    }
  }, [open, onSolved]);
  const spin = (i: number, d: 1 | -1) => !open && setDigits((v) => v.map((x, k) => (k === i ? spinDigit(x, d) : x)));
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className={`mg-lock${open ? " open" : ""}`}>
        {digits.map((d, i) => (
          <div key={i} className="mg-disc">
            <button onClick={() => spin(i, 1)} aria-label={`Aumentar disco ${i + 1}`}>▲</button>
            <output>{d}</output>
            <button onClick={() => spin(i, -1)} aria-label={`Diminuir disco ${i + 1}`}>▼</button>
          </div>
        ))}
      </div>
      {config.clues.length > 0 && (
        <ul className="mg-clues">
          {config.clues.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      )}
      {open && <p className="mg-win">Abriu!</p>}
    </div>
  );
}

/* ---------------- memória ---------------- */
function Memory({ config, seed, onSolved }: GameProps<MemoryConfig>) {
  const deck = useMemo(() => buildMemoryDeck(config, createRng(hashSeed(seed))), [config, seed]);
  const [up, setUp] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const fired = useRef(false);

  useEffect(() => {
    setUp([]);
    setMatched([]);
  }, [deck]);

  useEffect(() => {
    if (up.length !== 2) return;
    const [a, b] = up;
    if (deck[a].icon === deck[b].icon) {
      setMatched((m) => [...m, a, b]);
      setUp([]);
      return;
    }
    const t = setTimeout(() => setUp([]), 800);
    return () => clearTimeout(t);
  }, [up, deck]);

  const won = matched.length === deck.length;
  useEffect(() => {
    if (won && !fired.current) {
      fired.current = true;
      onSolved();
    }
  }, [won, onSolved]);

  const flip = (i: number) => {
    if (up.length >= 2 || up.includes(i) || matched.includes(i)) return;
    setUp((u) => [...u, i]);
  };
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-memory">
        {deck.map((c, i) => {
          const shown = up.includes(i) || matched.includes(i);
          return (
            <button key={c.key} className={`mg-card${shown ? " up" : ""}`} onClick={() => flip(i)} aria-label={shown ? c.icon : "Carta virada"}>
              {shown ? <CardIconArt icon={c.icon} /> : <span>?</span>}
            </button>
          );
        })}
      </div>
      {won && <p className="mg-win">Todos os pares!</p>}
    </div>
  );
}

/* ---------------- forca ---------------- */
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
function Hangman({ config, onSolved }: GameProps<HangmanConfig>) {
  const [state, setState] = useState(hangmanStart);
  const won = hangmanWon(config.word, state);
  const lost = hangmanLost(config, state);
  const fired = useRef(false);
  useEffect(() => {
    if (won && !fired.current) {
      fired.current = true;
      onSolved();
    }
  }, [won, onSolved]);
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <p className="mg-word" aria-label="Palavra">{hangmanMasked(config.word, state).split("").join(" ")}</p>
      {config.hint && <p className="mg-hint">Dica: {config.hint}</p>}
      <p className="mg-errors">Erros: {state.wrong} / {config.maxErrors}</p>
      <div className="mg-keys">
        {ALPHABET.map((l) => (
          <button key={l} disabled={state.guessed.includes(l) || won || lost} onClick={() => setState((s) => hangmanGuess(config, s, l))}>
            {l}
          </button>
        ))}
      </div>
      {won && <p className="mg-win">Isso mesmo!</p>}
      {lost && (
        <p className="mg-lose">
          Quase! <button onClick={() => setState(hangmanStart())}>Tentar de novo</button>
        </p>
      )}
    </div>
  );
}


/** Chama onSolved uma única vez quando `won` vira verdadeiro. */
function useSolvedOnce(won: boolean, onSolved: () => void) {
  const fired = useRef(false);
  useEffect(() => {
    if (won && !fired.current) {
      fired.current = true;
      onSolved();
    }
  }, [won, onSolved]);
}

/* ---------------- ligue os pares ---------------- */
function MatchPairs({ config, seed, onSolved }: GameProps<MatchPairsConfig>) {
  const board = useMemo(() => buildMatchBoard(config, createRng(hashSeed(seed))), [config, seed]);
  const [sel, setSel] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const won = matched.length === config.pairs.length;
  useSolvedOnce(won, onSolved);

  useEffect(() => {
    if (wrong === null) return;
    const t = setTimeout(() => setWrong(null), 500);
    return () => clearTimeout(t);
  }, [wrong]);

  const pickRight = (pos: number) => {
    if (sel === null) return;
    const pair = board.right[pos];
    if (board.left[sel] === pair) setMatched((m) => [...m, pair]);
    else setWrong(pos);
    setSel(null);
  };
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-match">
        <div className="mg-match-col">
          {board.left.map((pair, pos) => {
            const done = matched.includes(pair);
            return (
              <button key={pair} className={`mg-match-item mg-match-icon${sel === pos ? " sel" : ""}${done ? " done" : ""}`} disabled={done}
                aria-label={CARD_ICON_LABELS[config.pairs[pair].icon]} onClick={() => setSel(pos)}>
                <CardIconArt icon={config.pairs[pair].icon} />
              </button>
            );
          })}
        </div>
        <div className="mg-match-col">
          {board.right.map((pair, pos) => {
            const done = matched.includes(pair);
            return (
              <button key={pair} className={`mg-match-item mg-match-text${done ? " done" : ""}${wrong === pos ? " wrong" : ""}`} disabled={done} onClick={() => pickRight(pos)}>
                {config.pairs[pair].text}
              </button>
            );
          })}
        </div>
      </div>
      {won ? <p className="mg-win">Todos os pares!</p> : <p className="mg-hint">{matched.length} de {config.pairs.length} pares</p>}
    </div>
  );
}

/* ---------------- ache os erros ---------------- */
function SpotDifferences({ config, seed, onSolved }: GameProps<SpotDifferencesConfig>) {
  const scene = useMemo(() => buildSpotScene(config, seed), [config, seed]);
  const [found, setFound] = useState<number[]>([]);
  const [miss, setMiss] = useState<number | null>(null);
  const won = found.length === scene.diffs.length;
  useSolvedOnce(won, onSolved);

  useEffect(() => {
    if (miss === null) return;
    const t = setTimeout(() => setMiss(null), 400);
    return () => clearTimeout(t);
  }, [miss]);

  const tap = (i: number) => {
    if (won || found.includes(i)) return;
    if (scene.diffs.includes(i)) setFound((f) => [...f, i]);
    else setMiss(i);
  };
  const grid = (icons: typeof scene.top, interactive: boolean, label: string) => (
    <div className="mg-spot" style={{ gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))` }} role="group" aria-label={label}>
      {icons.map((icon, i) => (
        <button key={i} data-icon={icon} className={`mg-spot-cell${found.includes(i) ? " found" : ""}${interactive && miss === i ? " miss" : ""}`}
          aria-label={`${CARD_ICON_LABELS[icon]}`} onClick={() => tap(i)}>
          <CardIconArt icon={icon} />
        </button>
      ))}
    </div>
  );
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-spot-pair">
        {grid(scene.top, true, "Imagem da esquerda")}
        {grid(scene.bottom, true, "Imagem da direita")}
      </div>
      {won ? <p className="mg-win">Você achou todos!</p> : <p className="mg-hint">Achados: {found.length} de {scene.diffs.length}</p>}
    </div>
  );
}

/* ---------------- tangram ---------------- */
function PieceShape({ cells, className }: { cells: readonly Cell[]; className: string }) {
  const rows = Math.max(...cells.map((c) => c[0])) + 1;
  const cols = Math.max(...cells.map((c) => c[1])) + 1;
  const has = new Set(cells.map(([r, c]) => `${r},${c}`));
  return (
    <span className="mg-tg-mini" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, aspectRatio: `${cols} / ${rows}`, width: `${cols * 5.5}cqw` }}>
      {Array.from({ length: rows * cols }, (_, i) => (
        <i key={i} className={has.has(`${Math.floor(i / cols)},${i % cols}`) ? className : ""} />
      ))}
    </span>
  );
}

function Tangram({ config, seed, onSolved }: GameProps<TangramConfig>) {
  const board = useMemo(() => tangramBoard(config.shape), [config.shape]);
  const start = useMemo(() => tangramStart(board, createRng(hashSeed(seed))), [board, seed]);
  const [rot, setRot] = useState<number[]>(start.rotations);
  const [placed, setPlaced] = useState<Record<number, Cell[]>>({});
  const [sel, setSel] = useState<number | null>(null);
  const [bad, setBad] = useState<string | null>(null);

  useEffect(() => {
    if (bad === null) return;
    const t = setTimeout(() => setBad(null), 400);
    return () => clearTimeout(t);
  }, [bad]);

  const owner = new Map<string, number>();
  for (const [p, cells] of Object.entries(placed)) for (const [r, c] of cells) owner.set(`${r},${c}`, Number(p));
  const won = owner.size === board.filled.size;
  useSolvedOnce(won, onSolved);

  const tapBoard = (r: number, c: number) => {
    const key = `${r},${c}`;
    const taken = owner.get(key);
    if (taken !== undefined) {
      // tocar numa peça já encaixada a devolve para a bandeja
      setPlaced((p) => {
        const { [taken]: _gone, ...rest } = p;
        return rest;
      });
      setSel(taken);
      return;
    }
    if (sel === null || !board.filled.has(key)) return;
    const shape = rotateTimes(board.pieces[sel].cells, rot[sel]);
    if (!canPlace(board, new Set(owner.keys()), shape, [r, c])) return setBad(key);
    setPlaced((p) => ({ ...p, [sel]: cellsAt(shape, [r, c]) }));
    setSel(null);
  };

  const tray = start.order.filter((i) => placed[i] === undefined);
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-tg-board" style={{ gridTemplateColumns: `repeat(${board.cols}, 1fr)` }} role="group" aria-label="Silhueta">
        {Array.from({ length: board.rows * board.cols }, (_, i) => {
          const r = Math.floor(i / board.cols), c = i % board.cols, key = `${r},${c}`;
          if (!board.filled.has(key)) return <i key={i} />;
          const o = owner.get(key);
          return <button key={i} className={`mg-tg-cell${o !== undefined ? ` on tc${o % 6}` : ""}${bad === key ? " bad" : ""}`} aria-label={o !== undefined ? "Peça encaixada" : "Espaço livre"} onClick={() => tapBoard(r, c)} />;
        })}
      </div>
      {!won && (
        <>
          <div className="mg-tg-tray" aria-label="Peças">
            {tray.map((i) => (
              <button key={i} className={`mg-tg-piece${sel === i ? " sel" : ""}`} aria-label={`Peça ${board.pieces[i].id}`} onClick={() => setSel(i)}>
                <PieceShape cells={rotateTimes(board.pieces[i].cells, rot[i])} className={`tc${i % 6}`} />
              </button>
            ))}
          </div>
          <button className="mg-tg-rotate" disabled={sel === null} onClick={() => sel !== null && setRot((r) => r.map((v, i) => (i === sel ? (v + 1) % 4 : v)))}>↻ Girar peça</button>
        </>
      )}
      {won && <p className="mg-win">Encaixou tudo!</p>}
    </div>
  );
}

/* ---------------- acerte a silhueta ---------------- */
function Silhouette({ config, seed, onSolved }: GameProps<SilhouetteConfig>) {
  const rounds = useMemo(() => buildSilhouetteRounds(config, createRng(hashSeed(seed))), [config, seed]);
  const [round, setRound] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);
  const won = round >= rounds.length;
  useSolvedOnce(won, onSolved);

  useEffect(() => {
    if (!reveal) return;
    const t = setTimeout(() => {
      setReveal(false);
      setRound((r) => r + 1);
    }, 800);
    return () => clearTimeout(t);
  }, [reveal]);
  useEffect(() => {
    if (wrong === null) return;
    const t = setTimeout(() => setWrong(null), 500);
    return () => clearTimeout(t);
  }, [wrong]);

  if (won) {
    return (
      <div className="mg">
        <Head title={config.title} instruction="" />
        <p className="mg-win">Você acertou todas!</p>
      </div>
    );
  }
  const current = rounds[round];
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className={`mg-shadow${reveal ? " reveal" : ""}`} role="img" aria-label={reveal ? CARD_ICON_LABELS[current.answer] : "Silhueta escondida"}>
        <CardIconArt icon={current.answer} />
      </div>
      <p className="mg-hint">Rodada {round + 1} de {rounds.length}</p>
      <div className="mg-options">
        {current.options.map((icon) => (
          <button key={icon} className={`mg-option${wrong === icon ? " wrong" : ""}${reveal && icon === current.answer ? " right" : ""}`} disabled={reveal}
            aria-label={CARD_ICON_LABELS[icon]} onClick={() => (icon === current.answer ? setReveal(true) : setWrong(icon))}>
            <CardIconArt icon={icon} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- acerte a toupeira ---------------- */
function Whack({ config, seed, onSolved }: GameProps<WhackConfig>) {
  const rng = useRef(createRng(hashSeed(seed)));
  const last = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const [tick, setTick] = useState(0);
  const won = hits >= config.hits;
  useSolvedOnce(won, onSolved);

  // Cada "rodada" espera um instante, mostra alguém num buraco e, se ninguém tocar, esconde e passa para a próxima.
  useEffect(() => {
    if (won) return setActive(null);
    setActive(null);
    let hide: ReturnType<typeof setTimeout>;
    const show = setTimeout(() => {
      const hole = nextWhackHole(rng.current, last.current);
      last.current = hole;
      setActive(hole);
      hide = setTimeout(() => setTick((t) => t + 1), config.speedMs);
    }, 250);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [tick, won, config.speedMs]);

  const hit = (i: number) => {
    if (i !== active || won) return;
    setHits((h) => h + 1);
    setTick((t) => t + 1);
  };
  return (
    <div className="mg">
      <Head title={config.title} instruction={config.instruction} />
      <div className="mg-holes">
        {Array.from({ length: WHACK_HOLES }, (_, i) => (
          <button key={i} className={`mg-hole${active === i ? " up" : ""}`} aria-label={active === i ? "Acertar" : "Buraco vazio"} onPointerDown={() => hit(i)}>
            <span className="mg-mole"><CardIconArt icon={config.icon} /></span>
            <span className="mg-dirt" />
          </button>
        ))}
      </div>
      {won ? <p className="mg-win">Você acertou todas!</p> : <p className="mg-hint">Acertos: {hits} de {config.hits}</p>}
    </div>
  );
}

/* ---------------- despachante ---------------- */
export function MinigameView({ page, onSolved }: { page: MinigamePage; onSolved: () => void }) {
  const common = { seed: page.id, onSolved };
  switch (page.game) {
    case "maze": return <Maze config={page.config} {...common} />;
    case "puzzle": return <Puzzle config={page.config} {...common} />;
    case "garden": return <Garden config={page.config} {...common} />;
    case "lock": return <Lock config={page.config} {...common} />;
    case "memory": return <Memory config={page.config} {...common} />;
    case "hangman": return <Hangman config={page.config} {...common} />;
    case "match-pairs": return <MatchPairs config={page.config} {...common} />;
    case "spot-differences": return <SpotDifferences config={page.config} {...common} />;
    case "tangram": return <Tangram config={page.config} {...common} />;
    case "silhouette": return <Silhouette config={page.config} {...common} />;
    case "whack-a-mole": return <Whack config={page.config} {...common} />;
  }
}
