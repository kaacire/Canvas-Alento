import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { THEMES, THEME_LABELS, type ThemeKey } from "@hope/shared";
import { Rabisco } from "../components/Rabisco";
import { api, friendlyError, setToken } from "../lib/api";
import { useAuth } from "../lib/auth";
import { applySiteTheme } from "../lib/siteTheme";

type Msg = { ok: boolean; text: string } | null;

/** Degradês das amostras de tema (mesmas cores do mockup). */
const SWATCH: Record<ThemeKey, string> = {
  ROMANTIC_DIARY: "linear-gradient(90deg, #795C54, #75816A)",
  MONOCHROME: "linear-gradient(90deg, #B8C4F0, #2B2F3B)",
  DOODLE: "linear-gradient(90deg, #BD3028, #F6C945, #EF852B)",
  MODERN_PASTEL: "linear-gradient(90deg, #D39BAE, #7C86DC)",
};

/** Configurações: Conta, Tema padrão e um espaço reservado para Preferências. */
export function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [saveMsg, setSaveMsg] = useState<Msg>(null);
  const [saving, setSaving] = useState(false);

  const [pwOpen, setPwOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [pwMsg, setPwMsg] = useState<Msg>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [delPass, setDelPass] = useState("");
  const [delMsg, setDelMsg] = useState<Msg>(null);
  const [delBusy, setDelBusy] = useState(false);

  const [theme, setTheme] = useState<ThemeKey>(user?.defaultTheme ?? "ROMANTIC_DIARY");
  const [themeBusy, setThemeBusy] = useState(false);
  const [themeMsg, setThemeMsg] = useState<Msg>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setUsername(user.username ?? "");
    setTheme(user.defaultTheme ?? "ROMANTIC_DIARY");
  }, [user?.id, user?.defaultTheme]);

  if (!user) return null;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    try {
      const r = await api<{ user: typeof user }>("/users/me", { method: "PATCH", body: { name, username } });
      updateUser(r.user);
      setSaveMsg({ ok: true, text: "Dados salvos." });
    } catch (err) {
      setSaveMsg({ ok: false, text: friendlyError(err) });
    } finally {
      setSaving(false);
    }
  };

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

  const pickTheme = async (t: ThemeKey) => {
    if (themeBusy || t === theme) return;
    setTheme(t);
    setThemeBusy(true);
    setThemeMsg(null);
    applySiteTheme(t);
    try {
      const r = await api<{ user: typeof user }>("/users/me", { method: "PATCH", body: { defaultTheme: t } });
      updateUser(r.user);
      setThemeMsg({ ok: true, text: "Tema salvo na sua conta." });
    } catch (err) {
      console.error("Falha ao salvar o tema do site na conta:", err);
      setThemeMsg({ ok: false, text: friendlyError(err) });
    } finally {
      setThemeBusy(false);
    }
  };

  return (
    <section className="al-settings">
      <h1>Configurações</h1>
      <div className="st-grid">
        <div className="st-card st-account">
          <h2>Conta</h2>
          <form onSubmit={save}>
            <label>Nome<input value={name} maxLength={80} placeholder="Seu nome" onChange={(e) => setName(e.target.value)} required /></label>
            <label>Nome de usuário<input value={username} maxLength={30} placeholder="usuario" onChange={(e) => setUsername(e.target.value.toLowerCase())} required autoCapitalize="none" /></label>
            <label>E-mail<input type="email" value={user.email} placeholder="voce@email.com" readOnly aria-describedby="st-email-note" /></label>
            <small id="st-email-note">O e-mail ainda não pode ser alterado por aqui.</small>
            {saveMsg && <p className={saveMsg.ok ? "form-ok" : "form-error"} role={saveMsg.ok ? "status" : "alert"}>{saveMsg.text}</p>}
            <div className="st-actions">
              {!pwOpen && <button type="button" className="st-btn st-sand" onClick={() => setPwOpen(true)}>Alterar senha</button>}
              <button className="st-btn st-wine" disabled={saving}>{saving ? "Salvando…" : "Salvar"}</button>
            </div>
          </form>

          {pwOpen && (
            <form className="st-pw" onSubmit={changePassword}>
              <label>Senha atual<input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" /></label>
              <label>Nova senha<input type="password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} maxLength={128} autoComplete="new-password" /><small>Mínimo de 8 caracteres.</small></label>
              <label>Repita a nova senha<input type="password" value={again} onChange={(e) => setAgain(e.target.value)} required autoComplete="new-password" /></label>
              {pwMsg && <p className={pwMsg.ok ? "form-ok" : "form-error"} role={pwMsg.ok ? "status" : "alert"}>{pwMsg.text}</p>}
              <div className="st-actions">
                <button className="st-btn st-sand" disabled={pwBusy}>{pwBusy ? "Alterando…" : "Alterar senha"}</button>
                <button type="button" className="st-btn st-line" onClick={() => { setPwOpen(false); setPwMsg(null); }}>Cancelar</button>
              </div>
            </form>
          )}

          <button type="button" className="st-btn st-line st-logout" onClick={() => { logout(); navigate("/", { replace: true }); }}>Sair da conta</button>

          <div className="st-danger">
            {!confirmDelete ? (
              <button type="button" className="st-link" onClick={() => setConfirmDelete(true)}>Excluir minha conta…</button>
            ) : (
              <form onSubmit={deleteAccount}>
                <p>Apaga seus cards, fotos, curtidas e favoritos. Não dá para desfazer.</p>
                <label>Digite sua senha para confirmar<input type="password" value={delPass} onChange={(e) => setDelPass(e.target.value)} required autoComplete="current-password" /></label>
                {delMsg && <p className="form-error" role="alert">{delMsg.text}</p>}
                <div className="st-actions">
                  <button className="st-btn st-wine" disabled={delBusy}>{delBusy ? "Excluindo…" : "Excluir definitivamente"}</button>
                  <button type="button" className="st-btn st-line" onClick={() => { setConfirmDelete(false); setDelPass(""); setDelMsg(null); }}>Cancelar</button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="st-right">
          <div className="st-card">
            <h2>Tema do site</h2>
            <div className="st-themes" role="radiogroup" aria-label="Tema do site">
              {THEMES.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={theme === t} aria-disabled={themeBusy} className={`st-theme${theme === t ? " on" : ""}`} onClick={() => pickTheme(t)}>
                  <span className="st-swatch" style={{ background: SWATCH[t] }} />
                  <em>{THEME_LABELS[t]}</em>
                </button>
              ))}
            </div>
            <p className="st-note">Muda as cores da interface. Os temas dos cards continuam separados.</p>
            {themeMsg && <p className={themeMsg.ok ? "form-ok" : "form-error"} role={themeMsg.ok ? "status" : "alert"}>{themeMsg.text}</p>}
          </div>

          <div className="st-card st-prefs">
            <h2>Preferências</h2>
            <p><em>[ a definir — espaço reservado ]</em></p>
            <Rabisco name="sol" size={96} className="st-sun" />
          </div>
        </div>
      </div>
    </section>
  );
}
