import { Fragment } from "react";
import { ChevronDown } from "lucide-react";
import type { ClaimResultData, Evidence, Workflow } from "@/lib/claim-api";
import { Block } from "@/components/block";
import { micro } from "@/components/vc-ui";

const sourceLabels: Record<string, string> = {
  form: "Claim form",
  pdf: "Repair estimate",
  image: "Damage photo",
  contract: "Policy",
  audio: "Audio",
};

function getEvidenceHighlight(item: Evidence, result: ClaimResultData) {
  const { reported_part, repair_parts } = item.attributes;

  const parts =
    item.evidence_id === "ev-photo-observation"
      ? result.photo_analysis.part_localization?.parts ?? []
      : item.source_type === "pdf" && Array.isArray(repair_parts)
        ? repair_parts
        : typeof reported_part === "string"
          ? [reported_part]
          : [];

  if (parts.length === 0) return item.claim;

  return (
    parts
      .filter((part): part is string => typeof part === "string")
      .map((part) => part.replaceAll("_", " "))
      .join(", ") || item.claim
  );
}

function getSourceLocation(item: Evidence) {
  const ref = item.source_ref;
  if (!ref) return "";

  const [resource, fragment = ""] = ref.split("#");
  const name = resource.split("/").pop() || resource;
  const page = fragment.match(/(?:^|&)page=(\d+)/)?.[1];

  if (page) {
    const ocrLine = fragment.match(/(?:^|&)ocr_line=(\d+)/)?.[1];
    const line = fragment.match(/(?:^|&)line=(\d+)/)?.[1];
    return [name, `Page ${page}`, ocrLine ? `OCR line ${ocrLine}` : line ? `Line ${line}` : null].filter(Boolean).join(" · ");
  }

  const section = fragment.split(/[/?&]/).filter(Boolean).join(" · ");
  return section ? `${name} · ${section}` : name;
}

/** Conflicting sources side by side, so a reviewer can compare them. */
export function ReviewEvidence({ result, index }: { result: ClaimResultData; index?: string }) {
  const findings = result.evidence_store.consistency.findings ?? [];
  const sources = new Map(result.evidence_store.evidences.map((item) => [item.evidence_id, item]));

  if (!findings.length) return null;

  return (
    <Block id="checks-title" index={index} title="What needs checking" note={`${findings.length} ${findings.length === 1 ? "finding" : "findings"}`}>
      <div className="grid gap-10">
        {findings.map((finding, position) => (
          <div key={finding.code}>
            <p className="flex items-start gap-3 text-[14.5px] leading-[1.55] tracking-[-0.01em] text-vc-ink">
              <span aria-hidden="true" className="mt-[8px] size-1.5 shrink-0 rounded-full bg-vc-warn" />
              <span>
                <span className="mr-2 font-vc-mono text-[10px] text-vc-ink-4">{String(position + 1).padStart(2, "0")}</span>
                {finding.message}
              </span>
            </p>
            <div
              className={`mt-4 grid border border-vc-line bg-vc-white ${
                finding.evidence_ids.length === 2 ? "@md:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)]" : "@md:grid-cols-2"
              }`}
            >
              {finding.evidence_ids.map((id, i) => {
                const item = sources.get(id);
                const card = !item ? (
                  <p className="p-5 text-[13.5px] text-vc-ink-3">Evidence unavailable · {id}</p>
                ) : (
                  <article className="flex min-w-0 flex-col p-5">
                    <p className={`${micro} text-vc-ink-3`}>{sourceLabels[item.source_type] ?? "Evidence"}</p>
                    <p className="mt-3 text-[1.35rem] capitalize leading-tight tracking-[-0.03em] text-vc-ink [overflow-wrap:anywhere]">
                      {getEvidenceHighlight(item, result)}
                    </p>
                    {getEvidenceHighlight(item, result) !== item.claim && (
                      <p className="mt-2 text-[13px] leading-5 text-vc-ink-2 [overflow-wrap:anywhere]">{item.claim}</p>
                    )}
                    <p className="mt-auto pt-5 font-vc-mono text-[10.5px] leading-4 text-vc-ink-3 [overflow-wrap:anywhere]">
                      {getSourceLocation(item)}
                      <span className="block text-vc-ink-4">{id}</span>
                    </p>
                  </article>
                );
                return (
                  <Fragment key={id}>
                    {i === 1 && finding.evidence_ids.length === 2 && (
                      <span
                        aria-label="does not match"
                        className="grid place-items-center border-vc-line bg-vc-mist py-2 font-vc-mono text-[14px] text-vc-bad @max-md:border-y @md:border-x"
                      >
                        ≠
                      </span>
                    )}
                    {i > 0 && finding.evidence_ids.length !== 2 ? <div className="border-vc-line @max-md:border-t @md:border-l">{card}</div> : card}
                  </Fragment>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Block>
  );
}

const stageTone: Record<string, string> = {
  completed: "bg-vc-ok",
  skipped: "bg-vc-ink-4",
  degraded: "bg-vc-warn",
  failed: "bg-vc-bad",
};

/** Processing stages with their relative durations. */
export function SpecialistTimings({ workflow, index }: { workflow: Workflow; index?: string }) {
  const longest = Math.max(1, ...workflow.stages.map((stage) => stage.duration_ms));

  return (
    <Block id="stages-title" index={index} title="Processing" note={`${workflow.stages.length} stages · ${workflow.total_ms.toFixed(1)} ms`}>
      <details className="group/stages">
        <summary className={`${micro} flex cursor-pointer items-center gap-2 text-vc-ink-2 transition-colors hover:text-vc-ink`}>
          <ChevronDown aria-hidden="true" className="size-3.5 stroke-[2] transition-transform duration-300 group-open/stages:rotate-180" />
          <span className="group-open/stages:hidden">Show stages</span>
          <span className="hidden group-open/stages:inline">Hide stages</span>
        </summary>
        <ol className="mt-4 border-t border-vc-ink">
          {workflow.stages.map((stage) => (
            <li
              key={stage.name}
              className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-4 border-b border-vc-line py-3 @md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_5rem]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${stageTone[stage.status] ?? "bg-vc-ink-4"}`} />
                <span className="truncate text-[13.5px] capitalize text-vc-ink">{stage.name.replaceAll("_", " ")}</span>
                <span className={`${micro} text-vc-ink-4`}>{stage.status.replaceAll("_", " ")}</span>
              </span>
              <span className="relative h-px bg-vc-line @max-md:hidden" aria-hidden="true">
                <span className="absolute -top-px left-0 h-[3px] bg-vc-ink" style={{ width: `${Math.max(1.5, (stage.duration_ms / longest) * 100)}%` }} />
              </span>
              <code className="text-right font-vc-mono text-[11.5px] text-vc-ink-2 tabular-nums">{stage.duration_ms.toFixed(1)} ms</code>
            </li>
          ))}
        </ol>
      </details>
    </Block>
  );
}
