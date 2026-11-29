import { NavLink } from "react-router-dom";
import { useAuth } from "../../lib/auth";

export function MainNavigation() {
  const { user, logout } = useAuth();
  return (
    <nav className="nav" aria-label="Navegação pública">
      <NavLink to="/" end>Início</NavLink>
      <NavLink to="/templates">Modelos</NavLink>
      <NavLink to="/comunidade">Comunidade</NavLink>
      <NavLink to="/planos">Planos</NavLink>
      <span className="nav-spacer" />
      {user ? (
        <>
          <NavLink to="/app">Minha área</NavLink>
          <button className="linkbtn" onClick={logout}>Sair</button>
        </>
      ) : (
        <>
          <NavLink to="/entrar">Entrar</NavLink>
          <NavLink to="/cadastro" className="nav-cta">Criar conta</NavLink>
        </>
      )}
    </nav>
  );
}
