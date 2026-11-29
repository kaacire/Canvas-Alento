import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Avatar } from "../components/Avatar";
import { api, friendlyError } from "../lib/api";
import { useAuth } from "../lib/auth";

/** Meu perfil: nome, @usuário, bio e foto (endereço de uma imagem). */
export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setUsername(user.username ?? "");
    setBio(user.bio ?? "");
    setAvatarUrl(user.avatarUrl ?? "");
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<{ user: typeof user }>("/users/me", {
        method: "PATCH",
        body: { name, username, bio: bio.trim() || null, avatarUrl: avatarUrl.trim() || null },
      });
      updateUser(r.user);
      setMsg({ ok: true, text: "Perfil salvo." });
    } catch (err) {
      setMsg({ ok: false, text: friendlyError(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="profile">
      <h1>Meu perfil</h1>
      <div className="profile-head">
        <Avatar name={name || user.name} url={avatarUrl.trim() || null} size={84} />
        <div>
          <strong>{name || user.name}</strong>
          {user.username && <p className="fc-meta">@{user.username} · <Link to={`/criadores/${user.username}`}>ver perfil público</Link></p>}
        </div>
      </div>
      <form className="settings-form" onSubmit={submit}>
        <label>Nome<input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} required /></label>
        <label>Nome de usuário<input value={username} maxLength={30} onChange={(e) => setUsername(e.target.value.toLowerCase())} required autoCapitalize="none" />
          <small>3 a 30 caracteres: letras minúsculas, números e _. Vira o endereço do seu perfil.</small></label>
        <label>Bio<textarea value={bio} maxLength={280} rows={3} onChange={(e) => setBio(e.target.value)} />
          <small>{bio.length}/280</small></label>
        <label>Foto de perfil (endereço da imagem)<input type="url" value={avatarUrl} placeholder="https://…" onChange={(e) => setAvatarUrl(e.target.value)} />
          <small>Cole o link de uma imagem. Deixe vazio para usar a inicial do seu nome.</small></label>
        {msg && <p className={msg.ok ? "form-ok" : "form-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
        <button className="btn" disabled={busy}>{busy ? "Salvando…" : "Salvar perfil"}</button>
      </form>
    </section>
  );
}
