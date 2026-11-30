import { useCallback, useEffect, useState } from "react";
import type { FeedResponse, FeedItem } from "@hope/shared";
import { api, friendlyError } from "../lib/api";
import { FeedCard } from "./FeedCard";

/** Lista paginada ("Ver mais") de cards publicados; `query` filtra (owner, following, favorites). */
export function FeedList({ query = "", empty = "Ainda não há cards por aqui.", compact }: { query?: string; empty?: string; compact?: boolean }) {
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (cursor: string | null) => {
      setBusy(true);
      setError("");
      const params = new URLSearchParams(query);
      if (cursor) params.set("cursor", cursor);
      try {
        const r = await api<FeedResponse>(`/community/feed?${params}`);
        setItems((prev) => (cursor && prev ? [...prev, ...r.items] : r.items));
        setNext(r.nextCursor);
      } catch (e) {
        setError(friendlyError(e));
        setItems((prev) => prev ?? []);
      } finally {
        setBusy(false);
      }
    },
    [query],
  );

  useEffect(() => {
    setItems(null);
    load(null);
  }, [load]);

  return (
    <div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {items === null && <p>Carregando…</p>}
      {items?.length === 0 && !error && <p>{empty}</p>}
      <div className={compact ? "fc-grid fc-grid-compact" : "fc-grid"}>{items?.map((it) => <FeedCard key={it.id} item={it} compact={compact} />)}</div>
      {next && <p style={{ textAlign: "center" }}><button className="btn" disabled={busy} onClick={() => load(next)}>{busy ? "Carregando…" : "Ver mais"}</button></p>}
    </div>
  );
}
