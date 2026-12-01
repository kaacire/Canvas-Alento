import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CARD_TEMPLATES, addElement, addPage, canRedo, canUndo, commit, createContentPage, createEmptyCard, createHistory,
  createMinigamePage, createRng, createTextElement, duplicatePage, generateMaze, hangmanGuess, hangmanLost, hangmanStart,
  hangmanWon, hashSeed, initialProgress, isPuzzleSolved, mazeSolvable, movePage, playOrder, redo, removePage,
  restoreProgress, shufflePuzzle, undo, updateElement, validateCard, breakCoalescing, checkLock, spinDigit,
  MINIGAME_CATALOG, CARD_MINIGAMES, TANGRAM_SHAPES, tangramBoard, solveTangram, rotateTimes, normalizeCells, canPlace,
  createShapeElement, duplicateElement, CARD_SHAPES, CARD_SHAPE_RATIO, CARD_FONTS, ALENTO_COLORS,
  buildMatchBoard, buildSpotScene, buildSilhouetteRounds, nextWhackHole, WHACK_HOLES,
  type CardDocument, type ContentPage,
} from "../src/index";

const content = (d: CardDocument, i = 0) => d.pages[i] as ContentPage;
const filled = (n: number) => {
  let d = createEmptyCard();
  for (let i = 0; i < n; i++) d = addPage(d, createContentPage());
  return d;
};

describe("validação do card", () => {
  it("todos os modelos prontos são válidos", () => {
    for (const t of CARD_TEMPLATES) {
      const r = validateCard(t.build());
      assert.ok(r.ok, `${t.id}: ${!r.ok && r.errors.join("; ")}`);
    }
  });
  it("aceita 10 páginas e rejeita 11", () => {
    const d = filled(20);
    assert.equal(d.pages.length, 10);
    assert.ok(validateCard(d).ok);
    assert.equal(validateCard({ ...d, pages: [...d.pages, createContentPage()] }).ok, false);
  });
  it("mini-game conta como página", () => {
    const d = addPage(filled(9), createMinigamePage("maze"));
    assert.equal(d.pages.length, 10);
    assert.equal(addPage(d, createMinigamePage("lock")).pages.length, 10);
  });
  it("rejeita estruturas inválidas", () => {
    assert.equal(validateCard(null).ok, false);
    assert.equal(validateCard({ schemaVersion: 1, pages: [] }).ok, false);
    assert.equal(validateCard({ schemaVersion: 1, pages: [{ id: "a", kind: "minigame", game: "x", config: {} }] }).ok, false);
    const bad = createEmptyCard();
    content(bad).elements.push({ type: "icon", icon: "nope", x: 0, y: 0, w: 50, rotation: 0, id: "z" } as never);
    assert.equal(validateCard(bad).ok, false);
  });
  it("corrige excessos em vez de rejeitar (texto longo, tamanho fora da faixa)", () => {
    const d = createEmptyCard();
    Object.assign(content(d).elements[0], { text: "x".repeat(5000), size: 9999, w: 9999 });
    const r = validateCard(d);
    assert.ok(r.ok);
    if (r.ok) {
      const el = (r.value.pages[0] as ContentPage).elements[0] as any;
      assert.equal(el.text.length, 600);
      assert.equal(el.size, 72);
      assert.equal(el.w, 400);
    }
  });
  it("rejeita código de fechadura e forca fora das regras", () => {
    assert.equal(validateCard({ ...createEmptyCard(), pages: [createMinigamePage("lock", { code: [1] })] }).ok, false);
    assert.equal(validateCard({ ...createEmptyCard(), pages: [createMinigamePage("hangman", { word: "AB" })] }).ok, false);
  });
});

describe("operações e histórico", () => {
  it("desfazer/refazer, com gesto contínuo virando um único passo", () => {
    const c0 = createEmptyCard();
    const pid = c0.pages[0].id, eid = content(c0).elements[0].id;
    let h = createHistory(c0);
    for (const x of [10, 20, 30]) h = commit(h, updateElement(h.present, pid, eid, { x }), "drag");
    assert.equal(h.past.length, 1);
    assert.ok(canUndo(h) && !canRedo(h));
    h = undo(h);
    assert.equal((content(h.present).elements[0] as any).x, 40);
    h = redo(h);
    assert.equal((content(h.present).elements[0] as any).x, 30);
    h = commit(breakCoalescing(h), updateElement(h.present, pid, eid, { x: 50 }), "drag");
    assert.equal(h.past.length, 2);
  });
  it("normaliza largura e rotação", () => {
    const c = createEmptyCard();
    const el = content(c).elements[0];
    const out = updateElement(c, c.pages[0].id, el.id, { w: 9999, rotation: 270 } as never);
    assert.equal(content(out).elements[0].w, 400);
    assert.equal(content(out).elements[0].rotation, -90);
  });
  it("limita 40 elementos por página", () => {
    let c = createEmptyCard();
    for (let i = 0; i < 60; i++) c = addElement(c, c.pages[0].id, createTextElement());
    assert.equal(content(c).elements.length, 40);
  });
  it("duplicar e mover páginas", () => {
    const c = createEmptyCard();
    const d = duplicatePage(c, c.pages[0].id);
    assert.equal(d.pages.length, 2);
    assert.notEqual(d.pages[1].id, c.pages[0].id);
    assert.equal(movePage(d, 0, 1).pages[0].id, d.pages[1].id);
    assert.equal(removePage(c, c.pages[0].id).pages.length, 1, "não apaga a última página");
  });
});

describe("reprodução", () => {
  it("ordem das páginas conforme o modo das portas", () => {
    const d = filled(4);
    assert.deepEqual(playOrder({ ...d, cover: { ...d.cover, doorMode: "own" } }, 2), [2, 3, 4, 0, 1]);
    assert.deepEqual(playOrder({ ...d, cover: { ...d.cover, doorMode: "same" } }, 2), [0, 1, 2, 3, 4]);
  });
  it("retoma o progresso só se o card não mudou", () => {
    const d = filled(4);
    const saved = JSON.parse(JSON.stringify({ ...initialProgress(d), doorIndex: 1, step: 2 }));
    assert.ok(restoreProgress(d, saved));
    assert.equal(restoreProgress(addPage(d, createContentPage()), saved), null);
    assert.equal(restoreProgress(d, { ...saved, step: 99 }), null);
    assert.equal(restoreProgress(d, "lixo"), null);
  });
});

describe("mini-games", () => {
  it("todo labirinto gerado tem saída e é reproduzível pela semente", () => {
    for (let s = 0; s < 50; s++) assert.ok(mazeSolvable(generateMaze(3 + (s % 8), 3 + (s % 10), createRng(s))));
    assert.deepEqual(generateMaze(5, 7, createRng(1)).cells, generateMaze(5, 7, createRng(1)).cells);
    assert.equal(hashSeed("a"), hashSeed("a"));
  });
  it("quebra-cabeça nunca começa montado", () => {
    for (let s = 0; s < 50; s++) assert.ok(!isPuzzleSolved(shufflePuzzle({ cols: 2, rows: 2 }, createRng(s))));
  });
  it("fechadura", () => {
    assert.ok(checkLock({ code: [1, 4, 0, 2] }, [1, 4, 0, 2]));
    assert.ok(!checkLock({ code: [1, 4, 0, 2] }, [1, 4, 0]));
    assert.equal(spinDigit(9, 1), 0);
    assert.equal(spinDigit(0, -1), 9);
  });
  it("forca: vitória, derrota e letras repetidas", () => {
    let s = hangmanStart();
    for (const l of "AMOR") s = hangmanGuess({ word: "AMOR" }, s, l);
    assert.ok(hangmanWon("AMOR", s));
    s = hangmanGuess({ word: "AMOR" }, hangmanStart(), "Z");
    assert.equal(hangmanGuess({ word: "AMOR" }, s, "z").wrong, 1, "repetir não conta de novo");
    for (const l of "BCDEF") s = hangmanGuess({ word: "AMOR" }, s, l);
    assert.ok(hangmanLost({ maxErrors: 6 }, s));
  });
});

import { PLAN_CAPABILITIES, effectivePlan } from "../src/index";

describe("planos", () => {
  const now = new Date("2026-11-28T12:00:00Z");
  it("sem assinatura, inativa ou vencida = gratuito", () => {
    assert.equal(effectivePlan(null, now), "FREE");
    assert.equal(effectivePlan({ plan: "PREMIUM", status: "CANCELED", expiresAt: null }, now), "FREE");
    assert.equal(effectivePlan({ plan: "PREMIUM", status: "ACTIVE", expiresAt: "2026-11-01T00:00:00Z" }, now), "FREE");
  });
  it("premium ativo e dentro da validade", () => {
    assert.equal(effectivePlan({ plan: "PREMIUM", status: "ACTIVE", expiresAt: null }, now), "PREMIUM");
    assert.equal(effectivePlan({ plan: "PREMIUM", status: "ACTIVE", expiresAt: "2027-01-01T00:00:00Z" }, now), "PREMIUM");
  });
  it("a quantidade de cards nunca é limitada por plano", () => {
    assert.equal(PLAN_CAPABILITIES.FREE.maxExperiences, null);
    assert.equal(PLAN_CAPABILITIES.PREMIUM.maxExperiences, null);
  });
});

import { collectMediaIds, createImageElement, detectImageMime, extensionFor } from "../src/index";

describe("fotos", () => {
  const pad = (...b: number[]) => new Uint8Array([...b, ...Array(16).fill(0)]);
  const txt = (s: string, off = 0) => { const a = new Uint8Array(32); [...s].forEach((c, i) => (a[off + i] = c.charCodeAt(0))); return a; };
  it("reconhece o formato pelo conteúdo, não pelo nome", () => {
    assert.equal(detectImageMime(pad(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)), "image/png");
    assert.equal(detectImageMime(pad(0xff, 0xd8, 0xff, 0xe0)), "image/jpeg");
    assert.equal(detectImageMime(txt("GIF89a")), "image/gif");
    const webp = txt("RIFF"); "WEBP".split("").forEach((c, i) => (webp[8 + i] = c.charCodeAt(0)));
    assert.equal(detectImageMime(webp), "image/webp");
    assert.equal(detectImageMime(txt("BM")), "image/bmp");
    const avif = txt("ftypavif", 4);
    assert.equal(detectImageMime(avif), "image/avif");
  });
  it("recusa o que não é imagem aceita (SVG, texto, executável, vazio)", () => {
    assert.equal(detectImageMime(txt("<svg xmlns=")), null);
    assert.equal(detectImageMime(txt("<?xml version")), null);
    assert.equal(detectImageMime(txt("MZ")), null);
    assert.equal(detectImageMime(new Uint8Array(0)), null);
    assert.equal(extensionFor("image/jpeg"), "jpg");
  });
  it("elemento de foto valida e entra na lista de arquivos usados", () => {
    const id = "11111111-2222-4333-8444-555555555555";
    const d = createEmptyCard();
    content(d).elements.push(createImageElement(id, 0.75), createImageElement(id, 0.75));
    const r = validateCard(d);
    assert.ok(r.ok);
    if (r.ok) assert.deepEqual(collectMediaIds(r.value), [id]);
    const bad = createEmptyCard();
    content(bad).elements.push(createImageElement("nao-e-uuid", 1));
    assert.equal(validateCard(bad).ok, false);
    const wild = createEmptyCard();
    content(wild).elements.push(createImageElement(id, 9999));
    const rw = validateCard(wild);
    assert.ok(rw.ok && (rw.value.pages[0] as ContentPage).elements.at(-1)!.type === "image");
    if (rw.ok) assert.equal(((rw.value.pages[0] as ContentPage).elements.at(-1) as any).ratio, 10);
  });
});

describe("mini-games novos", () => {
  it("todo jogo do catálogo está disponível, existe em CARD_MINIGAMES e começa válido", () => {
    for (const m of MINIGAME_CATALOG) assert.ok(m.available, `${m.id} ainda está como "em breve"`);
    for (const g of CARD_MINIGAMES) {
      assert.ok(MINIGAME_CATALOG.some((m) => m.id === g), g);
      const d = addPage(createEmptyCard(), createMinigamePage(g));
      const r = validateCard(d);
      assert.ok(r.ok, `${g}: ${!r.ok && r.errors.join("; ")}`);
    }
  });

  it("tangram: toda silhueta tem peças conexas e solução", () => {
    for (const shape of TANGRAM_SHAPES) {
      const board = tangramBoard(shape);
      assert.ok(board.pieces.length >= 3 && board.pieces.length <= 6, shape);
      const total = board.pieces.reduce((n, p) => n + p.cells.length, 0);
      assert.equal(total, board.filled.size, `${shape}: as peças precisam cobrir a silhueta toda`);
      for (const p of board.pieces) {
        const set = new Set(p.cells.map(([r, c]) => `${r},${c}`));
        const seen = new Set<string>([[...set][0]]);
        const queue = [[...set][0]];
        while (queue.length) {
          const [r, c] = queue.pop()!.split(",").map(Number);
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const k = `${r + dr},${c + dc}`;
            if (set.has(k) && !seen.has(k)) { seen.add(k); queue.push(k); }
          }
        }
        assert.equal(seen.size, set.size, `${shape}: a peça ${p.id} está partida`);
      }
      assert.ok(solveTangram(board), `${shape}: sem solução`);
    }
  });

  it("tangram: girar 4 vezes volta ao início e encaixar respeita a silhueta", () => {
    const board = tangramBoard("house");
    const piece = board.pieces[0].cells;
    assert.deepEqual(rotateTimes(piece, 4), normalizeCells(piece));
    assert.deepEqual(rotateTimes(piece, 0), normalizeCells(piece));
    const sq = board.pieces.find((p) => p.id === "C")!.cells;
    assert.ok(canPlace(board, new Set(), sq, [3, 0]));
    assert.equal(canPlace(board, new Set(), sq, [0, 0]), false);
    assert.equal(canPlace(board, new Set(["3,0"]), sq, [3, 0]), false);
  });

  it("ligue os pares: as duas colunas têm todos os pares e não ficam na mesma ordem", () => {
    const pairs = createMinigamePage("match-pairs").kind === "minigame" ? (createMinigamePage("match-pairs").config as any).pairs : [];
    for (let s = 1; s <= 20; s++) {
      const b = buildMatchBoard({ pairs }, createRng(s));
      assert.deepEqual([...b.left].sort(), [0, 1, 2]);
      assert.deepEqual([...b.right].sort(), [0, 1, 2]);
      assert.equal(b.left.every((v, i) => v === b.right[i]), false);
    }
  });

  it("ache os erros: muda exatamente as posições marcadas, sempre igual para a mesma semente", () => {
    const cfg = { cols: 3, rows: 4, differences: 4, variant: 2 };
    const a = buildSpotScene(cfg, "pagina-x");
    const b = buildSpotScene(cfg, "pagina-x");
    assert.deepEqual(a, b);
    assert.equal(a.diffs.length, 4);
    a.top.forEach((icon, i) => assert.equal(icon !== a.bottom[i], a.diffs.includes(i)));
    assert.notDeepEqual(buildSpotScene({ ...cfg, variant: 3 }, "pagina-x").top, a.top);
  });

  it("silhueta: cada rodada tem 4 opções diferentes incluindo a resposta", () => {
    const rounds = buildSilhouetteRounds({ icons: ["heart", "sun", "key"] }, createRng(7));
    assert.equal(rounds.length, 3);
    for (const r of rounds) {
      assert.equal(new Set(r.options).size, 4);
      assert.ok(r.options.includes(r.answer));
    }
  });

  it("toupeira: nunca aparece duas vezes seguidas no mesmo buraco", () => {
    const rng = createRng(42);
    let prev: number | null = null;
    for (let i = 0; i < 500; i++) {
      const h = nextWhackHole(rng, prev);
      assert.ok(h >= 0 && h < WHACK_HOLES);
      assert.notEqual(h, prev);
      prev = h;
    }
  });

  it("validação corrige excessos e recusa o que não dá para jogar", () => {
    const make = (game: string, config: unknown) => ({ ...createEmptyCard(), pages: [{ id: "g", kind: "minigame", game, config }] });
    assert.equal(validateCard(make("match-pairs", { pairs: [{ icon: "heart", text: "só um" }] })).ok, false);
    assert.equal(validateCard(make("match-pairs", { pairs: [{ icon: "heart", text: "  " }, { icon: "sun", text: "b" }] })).ok, false);
    const many = Array.from({ length: 9 }, (_, i) => ({ icon: "heart", text: `par ${i}` }));
    const r = validateCard(make("match-pairs", { pairs: many }));
    assert.ok(r.ok && (r.value.pages[0] as any).config.pairs.length === 5);
    assert.equal(validateCard(make("silhouette", { icons: ["heart", "heart"] })).ok, false);
    const w = validateCard(make("whack-a-mole", { icon: "x", hits: 999, speedMs: 1 }));
    assert.ok(w.ok);
    if (w.ok) {
      const c = (w.value.pages[0] as any).config;
      assert.deepEqual([c.icon, c.hits, c.speedMs], ["heart", 15, 500]);
    }
    const t = validateCard(make("tangram", { shape: "castelo" }));
    assert.ok(t.ok && (t.value.pages[0] as any).config.shape === "house");
    const s = validateCard(make("spot-differences", { cols: 99, rows: 1, differences: 50, variant: -4 }));
    assert.ok(s.ok);
    if (s.ok) {
      const c = (s.value.pages[0] as any).config;
      assert.deepEqual([c.cols, c.rows, c.differences, c.variant], [4, 3, 5, 0]);
    }
  });
});

describe("forma, cor livre e fonte (opcionais)", () => {
  const withEl = (el: object) => {
    const d = createEmptyCard();
    (d.pages[0] as ContentPage).elements = [el as never];
    return d;
  };
  it("as 8 formas são criadas, válidas e com altura própria", () => {
    assert.equal(CARD_SHAPES.length, 8);
    for (const shape of CARD_SHAPES) {
      const el = createShapeElement(shape);
      assert.equal(el.type, "shape");
      assert.ok(CARD_SHAPE_RATIO[shape] > 0);
      assert.ok(validateCard(withEl(el)).ok, shape);
    }
  });
  it("forma desconhecida é recusada; fill inválido é descartado", () => {
    assert.equal(validateCard(withEl({ ...createShapeElement("star"), shape: "pentagono" })).ok, false);
    const r = validateCard(withEl({ ...createShapeElement("star"), fill: "vermelho" }));
    assert.ok(r.ok);
    assert.equal("fill" in (r.ok ? (r.value.pages[0] as ContentPage).elements[0] : {}), false);
    const ok = validateCard(withEl({ ...createShapeElement("circle"), fill: "#843f4c" }));
    assert.ok(ok.ok && (((ok.value.pages[0] as ContentPage).elements[0]) as { fill?: string }).fill === "#843F4C");
  });
  it("texto aceita cor livre e fonte; valores ruins são descartados sem invalidar o card", () => {
    const good = validateCard(withEl(createTextElement({ customColor: "#e3b95f", font: "Caveat" })));
    assert.ok(good.ok);
    const t = good.ok ? ((good.value.pages[0] as ContentPage).elements[0] as { customColor?: string; font?: string }) : {};
    assert.equal(t.customColor, "#E3B95F");
    assert.equal(t.font, "Caveat");
    const bad = validateCard(withEl({ ...createTextElement(), customColor: "azul", font: "Comic Sans" }));
    assert.ok(bad.ok);
    const b = bad.ok ? ((bad.value.pages[0] as ContentPage).elements[0] as object) : {};
    assert.equal("customColor" in b, false);
    assert.equal("font" in b, false);
  });
  it("card antigo (sem os campos novos) continua válido e a versão do esquema não mudou", () => {
    const old = createEmptyCard();
    const r = validateCard(old);
    assert.ok(r.ok);
    assert.equal(old.schemaVersion, 1);
  });
  it("updateElement muda cor e fonte do texto; duplicar forma gera id novo", () => {
    let d = createEmptyCard();
    const pid = d.pages[0].id;
    const sh = createShapeElement("hexagon");
    d = addElement(d, pid, sh);
    const dup = duplicateElement(d, pid, sh.id);
    assert.ok(dup.newId && dup.newId !== sh.id && dup.newId.startsWith("s"));
    const tx = (d.pages[0] as ContentPage).elements.find((e) => e.type === "text")!;
    const d2 = updateElement(d, pid, tx.id, { customColor: "#843F4C", font: "Inter" } as never);
    const t2 = (d2.pages[0] as ContentPage).elements.find((e) => e.id === tx.id) as { customColor?: string; font?: string };
    assert.deepEqual([t2.customColor, t2.font], ["#843F4C", "Inter"]);
  });
  it("catálogo de cores do Alento: 12 cores hex únicas; 3 fontes", () => {
    assert.equal(ALENTO_COLORS.length, 12);
    assert.equal(new Set(ALENTO_COLORS.map((c) => c.hex)).size, 12);
    assert.deepEqual([...CARD_FONTS], ["Lora", "Caveat", "Inter"]);
  });
});
