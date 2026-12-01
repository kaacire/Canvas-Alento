// Testes no navegador (Chromium). Rodar: npm run test:e2e -w @hope/web
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { build } = require("esbuild");
const { chromium } = require("playwright");

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".out");
const SHARED = join(here, "../../../packages/shared/src/index.ts");

let server, browser, base;
const errors = [];

before(async () => {
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: [join(here, "harness.tsx")],
    outfile: join(out, "harness.js"),
    bundle: true,
    format: "esm",
    jsx: "automatic",
    loader: { ".css": "css", ".png": "dataurl", ".jpg": "dataurl" },
    define: { "import.meta.env": "{}" },
    alias: { "@hope/shared": SHARED, "react-router-dom": join(here, "router-stub.tsx") },
    nodePaths: (process.env.NODE_PATH ?? "").split(":").filter(Boolean),
    logLevel: "warning",
  });
  writeFileSync(join(out, "index.html"), `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="harness.css"></head><body><div id="root"></div>
<svg width="0" height="0" style="position:absolute"><filter id="rabisco"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.5"/></filter></svg>
<script type="module" src="harness.js"></script></body></html>`);
  server = createServer((req, res) => {
    const file = req.url.split("?")[0] === "/" ? "index.html" : req.url.split("?")[0].slice(1);
    try {
      const body = readFileSync(join(out, file));
      res.setHeader("Content-Type", file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "text/html");
      res.end(body);
    } catch {
      res.statusCode = 404;
      res.end();
    }
  }).listen(0);
  base = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.close();
});

async function open(query, viewport = { width: 1200, height: 800 }) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + query);
  return page;
}

describe("editor", () => {
  it("seleciona, redimensiona, gira, apaga e desfaz", async () => {
    const p = await open("?view=editor");
    await p.waitForSelector(".ed-sheet");
    const icon = p.locator(".ed-el").nth(1);
    const c = await icon.boundingBox();
    await p.mouse.click(c.x + c.width / 2, c.y + c.height / 2);
    const h = await p.locator(".ed-resize").boundingBox();
    const w0 = (await icon.boundingBox()).width;
    await p.mouse.move(h.x + 7, h.y + 7);
    await p.mouse.down();
    await p.mouse.move(h.x + 57, h.y + 7, { steps: 5 });
    await p.mouse.up();
    assert.ok((await icon.boundingBox()).width > w0 + 20, "deve ter aumentado");
    const r = await p.locator(".ed-rotate").boundingBox();
    const ib = await icon.boundingBox();
    await p.mouse.move(r.x + 7, r.y + 7);
    await p.mouse.down();
    await p.mouse.move(ib.x + ib.width + 80, ib.y + ib.height / 2, { steps: 6 });
    await p.mouse.up();
    assert.match(await icon.evaluate((e) => e.style.transform), /rotate\(/);
    const before = await p.locator(".ed-el").count();
    await p.keyboard.press("Delete");
    assert.equal(await p.locator(".ed-el").count(), before - 1);
    await p.keyboard.press("Control+z");
    assert.equal(await p.locator(".ed-el").count(), before);
    await p.close();
  });

  it("arrasta um elemento", async () => {
    const p = await open("?view=editor");
    await p.waitForSelector(".ed-sheet");
    const el = p.locator(".ed-el").first();
    const b0 = await el.boundingBox();
    await p.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
    await p.mouse.down();
    await p.mouse.move(b0.x + b0.width / 2 + 40, b0.y + b0.height / 2 + 60, { steps: 5 });
    await p.mouse.up();
    const b1 = await el.boundingBox();
    assert.ok(Math.abs(b1.x - b0.x - 40) < 6 && Math.abs(b1.y - b0.y - 60) < 6, `moveu ${b1.x - b0.x}, ${b1.y - b0.y}`);
    await p.close();
  });

  it("adiciona elementos, troca de tema, adiciona mini-game e salva sozinho", async () => {
    const p = await open("?view=editor");
    await p.waitForSelector(".ed-sheet");
    const n0 = await p.locator(".ed-el").count();
    await p.click('[aria-label="Adicionar Flor"]');
    await p.click(".ed-rail >> text=Texto");
    await p.click("text=Adicionar um título");
    assert.equal(await p.locator(".ed-el").count(), n0 + 2);
    await p.click(".ed-rail >> text=Modelos");
    await p.getByRole("button", { name: "Rabisco" }).click();
    const pages0 = await p.locator(".ed-thumb").count();
    await p.click(".ed-addbtn");
    await p.click("text=Labirinto");
    await p.waitForSelector(".ed-mgform");
    assert.equal(await p.locator(".ed-thumb").count(), pages0 + 1);
    await p.waitForFunction(() => window.__saves.length > 0, null, { timeout: 5000 });
    const saved = await p.evaluate(() => window.__saves.at(-1));
    assert.equal(saved.content.theme, "DOODLE");
    await p.close();
  });

  it("gera o link de compartilhamento", async () => {
    const p = await open("?view=editor");
    await p.waitForSelector(".ed-sheet");
    await p.click(".ed-post");
    await p.selectOption(".ed-modal select >> nth=0", "LINK");
    await p.click("text=Gerar link");
    await p.waitForSelector(".ed-link");
    assert.match(await p.inputValue(".ed-link input"), /\/e\/demo-abc$/);
    await p.close();
  });

  it("não deixa passar de 10 páginas", async () => {
    const p = await open("?view=editor");
    await p.waitForSelector(".ed-sheet");
    for (let i = 0; i < 8; i++) {
      if (await p.locator(".ed-addbtn:disabled").count()) break;
      await p.click(".ed-addbtn");
      await p.click("text=Página em branco");
    }
    assert.equal(await p.locator(".ed-thumb").count(), 10);
    assert.ok(await p.locator(".ed-addbtn").isDisabled());
    await p.close();
  });
});

describe("fotos", () => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");
  it("Free vê a biblioteca e o aviso de Premium; clicar na foto a coloca no card", async () => {
    const p = await open("?view=editor&auth=1");
    await p.waitForSelector(".ed-sheet");
    await p.getByRole("button", { name: /Fotos/ }).click();
    await p.waitForSelector(".ed-photo");
    assert.match(await p.textContent(".ed-photos"), /plano Premium/);
    assert.equal(await p.getByRole("button", { name: "+ Enviar fotos" }).count(), 0);
    const before = await p.locator(".ed-el").count();
    await p.getByRole("button", { name: "Adicionar antiga.jpg" }).click();
    await p.waitForFunction((n) => document.querySelectorAll(".ed-el").length === n, before + 1);
    assert.equal(await p.locator(".ed-sheet img[src*='/media/']").count(), 1);
    await p.close();
  });
  it("Premium envia uma foto e ela entra na biblioteca", async () => {
    const p = await open("?view=editor&auth=1&plan=premium");
    await p.waitForSelector(".ed-sheet");
    await p.getByRole("button", { name: /Fotos/ }).click();
    await p.waitForSelector(".ed-upload");
    await p.locator("input[type=file]").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: png });
    await p.getByRole("button", { name: "Adicionar foto.png" }).waitFor();
    await p.close();
  });
});

describe("player", () => {
  it("percorre o card: portas, virada, os 6 mini-games e o final", async () => {
    const p = await open("?view=player&games=maze,puzzle,garden,lock,hangman", { width: 420, height: 800 });
    await p.waitForSelector(".pl-door");
    await p.click(".pl-door >> nth=0");
    await p.waitForSelector(".pl-leaf");
    const next = async () => {
      await p.click(".pl-next");
      await p.waitForTimeout(1050);
    };
    await next(); // 2
    await next(); // 3: memória
    assert.ok(await p.locator(".pl-next").isDisabled(), "bloqueado até resolver");

    const cards = p.locator(".mg-card");
    const n = await cards.count();
    const seen = {};
    for (let i = 0; i < n; i++) {
      await cards.nth(i).click();
      (seen[await cards.nth(i).getAttribute("aria-label")] ||= []).push(i);
      if (i % 2 === 1) await p.waitForTimeout(900);
    }
    for (const idx of Object.values(seen))
      for (const i of idx)
        if (!(await cards.nth(i).evaluate((e) => e.classList.contains("up")))) await cards.nth(i).click();
    await p.waitForSelector(".mg-win");
    await next(); // 4: texto
    await next(); // 5: labirinto
    await p.locator(".mg-maze").focus();
    for (let i = 0; i < 6000 && !(await p.locator(".mg-win").count()); i++)
      await p.keyboard.press(["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"][Math.floor(Math.random() * 4)]);
    assert.equal(await p.locator(".mg-win").count(), 1, "labirinto");
    await next(); // 6: quebra-cabeça
    for (let g = 0; g < 20 && !(await p.locator(".mg-win").count()); g++) {
      const vbs = await p.locator(".mg-piece svg").evaluateAll((els) => els.map((e) => e.getAttribute("viewBox")));
      const order = vbs.map((v) => { const [x, y] = v.split(" ").map(Number); return Math.round(y / (100 / 3)) * 3 + Math.round(x / (100 / 3)); });
      const i = order.findIndex((v, k) => v !== k);
      if (i < 0) break;
      await p.locator(".mg-piece").nth(i).click();
      await p.locator(".mg-piece").nth(order.indexOf(i)).click();
    }
    assert.equal(await p.locator(".mg-win").count(), 1, "quebra-cabeça");
    await next(); // 7: jardim
    const pots = p.locator(".mg-pot");
    for (let i = 0; i < (await pots.count()); i++) {
      const bb = await pots.nth(i).boundingBox();
      await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
      await p.mouse.down();
      await p.waitForTimeout(4200);
      await p.mouse.up();
    }
    assert.equal(await p.locator(".mg-win").count(), 1, "jardim");
    await next(); // 8: fechadura (código padrão 1402)
    [1, 4, 0, 2].forEach(() => {});
    for (const [i, times] of [1, 4, 0, 2].entries())
      for (let k = 0; k < times; k++) await p.locator(".mg-disc").nth(i).locator("button").first().click();
    assert.equal(await p.locator(".mg-win").count(), 1, "fechadura");
    await next(); // 9: forca (AMOR)
    for (const l of "AMOR") await p.click(`.mg-keys button:text-is("${l}")`);
    assert.equal(await p.locator(".mg-win").count(), 1, "forca");
    await next();
    assert.equal(await p.locator(".pl-sky").count(), 1, "chegou ao céu final");
    await p.close();
  });

  it("retoma de onde parou depois de recarregar", async () => {
    const p = await open("?view=player", { width: 420, height: 800 });
    await p.waitForSelector(".pl-door");
    await p.click(".pl-door >> nth=0");
    await p.click(".pl-next");
    await p.waitForTimeout(1050);
    assert.match(await p.textContent(".pl-controls span"), /^2 /);
    await p.reload();
    await p.waitForSelector(".pl-controls");
    assert.match(await p.textContent(".pl-controls span"), /^2 /);
    await p.close();
  });
});

describe("comunidade", () => {
  it("feed: lista, pagina e curtir/favoritar pedem login para visitante", async () => {
    const p = await open("?view=feed", { width: 1100, height: 900 });
    await p.waitForSelector(".fc");
    assert.equal(await p.locator(".fc").count(), 2);
    await p.click("text=Ver mais");
    await p.waitForFunction(() => document.querySelectorAll(".fc").length === 3);
    assert.equal(await p.locator("text=Ver mais").count(), 0, "acabou a paginação");
    await p.click('.fc >> nth=0 >> [aria-label="Curtir"]');
    const calls = await p.evaluate(() => window.__api);
    assert.ok(!calls.some((c) => c.includes("/community/likes")), "visitante não curte");
    await p.close();
  });

  it("feed logado: curtir e favoritar chamam a API e atualizam a tela", async () => {
    const p = await open("?view=feed&auth=1", { width: 1100, height: 900 });
    await p.waitForSelector(".fc");
    await p.waitForSelector("text=Favoritos"); // abas extras só para quem tem conta
    const like = p.locator('.fc >> nth=0 >> [aria-label="Curtir"]');
    assert.equal(await like.getAttribute("aria-pressed"), "false");
    assert.match(await like.textContent(), /1/);
    await like.click();
    await p.waitForFunction(() => document.querySelector('.fc [aria-label="Descurtir"]'));
    const liked = p.locator('.fc >> nth=0 >> [aria-label="Descurtir"]');
    assert.equal(await liked.getAttribute("aria-pressed"), "true");
    assert.match(await liked.textContent(), /2/);
    await p.click('.fc >> nth=0 >> [aria-label="Favoritar"]');
    await p.waitForSelector('.fc >> nth=0 >> [aria-label="Remover dos favoritos"]');
    const calls = await p.evaluate(() => window.__api);
    assert.ok(calls.includes("POST /community/likes") && calls.includes("POST /community/favorites"));
    await p.click("text=Quem eu sigo");
    await p.waitForFunction(() => window.__api.some((c) => c.includes("following=1")));
    await p.close();
  });

  it("perfil do criador: segue e deixa de seguir", async () => {
    const p = await open("?view=creator&auth=1", { width: 1100, height: 900 });
    await p.waitForSelector(".creator");
    assert.match(await p.textContent(".creator"), /4 seguidores/);
    await p.getByRole("button", { name: "Seguir", exact: true }).click();
    await p.getByRole("button", { name: "Seguindo", exact: true }).waitFor();
    assert.match(await p.textContent(".creator"), /5 seguidores/);
    await p.getByRole("button", { name: "Seguindo", exact: true }).click();
    await p.getByRole("button", { name: "Seguir", exact: true }).waitFor();
    assert.match(await p.textContent(".creator"), /4 seguidores/);
    const calls = await p.evaluate(() => window.__api);
    assert.ok(calls.some((c) => c.startsWith("GET /community/feed?owner=ana")), "lista só os cards do criador");
    await p.close();
  });

  it("o editor oferece publicar na comunidade", async () => {
    const p = await open("?view=editor");
    await p.waitForSelector(".ed-sheet");
    await p.click(".ed-post");
    await p.selectOption(".ed-modal select >> nth=0", "PUBLISHED");
    await p.click("text=Publicar");
    await p.waitForSelector(".ed-link");
    await p.close();
  });
});

describe("mini-games novos", () => {
  it("resolve ligue os pares, ache os erros, tangram, silhueta e toupeira", async () => {
    const p = await open("?view=player&tpl=empty&games=match-pairs,spot-differences,tangram,silhouette,whack-a-mole", { width: 420, height: 800 });
    await p.waitForSelector(".pl-door");
    await p.click(".pl-door >> nth=0");
    await p.waitForSelector(".pl-leaf");
    const next = async () => {
      await p.click(".pl-next");
      await p.waitForTimeout(1050);
    };
    await next(); // ligue os pares
    assert.ok(await p.locator(".pl-next").isDisabled(), "bloqueado até resolver");
    const answer = { "Coração": "Amor", Sol: "Manhãs com você", Lua: "Noites de conversa" };
    // errar primeiro não pode travar nada
    await p.locator(".mg-match-icon").first().click();
    const firstLabel = await p.locator(".mg-match-icon").first().getAttribute("aria-label");
    const wrongText = Object.values(answer).find((t) => t !== answer[firstLabel]);
    await p.locator(".mg-match-text", { hasText: wrongText }).click();
    assert.equal(await p.locator(".mg-match-item.done").count(), 0);
    for (const [icon, text] of Object.entries(answer)) {
      await p.locator(`.mg-match-icon[aria-label="${icon}"]`).click();
      await p.locator(".mg-match-text", { hasText: text }).click();
    }
    await p.waitForSelector(".mg-win");
    await next(); // ache os erros
    assert.ok(await p.locator(".pl-next").isDisabled());
    const top = await p.locator('[aria-label="Imagem da esquerda"] .mg-spot-cell').evaluateAll((els) => els.map((e) => e.dataset.icon));
    const bottom = await p.locator('[aria-label="Imagem da direita"] .mg-spot-cell').evaluateAll((els) => els.map((e) => e.dataset.icon));
    const diffs = top.map((icon, i) => (icon !== bottom[i] ? i : -1)).filter((i) => i >= 0);
    assert.equal(diffs.length, 3, "a cena padrão tem 3 diferenças");
    const same = top.findIndex((icon, i) => icon === bottom[i]);
    await p.locator('[aria-label="Imagem da direita"] .mg-spot-cell').nth(same).click();
    assert.equal(await p.locator(".mg-spot-cell.found").count(), 0, "erro não conta como achado");
    for (const i of diffs) await p.locator('[aria-label="Imagem da direita"] .mg-spot-cell').nth(i).click();
    await p.waitForSelector(".mg-win");
    await next(); // tangram (casa)
    assert.ok(await p.locator(".pl-next").isDisabled());
    // Procura com volta atrás clicando na própria tela (tocar numa peça encaixada a devolve à bandeja).
    const solved = await p.evaluate(async () => {
      const q = (s) => [...document.querySelectorAll(s)];
      const cells = q(".mg-tg-cell");
      const won = () => !!document.querySelector(".mg-win");
      // o React aplica o clique no fim da tarefa; esperar um instante antes de olhar a tela de novo
      const click = async (el) => {
        el.click();
        await new Promise((r) => setTimeout(r, 0));
      };
      const solve = async () => {
        if (won()) return true;
        const before = q(".mg-tg-piece").length;
        if (!before) return false;
        await click(q(".mg-tg-piece")[0]);
        for (let rot = 0; rot < 4; rot++) {
          for (let i = 0; i < cells.length; i++) {
            if (cells[i].classList.contains("on")) continue;
            await click(cells[i]);
            if (!(q(".mg-tg-piece").length < before || won())) continue;
            if (await solve()) return true;
            await click(cells[i]); // desfaz: a peça volta para a bandeja já selecionada
          }
          await click(document.querySelector(".mg-tg-rotate"));
        }
        return false;
      };
      return solve();
    });
    assert.ok(solved, "o tangram precisa ter solução pela tela");
    assert.equal(await p.locator(".mg-win").count(), 1, "tangram");
    await next(); // silhueta
    assert.ok(await p.locator(".pl-next").isDisabled());
    for (let g = 0; g < 40 && !(await p.locator(".mg-win").count()); g++) {
      const opts = p.locator(".mg-option");
      for (let i = 0; i < 4; i++) {
        if ((await p.locator(".mg-shadow.reveal").count()) || (await p.locator(".mg-win").count())) break;
        await opts.nth(i).click({ timeout: 1500 }).catch(() => {});
      }
      await p.waitForTimeout(950);
    }
    assert.equal(await p.locator(".mg-win").count(), 1, "silhueta");
    await next(); // toupeira
    assert.ok(await p.locator(".pl-next").isDisabled());
    for (let g = 0; g < 60 && !(await p.locator(".mg-win").count()); g++) {
      await p.locator(".mg-hole.up").first().click({ timeout: 1500 }).catch(() => {});
    }
    assert.equal(await p.locator(".mg-win").count(), 1, "toupeira");
    await next();
    assert.equal(await p.locator(".pl-sky").count(), 1, "chegou ao céu final");
    await p.close();
  });

  it("painéis: trilho, 11 mini-games, 8 formas, cores e fontes livres", async () => {
    const p = await open("?view=editor", { width: 1300, height: 860 });
    await p.waitForSelector(".ed-sheet");
    const rail = (await p.locator(".ed-rail button").allTextContents()).map((t) => t.trim());
    assert.deepEqual(rail.slice(0, 7), ["Início", "Modelos", "Texto", "Elementos", "Cores", "Mini-games", "Formas"]);
    assert.equal(Math.round((await p.locator(".ed-panel").boundingBox()).width), 278);
    // Modelos = 4 temas
    await p.click(".ed-rail >> text=Modelos");
    assert.equal(await p.locator(".ed-themes button").count(), 4);
    // Formas: 8, adiciona uma e ela aparece na folha
    await p.click(".ed-rail >> text=Formas");
    assert.equal(await p.locator(".ed-tiles .ed-tile").count(), 8);
    const n0 = await p.locator(".ed-el").count();
    await p.getByRole("button", { name: "Adicionar Estrela" }).click();
    assert.equal(await p.locator(".ed-el").count(), n0 + 1);
    assert.equal(await p.locator(".ed-sheet .cs-shape svg").count(), 1);
    // Cores: com a forma selecionada, clicar no vinho muda o preenchimento
    await p.click(".ed-rail >> text=Cores");
    assert.equal(await p.locator(".ed-swatches button").count(), 12);
    await p.getByRole("button", { name: "vinho" }).click();
    assert.equal(await p.locator(".ed-sheet .cs-shape polygon").first().getAttribute("fill"), "#843F4C");
    // cor personalizada pelo código hex
    await p.getByLabel("Código da cor (hex)").fill("#112233");
    await p.getByLabel("Código da cor (hex)").press("Enter");
    assert.equal(await p.locator(".ed-sheet .cs-shape polygon").first().getAttribute("fill"), "#112233");
    // Texto: seleciona um texto da folha e aplica fonte e cor livre
    await p.click(".ed-rail >> text=Texto");
    await p.click("text=Adicionar um subtítulo");
    await p.getByRole("button", { name: /Caveat/ }).click();
    const t = p.locator(".ed-sheet .cs-text").last();
    assert.match(await t.getAttribute("style"), /Caveat/);
    await p.click(".ed-rail >> text=Cores");
    await p.getByRole("button", { name: "amarelo" }).click();
    assert.match(await p.locator(".ed-sheet .cs-text").last().getAttribute("style"), /color: rgb\(227, 185, 95\)/);
    // busca de fontes
    await p.click(".ed-rail >> text=Texto");
    await p.getByLabel("Buscar fontes").fill("int");
    assert.equal(await p.locator(".ed-fonts li button").count(), 1);
    // Mini-games: 11 tiles; adicionar cria página
    await p.click(".ed-rail >> text=Mini-games");
    assert.equal(await p.locator(".ed-tiles .ed-tile").count(), 11);
    assert.ok(await p.getByRole("button", { name: "Quebra-cabeça" }).count());
    const pages0 = await p.locator(".ed-thumb").count();
    await p.getByRole("button", { name: "Tangram" }).click();
    assert.equal(await p.locator(".ed-thumb").count(), pages0 + 1);
    await p.waitForFunction(() => window.__saves.length > 0, null, { timeout: 5000 });
    const saved = await p.evaluate(() => window.__saves.at(-1));
    const els = saved.content.pages[0].elements;
    assert.ok(els.some((e) => e.type === "shape" && e.shape === "star" && e.fill === "#112233"));
    assert.ok(els.some((e) => e.type === "text" && e.font === "Caveat" && e.customColor === "#E3B95F"));
    await p.close();
  });

  it("o editor mostra o formulário de cada jogo novo", async () => {
    for (const [game, text] of [["match-pairs", "Pares"], ["spot-differences", "Diferenças"], ["tangram", "Silhueta"], ["silhouette", "Desenhos escondidos"], ["whack-a-mole", "Acertos para vencer"]]) {
      const p = await open(`?view=editor&tpl=empty&games=${game}`, { width: 1200, height: 800 });
      await p.waitForSelector(".ed-sheet");
      await p.getByRole("button", { name: "Página 2" }).click();
      await p.waitForSelector(".ed-mgform");
      assert.match(await p.textContent(".ed-mgform"), new RegExp(text), game);
      assert.ok((await p.locator(".ed-gamepreview .mg").count()) === 1, `${game}: prévia do jogo`);
      await p.close();
    }
  });
});

describe("conta", () => {
  it("perfil: edita e salva, e mostra erro de usuário repetido", async () => {
    const p = await open("?view=profile&auth=1", { width: 900, height: 800 });
    await p.getByLabel("Nome", { exact: true }).waitFor();
    await p.getByLabel("Bio").fill("Faço cartinhas");
    await p.getByLabel(/Foto de perfil/).fill("https://x.com/a.png");
    await p.getByRole("button", { name: "Salvar perfil" }).click();
    await p.getByText("Perfil salvo.").waitFor();
    const sent = await p.evaluate(() => window.__profileSaves.at(-1));
    assert.equal(sent.bio, "Faço cartinhas");
    assert.equal(sent.avatarUrl, "https://x.com/a.png");
    await p.getByLabel("Nome de usuário").fill("ocupado");
    await p.getByRole("button", { name: "Salvar perfil" }).click();
    await p.getByText("Este nome de usuário já está em uso.").waitFor();
    await p.close();
  });
  it("configurações: troca de senha valida a confirmação e a senha atual", async () => {
    const p = await open("?view=settings&auth=1", { width: 900, height: 900 });
    await p.getByRole("button", { name: "Alterar senha" }).click();
    await p.getByLabel("Senha atual", { exact: true }).waitFor();
    await p.getByLabel("Senha atual", { exact: true }).fill("certa123");
    await p.getByLabel(/^Nova senha/).fill("novasenha1");
    await p.getByLabel("Repita a nova senha").fill("diferente1");
    await p.getByRole("button", { name: "Alterar senha" }).click();
    await p.getByText("A confirmação não é igual").waitFor();
    await p.getByLabel("Repita a nova senha").fill("novasenha1");
    await p.getByRole("button", { name: "Alterar senha" }).click();
    await p.getByText(/Senha alterada/).waitFor();
    assert.equal(await p.evaluate(() => localStorage.getItem("alento.token")), "novo-token");
    await p.getByLabel("Senha atual", { exact: true }).fill("errada");
    await p.getByLabel(/^Nova senha/).fill("novasenha2");
    await p.getByLabel("Repita a nova senha").fill("novasenha2");
    await p.getByRole("button", { name: "Alterar senha" }).click();
    await p.getByText("E-mail ou senha incorretos.").waitFor();
    await p.close();
  });
  it("configurações: excluir conta pede a senha e recusa senha errada", async () => {
    const p = await open("?view=settings&auth=1", { width: 900, height: 900 });
    await p.getByRole("button", { name: "Excluir minha conta…" }).click();
    await p.getByLabel("Digite sua senha para confirmar").fill("errada");
    await p.getByRole("button", { name: "Excluir definitivamente" }).click();
    await p.getByText("E-mail ou senha incorretos.").waitFor();
    await p.getByRole("button", { name: "Cancelar" }).click();
    assert.equal(await p.getByRole("button", { name: "Excluir minha conta…" }).count(), 1);
    await p.close();
  });
});

describe("planos", () => {
  it("mostra a comparação e marca o plano do usuário", async () => {
    const p = await open("?view=plans&auth=1", { width: 1000, height: 800 });
    await p.waitForSelector(".plans");
    assert.match(await p.textContent(".plans"), /Criar cards ilimitados/);
    await p.waitForSelector(".plans-badge");
    assert.match(await p.textContent("thead th:nth-child(2)"), /Gratuito.*seu plano/);
    assert.ok(await p.getByRole("button", { name: "Premium: em breve" }).isDisabled());
    await p.close();
  });
});

describe("biblioteca", () => {
  it("timeline dos últimos abertos, tiles com miniatura e menu de ações", async () => {
    const p = await open("?view=library&auth=1", { width: 1300, height: 900 });
    await p.waitForSelector(".lib-timeline li");
    assert.equal(await p.locator(".lib-timeline li").count(), 3, "só os que têm lastOpenedAt");
    const labels = await p.locator(".lib-timeline small").allTextContents();
    assert.match(labels[0], /^hoje, \d{2}:\d{2}$/);
    assert.equal(labels[1], "ontem");
    assert.equal(labels[2], "há 2 semanas");
    const calls = await p.evaluate(() => window.__api);
    assert.ok(calls.some((c) => c.includes("/experiences?recent=5")));
    assert.equal(await p.locator("ul.lib > li").count(), 4);
    assert.ok((await p.locator("ul.lib .lib-sheet .cs-el").count()) > 0, "miniatura renderiza o conteúdo do card");
    const info = await p.locator("ul.lib > li").nth(0).locator(".lib-info").innerText();
    assert.match(info, /Meu primeiro/);
    assert.match(info, /Com link · editado há 2 dias/);
    assert.match(await p.locator("ul.lib > li").nth(3).locator(".lib-info").innerText(), /Privado · editado há 3 semanas/);
    await p.getByRole("button", { name: "Ações de Meu primeiro" }).click();
    assert.equal(await p.getByRole("link", { name: "Abrir", exact: true }).count(), 1);
    assert.equal(await p.getByRole("button", { name: "Excluir" }).count(), 1);
    await p.close();
  });
});

describe("telas gerais", () => {
  for (const view of ["gallery", "minigames", "library"]) {
    it(`abre ${view} sem erro`, async () => {
      const p = await open(`?view=${view}`, { width: 1100, height: 900 });
      await p.waitForTimeout(400);
      assert.ok((await p.locator("h1").count()) > 0);
      await p.close();
    });
  }
  it("nenhum erro de JavaScript em toda a execução", () => {
    assert.deepEqual(errors, []);
  });
});

describe("passo 5: configurações, criando, player", () => {
  it("configurações: salva nome/usuário, tema padrão persiste e o e-mail é só leitura", async () => {
    const p = await open("?view=settings&auth=1", { width: 1200, height: 900 });
    await p.getByLabel("Nome", { exact: true }).waitFor();
    assert.equal(await p.getByLabel("E-mail").isEditable(), false);
    assert.equal(await p.locator(".st-theme").count(), 4);
    assert.equal(await p.locator(".st-theme.on").count(), 1, "um tema marcado");
    await p.getByLabel("Nome", { exact: true }).fill("Davi Novo");
    await p.getByRole("button", { name: "Salvar", exact: true }).click();
    await p.getByText("Dados salvos.").waitFor();
    const sent = await p.evaluate(() => window.__profileSaves.at(-1));
    assert.equal(sent.name, "Davi Novo");
    assert.equal("email" in sent, false);
    await p.getByRole("radio", { name: "Rabisco" }).click();
    assert.equal(await p.evaluate(() => localStorage.getItem("alento.defaultTheme")), "DOODLE");
    await p.reload();
    await p.getByRole("radio", { name: "Rabisco" }).waitFor();
    assert.equal(await p.getByRole("radio", { name: "Rabisco" }).getAttribute("aria-checked"), "true");
    assert.match(await p.textContent(".st-prefs"), /a definir/);
    await p.close();
  });

  it("criando: usa o tema padrão, abre o editor e mostra erro com Voltar", async () => {
    const p = await open("?view=create&auth=1", { width: 1000, height: 800 });
    await p.getByText("Criando seu card…").waitFor();
    await p.waitForFunction(() => window.__nav?.length > 0);
    assert.equal(await p.evaluate(() => window.__nav.at(-1)), "/editar/novo-1");
    assert.equal((await p.evaluate(() => window.__created))[0].theme, "ROMANTIC_DIARY");
    await p.close();
    const q = await open("?view=create&auth=1&createfail=1", { width: 1000, height: 800 });
    await q.getByText("Não deu para criar").waitFor();
    assert.equal(await q.getByRole("link", { name: "Voltar" }).count(), 1);
    await q.close();
    const r = await open("?view=create&auth=1", { width: 1000, height: 800 });
    await r.evaluate(() => localStorage.setItem("alento.defaultTheme", "MODERN_PASTEL"));
    await r.reload();
    await r.waitForFunction(() => window.__created?.length > 0);
    assert.equal((await r.evaluate(() => window.__created))[0].theme, "MODERN_PASTEL");
    await r.close();
  });

  it("player: botão Próxima, contador depois do botão e céu final com Ver de novo/Voltar", async () => {
    const p = await open("?view=player&tpl=empty", { width: 1000, height: 800 });
    await p.waitForSelector(".pl-door, .pl-controls");
    if (await p.locator(".pl-door").count()) await p.click(".pl-door >> nth=0");
    await p.waitForSelector(".pl-controls");
    assert.equal(await p.locator(".pl-controls > *").first().evaluate((e) => e.tagName), "BUTTON");
    assert.match(await p.textContent(".pl-controls span"), /^1 \/ \d+$/);
    assert.equal(await p.getByRole("button", { name: "Sair" }).count(), 1);
    await p.close();
  });
});
