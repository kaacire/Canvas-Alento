import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CARD_TEMPLATES, CATEGORY_LABELS, type Category } from "@hope/shared";
import { CardSheet } from "../components/card/CardSheet";
import { api, friendlyError } from "../lib/api";

const STUDY_CATEGORIES: Category[] = ["FLASHCARDS", "QUIZ"];

/** Hub de criação: card em branco ou uma experiência de flashcards/quiz pronta para personalizar e estudar. */
export function CreateExperiencePage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const createBlank = async () => {
    setBusy("blank"); setError("");
    try {
      const result = await api<{ experience: { id: string } }>("/experiences", { method: "POST", body: {} });
      navigate(`/editar/${result.experience.id}`);
    } catch (e) { setError(friendlyError(e)); setBusy(null); }
  };

  const createStudy = async (templateId: string) => {
    setBusy(templateId); setError("");
    try {
      const result = await api<{ experience: { id: string } }>(`/templates/${templateId}/use`, { method: "POST" });
      navigate(`/app/criar/estudar/${result.experience.id}`);
    } catch (e) { setError(friendlyError(e)); setBusy(null); }
  };

  return (
    <section className="create-hub">
      <header>
        <h1>Criar</h1>
        <p>Comece com um card em branco ou escolha um conjunto pronto de flashcards e quiz.</p>
      </header>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn create-blank" disabled={busy !== null} onClick={() => void createBlank()}>
        {busy === "blank" ? "Criando card…" : "+ Criar card em branco"}
      </button>

      {STUDY_CATEGORIES.map((category) => {
        const items = CARD_TEMPLATES.filter((template) => template.category === category && template.status === "available");
        return <section key={category} className="create-study-group">
          <h2>{CATEGORY_LABELS[category]}</h2>
          <div className="tg-row">
            {items.map((template) => {
              const card = template.build();
              const firstPage = card.pages[0];
              return <article className="tg-card create-study-card" key={template.id}>
                <div className="tg-thumb"><CardSheet theme={card.theme} elements={firstPage?.kind === "content" ? firstPage.elements : []} /></div>
                <h3>{template.title}</h3>
                <p>{template.description}</p>
                <small>{card.study?.flashcards.length ?? 0} flashcards · {card.study?.questions.length ?? 0} perguntas</small>
                <button className="btn" disabled={busy !== null} onClick={() => void createStudy(template.id)}>
                  {busy === template.id ? "Preparando…" : "Preencher e visualizar"}
                </button>
              </article>;
            })}
          </div>
        </section>;
      })}
    </section>
  );
}
