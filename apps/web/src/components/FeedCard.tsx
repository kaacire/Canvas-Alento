import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORY_LABELS, THEME_LABELS, type FeedItem } from "@hope/shared";
import { CardSheet } from "./card/CardSheet";
import { api, friendlyError } from "../lib/api";
import { useAuth } from "../lib/auth";

/** Card da comunidade: miniatura, criador, curtir, favoritar e abrir. */
export function FeedCard({ item }: { item: FeedItem }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(item.likedByMe);
  const [likes, setLikes] = useState(item.likes);
  const [faved, setFaved] = useState(item.favoritedByMe);
  const [error, setError] = useState("");

  const needLogin = () => navigate("/entrar", { state: { from: "/comunidade" } });
  const body = { targetType: "EXPERIENCE", targetId: item.id };

  const toggleLike = async () => {
    if (!user) return needLogin();
    const next = !liked;
    setLiked(next); // otimista; volta se a API recusar
    setLikes((n) => n + (next ? 1 : -1));
    try {
      const r = await api<{ likes: number }>("/community/likes", { method: next ? "POST" : "DELETE", body });
      setLikes(r.likes);
      setError("");
    } catch (e) {
      setLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
      setError(friendlyError(e));
    }
  };

  const toggleFav = async () => {
    if (!user) return needLogin();
    const next = !faved;
    setFaved(next);
    try {
      await api("/community/favorites", { method: next ? "POST" : "DELETE", body });
      setError("");
    } catch (e) {
      setFaved(!next);
      setError(friendlyError(e));
    }
  };

  return (
    <article className="fc">
      <Link to={`/e/${item.slug}`} className="fc-thumb" aria-label={`Abrir ${item.title}`}>
        <CardSheet theme={item.theme} elements={item.preview} />
      </Link>
      <h3>{item.title}</h3>
      <p className="fc-meta">
        {item.owner.username ? <Link to={`/criadores/${item.owner.username}`}>@{item.owner.username}</Link> : item.owner.name}
        {" · "}{CATEGORY_LABELS[item.category]} · {THEME_LABELS[item.theme]} · {item.pageCount} {item.pageCount === 1 ? "página" : "páginas"}
      </p>
      <div className="fc-actions">
        <button onClick={toggleLike} aria-pressed={liked} aria-label={liked ? "Descurtir" : "Curtir"}>{liked ? "♥" : "♡"} {likes}</button>
        <button onClick={toggleFav} aria-pressed={faved} aria-label={faved ? "Remover dos favoritos" : "Favoritar"}>{faved ? "★" : "☆"}</button>
        <Link className="btn" to={`/e/${item.slug}`}>Abrir</Link>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </article>
  );
}
