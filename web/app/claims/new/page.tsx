"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, FileText, Image as ImageIcon, Upload, X } from "lucide-react";
import type { DragEvent, FormEvent } from "react";
import { claimApi, vehicleParts, type ClaimOptions, type ClaimResultData } from "@/lib/claim-api";
import { ClaimResult, ResultSkeleton } from "@/app/claim-result";
import { PageHeader, VcShell } from "@/components/vc-shell";
import { alert as alertCls, button, frame, input as inputCls, label, micro, pad as padX, select as selectCls, tag, textarea as textareaCls } from "@/components/vc-ui";

const MAX_BYTES = 5 * 1024 * 1024;

const STEPS = ["Incident", "Documents", "Confirm", "Decision"];

const INCIDENT_TYPES: Record<string, string> = {
  collision: "Collision",
  mechanical_failure: "Mechanical failure",
};

const POLICY_DEMOS: Record<string, string> = {
  "CLM-POLICY-BEFORE": "Before deductible amendment · June 30",
  "CLM-POLICY-AFTER": "After deductible amendment · July 1",
};

const STEP_TITLES: Record<number, string> = {
  1: "Incident details",
  2: "Supporting documents",
  3: "Check your claim",
  4: "Decision",
};

const stepEnter = "animate-in fade-in-0 slide-in-from-bottom-2 duration-500";

const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

const today = () => new Date().toLocaleDateString("en-CA");
const pad = (n: number) => String(n).padStart(2, "0");

function accepted(file: File, accept: string) {
  return accept.split(",").some((rule) => {
    const r = rule.trim().toLowerCase();
    return r.startsWith(".") ? file.name.toLowerCase().endsWith(r) : file.type === r;
  });
}

function size(file: File) {
  return file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`;
}

type DocSlotProps = {
  id: string;
  label: string;
  kind: "document" | "image";
  accept: string;
  acceptHelp: string;
  prompt: string;
  formats: string[];
  hint: string;
  file: File | null;
  onChange: (file: File | null) => void;
  onError: (message: string) => void;
};

/* One upload slot. Same fixed height empty or filled, so the step never shifts. */
function DocSlot({ id, label: slotLabel, kind, accept, acceptHelp, prompt, formats, hint: slotHint, file, onChange, onError }: DocSlotProps) {
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const Icon = kind === "image" ? ImageIcon : FileText;

  useEffect(() => {
    if (!file || kind !== "image") {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, kind]);

  function take(next: File | undefined) {
    if (!next) return;
    if (!accepted(next, accept)) return onError(`${next.name}: ${acceptHelp}`);
    if (next.size === 0) return onError(`${next.name} is empty.`);
    if (next.size > MAX_BYTES) return onError(`${next.name} is larger than 5 MB.`);
    onError("");
    onChange(next);
  }

  function drop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    take(event.dataTransfer.files[0]);
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    onError("");
    onChange(null);
  }

  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between">
        <span className={`${label} mb-0`}>{slotLabel}</span>
        <span className={`${micro} text-vc-ink-4`}>Optional</span>
      </div>

      <div className="relative">
        <label
          htmlFor={id}
          data-dragging={dragging}
          data-filled={Boolean(file)}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
          }}
          onDrop={drop}
          className="group/slot flex h-[196px] cursor-pointer flex-col items-center justify-center gap-4 border border-dashed border-vc-line-2 bg-vc-mist/60 px-6 text-center transition-colors duration-200 hover:border-vc-ink focus-within:outline focus-within:outline-1 focus-within:outline-offset-2 focus-within:outline-vc-ink data-[dragging=true]:border-solid data-[dragging=true]:border-vc-ink data-[dragging=true]:bg-vc-mist-2 data-[filled=true]:border-solid data-[filled=true]:border-vc-line data-[filled=true]:bg-vc-white"
        >
          {file ? (
            <>
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden border border-vc-line bg-vc-mist">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewUrl} alt="" className="size-full object-cover" />
                ) : (
                  <Icon aria-hidden="true" className="size-5 stroke-[1.5] text-vc-ink" />
                )}
              </span>
              <span className="block min-w-0 max-w-full">
                <b className="block truncate text-[14px] font-normal text-vc-ink">{file.name}</b>
                <small className={`${micro} mt-1.5 flex items-center justify-center gap-1.5 text-vc-ink-3`}>
                  <Check aria-hidden="true" className="size-3 stroke-[2.5] text-vc-ok" />
                  {size(file)} · Replace
                </small>
              </span>
            </>
          ) : (
            <>
              <span className="grid size-9 shrink-0 place-items-center border border-vc-line-2 bg-vc-white text-vc-ink transition-colors duration-200 group-hover/slot:border-vc-ink group-hover/slot:bg-vc-ink group-hover/slot:text-white">
                <Upload aria-hidden="true" className="size-3.5 stroke-[1.75]" />
              </span>
              <span className="block">
                <b className="block text-[14px] font-normal text-vc-ink">{prompt}</b>
                <small className="mt-1 block text-[12.5px] text-vc-ink-3">
                  or <span className="text-vc-ink underline decoration-vc-line-2 underline-offset-[3px]">browse</span>
                </small>
              </span>
              <span className="flex flex-wrap justify-center gap-1.5">
                {formats.map((format) => (
                  <span key={format} className={tag}>
                    {format}
                  </span>
                ))}
              </span>
            </>
          )}
          <input ref={inputRef} id={id} type="file" accept={accept} className="sr-only" onChange={(event) => take(event.target.files?.[0])} />
        </label>

        {file && (
          <button type="button" className={`${button.lineSm} absolute right-3 top-3 gap-1.5 px-2.5`} onClick={clear}>
            <X aria-hidden="true" />
            Remove
          </button>
        )}
      </div>

      <small className="mt-2 block text-[12px] text-vc-ink-3">{slotHint}</small>
    </div>
  );
}

export default function NewClaimPage() {
  const [options, setOptions] = useState<ClaimOptions>({ policy_ids: [], demo_ids: [] });
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [result, setResult] = useState<ClaimResultData | null>(null);
  const [submittedPhoto, setSubmittedPhoto] = useState<File | null>(null);
  const [saved, setSaved] = useState(false);

  const [policyId, setPolicyId] = useState("");
  const [incidentDate, setIncidentDate] = useState(today());
  const [incidentType, setIncidentType] = useState("collision");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [reportedPart, setReportedPart] = useState("");
  const [estimate, setEstimate] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);

  const [sampleOpen, setSampleOpen] = useState(false);
  const [demoId, setDemoId] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);
  const sampleRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);

  useEffect(() => {
    claimApi.options()
      .then((data) => {
        setOptions(data);
        setPolicyId(data.policy_ids[0] ?? "");
        setDemoId(data.demo_ids[0] ?? "");
      })
      .catch(() => setError("Could not load sample claims. The claim service is unavailable."));
  }, []);

  // "Run a sample" links elsewhere open the sample panel.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("sample")) setSampleOpen(true);
  }, []);

  // Bring the panel into view when the step changes, but not on first load.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panel = panelRef.current;
    if (!panel) return;
    if (window.vcLenis) window.vcLenis.scrollTo(panel);
    else panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [step]);

  // Close the sample panel on an outside click.
  useEffect(() => {
    if (!sampleOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!sampleRef.current?.contains(event.target as Node)) setSampleOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [sampleOpen]);

  async function review(load: () => Promise<{ result: ClaimResultData; photoFile: File | null }>, from: number, persist: boolean) {
    setBusy(true);
    setError("");
    setStatus("Reviewing your claim…");
    setSampleOpen(false);
    setStep(4);
    try {
      const { result, photoFile } = await load();
      setSubmittedPhoto(photoFile);
      setSaved(persist);
      setResult(result);
      setStatus("Your claim review is ready.");
    } catch (cause) {
      setStatus("");
      setStep(from);
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function buildBody() {
    const body = new FormData();
    body.set("policy_id", policyId);
    body.set("incident_date", incidentDate);
    body.set("incident_type", incidentType);
    body.set("estimated_amount_eur", amount);
    body.set("description", description);
    if (incidentType === "collision" && reportedPart) body.set("reported_part", reportedPart);
    if (estimate) body.set("estimate", estimate);
    if (photo) body.set("photo", photo);
    return body;
  }

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (step < 3) return setStep(step + 1);
    const body = buildBody();
    void review(async () => ({ result: await claimApi.submit(body), photoFile: photo }), 3, true);
  }

  function handleBack() {
    setError("");
    if (step === 4) setResult(null);
    setStep((current) => Math.max(1, current - 1));
  }

  function runSample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void review(async () => ({ result: await claimApi.demo(demoId), photoFile: null }), step, false);
  }

  function startNewReview() {
    setResult(null);
    setError("");
    setStatus("");
    setFileError("");
    setSubmittedPhoto(null);
    setIncidentDate(today());
    setIncidentType("collision");
    setAmount("");
    setDescription("");
    setReportedPart("");
    setEstimate(null);
    setPhoto(null);
    setStep(1);
  }

  const summary: [string, string][] = [
    ["Policy", policyId],
    ["Incident date", incidentDate],
    ["Incident type", INCIDENT_TYPES[incidentType]],
    ["Claimed amount", amount ? eur.format(Number(amount)) : "—"],
    ...(incidentType === "collision" && reportedPart ? [["Damaged part", reportedPart.replaceAll("_", " ")] as [string, string]] : []),
    ["Description", description],
    ["Repair estimate", estimate ? estimate.name : "Not provided"],
    ["Damage photo", photo ? photo.name : "Not provided"],
  ];

  const state = step < 4 ? "Draft" : busy ? "Under review" : result ? "Decided" : "Draft";

  const sampleControl = (
    <div ref={sampleRef} className="relative z-50">
      <button type="button" className={button.ghost} disabled={busy} aria-expanded={sampleOpen} aria-controls="sample-panel" onClick={() => setSampleOpen((open) => !open)}>
        Run a sample
        <ChevronDown aria-hidden="true" className={sampleOpen ? "rotate-180" : ""} />
      </button>

      {sampleOpen && (
        <form
          id="sample-panel"
          onSubmit={runSample}
          onKeyDown={(event) => {
            if (event.key === "Escape") setSampleOpen(false);
          }}
          className="absolute right-0 top-[calc(100%+8px)] grid w-[21rem] gap-3 border border-vc-line bg-vc-white p-4 text-vc-ink shadow-[0_30px_60px_-24px_rgba(11,14,24,0.5)] animate-in fade-in-0 slide-in-from-top-1 duration-200 max-lg:left-0 max-lg:right-auto max-[640px]:w-[calc(100vw_-_3rem)] max-[640px]:max-w-[21rem]"
        >
          <span className={`${label} mb-0`}>Sample claim</span>
          <select id="sample-demo" className={selectCls} aria-label="Sample claim" value={demoId} onChange={(event) => setDemoId(event.target.value)}>
            {options.demo_ids.length ? (
              options.demo_ids.map((id) => (
                <option key={id} value={id}>
                  {POLICY_DEMOS[id] ?? id}
                </option>
              ))
            ) : (
              <option value="">Loading claims…</option>
            )}
          </select>
          <button type="submit" className={`${button.ink} w-full justify-between`} disabled={busy || options.demo_ids.length === 0}>
            Run sample review
            <ArrowRight aria-hidden="true" />
          </button>
          <button type="button" className={`${button.line} w-full justify-between`} disabled={busy} onClick={() => void review(claimApi.multimodal, step, true)}>
            Run multimodal case
            <span className={`${micro} text-vc-ink-3 max-[400px]:hidden`}>Form · PDF · Photo</span>
          </button>
          <small className="text-[11.5px] leading-4 text-vc-ink-3">
            Photo:{" "}
            <a className="underline underline-offset-2 hover:text-vc-ink" href="https://commons.wikimedia.org/wiki/File:Broken_car_front_bumper.jpg">
              Santeri Viinamäki
            </a>
            ,{" "}
            <a className="underline underline-offset-2 hover:text-vc-ink" href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
            , cropped.
          </small>
        </form>
      )}
    </div>
  );

  return (
    <VcShell>
      <PageHeader
        label="New claim"
        index="01"
        name="Intake"
        title="Submit a car claim."
        actions={sampleControl}
        facts={[
          [
            "Status",
            <span key="status" className="inline-flex items-center gap-2">
              <span aria-hidden="true" className={`size-1.5 rounded-full ${state === "Decided" ? "bg-vc-ok-soft" : state === "Draft" ? "bg-white/40" : "bg-vc-warn"}`} />
              {state}
            </span>,
          ],
          ["Step", `${pad(step)} / ${pad(STEPS.length)}`],
          ["Policy", policyId || "—"],
          ["Attachments", `${Number(Boolean(estimate)) + Number(Boolean(photo))} / 2`],
        ]}
      />

      <section id="new-claim" aria-label="New claim" className={frame}>
        <div className={`${padX} grid grid-cols-1 gap-10 pb-24 pt-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14`}>
          {/* Steps */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className={`${micro} flex items-center gap-2 text-vc-ink-3`}>
              <span aria-hidden="true" className="size-1 rounded-full bg-vc-ink" />
              Steps
            </p>
            <ol aria-label="Claim steps" className="mt-5 grid grid-cols-4 border-t border-vc-line lg:grid-cols-1">
              {STEPS.map((stepTitle, index) => {
                const n = index + 1;
                const s = n < step ? "done" : n === step ? "current" : "todo";
                return (
                  <li
                    key={stepTitle}
                    aria-current={s === "current" ? "step" : undefined}
                    className="flex items-center gap-3 border-b border-vc-line py-3.5 max-lg:flex-col max-lg:items-start max-lg:gap-1"
                  >
                    <span className={`${micro} ${s === "current" ? "text-vc-ink" : "text-vc-ink-4"}`}>{pad(n)}</span>
                    <span className={`text-[14px] tracking-[-0.01em] ${s === "current" ? "text-vc-ink" : s === "done" ? "text-vc-ink-2" : "text-vc-ink-4"} ${s === "current" ? "" : "max-sm:hidden"}`}>
                      {stepTitle}
                    </span>
                    <span className="ml-auto max-lg:hidden">
                      {s === "done" ? (
                        <Check aria-hidden="true" className="size-3.5 stroke-[2] text-vc-ok" />
                      ) : s === "current" ? (
                        <span aria-hidden="true" className="block size-1.5 rounded-full bg-vc-ink" />
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ol>
          </aside>

          {/* Panel */}
          <div ref={panelRef} className="min-w-0 scroll-mt-24 border border-vc-line bg-vc-white">
            <p className="sr-only" role="status">
              {status}
            </p>

            {step < 4 ? (
              <form onSubmit={handleNext}>
                <div className="flex items-center justify-between gap-4 border-b border-vc-line px-6 py-5 sm:px-8">
                  <h2 className="text-[18px] font-normal tracking-[-0.02em]">{STEP_TITLES[step]}</h2>
                  <span className={`${micro} text-vc-ink-3`}>
                    {pad(step)} / {pad(STEPS.length)}
                  </span>
                </div>

                <div className="p-6 sm:p-8">
                  {error && (
                    <p className={`${alertCls} mb-7`} role="alert">
                      {error}
                    </p>
                  )}

                  <div key={step} className={stepEnter}>
                    {step === 1 && (
                      <div className="grid grid-cols-2 gap-x-5 gap-y-6 max-[640px]:grid-cols-1">
                        <div className="min-w-0">
                          <label htmlFor="policy" className={label}>
                            Policy
                          </label>
                          <select id="policy" className={selectCls} value={policyId} onChange={(event) => setPolicyId(event.target.value)} required>
                            <option value="" disabled>
                              {options.policy_ids.length ? "Choose a policy" : "Loading policies…"}
                            </option>
                            {options.policy_ids.map((id) => (
                              <option key={id} value={id}>
                                {id}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="min-w-0">
                          <label htmlFor="date" className={label}>
                            Incident date
                          </label>
                          <input id="date" type="date" className={inputCls} value={incidentDate} onChange={(event) => setIncidentDate(event.target.value)} required />
                        </div>
                        <div className="min-w-0">
                          <label htmlFor="type" className={label}>
                            Incident type
                          </label>
                          <select id="type" className={selectCls} value={incidentType} onChange={(event) => setIncidentType(event.target.value)}>
                            {Object.entries(INCIDENT_TYPES).map(([value, name]) => (
                              <option key={value} value={value}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="min-w-0">
                          <label htmlFor="amount" className={label}>
                            Claimed amount, EUR
                          </label>
                          <input
                            id="amount"
                            type="number"
                            min="0"
                            step="0.01"
                            className={`${inputCls} font-vc-mono text-[13px] tabular-nums`}
                            placeholder="1550.00"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            required
                          />
                        </div>
                        {incidentType === "collision" && (
                          <div className="col-span-full min-w-0">
                            <label htmlFor="reported-part" className={label}>
                              Damaged part · optional
                            </label>
                            <select id="reported-part" className={selectCls} value={reportedPart} onChange={(event) => setReportedPart(event.target.value)}>
                              <option value="">Not specified</option>
                              {vehicleParts.map((part) => (
                                <option key={part} value={part}>
                                  {part.replaceAll("_", " ")}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div className="col-span-full min-w-0">
                          <div className="flex items-baseline justify-between">
                            <label htmlFor="description" className={label}>
                              What happened?
                            </label>
                            <span className={`${micro} text-vc-ink-4 tabular-nums`}>{description.length} / 2000</span>
                          </div>
                          <textarea
                            id="description"
                            className={textareaCls}
                            maxLength={2000}
                            placeholder="Briefly describe the incident."
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            required
                          />
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="grid gap-6">
                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                          <DocSlot
                            id="estimate"
                            label="Repair estimate"
                            kind="document"
                            accept=".txt,.pdf"
                            acceptHelp="Use a PDF or TXT file."
                            prompt="Drop your estimate"
                            formats={["PDF", "TXT", "5 MB"]}
                            hint="One total in EUR and one date (YYYY-MM-DD)."
                            file={estimate}
                            onChange={setEstimate}
                            onError={setFileError}
                          />
                          <DocSlot
                            id="photo"
                            label="Damage photo"
                            kind="image"
                            accept="image/jpeg,image/png"
                            acceptHelp="Use a JPEG or PNG file."
                            prompt="Drop your damage photo"
                            formats={["JPG", "PNG", "5 MB"]}
                            hint="Detected damage appears with the evidence."
                            file={photo}
                            onChange={setPhoto}
                            onError={setFileError}
                          />
                        </div>
                        {fileError && (
                          <p className={alertCls} role="alert">
                            {fileError}
                          </p>
                        )}
                      </div>
                    )}

                    {step === 3 && (
                      <dl className="border-t border-vc-line">
                        {summary.map(([term, value]) => (
                          <div key={term} className="grid grid-cols-[170px_minmax(0,1fr)] gap-4 border-b border-vc-line py-3.5 max-[640px]:grid-cols-1 max-[640px]:gap-1">
                            <dt className={`${micro} pt-1 text-vc-ink-3`}>{term}</dt>
                            <dd
                              className={`min-w-0 text-[14px] text-vc-ink [overflow-wrap:anywhere] ${term === "Description" ? "whitespace-pre-wrap leading-[1.6]" : ""} ${
                                term === "Damaged part" ? "capitalize" : ""
                              } ${term === "Policy" || term === "Incident date" ? "font-vc-mono text-[13px]" : ""}`}
                            >
                              {value === "Not provided" ? <span className={tag}>Not provided</span> : value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-vc-line px-6 py-5 max-[640px]:flex-col-reverse max-[640px]:items-stretch sm:px-8">
                  <button type="button" className={`${button.line} max-[640px]:w-full`} onClick={handleBack} disabled={step === 1 || busy}>
                    <ArrowLeft aria-hidden="true" />
                    Back
                  </button>
                  <button type="submit" className={`${button.inkLg} max-[640px]:w-full`} disabled={busy || options.policy_ids.length === 0}>
                    {step === 3 ? "Submit claim" : "Continue"}
                    <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </form>
            ) : (
              <div id="result" className="p-6 sm:p-8 lg:p-10">
                {error && (
                  <p className={`${alertCls} mb-6`} role="alert">
                    {error}
                  </p>
                )}
                {busy && <ResultSkeleton />}
                {!busy && result && <ClaimResult result={result} photoFile={submittedPhoto} saved={saved} onNewReview={startNewReview} />}
              </div>
            )}
          </div>
        </div>
      </section>
    </VcShell>
  );
}
