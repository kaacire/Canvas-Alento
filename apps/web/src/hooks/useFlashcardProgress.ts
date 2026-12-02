import { useCallback, useEffect, useState } from "react";
import type { FlashcardStudyState } from "@hope/shared";
import { api, friendlyError } from "../lib/api";
import { useAuth } from "../lib/auth";

export type FlashcardState = FlashcardStudyState;
type SavedProgress = Record<string, { state: FlashcardState; updatedAt: string }>;

/** Carrega e salva marcações na conta autenticada; não altera o estado confirmado se a API falhar. */
export function useFlashcardProgress(experienceId: string | undefined) {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<SavedProgress>({});
  const [loading, setLoading] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (authLoading) return () => { active = false; };
    if (!user || !experienceId) {
      setProgress({});
      setLoading(false);
      setLoadedFor(null);
      return () => { active = false; };
    }
    setProgress({});
    setLoading(true);
    setLoadedFor(null);
    setError("");
    api<{ progress: SavedProgress }>(`/experiences/${encodeURIComponent(experienceId)}/study-progress`)
      .then((result) => { if (active) setProgress(result.progress); })
      .catch((e) => { if (active) setError(friendlyError(e)); })
      .finally(() => { if (active) { setLoading(false); setLoadedFor(experienceId); } });
    return () => { active = false; };
  }, [authLoading, user?.id, experienceId]);

  const setState = useCallback(async (cardId: string, state: FlashcardState) => {
    if (!user || !experienceId) return false;
    setSaving(cardId);
    setError("");
    try {
      const result = await api<{ progress: SavedProgress[string] }>(
        `/experiences/${encodeURIComponent(experienceId)}/study-progress/${encodeURIComponent(cardId)}`,
        { method: "PUT", body: { state } },
      );
      setProgress((current) => ({ ...current, [cardId]: result.progress }));
      return true;
    } catch (e) {
      setError(friendlyError(e));
      return false;
    } finally {
      setSaving(null);
    }
  }, [user?.id, experienceId]);

  return { progress, loading: authLoading || loading || (!!user && !!experienceId && loadedFor !== experienceId), saving, error, setState, signedIn: !!user };
}
