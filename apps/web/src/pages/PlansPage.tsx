import { useEffect, useState } from "react";
import { PLANS, PLAN_CAPABILITIES, PLAN_FEATURES, PLAN_LABELS, type Plan } from "@hope/shared";
import { Rabisco } from "../components/Rabisco";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";

/** Comparação Gratuito x Premium. A contratação do Premium ainda não existe (pagamentos a definir). */
export function PlansPage() {
  const { user } = useAuth();
  const [current, setCurrent] = useState<Plan | null>(null);

  useEffect(() => {
    if (!user) return setCurrent(null);
    api<{ plan: Plan }>("/subscriptions/me").then((r) => setCurrent(r.plan)).catch(() => setCurrent(null));
  }, [user]);

  return (
    <section className="al-plans">
      <h1>Planos</h1>
      <p>Você pode criar quantos cards quiser em qualquer plano. O Premium amplia a personalização e libera os arquivos próprios.</p>
      <table className="plans">
        <thead>
          <tr>
            <th />
            {PLANS.map((p) => (
              <th key={p} className={p === "PREMIUM" ? "plans-premium" : undefined}>
                {PLAN_LABELS[p]}
                {current === p && <span className="plans-badge">seu plano</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PLAN_FEATURES.map((f) => (
            <tr key={f.key}>
              <th scope="row">{f.label}</th>
              {PLANS.map((p) => <td key={p}>{f.text(PLAN_CAPABILITIES[p])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p><button className="btn" disabled>Premium: em breve</button></p>
      <Rabisco name="estrela" size={120} className="al-deco al-deco-faint" style={{ right: "4%", bottom: 0 }} />
    </section>
  );
}
