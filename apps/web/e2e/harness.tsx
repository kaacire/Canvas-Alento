// Monta uma tela isolada do app com uma API falsa (fetch simulado), para testar no navegador sem backend.
import ReactDOM from "react-dom/client";
import { CARD_TEMPLATES, addPage, createEmptyCard, createMinigamePage } from "@hope/shared";
import { AuthProvider } from "../src/lib/auth";
import { EditorPage } from "../src/pages/EditorPage";
import { PlayPage } from "../src/pages/PlayPage";
import { MinigamesPage } from "../src/pages/MinigamesPage";
import { GalleryPage } from "../src/pages/GalleryPage";
import { LibraryPage } from "../src/pages/LibraryPage";
import { FeedPage } from "../src/pages/FeedPage";
import { CreatorPage } from "../src/pages/CreatorPage";
import { PlansPage } from "../src/pages/PlansPage";
import { ProfilePage } from "../src/pages/ProfilePage";
import { SettingsPage } from "../src/pages/SettingsPage";
import { CreateExperiencePage } from "../src/pages/CreateExperiencePage";
import { LoginPage } from "../src/pages/LoginPage";
import { RegisterPage } from "../src/pages/RegisterPage";
import { HomePage } from "../src/pages/HomePage";
import { DashboardPage } from "../src/pages/DashboardPage";
import "../src/styles/base.css";
import "../src/styles/themes/romantic-diary.css";
import "../src/styles/themes/monochrome.css";
import "../src/styles/themes/doodle.css";
import "../src/styles/themes/modern-pastel.css";
import "../src/styles/card.css";
import "../src/styles/player.css";
import "../src/styles/editor.css";
import "../src/styles/shell.css";
import "../src/styles/pages.css";
import "../src/styles/step2.css";
import "../src/styles/step3.css";
import "../src/styles/step4.css";
import "../src/styles/step5.css";
import "../src/styles/mobile.css";
import { AppShell } from "../src/layouts/AppShell";

const q = new URLSearchParams(location.search);
const view = q.get("view") ?? "editor";
if (q.get("recentes")) localStorage.setItem("alento.recentes", JSON.stringify(["a"]));
(window as any).__path = q.get("path") ?? "/";
// Os ids das páginas são sorteados ao montar o card; guardamos o card da sessão para a recarga ver o mesmo.
const cacheKey = `harness.card.${location.search}`;
let card = (() => {
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);
  let c = q.get("tpl") === "empty" ? createEmptyCard() : CARD_TEMPLATES.find((t) => t.id === (q.get("tpl") ?? "carta-diario"))!.build();
  for (const g of (q.get("games") ?? "").split(",").filter(Boolean)) c = addPage(c, createMinigamePage(g as never));
  sessionStorage.setItem(cacheKey, JSON.stringify(c));
  return c;
})();

const w = window as any;
w.__params = { experienceId: "11111111-1111-1111-1111-111111111111", slug: "demo", username: "ana" };
w.__api = [];
if (q.get("auth")) localStorage.setItem("alento.token", "fake");
else localStorage.removeItem("alento.token");
// Feed falso: 3 cards em 2 páginas
const feedItem = (n: number) => ({
  id: `00000000-0000-4000-8000-00000000000${n}`, slug: `card-${n}`, title: `Card ${n}`, category: "RELATIONSHIP_LETTERS", theme: "DOODLE",
  publishedAt: new Date().toISOString(), pageCount: 3, preview: card.pages[0].elements ?? [],
  owner: { id: "u1", username: "ana", name: "Ana", avatarUrl: null }, likes: n, likedByMe: false, favoritedByMe: false,
});
const creator = { id: "u1", username: "ana", name: "Ana", bio: "Faço cartinhas", followers: 4, following: 1, publishedExperiences: 3, viewerFollows: false };
w.__saves = [];
w.__profileSaves = [];
w.__created = [];
const me: Record<string, unknown> = { id: "me", name: "Davi Teste", email: "d@x.com", username: "davi", bio: null, avatarUrl: null, plan: "FREE" };
w.__media = [{ id: "7a1b2c3d-0000-4000-8000-000000000009", name: "antiga.jpg", mimeType: "image/jpeg", sizeBytes: 900, createdAt: new Date().toISOString(), usedIn: 1 }];
const realFetch = window.fetch;
window.fetch = (async (url: string, init?: RequestInit) => {
  const u = String(url);
  const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
  w.__api.push(`${init?.method ?? "GET"} ${u.replace(/^.*\/api/, "")}`);
  if (u.endsWith("/auth/me")) return json({ user: me });
  if (u.endsWith("/users/me") && init?.method === "PATCH") {
    const b = JSON.parse(String(init.body));
    if (b.username === "ocupado") return json({ error: "USERNAME_TAKEN" }, 409);
    Object.assign(me, b);
    w.__profileSaves.push(b);
    return json({ user: me });
  }
  if (u.endsWith("/users/me") && init?.method === "DELETE") {
    return JSON.parse(String(init.body)).password === "certa123" ? new Response(null, { status: 204 }) : json({ error: "INVALID_CREDENTIALS" }, 401);
  }
  if (u.endsWith("/auth/password")) {
    return JSON.parse(String(init?.body)).currentPassword === "certa123" ? json({ token: "novo-token" }) : json({ error: "INVALID_CREDENTIALS" }, 401);
  }
  if (u.includes("/community/feed")) {
    const second = u.includes("cursor=");
    return json(second ? { items: [feedItem(3)], nextCursor: null } : { items: [feedItem(1), feedItem(2)], nextCursor: "abc" });
  }
  if (u.includes("/community/likes")) return json({ liked: init?.method === "POST", likes: init?.method === "POST" ? 2 : 1 });
  if (u.includes("/community/favorites")) return json({ favorited: init?.method === "POST" });
  if (u.includes("/community/follows/")) { creator.viewerFollows = init?.method === "POST"; creator.followers += init?.method === "POST" ? 1 : -1; return json({ following: creator.viewerFollows, followers: creator.followers }); }
  if (u.endsWith("/subscriptions/me")) {
    const premium = q.get("plan") === "premium";
    return json({ plan: premium ? "PREMIUM" : "FREE", capabilities: { uploadOwnFiles: premium }, subscription: null });
  }
  if (/\/media(\/|$)/.test(u) && !u.includes("/file")) {
    if (init?.method === "POST") {
      if (q.get("plan") !== "premium") return json({ error: "PLAN_REQUIRED", message: "Premium" }, 403);
      const f = { id: "7a1b2c3d-0000-4000-8000-000000000001", name: "foto.png", mimeType: "image/png", sizeBytes: 70, createdAt: new Date().toISOString(), usedIn: 0 };
      w.__media.unshift(f);
      return json({ file: f }, 201);
    }
    if (init?.method === "DELETE") { w.__media.length = 0; return json({ deleted: true, stillUsedIn: 0 }); }
    return json({ files: w.__media });
  }
  if (u.includes("/users/ana")) return json({ user: creator });
  if (u.includes("/sharing/public/")) return json({ experience: { content: card } });
  if (u.endsWith("/visibility")) {
    const b = JSON.parse(String(init?.body));
    return json({ experience: { id: "x", slug: "demo-abc", visibility: b.visibility, accessMode: b.accessMode } });
  }
  if (u.includes("/experiences/") && init?.method === "PATCH") {
    w.__saves.push(JSON.parse(String(init.body)));
    return json({ experience: {} });
  }
  if (u.includes("/experiences/")) return json({ experience: { id: "x", slug: null, visibility: "PRIVATE", accessMode: "OPEN", content: card } });
  if (u.split("?")[0].endsWith("/experiences") && init?.method === "POST") {
    w.__created.push(JSON.parse(String(init.body ?? "{}")));
    if (q.get("hold")) return new Promise<Response>(() => {});
    if (q.get("createfail")) return json({ error: "INTERNAL", message: "Falhou" }, 500);
    return json({ experience: { id: "novo-1" } }, 201);
  }
  if (u.split("?")[0].endsWith("/experiences")) {
    const day = 86400000;
    const mk = (id: string, title: string, theme: string, vis: string, ago: number, opened?: number) => ({
      id, title, category: "RELATIONSHIP_LETTERS", theme, slug: vis === "PRIVATE" ? null : "s-" + id, visibility: vis,
      updatedAt: new Date(Date.now() - ago * day).toISOString(),
      lastOpenedAt: opened === undefined ? null : new Date(Date.now() - opened * day).toISOString(),
      pageCount: 3, preview: card.pages[0]?.kind === "content" ? card.pages[0].elements : [],
    });
    const all = [mk("a", "Meu primeiro", "DOODLE", "LINK", 2, 0), mk("b", "Segundo card", "MODERN_PASTEL", "PRIVATE", 5, 1), mk("c", "Terceiro", "MONOCHROME", "PUBLISHED", 9), mk("d", "Quarto", "ROMANTIC_DIARY", "PRIVATE", 21, 14)];
    if (u.includes("recent=")) return json({ experiences: all.filter((x) => x.lastOpenedAt).sort((x, y) => +new Date(y.lastOpenedAt!) - +new Date(x.lastOpenedAt!)) });
    return json({ experiences: all });
  }
  return realFetch(url as never, init);
}) as typeof fetch;

const View = { editor: EditorPage, player: PlayPage, minigames: MinigamesPage, gallery: GalleryPage, library: LibraryPage, feed: FeedPage, creator: CreatorPage, plans: PlansPage, profile: ProfilePage, settings: SettingsPage, create: CreateExperiencePage, login: LoginPage, register: RegisterPage, home: HomePage, dashboard: DashboardPage }[view as "editor"];
ReactDOM.createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    {q.get("shell") ? <AppShell><View /></AppShell> : <View />}
  </AuthProvider>,
);
