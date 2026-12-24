"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Download, ImageIcon, Loader2, RotateCw, Search } from "lucide-react";
import { PageHeader, VcShell } from "@/components/vc-shell";
import { Block } from "@/components/block";
import { FadeUp } from "@/components/motion";
import { alert as alertCls, button, frame, input, label, micro, pad, textarea, title } from "@/components/vc-ui";
import { reviewApi, type Resolution, type ReviewTask } from "@/lib/claim-api";
import { PhotoEvidence } from "../photo-evidence";
import { ReviewEvidence } from "../review-evidence";

type SavedRun = Awaited<ReturnType<typeof reviewApi.claim>>;

const outcomes: Record<Resolution["outcome"], string> = {
  covered: "Covered",
  not_covered: "Not covered",
  request_more_evidence: "Request more evidence",
};

const outcomeDot: Record<Resolution["outcome"], string> = {
  covered: "bg-vc-ok",
  not_covered: "bg-vc-bad",
  request_more_evidence: "bg-vc-info",
};

const verdictLabels = { covered: "Approved", not_covered: "Rejected", undetermined: "Needs review" } as const;

function taskLabel(item: ReviewTask) {
  return item.decision?.route === "fraud_review" ? "Fraud review" : "Human review";
}

export default function Reviews() {
  const [key, setKey] = useState("");
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<ReviewTask[] | null>(null);
  const [task, setTask] = useState<ReviewTask | null>(null);
  const [run, setRun] = useState<SavedRun | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const filteredTasks = (tasks ?? []).filter((item) => item.claim_id.toLowerCase().includes(search.trim().toLowerCase()));

  async function act(load: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not complete the request.");
    } finally {
      setBusy(false);
    }
  }

  async function open(item: ReviewTask) {
    const record = await reviewApi.claim(key, item.claim_id);
    setTask(item);
    setRun(record);
    setPhoto(null);
  }

  function refresh(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requested = new URLSearchParams(window.location.search).get("claim");

    void act(async () => {
      const queue = await reviewApi.queue(key);
      setTasks(queue);

      const candidate = queue.find((item) => item.claim_id === (task?.claim_id ?? requested)) ?? (!task && !requested ? queue[0] : undefined);

      if (candidate) {
        await open(candidate);
      } else {
        setTask(null);
        setRun(null);
        setPhoto(null);
        if (requested) setMessage("This claim has no saved review task.");
      }
    });
  }

  function resolve(event: FormEvent<HTMLFormElement>, item: ReviewTask) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);

    void act(async () => {
      const updated = await reviewApi.resolve(key, item.claim_id, {
        reviewer: String(fields.get("reviewer")).trim(),
        outcome: String(fields.get("outcome")) as Resolution["outcome"],
        note: String(fields.get("note")).trim(),
      });
      setTask(updated);
      setTasks((queue) => queue?.map((entry) => (entry.claim_id === updated.claim_id ? updated : entry)) ?? []);
      setMessage("Review outcome saved.");
    });
  }

  function loadSource(kind: "estimate" | "photo", item: ReviewTask) {
    void act(async () => {
      const file = await reviewApi.source(key, item.claim_id, kind);

      if (kind === "photo" && run?.result?.photo_analysis.status !== "invalid_image") {
        setPhoto(file);
        return;
      }

      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  function resetAccessKey(value: string) {
    setKey(value);
    setSearch("");
    setTasks(null);
    setTask(null);
    setRun(null);
    setPhoto(null);
    setError("");
    setMessage("");
  }

  const result = run?.result;
  const pending = tasks?.filter((item) => item.status === "pending").length ?? 0;
  const hasPhoto = result ? result.photo_analysis.status !== "not_provided" : false;

  const feedback = (busy || error || message) && (
    <div className="grid gap-2" aria-live="polite">
      {busy && (
        <p role="status" className={`${micro} flex items-center gap-2 text-vc-ink-3`}>
          <Loader2 aria-hidden="true" className="size-3 animate-spin" />
          Loading
        </p>
      )}
      {error && (
        <p role="alert" className={alertCls}>
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="flex items-center gap-3 border border-vc-ok/30 bg-vc-ok/[0.05] px-4 py-3 text-[13.5px] text-vc-ink">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-vc-ok" />
          {message}
        </p>
      )}
    </div>
  );

  return (
    <VcShell>
      <PageHeader
        label="Review queue"
        index="02"
        name="Reviewers"
        title="Claim review."
        facts={[
          ["Access", tasks ? "Granted" : "Locked"],
          ["Pending", tasks ? String(pending) : "—"],
          ["Resolved", tasks ? String(tasks.length - pending) : "—"],
          ["Open claim", task?.claim_id ?? "—"],
        ]}
      />

      <section className={frame}>
        <div className={`${pad} pb-24 pt-14`}>
          {!tasks ? (
            <FadeUp className="mx-auto max-w-[440px] py-10">
              <form onSubmit={refresh} className="border border-vc-line bg-vc-white p-8">
                <p className={`${micro} flex items-center gap-2 text-vc-ink-3`}>
                  <span aria-hidden="true" className="size-1 rounded-full bg-vc-ink" />
                  Restricted
                </p>
                <h2 className={`${title} mt-5 text-[1.6rem] leading-tight`}>Enter the review key.</h2>
                <label className={`${label} mt-8`} htmlFor="review-key">
                  Access key
                </label>
                <input
                  id="review-key"
                  type="password"
                  value={key}
                  onChange={(event) => resetAccessKey(event.target.value)}
                  required
                  disabled={busy}
                  autoComplete="current-password"
                  className={input}
                />
                <button className={`${button.inkLg} mt-5 w-full justify-between`} disabled={busy}>
                  Open queue
                  {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : <ArrowRight aria-hidden="true" />}
                </button>
                {feedback && <div className="mt-5">{feedback}</div>}
              </form>
            </FadeUp>
          ) : (
            <div className="grid grid-cols-1 border border-vc-line bg-vc-white lg:grid-cols-[320px_minmax(0,1fr)]">
              {/* Queue */}
              <aside className="min-w-0 border-b border-vc-line lg:border-b-0 lg:border-r">
                <div className="flex items-center justify-between gap-3 border-b border-vc-line px-5 py-3.5">
                  <p className={`${micro} text-vc-ink`}>
                    Queue <span className="ml-1 text-vc-ink-4">{tasks.length}</span>
                  </p>
                  <form onSubmit={refresh}>
                    <button className={button.lineSm} disabled={busy} aria-label="Refresh queue">
                      <RotateCw aria-hidden="true" className={busy ? "animate-spin" : ""} />
                      Refresh
                    </button>
                  </form>
                </div>
                <label className="relative block border-b border-vc-line">
                  <span className="sr-only">Search claim</span>
                  <Search aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 size-3.5 -translate-y-1/2 text-vc-ink-3" />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search claim ID"
                    className="h-11 w-full bg-transparent pl-11 pr-4 font-vc-mono text-[12px] text-vc-ink outline-none placeholder:text-vc-ink-4 focus-visible:bg-vc-mist/60"
                  />
                </label>
                <ul className="max-h-[70svh] overflow-y-auto" aria-label="Claims in the queue">
                  {filteredTasks.length === 0 && (
                    <li className={`${micro} px-5 py-8 text-center text-vc-ink-3`}>{tasks.length ? "No matching claims" : "No saved review tasks"}</li>
                  )}
                  {filteredTasks.map((item) => {
                    const selected = item.claim_id === task?.claim_id;
                    return (
                      <li key={item.claim_id} className="border-b border-vc-line">
                        <button
                          type="button"
                          aria-pressed={selected}
                          disabled={busy}
                          onClick={() => void act(() => open(item))}
                          className={`relative block w-full px-5 py-4 text-left transition-colors disabled:cursor-wait ${selected ? "bg-vc-mist" : "hover:bg-vc-mist/50"}`}
                        >
                          <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-px bg-vc-ink transition-opacity ${selected ? "opacity-100" : "opacity-0"}`} />
                          <span className="flex min-w-0 items-center justify-between gap-3">
                            <span className="min-w-0 truncate font-vc-mono text-[12px] text-vc-ink">{item.claim_id}</span>
                            <span className={`${micro} inline-flex shrink-0 items-center gap-1.5 text-vc-ink-3`}>
                              <span aria-hidden="true" className={`size-1.5 rounded-full ${item.status === "pending" ? "bg-vc-warn" : "bg-vc-ok"}`} />
                              {item.status}
                            </span>
                          </span>
                          <span className="mt-1.5 flex items-center justify-between gap-3 text-[12.5px] text-vc-ink-2">
                            <span>{item.status === "pending" ? taskLabel(item) : item.outcome ? outcomes[item.outcome] : "Resolved"}</span>
                            {item.decision && <span className="text-vc-ink-4">{verdictLabels[item.decision.decision]}</span>}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              {/* Claim */}
              <div className="min-w-0 p-6 sm:p-8 lg:p-10">
                {feedback && <div className="mb-8">{feedback}</div>}

                {!task || !run ? (
                  <div className={`${micro} grid min-h-[340px] place-items-center border border-dashed border-vc-line-2 text-vc-ink-3`}>
                    {tasks.length ? "Select a claim" : "No saved review tasks"}
                  </div>
                ) : (
                  <article className="grid grid-cols-1 gap-12">
                    <header>
                      <div className={`${micro} flex flex-wrap items-center justify-between gap-3 text-vc-ink-3`}>
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden="true" className={`size-1 rounded-full ${task.status === "pending" ? "bg-vc-warn" : "bg-vc-ok"}`} />
                          {task.status === "pending" ? taskLabel(task) : "Resolved"}
                        </span>
                        {result && <span>Model / {verdictLabels[result.decision.decision]}</span>}
                      </div>
                      <h2 className="mt-6 break-all font-vc-mono text-[clamp(1.1rem,2vw,1.5rem)] tracking-[-0.02em] text-vc-ink">{task.claim_id}</h2>
                      {result && <p className="mt-4 max-w-[62ch] text-[14.5px] leading-[1.65] text-vc-ink-2">{result.decision.explanation}</p>}
                    </header>

                    {result ? (
                      <>
                        <ReviewEvidence result={result} index="01" />

                        <Block id="original-title" index="02" title="Original files">
                          <div className="flex flex-wrap gap-2">
                            <button type="button" className={button.line} disabled={busy} onClick={() => loadSource("estimate", task)}>
                              <Download aria-hidden="true" />
                              Repair estimate
                            </button>
                            {hasPhoto && (
                              <button type="button" className={button.line} disabled={busy} onClick={() => loadSource("photo", task)}>
                                {result.photo_analysis.status === "invalid_image" ? <Download aria-hidden="true" /> : <ImageIcon aria-hidden="true" />}
                                {result.photo_analysis.status === "invalid_image" ? "Download damage photo" : "Load damage photo"}
                              </button>
                            )}
                          </div>
                        </Block>

                        {hasPhoto && <PhotoEvidence analysis={result.photo_analysis} file={photo} index="03" />}
                      </>
                    ) : (
                      <p className="text-[14px] text-vc-ink-2">No review result is available for this claim.</p>
                    )}

                    <Block id="outcome-title" index={result ? (hasPhoto ? "04" : "03") : "01"} title="Reviewer outcome">
                      {task.status === "pending" ? (
                        <form key={task.claim_id} onSubmit={(event) => resolve(event, task)}>
                          <fieldset>
                            <legend className={label}>Outcome</legend>
                            <div className="grid border border-vc-line @md:grid-cols-3">
                              {Object.entries(outcomes).map(([value, name]) => (
                                <label key={value} className="relative cursor-pointer border-vc-line @max-md:border-t @max-md:first:border-t-0 @md:border-l @md:first:border-l-0">
                                  <input type="radio" name="outcome" value={value} defaultChecked={value === "request_more_evidence"} className="peer sr-only" />
                                  <span className="flex items-center gap-2.5 px-4 py-3.5 text-[13.5px] transition-colors hover:bg-vc-mist/60 peer-checked:bg-vc-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:-outline-offset-4">
                                    <span aria-hidden="true" className={`size-1.5 rounded-full ${outcomeDot[value as Resolution["outcome"]]}`} />
                                    {name}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </fieldset>

                          <div className="mt-6 grid gap-5 @md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                            <div>
                              <label className={label} htmlFor="reviewer">
                                Reviewer
                              </label>
                              <input id="reviewer" name="reviewer" maxLength={100} required className={input} />
                            </div>
                            <div>
                              <label className={label} htmlFor="note">
                                Reason
                              </label>
                              <textarea id="note" name="note" rows={4} maxLength={2000} required className={`${textarea} min-h-[104px]`} />
                            </div>
                          </div>

                          <button className={`${button.ink} mt-6`} disabled={busy}>
                            Save outcome
                            <ArrowRight aria-hidden="true" />
                          </button>
                        </form>
                      ) : (
                        <div>
                          <p className="flex items-center gap-3 text-[1.5rem] tracking-[-0.03em]">
                            {task.outcome && <span aria-hidden="true" className={`size-2 rounded-full ${outcomeDot[task.outcome]}`} />}
                            {task.outcome ? outcomes[task.outcome] : "Resolved"}
                          </p>
                          {task.note && <p className="mt-4 max-w-[62ch] border-l border-vc-ink pl-4 text-[14px] leading-[1.65] text-vc-ink-2">{task.note}</p>}
                          <p className={`${micro} mt-5 text-vc-ink-3`}>Recorded by {task.reviewer}</p>
                        </div>
                      )}
                    </Block>
                  </article>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </VcShell>
  );
}
