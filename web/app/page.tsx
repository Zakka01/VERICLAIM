import { VcShell } from "@/components/vc-shell";
import { Band, Hero, Practice, Versions, Workflow } from "@/components/home";
import report from "@/data/evaluation.json";

export default function Home() {
  const { metrics, cases } = report;
  const n = cases.length;

  return (
    <VcShell>
      <Hero
        cases={cases.map(({ id, decision, latency_ms, citations }) => ({ id, decision, latency_ms, citations }))}
        p95={metrics.p95_ms}
        citations={metrics.citations}
        cited={metrics.valid_citations}
      />
      <Practice
        stats={[
          [`${metrics.decision_correct}/${n}`, "Correct decisions"],
          [`${metrics.route_correct}/${n}`, "Correct routes"],
          [`${metrics.fields_correct}/${metrics.fields_total}`, "Estimate fields exact"],
          [`${metrics.policy_required_found}/${metrics.policy_required_total}`, "Policy clauses found"],
        ]}
      />
      <Band
        stats={[
          [`${metrics.supported_citations}/${metrics.citations}`, "Citations supported"],
          [`${metrics.policy_versions_correct}/${metrics.policy_cases}`, "Policy versions correct"],
        ]}
      />
      <Workflow
        figures={[
          ["3", "Inputs"],
          [`${metrics.fields_correct}/${metrics.fields_total}`, "Fields exact"],
          [`${metrics.valid_citations}/${metrics.citations}`, "Citations resolved"],
          [`${metrics.route_correct}/${n}`, "Routes correct"],
        ]}
      />
      <Versions />
    </VcShell>
  );
}
