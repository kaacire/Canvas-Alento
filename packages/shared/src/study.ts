export const FLASHCARD_STATES = ["errei", "revisar", "acertei"] as const;
export type FlashcardStudyState = (typeof FLASHCARD_STATES)[number];
export type StudyDifficulty = "easy" | "medium" | "hard";

export interface StudyFlashcard {
  id: string;
  front: string;
  back: string;
  explanation?: string;
  topic: string;
  difficulty: StudyDifficulty;
}

export interface StudyQuestion {
  id: string;
  question: string;
  options: string[];
  /** null indica gabarito pendente de preenchimento, sem presumir a resposta. */
  correctAnswer: number | null;
  explanation: string;
  topic: string;
  difficulty: StudyDifficulty;
  flashcardIds: string[];
}

export interface StudyContent {
  title: string;
  description: string;
  flashcards: StudyFlashcard[];
  questions: StudyQuestion[];
}

export interface QuizStudyQuestion {
  flashcardIds: readonly string[];
}

const priority = (state: FlashcardStudyState | undefined): number =>
  state === "errei" || state === "revisar" ? 0 : state === "acertei" ? 2 : 1;

/** Gera a ordem de uma rodada; quem chama deve guardar o resultado até a próxima rodada. */
export function orderQuizRound<T extends QuizStudyQuestion>(
  questions: readonly T[],
  states: Readonly<Record<string, FlashcardStudyState | undefined>>,
  random: () => number = Math.random,
): T[] {
  const groups: T[][] = [[], [], []];
  for (const question of questions) {
    const group = question.flashcardIds.reduce((best, id) => Math.min(best, priority(states[id])), 2);
    groups[group].push(question);
  }
  return groups.flatMap((group) => {
    const shuffled = [...group];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  });
}
