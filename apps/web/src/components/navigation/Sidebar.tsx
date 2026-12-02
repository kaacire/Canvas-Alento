import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import logo from "../../assets/logo-alento.png";
import { useAuth } from "../../lib/auth";
import { Avatar } from "../Avatar";
import { IconFolder, IconGamepad, IconHome, IconPlus, IconUser } from "../Icons";

type Item = { to: string; label: string; icon: ReactNode; end?: boolean; wine?: boolean };

/** Barra lateral única (106px) de todas as páginas fora do editor e do player. */
export function Sidebar() {
  const { user, logout } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileMenuOpen]);
  const items: Item[] = [
    { to: user ? "/app" : "/", label: "Início", icon: <IconHome />, end: true },
    { to: user ? "/app/modelos" : "/templates", label: "Modelos", icon: <IconFolder /> },
    { to: "/app/minigames", label: "Mini-games", icon: <IconGamepad /> },
    { to: "/comunidade", label: "Comunidade", icon: <span className="rail-circle" />, wine: true },
    { to: "/app/criar", label: "criar", icon: <span className="rail-circle"><IconPlus size={26} /></span>, wine: true },
  ];
  return (
    <aside className="rail">
      <NavLink to={user ? "/app" : "/"} className="rail-logo" aria-label="Alento — início">
        <img src={logo} alt="Alento" width="72" height="72" />
      </NavLink>
      <nav aria-label="Principal">
        {items.map((it) => (
          <NavLink key={it.label} to={it.to} end={it.end} className="rail-item">
            {it.icon}
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>
      {user ? (
        <details className="rail-profile" ref={profileRef} open={profileMenuOpen}>
          <summary
            className="rail-avatar"
            aria-label="Abrir menu do perfil"
            aria-expanded={profileMenuOpen}
            title="Menu do perfil"
            onClick={(event) => { event.preventDefault(); setProfileMenuOpen((open) => !open); }}
          >
            <Avatar name={user.name} url={user.avatarUrl} size={48} />
          </summary>
          {profileMenuOpen && (
            <nav className="rail-profile-menu" aria-label="Perfil e conta">
              <NavLink to="/app/perfil" end onClick={() => setProfileMenuOpen(false)}>Meu perfil</NavLink>
              <NavLink to="/app/biblioteca" onClick={() => setProfileMenuOpen(false)}>Biblioteca</NavLink>
              <NavLink to="/app/configuracoes" onClick={() => setProfileMenuOpen(false)}>Configurações</NavLink>
              <button className="linkbtn" onClick={() => { setProfileMenuOpen(false); logout(); }}>Sair</button>
            </nav>
          )}
        </details>
      ) : (
        <NavLink to="/entrar" className="rail-avatar" aria-label="Entrar">
          <IconUser size={48} />
        </NavLink>
      )}
    </aside>
  );
}
