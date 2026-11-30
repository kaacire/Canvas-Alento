import { useState } from "react";
import { FeedList } from "../components/FeedList";
import { useAuth } from "../lib/auth";

type Tab = "recent" | "following" | "favorites";

/** Comunidade: cards publicados por outras pessoas. Sem comentários nem chat. */
export function FeedPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("recent");
  const tabs: [Tab, string][] = [["recent", "Recentes"], ...(user ? ([["following", "Quem eu sigo"], ["favorites", "Favoritos"]] as [Tab, string][]) : [])];
  const query = tab === "following" ? "following=1" : tab === "favorites" ? "favorites=1" : "";
  const empty = tab === "following" ? "Você ainda não segue ninguém, ou quem você segue não publicou nada." : tab === "favorites" ? "Você ainda não favoritou nenhum card." : "Ainda não há cards publicados.";
  return (
    <section className="al-community">
      <h1>Comunidade</h1>
      <div className="tabs" role="tablist">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <FeedList query={query} empty={empty} />
    </section>
  );
}
