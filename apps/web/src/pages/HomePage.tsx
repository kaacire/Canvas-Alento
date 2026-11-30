import { Link } from "react-router-dom";
import { TemplateGrid } from "../components/TemplateGrid";
import { useAuth } from "../lib/auth";

export function HomePage() {
  const { user } = useAuth();
  return (
    <section className="home">
      <div className="home-hero">
        <h1 className="al-title">Alento</h1>
        <p className="al-lead">Monte um card interativo. Escolha um modelo, edite páginas com textos e desenhos, coloque até 10 páginas (mini-games contam) e compartilhe por link.</p>
        <Link className="btn" to={user ? "/app" : "/cadastro"}>{user ? "Ir para minha área" : "Começar grátis"}</Link>
      </div>
      <TemplateGrid limit={3} />
    </section>
  );
}
