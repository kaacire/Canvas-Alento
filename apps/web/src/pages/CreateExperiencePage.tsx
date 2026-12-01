import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Rabisco } from "../components/Rabisco";
import { api, friendlyError } from "../lib/api";
import { getDefaultTheme } from "../lib/defaultTheme";

/** "Criando seu card…": cria um card em branco (no tema padrão) e abre o editor. */
export function CreateExperiencePage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    api<{ experience: { id: string } }>("/experiences", { method: "POST", body: { theme: getDefaultTheme() } })
      .then((r) => navigate(`/editar/${r.experience.id}`, { replace: true }))
      .catch((e) => setError(friendlyError(e)));
  }, [navigate]);

  return (
    <section className="al-creating" aria-live="polite">
      <Rabisco name="capim" size={170} className="al-deco" style={{ right: "12%", bottom: "8%" }} />
      <div className="cr-stage">
        <Rabisco name="borboleta" size={130} className="cr-big-butterfly" />
        <div className="cr-sheet"><Rabisco name="flor" size={64} /></div>
      </div>
      {error ? (
        <>
          <h1>Não deu para criar</h1>
          <p className="form-error" role="alert">{error}</p>
        </>
      ) : (
        <>
          <h1>Criando seu card…</h1>
          <p className="cr-sub">Abrindo o editor em instantes.</p>
          <div className="cr-dots" aria-hidden="true"><i /><i /><i /></div>
        </>
      )}
      <Link className="cr-back" to="/app">Voltar</Link>
    </section>
  );
}
