import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FeedList } from "../components/FeedList";
import { api, ApiError, friendlyError } from "../lib/api";
import { Avatar } from "../components/Avatar";
import { IconUser } from "../components/Icons";
import { useAuth } from "../lib/auth";

interface Creator {
  id: string;
  username: string;
  name: string;
  bio: string | null;
  avatarUrl?: string | null;
  followers: number;
  following: number;
  publishedExperiences: number;
  viewerFollows: boolean;
}

/** Perfil público de um criador: seguir e ver os cards publicados. */
export function CreatorPage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [creator, setCreator] = useState<Creator | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCreator(null);
    setError("");
    api<{ user: Creator }>(`/users/${username}`)
      .then((r) => setCreator(r.user))
      .catch((e) => setError(e instanceof ApiError && e.code === "USER_NOT_FOUND" ? "Criador não encontrado." : friendlyError(e)));
  }, [username, user?.id]);

  const toggleFollow = async () => {
    if (!creator) return;
    if (!user) return navigate("/entrar", { state: { from: `/criadores/${username}` } });
    setBusy(true);
    try {
      const r = await api<{ following: boolean; followers: number }>(`/community/follows/${creator.id}`, { method: creator.viewerFollows ? "DELETE" : "POST" });
      setCreator({ ...creator, viewerFollows: r.following, followers: r.followers });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  if (error && !creator) return <section className="center-msg"><h1>Ops</h1><p>{error}</p></section>;
  if (!creator) return <section><p>Carregando…</p></section>;
  const isMe = user?.id === creator.id;
  return (
    <section className="al-creator">
      <header className="creator">
        <div className="creator-id">
          {creator.avatarUrl ? <Avatar name={creator.name} url={creator.avatarUrl} size={126} /> : <IconUser size={126} className="creator-ghost" />}
          <strong className="creator-name">{creator.name}</strong>
        </div>
        <div className="creator-info">
          <p className="creator-bio">{creator.bio || <span className="al-placeholder">[ este criador ainda não escreveu uma bio ]</span>}</p>
          <p className="fc-meta">@{creator.username} · {creator.followers} seguidores · {creator.following} seguindo · {creator.publishedExperiences} publicações</p>
        </div>
        {!isMe && <button className="btn creator-follow" disabled={busy} onClick={toggleFollow}>{creator.viewerFollows ? "Seguindo" : "Seguir"}</button>}
      </header>
      {error && <p className="form-error" role="alert">{error}</p>}
      <h2 className="al-sub">Publicações</h2>
      <FeedList compact query={`owner=${creator.username}`} empty="Este criador ainda não publicou nada." />
    </section>
  );
}
