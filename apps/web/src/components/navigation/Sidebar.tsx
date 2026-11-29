import { NavLink } from "react-router-dom";

const items = [
  { to: "/app", label: "Início", icon: "⌂", end: true },
  { to: "/app/modelos", label: "Modelos", icon: "▤" },
  { to: "/app/minigames", label: "Mini-games", icon: "✳" },
  { to: "/comunidade", label: "Comunidade", icon: "♡" },
  { to: "/app/criar", label: "Criar", icon: "+" },
  { to: "/app/biblioteca", label: "Biblioteca", icon: "▧" },
  { to: "/app/perfil", label: "Perfil", icon: "◯" },
];

export function Sidebar() {
  return (
    <aside className="rail">
      <a className="rail-logo" href="/app" aria-label="Alento — início">a.</a>
      <nav aria-label="Navegação principal">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="rail-link">
            <span className="rail-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <NavLink to="/app/configuracoes" className="rail-settings">
        <span aria-hidden="true">⚙</span><span>Configurações</span>
      </NavLink>
    </aside>
  );
}
