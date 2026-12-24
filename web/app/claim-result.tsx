"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { ClaimResultData, Evidence } from "@/lib/claim-api";
import { Block } from "@/components/block";
import { FadeUp, useIntro } from "@/components/motion";
import { button, figure, micro, tag, title } from "@/components/vc-ui";
import { ReviewEvidence, SpecialistTimings } from "./review-evidence";
import { PhotoEvidence } from "./photo-evidence";

const verdictLabels = {
  covered: "Approved",
  not_covered: "Rejected",
  undetermined: "Needs review",
} as const;

const verdictTone = {
  covered: "border-vc-ok/40 text-vc-ok",
  not_covered: "border-vc-bad/40 text-vc-bad",
  undetermined: "border-vc-info/40 text-vc-info",
} as const;

const verdictDot = {
  covered: "bg-vc-ok",
  not_covered: "bg-vc-bad",
  undetermined: "bg-vc-info",
} as const;

const routeLabels = {
  automatic: "Automatic",
  human_review: "Human review",
  fraud_review: "Fraud review",
} as const;

function evidenceLabel(item: Evidence) {
  if (typeof item.attributes.clause_id === "string" && item.attributes.clause_id.startsWith("A-")) {
    return `Amendment ${item.attributes.clause_id}`;
  }
  if (typeof item.attributes.clause_id === "string") return `Rule ${item.attributes.clause_id}`;
  if (item.evidence_id === "ev-form-incident") return "Incident";
  if (item.evidence_id === "ev-form-amount") return "Claim amount";
  if (item.evidence_id === "ev-estimate" || item.evidence_id === "ev-estimate-status") return "Repair estimate";
  if (item.evidence_id === "ev-policy-terms") return "Coverage";
  if (item.evidence_id === "ev-photo-observation") return "Damage photo";
  return item.source_type === "contract" ? "Policy" : "Claim details";
}

function formatEvidenceDates(text: string) {
  return text.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(year, month - 1, day)),
    );
  });
}

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

/** Declared amount from the form evidence, formatted; falls back to its sentence. */
function claimedAmount(item: Evidence | undefined) {
  if (!item) return "—";
  const raw = item.attributes.amount_eur;
  const value = typeof raw === "number" || typeof raw === "string" ? Number(raw) : Number.NaN;
  return Number.isFinite(value) ? euro.format(value) : formatEvidenceDates(item.claim).replace(/^Customer reports\s*/i, "");
}

const pad = (n: number) => String(n).padStart(2, "0");

export function ClaimResult({
  result,
  photoFile,
  saved,
  onNewReview,
}: {
  result: ClaimResultData;
  photoFile: File | null;
  saved: boolean;
  onNewReview: () => void;
}) {
  const [showOtherEvidence, setShowOtherEvidence] = useState(false);
  const open = useIntro();

  const { decision, evidence_store: store, policy_support: support } = result;
  const citedIds = new Set(decision.citations);
  const usedEvidence = store.evidences.filter((item) => citedIds.has(item.evidence_id));
  const otherEvidence = store.evidences.filter((item) => !citedIds.has(item.evidence_id));
  const visibleEvidence = showOtherEvidence ? [...usedEvidence, ...otherEvidence] : usedEvidence;

  const amountEvidence = store.evidences.find((item) => item.evidence_id === "ev-form-amount");
  const eligibleAmount = decision.eligible_amount_eur;
  const policyTerms = store.evidences.find((item) => item.evidence_id === "ev-policy-terms")?.attributes;
  const deductible = typeof policyTerms?.deductible_eur === "number" ? policyTerms.deductible_eur : null;
  const amendment = typeof policyTerms?.amendment_clause_id === "string" ? policyTerms.amendment_clause_id : null;

  const fraudNotAssessed = store.fraud.assessment === "not_assessed";
  const fraudScore = fraudNotAssessed ? "—" : decision.fraud_score.toFixed(2);
  const flagged = !fraudNotAssessed && decision.fraud_signals.length > 0;

  let n = 0;
  const next = () => pad(++n);
  const hasFindings = (store.consistency.findings ?? []).length > 0;
  const hasPhoto = result.photo_analysis.status !== "not_provided";

  const stats: [string, React.ReactNode][] = [
    ["Claimed", claimedAmount(amountEvidence)],
    ["Deductible", eligibleAmount !== null && deductible !== null ? euro.format(deductible) : "—"],
    ["Evidence cited", `${usedEvidence.length}/${store.evidences.length}`],
    ["Risk score", fraudScore],
  ];

  return (
    <div className="@container grid grid-cols-1 gap-12">
      {/* Decision */}
      <FadeUp show={open}>
        <div className={`${micro} flex flex-wrap items-center justify-between gap-3 text-vc-ink-3`}>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className={`size-1 rounded-full ${verdictDot[decision.decision]}`} />
            Decision
          </span>
          <span>
            {store.claim_id} / {routeLabels[decision.route]}
          </span>
        </div>

        <div className="mt-10 grid gap-8 @3xl:grid-cols-12 @3xl:items-end">
          <div className="min-w-0 @3xl:col-span-7">
            <span className={`${tag} ${verdictTone[decision.decision]}`}>{routeLabels[decision.route]} route</span>
            <h2 className={`${title} mt-5 text-[clamp(2.6rem,5vw,4.2rem)] leading-[1]`}>{verdictLabels[decision.decision]}</h2>
            <p className="mt-5 max-w-[56ch] text-[14.5px] leading-[1.65] text-vc-ink-2" role="status">
              {decision.explanation}
            </p>
          </div>
          <div className="@3xl:col-span-5 @3xl:text-right">
            <p className={`${micro} text-vc-ink-3`}>Eligible amount</p>
            <p className={`${figure} mt-3 text-[clamp(2.4rem,4.4vw,3.6rem)]`}>{eligibleAmount === null ? "—" : euro.format(Number(eligibleAmount))}</p>
            {eligibleAmount !== null && amendment && <p className={`${micro} mt-3 text-vc-info`}>Amendment {amendment} applied</p>}
          </div>
        </div>
      </FadeUp>

      <FadeUp show={open} delay={150}>
        <dl aria-label="Claim summary" className="grid grid-cols-2 border-y border-vc-line @xl:grid-cols-4">
          {stats.map(([term, value], i) => (
            <div
              key={term}
              className={`min-w-0 border-vc-line py-5 ${i % 2 === 1 ? "border-l pl-5" : "pr-4"} ${i >= 2 ? "@max-xl:border-t" : ""} @xl:border-l @xl:pl-6 @xl:first:border-l-0 @xl:first:pl-0`}
            >
              <dd className={`${figure} truncate text-[1.6rem]`}>{value}</dd>
              <dt className={`${micro} mt-2.5 text-vc-ink-3`}>{term}</dt>
            </div>
          ))}
        </dl>
        {usedEvidence.length > 0 && (
          <nav aria-label="Decision citations" className="mt-5 flex flex-wrap items-center gap-1.5">
            <span className={`${micro} mr-2 text-vc-ink-3`}>Cites</span>
            {usedEvidence.map((item) => (
              <a key={item.evidence_id} href={`#${item.evidence_id}`} className={`${tag} bg-vc-white transition-colors hover:border-vc-ink hover:text-vc-ink`}>
                {evidenceLabel(item)}
              </a>
            ))}
          </nav>
        )}
      </FadeUp>

      <Block
        id="fraud-title"
        index={next()}
        title="Fraud assessment"
        note={fraudNotAssessed ? "Unavailable" : decision.fraud_signals.length ? "Issues found" : "No issues"}
      >
        {!fraudNotAssessed && decision.fraud_score > 0 && (
          <div className="relative mb-5 h-px bg-vc-line" aria-hidden="true">
            <span
              className={`absolute -top-px left-0 h-[3px] ${flagged ? "bg-vc-bad" : "bg-vc-ink"}`}
              style={{ width: open ? `${Math.max(1, decision.fraud_score * 100)}%` : "0%", transition: "width 1200ms var(--ease-vc) 400ms" }}
            />
          </div>
        )}
        <ul className="grid gap-px">
          {fraudNotAssessed ? (
            <li className="flex items-center gap-3 text-[14px] text-vc-ink-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-vc-ink-4" />
              Insufficient repair evidence to assess fraud risk.
            </li>
          ) : decision.fraud_signals.length > 0 ? (
            decision.fraud_signals.map((signal) => (
              <li key={signal} className="flex items-start gap-3 border-b border-vc-line py-3 text-[14px] text-vc-ink last:border-b-0">
                <span aria-hidden="true" className="mt-[8px] size-1.5 shrink-0 rounded-full bg-vc-bad" />
                {signal}
              </li>
            ))
          ) : (
            <li className="flex items-center gap-3 text-[14px] text-vc-ink">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-vc-ok" />
              No fraud signals detected
            </li>
          )}
        </ul>
      </Block>

      {hasFindings && <ReviewEvidence result={result} index={next()} />}

      <Block
        id="policy-title"
        index={next()}
        title="Policy interpretation"
        note={support.status === "generated" ? "Generated" : support.status === "disabled" ? "Disabled" : support.status === "rejected" ? "Rejected" : "Unavailable"}
      >
        {support.status === "generated" ? (
          <>
            <p className="max-w-[64ch] text-[14px] leading-[1.7] text-vc-ink-2">{support.interpretation}</p>
            {support.quotes.length > 0 && (
              <ul className="mt-5 grid gap-3">
                {support.quotes.map(({ quote, evidence_id }) => (
                  <li key={`${evidence_id}:${quote}`} className="border-l border-vc-ink pl-4">
                    <blockquote className="text-[15px] leading-[1.6] text-vc-ink">“{quote}”</blockquote>
                    <a href={`#${evidence_id}`} className={`${micro} mt-1.5 inline-block text-vc-ink-3 hover:text-vc-ink`}>
                      {evidence_id}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="max-w-[64ch] text-[14px] leading-[1.65] text-vc-ink-2">
            {support.status === "disabled"
              ? "Policy model is disabled."
              : support.status === "rejected"
                ? "The model response failed validation."
                : "The policy model could not be reached or timed out."}{" "}
            The decision uses the cited policy rules.
          </p>
        )}
      </Block>

      <Block id="evidence-title" index={next()} title="Evidence" note={`${usedEvidence.length} cited · ${store.evidences.length} on file`}>
        {usedEvidence.length > 0 ? (
          <>
            <ol className="border-t border-vc-ink">
              {visibleEvidence.map((item, i) => {
                const cited = citedIds.has(item.evidence_id);
                return (
                  <li
                    id={item.evidence_id}
                    key={item.evidence_id}
                    className="grid scroll-mt-24 grid-cols-[36px_minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-vc-line py-4 transition-colors duration-500 target:bg-vc-white @md:grid-cols-[36px_140px_minmax(0,1fr)]"
                  >
                    <span className={`${micro} pt-[3px] text-vc-ink-4`}>{pad(i + 1)}</span>
                    <span className={`${micro} pt-[3px] ${cited ? "text-vc-ink" : "text-vc-ink-4"}`}>{evidenceLabel(item)}</span>
                    <div className="min-w-0 [overflow-wrap:anywhere] @max-md:col-start-2">
                      <p className={`text-[14px] leading-6 ${cited ? "text-vc-ink" : "text-vc-ink-3"}`}>{formatEvidenceDates(item.claim)}</p>
                      <p className="mt-1 font-vc-mono text-[11px] text-vc-ink-3">
                        {item.evidence_id} · {item.source_ref}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            {otherEvidence.length > 0 && (
              <button type="button" className={`${button.lineSm} mt-4`} aria-expanded={showOtherEvidence} onClick={() => setShowOtherEvidence((shown) => !shown)}>
                {showOtherEvidence ? "Show less" : `Show ${otherEvidence.length} more`}
                <ChevronDown aria-hidden="true" className={showOtherEvidence ? "rotate-180" : ""} />
              </button>
            )}
          </>
        ) : (
          <p className="text-[14px] text-vc-ink-2">No evidence cited.</p>
        )}
      </Block>

      {hasPhoto && <PhotoEvidence analysis={result.photo_analysis} file={photoFile} index={next()} />}

      <SpecialistTimings workflow={result.workflow} index={next()} />

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-vc-ink pt-6">
        {saved && decision.route !== "automatic" ? (
          <Link className={button.line} href={`/reviews?claim=${encodeURIComponent(store.claim_id)}`}>
            Open reviewer workspace
            <ArrowRight aria-hidden="true" />
          </Link>
        ) : (
          <span />
        )}
        <button type="button" className={button.ink} onClick={onNewReview}>
          New review
          <ArrowRight aria-hidden="true" />
        </button>
      </footer>

      <details className="group/json -mt-6 min-w-0">
        <summary className={`${micro} flex cursor-pointer items-center gap-2 text-vc-ink-3 transition-colors hover:text-vc-ink`}>
          <ChevronDown aria-hidden="true" className="size-3.5 transition-transform duration-300 group-open/json:rotate-180" />
          Raw JSON
        </summary>
        <pre className="mt-4 max-h-[520px] max-w-full overflow-auto border border-vc-line bg-vc-white p-5 font-vc-mono text-[11.5px] leading-6 text-vc-ink-2">
          {JSON.stringify(result, null, 2)}
        </pre>
      </details>
    </div>
  );
}

export function ResultSkeleton() {
  return (
    <div className="@container grid grid-cols-1 gap-12" aria-label="Reviewing claim" aria-busy="true">
      <div>
        <p className={`${micro} flex items-center gap-2 text-vc-ink-3`}>
          <span aria-hidden="true" className="size-1 animate-pulse rounded-full bg-vc-ink" />
          Reviewing
        </p>
        <span className="vc-shimmer mt-10 block h-14 w-[min(380px,80%)]" />
        <span className="vc-shimmer mt-6 block h-3.5 w-[min(520px,95%)]" />
        <span className="vc-shimmer mt-3 block h-3.5 w-[min(340px,70%)]" />
      </div>
      <div className="grid grid-cols-2 border-y border-vc-line @xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`py-5 ${i % 2 === 1 ? "border-l border-vc-line pl-5" : ""} ${i >= 2 ? "@max-xl:border-t" : ""} @xl:border-l @xl:pl-5 @xl:first:border-l-0 @xl:first:pl-0`}>
            <span className="vc-shimmer block h-6 w-24" />
            <span className="vc-shimmer mt-3 block h-2.5 w-16" />
          </div>
        ))}
      </div>
      <span className="sr-only">Reviewing your claim. Results will appear here when complete.</span>
    </div>
  );
}
