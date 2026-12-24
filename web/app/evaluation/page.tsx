import type { Metadata } from "next";
import { PageHeader, SectionHead, VcShell } from "@/components/vc-shell";
import { FadeUp } from "@/components/motion";
import { figure, frame, h2, micro, pad } from "@/components/vc-ui";
import report from "@/data/evaluation.json";

export const metadata: Metadata = { title: "Evaluation" };

const decisionDot: Record<string, string> = {
  covered: "bg-vc-ok",
  not_covered: "bg-vc-bad",
  undetermined: "bg-vc-info",
};

function Row({ index, label, value, total, inverse = false }: { index: string; label: string; value: number; total?: number; inverse?: boolean }) {
  const ratio = total ? value / total : 0;
  const perfect = total !== undefined && (inverse ? value === 0 : value === total);
  return (
    <li className={`${pad} grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-5 border-b border-vc-line py-5 md:grid-cols-[72px_minmax(0,1fr)_minmax(0,0.8fr)_120px]`}>
      <span className={`${micro} text-vc-ink-4`}>{index}</span>
      <span className="text-[15px] tracking-[-0.015em]">
        {label}
        {inverse && <span className={`${micro} ml-3 text-vc-ink-4`}>Lower is better</span>}
      </span>
      <span className="relative hidden h-px bg-vc-line md:block" aria-hidden="true">
        {total !== undefined && (
          <span className={`absolute -top-px left-0 h-[3px] ${inverse ? "bg-vc-bad" : perfect ? "bg-vc-ink" : "bg-vc-warn"}`} style={{ width: `${Math.max(1, ratio * 100)}%` }} />
        )}
      </span>
      <span className={`${figure} text-right text-[18px]`}>
        {value}
        {total !== undefined && <span className="text-vc-ink-4">/{total}</span>}
      </span>
    </li>
  );
}

export default function Evaluation() {
  const { metrics, cases } = report;
  const n = cases.length;
  const stages = Object.entries(metrics.stage_p95_ms);
  const slowest = Math.max(...stages.map(([, ms]) => ms));

  return (
    <VcShell>
      <PageHeader
        label="Evaluation"
        index="03"
        name="Scorecard"
        title="Evaluation scorecard."
        facts={[
          ["Cases", `${n} synthetic`],
          ["Decisions", `${metrics.decision_correct} / ${n}`],
          ["Citations", `${metrics.valid_citations} / ${metrics.citations}`],
          ["Local p95", `${metrics.p95_ms} ms`],
        ]}
      />

      <section className={frame}>
        <div className={`${pad} pb-12 pt-24`}>
          <FadeUp>
            <SectionHead label="Results" index="01" name="Accuracy" />
          </FadeUp>
          <FadeUp delay={80}>
            <h2 className={`${h2} mt-10`}>
              Measured on {n}
              <br />
              synthetic cases.
            </h2>
          </FadeUp>
        </div>
        <ol className="border-t border-vc-line">
          {[
            { label: "Correct decisions", value: metrics.decision_correct, total: n },
            { label: "Correct routes", value: metrics.route_correct, total: n },
            { label: "Citation IDs resolved", value: metrics.valid_citations, total: metrics.citations },
            { label: "Citations supported by the rubric", value: metrics.supported_citations, total: metrics.citations },
            { label: "Cases with all required evidence", value: metrics.support_complete, total: n },
            { label: "Exact estimate fields", value: metrics.fields_correct, total: metrics.fields_total },
            { label: "Fraud referrals on negative cases", value: metrics.fraud_false_positives, total: metrics.fraud_negatives, inverse: true },
            { label: "Missed fraud referrals", value: metrics.fraud_false_negatives },
          ].map((row, i) => (
            <Row key={row.label} index={String(i + 1).padStart(2, "0")} {...row} />
          ))}
        </ol>

        <div className={`${pad} pb-12 pt-24`}>
          <FadeUp>
            <SectionHead label="Policy" index="02" name="Versions" />
          </FadeUp>
          <FadeUp delay={80}>
            <h2 className={`${h2} mt-10`}>
              Versions and
              <br />
              amendments.
            </h2>
          </FadeUp>
        </div>
        <ol className="border-t border-vc-line">
          {[
            { label: "Correct versions", value: metrics.policy_versions_correct, total: metrics.policy_cases },
            { label: "Correct payouts", value: metrics.policy_payouts_correct, total: metrics.policy_cases },
            { label: "Required clauses retrieved", value: metrics.policy_required_found, total: metrics.policy_required_total },
            { label: "Right clause citations", value: metrics.policy_citations_correct, total: metrics.policy_cases },
            { label: "Out-of-scope amendments retrieved", value: metrics.policy_out_of_scope },
          ].map((row, i) => (
            <Row key={row.label} index={String(i + 1).padStart(2, "0")} {...row} />
          ))}
        </ol>

        <div className={`${pad} pb-12 pt-24`}>
          <FadeUp className="flex flex-wrap items-end justify-between gap-6">
            <div className="w-full">
              <SectionHead label="Cases" index="03" name="Results" />
              <h2 className={`${h2} mt-10`}>Case by case.</h2>
            </div>
          </FadeUp>
        </div>
        <FadeUp className="border-t border-vc-line md:hidden">
          <ul>
            {cases.map((row) => (
              <li key={row.id} className={`${pad} border-b border-vc-line py-4`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-vc-mono text-[11.5px] text-vc-ink-3">{row.id}</span>
                  <span className="font-vc-mono text-[11.5px] text-vc-ink-2 tabular-nums">{row.latency_ms} ms</span>
                </div>
                <p className="mt-1.5 text-[14px] text-vc-ink">{row.scenario}</p>
                {row.degraded && !row.expected_stages_observed && <p className="mt-1 text-[12px] text-vc-bad">Expected fallback state missing</p>}
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-vc-ink-2">
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${decisionDot[row.decision] ?? "bg-vc-ink-4"}`} />
                    <span className="capitalize text-vc-ink">{row.decision.replaceAll("_", " ")}</span>
                    {!row.decision_correct && <span className={`${micro} text-vc-bad`}>Incorrect</span>}
                  </span>
                  <span className="capitalize">{row.route.replaceAll("_", " ")}</span>
                  {!row.route_correct && <span className={`${micro} text-vc-bad`}>Expected {row.expected_route.replaceAll("_", " ")}</span>}
                </p>
              </li>
            ))}
          </ul>
        </FadeUp>
        <FadeUp className="hidden overflow-x-auto border-t border-vc-line md:block">
          <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-vc-line">
                {["Case", "Scenario", "Decision", "Route", "Latency"].map((heading, i) => (
                  <th key={heading} scope="col" className={`${micro} py-3 font-normal text-vc-ink-3 ${i === 0 ? "pl-6 md:pl-14" : "px-4"} ${i === 4 ? "pr-6 text-right md:pr-14" : ""}`}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cases.map((row) => (
                <tr key={row.id} className="border-b border-vc-line transition-colors hover:bg-vc-mist-2/60">
                  <th scope="row" className="whitespace-nowrap py-4 pl-6 font-vc-mono text-[11.5px] font-normal text-vc-ink-3 md:pl-14">
                    {row.id}
                  </th>
                  <td className="px-4 py-4 text-vc-ink">
                    {row.scenario}
                    {row.degraded && !row.expected_stages_observed && <p className="mt-1 text-[12px] text-vc-bad">Expected fallback state missing</p>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${decisionDot[row.decision] ?? "bg-vc-ink-4"}`} />
                      <span className="capitalize">{row.decision.replaceAll("_", " ")}</span>
                      {!row.decision_correct && <span className={`${micro} text-vc-bad`}>Incorrect</span>}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-vc-ink-2">
                    <span className="capitalize">{row.route.replaceAll("_", " ")}</span>
                    {!row.route_correct && <span className={`${micro} mt-1 block text-vc-bad`}>Expected {row.expected_route.replaceAll("_", " ")}</span>}
                  </td>
                  <td className="whitespace-nowrap py-4 pl-4 pr-6 text-right font-vc-mono text-[11.5px] text-vc-ink-2 tabular-nums md:pr-14">{row.latency_ms} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </FadeUp>

        <div className={`${pad} pb-12 pt-24`}>
          <FadeUp>
            <SectionHead label="Timing" index="04" name="Stage p95" />
          </FadeUp>
          <FadeUp delay={80}>
            <h2 className={`${h2} mt-10`}>Where the time goes.</h2>
          </FadeUp>
        </div>
        <ol className="border-t border-vc-line">
          {stages.map(([stage, ms], i) => (
            <li key={stage} className={`${pad} grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-5 border-b border-vc-line py-5 md:grid-cols-[72px_minmax(0,1fr)_minmax(0,0.8fr)_120px]`}>
              <span className={`${micro} text-vc-ink-4`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[15px] capitalize tracking-[-0.015em]">{stage.replaceAll("_", " ")}</span>
              <span className="relative hidden h-px bg-vc-line md:block" aria-hidden="true">
                <span className={`absolute -top-px left-0 h-[3px] ${ms === slowest ? "bg-vc-info" : "bg-vc-ink"}`} style={{ width: `${Math.max(1.5, (ms / slowest) * 100)}%` }} />
              </span>
              <span className={`${figure} text-right text-[18px]`}>
                {ms}
                <span className="ml-1 text-[12px] text-vc-ink-4">ms</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="h-24" />
      </section>
    </VcShell>
  );
}
