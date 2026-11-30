import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Rabisco } from "../components/Rabisco";
import { friendlyError } from "../lib/api";
import { useAuth } from "../lib/auth";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim(), username: form.username.trim().toLowerCase() });
      navigate("/app", { replace: true });
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth al-auth">
      <Rabisco name="arvore" size={200} className="al-deco" style={{ left: "6%", bottom: 0 }} />
      <Rabisco name="coracao" size={90} className="al-deco" style={{ right: "12%", top: "34%" }} />
      <Rabisco name="flor" size={150} className="al-deco" style={{ right: "9%", bottom: "4%" }} />
      <div className="al-sheet">
        <h1>Criar conta</h1>
        <form onSubmit={submit}>
          <label>Nome<input placeholder="Seu nome" value={form.name} onChange={set("name")} required autoComplete="name" /></label>
          <label>Nome de usuário<input placeholder="usuario" value={form.username} onChange={set("username")} required autoComplete="username" /></label>
          <label>E-mail<input type="email" placeholder="voce@email.com" value={form.email} onChange={set("email")} required autoComplete="email" /></label>
          <label>Senha<input type="password" placeholder="mínimo de 8 caracteres" value={form.password} onChange={set("password")} required minLength={8} autoComplete="new-password" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn al-wide" disabled={busy}>{busy ? "Criando…" : "Criar conta"}</button>
        </form>
        <p className="al-alt">Já tem conta? <Link className="al-strong" to="/entrar">Entrar</Link></p>
      </div>
    </section>
  );
}
