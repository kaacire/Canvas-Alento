import { Link } from "react-router-dom";
import { TemplateGrid } from "../components/TemplateGrid";
import { IconCards, IconFlash, IconMessage, IconPlus, IconPuzzle } from "../components/Icons";
import { useAuth } from "../lib/auth";

const SHORTCUTS = [
  { label: "Cartas", icon: <IconMessage size={40} /> },
  { label: "Quiz", icon: <IconCards size={40} /> },
  { label: "Flashcard", icon: <IconFlash size={40} /> },
  { label: "Desafios", icon: <IconPuzzle size={40} /> },
];

/** Início da área logada: atalhos e modelos para começar. */
export function DashboardPage() {
  const { user } = useAuth();
  return (
    <section className="dash">
      <h1 className="al-title">Alento</h1>
      <p className="al-lead">Olá, {user?.name.split(" ")[0]}. Comece por um modelo ou veja o que você já criou na <Link to="/app/biblioteca">Biblioteca</Link>.</p>
      <ul className="al-shortcuts" aria-label="Atalhos">
        {SHORTCUTS.map((s) => (
          <li key={s.label}>
            <Link to="/app/modelos" className="al-bubble">{s.icon}</Link>
            <span>{s.label}</span>
          </li>
        ))}
        <li className="al-shortcuts-sep" aria-hidden="true" />
        <li>
          <Link to="/app/criar" className="al-bubble al-bubble-wine" aria-label="Criar do zero"><IconPlus size={44} /></Link>
          <span>Criar</span>
        </li>
      </ul>
      <h2 className="al-sub">O que irá fazer hoje?</h2>
      <TemplateGrid limit={3} />
    </section>
  );
}
