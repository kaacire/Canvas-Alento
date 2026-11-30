import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Rabisco } from "../components/Rabisco";
import { friendlyError } from "../lib/api";
import { useAuth } from "../lib/auth";

/** Entrar: só e-mail e senha, em folha creme com os rabiscos do kit ao redor. */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/app";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth al-auth">
      <Rabisco name="flor" size={190} className="al-deco" style={{ left: "6%", bottom: 0 }} />
      <Rabisco name="borboleta" size={130} className="al-deco" style={{ right: "10%", top: "34%" }} />
      <Rabisco name="folha" size={110} className="al-deco" style={{ right: "6%", bottom: "6%" }} />
      <div className="al-sheet">
        <h1>Entrar</h1>
        <form onSubmit={submit}>
          <label>E-mail<input type="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
          <label>Senha<input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn al-wide" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</button>
        </form>
        <p className="al-alt">Ainda não tem conta?</p>
        <p className="al-alt"><Link className="al-outline" to="/cadastro">Criar conta</Link></p>
      </div>
    </section>
  );
}
