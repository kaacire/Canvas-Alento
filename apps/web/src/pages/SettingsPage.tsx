import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, friendlyError, setToken } from "../lib/api";
import { useAuth } from "../lib/auth";

type Msg = { ok: boolean; text: string } | null;

/** Configurações da conta: dados de acesso, troca de senha e exclusão da conta. */
export function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [pwMsg, setPwMsg] = useState<Msg>(null);
  const [pwBusy, setPwBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [delPass, setDelPass] = useState("");
  const [delMsg, setDelMsg] = useState<Msg>(null);
  const [delBusy, setDelBusy] = useState(false);

  if (!user) return null;

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (next !== again) return setPwMsg({ ok: false, text: "A confirmação não é igual à nova senha." });
    setPwBusy(true);
    try {
      // A troca invalida os tokens antigos; a API devolve um novo para este aparelho.
      const r = await api<{ token: string }>("/auth/password", { method: "POST", body: { currentPassword: current, newPassword: next } });
      setToken(r.token);
      setCurrent("");
      setNext("");
      setAgain("");
      setPwMsg({ ok: true, text: "Senha alterada. Em outros aparelhos você precisará entrar de novo." });
    } catch (err) {
      setPwMsg({ ok: false, text: friendlyError(err) });
    } finally {
      setPwBusy(false);
    }
  };

  const deleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    setDelBusy(true);
    setDelMsg(null);
    try {
      await api("/users/me", { method: "DELETE", body: { password: delPass } });
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setDelMsg({ ok: false, text: friendlyError(err) });
      setDelBusy(false);
    }
  };

  return (
    <section className="settings">
      <h1>Configurações</h1>

      <div className="settings-block">
        <h2>Conta</h2>
        <p><strong>E-mail:</strong> {user.email}</p>
        <p><strong>Plano:</strong> {user.plan === "PREMIUM" ? "Premium" : "Gratuito"} · <Link to="/planos">ver planos</Link></p>
        <p><Link to="/app/perfil">Editar meu perfil</Link></p>
      </div>

      <form className="settings-block settings-form" onSubmit={changePassword}>
        <h2>Trocar senha</h2>
        <label>Senha atual<input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" /></label>
        <label>Nova senha<input type="password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} maxLength={128} autoComplete="new-password" /><small>Mínimo de 8 caracteres.</small></label>
        <label>Repita a nova senha<input type="password" value={again} onChange={(e) => setAgain(e.target.value)} required autoComplete="new-password" /></label>
        {pwMsg && <p className={pwMsg.ok ? "form-ok" : "form-error"} role={pwMsg.ok ? "status" : "alert"}>{pwMsg.text}</p>}
        <button className="btn" disabled={pwBusy}>{pwBusy ? "Alterando…" : "Alterar senha"}</button>
      </form>

      <div className="settings-block">
        <h2>Sair</h2>
        <button className="btn btn-ghost" onClick={() => { logout(); navigate("/", { replace: true }); }}>Sair da conta</button>
      </div>

      <div className="settings-block settings-danger">
        <h2>Excluir conta</h2>
        <p>Apaga seus cards, fotos, curtidas e favoritos. Não dá para desfazer.</p>
        {!confirmDelete ? (
          <button className="btn btn-danger" onClick={() => setConfirmDelete(true)}>Excluir minha conta…</button>
        ) : (
          <form className="settings-form" onSubmit={deleteAccount}>
            <label>Digite sua senha para confirmar<input type="password" value={delPass} onChange={(e) => setDelPass(e.target.value)} required autoComplete="current-password" /></label>
            {delMsg && <p className="form-error" role="alert">{delMsg.text}</p>}
            <div className="settings-row">
              <button className="btn btn-danger" disabled={delBusy}>{delBusy ? "Excluindo…" : "Excluir definitivamente"}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setConfirmDelete(false); setDelPass(""); setDelMsg(null); }}>Cancelar</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
