import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORY_LABELS, THEME_LABELS, type CardElement, type Category, type ThemeKey, type Visibility } from "@hope/shared";
import { CardSheet } from "../components/card/CardSheet";
import { IconDots, IconStar } from "../components/Icons";
import { api, friendlyError } from "../lib/api";
import { editedLabel, timelineLabel } from "../lib/time";

interface Item {
  id: string;
  title: string;
  category: Category;
  theme: ThemeKey;
  slug: string | null;
  visibility: Visibility;
  updatedAt: string;
  lastOpenedAt?: string | null;
  preview?: CardElement[];
}
const VIS: Record<Visibility, string> = { PRIVATE: "Privado", LINK: "Com link", PUBLISHED: "Publicado" };

/** Miniatura do conteúdo da primeira página, desenhada com o mesmo CardSheet do editor. */
function Thumb({ item }: { item: Item }) {
  return (
    <div className="lib-thumb">
      <div className="lib-sheet" aria-hidden="true">
        <CardSheet theme={item.theme} elements={item.preview ?? []} />
      </div>
    </div>
  );
}

export function LibraryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[] | null>(null);
  const [recent, setRecent] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [menu, setMenu] = useState<string | null>(null);

  useEffect(() => {
    api<{ experiences: Item[] }>("/experiences").then((r) => setItems(r.experiences)).catch((e) => setError(friendlyError(e)));
    api<{ experiences: Item[] }>("/experiences?recent=5").then((r) => setRecent(r.experiences)).catch(() => setRecent([]));
  }, []);

  const remove = async (it: Item) => {
    setMenu(null);
    if (!window.confirm(`Excluir "${it.title}"? Isso não dá para desfazer.`)) return;
    try {
      await api(`/experiences/${it.id}`, { method: "DELETE" });
      setItems((l) => l?.filter((x) => x.id !== it.id) ?? null);
      setRecent((l) => l.filter((x) => x.id !== it.id));
    } catch (e) {
      setError(friendlyError(e));
    }
  };

  return (
    <section className="library">
      <div className="lib-head">
        <h1>Biblioteca</h1>
        <button className="btn" onClick={() => navigate("/app/criar")}>+ Novo card em branco</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {items === null && !error && <p>Carregando…</p>}
      {items?.length === 0 && <p>Você ainda não criou nenhum card. Comece por um <Link to="/app/modelos">modelo</Link>.</p>}

      {recent.length > 0 && (
        <>
          <h2 className="al-sub">Abertos recentemente</h2>
          <ol className="lib-timeline" aria-label="Últimos cards abertos">
            {recent.map((it, i) => (
              <li key={it.id}>
                <span className={`lib-dot${i === 0 ? " on" : ""}`} aria-hidden="true" />
                <small>{it.lastOpenedAt ? timelineLabel(it.lastOpenedAt) : ""}</small>
                <Link to={`/editar/${it.id}`} className="lib-recent" aria-label={`Abrir ${it.title}`}>
                  <Thumb item={it} />
                  <strong>{it.title}</strong>
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}

      {items && items.length > 0 && <h2 className="al-sub">Meus cards</h2>}
      <ul className="lib">
        {items?.map((it) => (
          <li key={it.id}>
            <Link to={`/editar/${it.id}`} className="lib-tile" aria-label={`Editar ${it.title}`}>
              <Thumb item={it} />
            </Link>
            <div className="lib-chip">
              <IconStar size={20} />
              <button className="lib-more" aria-label={`Ações de ${it.title}`} aria-expanded={menu === it.id} onClick={() => setMenu(menu === it.id ? null : it.id)}>
                <IconDots size={24} />
              </button>
              {menu === it.id && (
                <div className="lib-menu lib-actions">
                  <Link to={`/editar/${it.id}`}>Editar</Link>
                  {(it.category === "FLASHCARDS" || it.category === "QUIZ") && <Link to={`/app/criar/estudar/${it.id}`}>Continuar estudo</Link>}
                  {it.slug && it.visibility !== "PRIVATE" && <Link to={`/e/${it.slug}`}>Abrir</Link>}
                  <button onClick={() => remove(it)}>Excluir</button>
                </div>
              )}
            </div>
            <div className="lib-info">
              <strong>{it.title}</strong>
              <small>{CATEGORY_LABELS[it.category]} · {THEME_LABELS[it.theme]}</small>
              <small>{VIS[it.visibility]} · {editedLabel(it.updatedAt)}</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
