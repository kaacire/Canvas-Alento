import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { HeaderGarden } from "../components/HeaderGarden";
import { Sidebar } from "../components/navigation/Sidebar";
import { phraseFor } from "../lib/phrases";

/** Casca visual única do site: barra lateral + faixa decorativa com frase + papel de fundo. */
export function AppShell({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const { pathname } = useLocation();
  return (
    <div className="shell">
      <Sidebar />
      <div className="shell-body">
        <HeaderGarden phrase={phraseFor(pathname)} />
        <main className={wide ? "shell-main wide" : "shell-main"}>{children}</main>
      </div>
    </div>
  );
}
