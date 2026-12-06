import MetricCard from "./MetricCard";
import type { Insight } from "../lib/insights";

/**
 * The collective numbers for the screen you are on, in the role's own terms.
 * Two across on phones, four across from `lg`; never more than four.
 */
export default function InsightStrip({ insights, label }: { insights: Insight[]; label: string }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {insights.slice(0, 4).map((i) => (
        <MetricCard key={i.label} label={i.label} value={i.value} hint={i.hint} icon={i.icon} accent={i.accent} />
      ))}
    </div>
  );
}
