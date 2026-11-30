const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Dias de calendário entre `iso` e `now` (0 = hoje, 1 = ontem…). */
export function daysAgo(iso: string, now = new Date()): number {
  return Math.max(0, Math.round((startOfDay(now) - startOfDay(new Date(iso))) / DAY));
}

/** "hoje", "ontem", "há 3 dias", "há 1 semana", "há 2 semanas", "há 3 meses"… */
export function relativeDay(iso: string, now = new Date()): string {
  const d = daysAgo(iso, now);
  if (d === 0) return "hoje";
  if (d === 1) return "ontem";
  if (d < 7) return `há ${d} dias`;
  if (d < 30) {
    const w = Math.floor(d / 7);
    return `há ${w} ${w === 1 ? "semana" : "semanas"}`;
  }
  const m = Math.floor(d / 30);
  if (m < 12) return `há ${m} ${m === 1 ? "mês" : "meses"}`;
  const y = Math.floor(d / 365) || 1;
  return `há ${y} ${y === 1 ? "ano" : "anos"}`;
}

/** Rótulo da timeline: "hoje, 14:20" para hoje; nos outros dias, só o tempo relativo. */
export function timelineLabel(iso: string, now = new Date()): string {
  if (daysAgo(iso, now) !== 0) return relativeDay(iso, now);
  return `hoje, ${new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
}

/** "editado hoje" / "editado ontem" / "editado há 2 dias". */
export const editedLabel = (iso: string, now = new Date()) => `editado ${relativeDay(iso, now)}`;
