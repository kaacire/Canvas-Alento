import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { orderQuizRound, syncStudyPages, type CardDocument, type FlashcardStudyState, type StudyContent, type StudyQuestion } from "@hope/shared";
import { useFlashcardProgress } from "../hooks/useFlashcardProgress";
import { api, friendlyError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { CardPlayer } from "../components/card/CardPlayer";

export function StudyPage() {
  const { experienceId = "" } = useParams<{ experienceId: string }>();
  const { user, loading: authLoading } = useAuth();
  const [doc, setDoc] = useState<CardDocument | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<"flashcards" | "quiz">("flashcards");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizOrder, setQuizOrder] = useState<string[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFlipped, setQuizFlipped] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [saveContent, setSaveContent] = useState<"idle" | "saving" | "saved">("idle");
  const [contentError, setContentError] = useState("");
  const [preview, setPreview] = useState(false);
  const study = doc?.study;
  const accountProgress = useFlashcardProgress(experienceId);
  const progress = accountProgress.progress;

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    setPageLoading(true);
    setPageError("");
    setDoc(null);
    setQuizOrder([]); setQuizIndex(0); setSelected(null); setQuizFlipped(false); setCardIndex(0); setFlipped(false);
    if (!user) {
      setPageError("Entre na sua conta para estudar este card.");
      setPageLoading(false);
      return () => { active = false; };
    }
    api<{ experience: { id: string; content: CardDocument } }>(`/experiences/${encodeURIComponent(experienceId)}`)
      .then(({ experience }) => {
        if (!active) return;
        setDoc(experience.content);
      })
      .catch((error) => {
        if (!active) return;
        setPageError(friendlyError(error));
      })
      .finally(() => { if (active) setPageLoading(false); });
    return () => { active = false; };
  }, [authLoading, user?.id, experienceId]);

  useEffect(() => {
    if (study && !quizOrder.length && !pageLoading && !accountProgress.loading) {
      setQuizOrder(orderQuizRound(study.questions, Object.fromEntries(Object.entries(progress).map(([id, value]) => [id, value.state]))).map((q) => q.id));
    }
  }, [study, quizOrder.length, pageLoading, user, accountProgress.loading, progress]);

  const cards = study?.flashcards ?? [];
  const card = cards[cardIndex];
  const currentQuestion = useMemo(() => {
    const id = quizOrder[quizIndex];
    return study?.questions.find((q) => q.id === id);
  }, [study, quizOrder, quizIndex]);
  const status = card ? progress[card.id]?.state : undefined;

  const changeStatus = useCallback(async (next: FlashcardStudyState) => {
    if (!card) return;
    setNotice("");
    const saved = await accountProgress.setState(card.id, next);
    if (!saved) return;
    setNotice("Marcação salva.");
  }, [card, accountProgress]);

  const updateStudy = <K extends keyof StudyContent>(key: K, value: StudyContent[K]) => {
    setDoc((current) => current?.study ? syncStudyPages({ ...current, study: { ...current.study, [key]: value } }) : current);
    setSaveContent("idle");
  };

  const saveContentEdits = async () => {
    if (!doc) return;
    setSaveContent("saving"); setContentError("");
    try {
      await api(`/experiences/${experienceId}`, { method: "PATCH", body: { content: doc } });
      setSaveContent("saved");
    } catch (e) { setContentError(friendlyError(e)); setSaveContent("idle"); }
  };

  const chooseAnswer = (index: number) => {
    if (!currentQuestion || quizFlipped) return;
    setSelected(index);
    setQuizFlipped(true);
  };
  const resetQuizRound = () => {
    if (!study) return;
    setQuizOrder(orderQuizRound(study.questions, Object.fromEntries(Object.entries(progress).map(([id, value]) => [id, value.state]))).map((q) => q.id));
    setQuizIndex(0); setSelected(null); setQuizFlipped(false);
  };
  const onFlipKey = (event: KeyboardEvent<HTMLDivElement>, flip: () => void) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flip(); }
  };

  return (
    <section className="study-page">
      <header className="study-heading">
        <p className="study-eyebrow">Espaço de estudo</p>
        <h1>{study?.title ?? "Flashcards e quiz"}</h1>
        <p>{study?.description ?? "Carregando seu conteúdo de estudo…"}</p>
        {!authLoading && !user && <p className="study-login-note" role="status">Esta sessão salva progresso na sua conta. <Link to="/entrar">Entre para continuar.</Link></p>}
        {user && <p><Link to="/app/criar">← Voltar para criação</Link></p>}
        {study && <button className="btn" onClick={() => setPreview(true)}>Visualizar card</button>}
        {notice && <p className="study-notice" role="status">{notice}</p>}
        {accountProgress.error && <p className="study-error" role="alert">Falha ao sincronizar: {accountProgress.error}</p>}
        {pageError && <p className="study-error" role="alert">{pageError}</p>}
        {user && experienceId && accountProgress.loading && <p className="study-loading" role="status">Carregando suas marcações salvas…</p>}
      </header>
      {pageLoading ? <p className="study-loading" role="status">Carregando flashcards e quiz…</p> : !study ? <p className="study-error" role="alert">Este conteúdo não tem flashcards configurados.</p> : <>
        <div className="study-tabs" role="tablist" aria-label="Modo de estudo">
          <button role="tab" aria-selected={tab === "flashcards"} className={tab === "flashcards" ? "on" : ""} onClick={() => setTab("flashcards")}>Flashcards ({cards.length})</button>
          <button role="tab" aria-selected={tab === "quiz"} className={tab === "quiz" ? "on" : ""} onClick={() => setTab("quiz")}>Quiz ({study.questions.length})</button>
        </div>

        {tab === "flashcards" && card && <div className="study-session">
          <p className="study-progress">Cartão {cardIndex + 1} de {cards.length} <span>{card.topic} · {card.difficulty === "easy" ? "Fácil" : card.difficulty === "medium" ? "Médio" : "Difícil"}</span></p>
          <div className={`study-flip${flipped ? " is-flipped" : ""}`} role="button" tabIndex={0} aria-label={flipped ? "Cartão virado. Ative para ver a frente." : "Ative para virar o flashcard e ver a resposta."} onClick={() => setFlipped((v) => !v)} onKeyDown={(e) => onFlipKey(e, () => setFlipped((v) => !v))}>
            <div className="study-flip-inner">
              <div className="study-face study-front"><small>FRENTE</small><h2>{card.front}</h2><span>Toque ou pressione Enter para virar</span></div>
              <div className="study-face study-back"><small>RESPOSTA</small><h2>{card.back}</h2>{card.explanation && <p>{card.explanation}</p>}<span>Toque para voltar à pergunta</span></div>
            </div>
          </div>
          {flipped && <div className="study-marking" aria-label="Marque como foi sua lembrança">
            <span>Como foi?</span>
            {([ ["errei", "Errei"], ["revisar", "Revisar"], ["acertei", "Acertei"] ] as const).map(([value, label]) => <button key={value} className={status === value ? "selected" : ""} disabled={accountProgress.loading || accountProgress.saving === card.id} aria-pressed={status === value} onClick={() => void changeStatus(value)}>{accountProgress.saving === card.id ? "Salvando…" : label}</button>)}
          </div>}
          <div className="study-nav"><button disabled={cardIndex === 0} onClick={() => { setCardIndex((i) => i - 1); setFlipped(false); }}>← Anterior</button><span>{status ? `Estado: ${status}` : "Ainda sem marcação"}</span><button disabled={cardIndex >= cards.length - 1} onClick={() => { setCardIndex((i) => i + 1); setFlipped(false); }}>Próximo →</button></div>
        </div>}

        {tab === "quiz" && currentQuestion && <QuizRound question={currentQuestion} index={quizIndex} total={quizOrder.length} flipped={quizFlipped} selected={selected} onChoose={chooseAnswer} onNext={() => { setQuizIndex((i) => i + 1); setSelected(null); setQuizFlipped(false); }} onRestart={resetQuizRound} />}

        <details className="study-editor" open>
          <summary>Etapa de criação · Preencher flashcards e quiz</summary>
          <p>Use informações que vocês confirmarem. Um gabarito em branco não será corrigido como certo ou errado.</p>
          {cards.map((item, index) => <fieldset key={item.id}><legend>{item.topic}</legend><label>Frente<input value={item.front} onChange={(e) => updateStudy("flashcards", cards.map((c, i) => i === index ? { ...c, front: e.target.value } : c))} /></label><label>Resposta<input value={item.back} onChange={(e) => updateStudy("flashcards", cards.map((c, i) => i === index ? { ...c, back: e.target.value } : c))} /></label><label>Contexto opcional<input value={item.explanation ?? ""} onChange={(e) => updateStudy("flashcards", cards.map((c, i) => i === index ? { ...c, explanation: e.target.value } : c))} /></label></fieldset>)}
          {study.questions.map((question, index) => <fieldset key={question.id}><legend>Quiz · {question.topic}</legend><label>Pergunta<input value={question.question} onChange={(e) => updateStudy("questions", study.questions.map((q, i) => i === index ? { ...q, question: e.target.value } : q))} /></label>{question.options.map((option, optionIndex) => <label key={optionIndex}>Alternativa {String.fromCharCode(65 + optionIndex)}<input value={option} onChange={(e) => updateStudy("questions", study.questions.map((q, i) => i === index ? { ...q, options: q.options.map((o, oi) => oi === optionIndex ? e.target.value : o) } : q))} /></label>)}<label>Resposta correta<select value={question.correctAnswer ?? ""} onChange={(e) => updateStudy("questions", study.questions.map((q, i) => i === index ? { ...q, correctAnswer: e.target.value === "" ? null : Number(e.target.value) } : q))}><option value="">Gabarito pendente</option>{question.options.map((_, oi) => <option key={oi} value={oi}>{String.fromCharCode(65 + oi)}</option>)}</select></label><label>Explicação<input value={question.explanation} onChange={(e) => updateStudy("questions", study.questions.map((q, i) => i === index ? { ...q, explanation: e.target.value } : q))} /></label></fieldset>)}
          {contentError && <p className="study-error" role="alert">{contentError}</p>}
          <button className="btn" onClick={() => void saveContentEdits()} disabled={saveContent === "saving"}>{saveContent === "saving" ? "Salvando conteúdo…" : saveContent === "saved" ? "Conteúdo salvo" : "Salvar conteúdo"}</button>
        </details>
      </>}
      {preview && doc && <div className="ed-preview study-card-preview"><CardPlayer doc={doc} skipCover onExit={() => setPreview(false)} /></div>}
    </section>
  );
}

function QuizRound({ question, index, total, flipped, selected, onChoose, onNext, onRestart }: {
  question: StudyQuestion; index: number; total: number; flipped: boolean; selected: number | null;
  onChoose(index: number): void; onNext(): void; onRestart(): void;
}) {
  const answeredLast = index >= total - 1;
  const correct = question.correctAnswer !== null && selected === question.correctAnswer;
  return <div className="study-session">
    <p className="study-progress">Pergunta {index + 1} de {total} <span>{question.topic} · {question.difficulty === "easy" ? "Fácil" : "Médio"}</span></p>
    <div className={`study-flip quiz-flip${flipped ? " is-flipped" : ""}`}>
      <div className="study-flip-inner">
        <div className="study-face study-front quiz-front"><small>QUIZ</small><h2>{question.question}</h2><div className="study-options">{question.options.map((option, oi) => <button key={oi} disabled={flipped} onClick={() => onChoose(oi)}>{String.fromCharCode(65 + oi)} · {option}</button>)}</div></div>
        <div className="study-face study-back quiz-back"><small>RESPOSTA</small>{question.correctAnswer === null ? <><h2>Gabarito pendente</h2><p>Preencha a resposta correta no painel abaixo para conferir esta pergunta.</p></> : <><h2>{correct ? "Você acertou!" : "Vamos revisar"}</h2><p>Resposta correta: {String.fromCharCode(65 + question.correctAnswer)} · {question.options[question.correctAnswer]}</p><p>{question.explanation}</p></>}<span>Resposta escolhida: {selected === null ? "—" : String.fromCharCode(65 + selected)}</span></div>
      </div>
    </div>
    {flipped && <div className="study-nav"><span>{answeredLast ? "Fim da rodada" : "Resposta registrada nesta rodada"}</span>{answeredLast ? <button onClick={onRestart}>Nova rodada embaralhada</button> : <button onClick={onNext}>Próxima pergunta →</button>}</div>}
  </div>;
}
