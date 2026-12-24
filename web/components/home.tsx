"use client";

import Link from "next/link";
import { useId } from "react";
import { ArrowRight } from "lucide-react";
import { FadeUp, useIntro } from "@/components/motion";
import { SectionHead } from "@/components/vc-shell";
import { button, figure, frame, h2, micro, pad, tag, tagDark, wrap } from "@/components/vc-ui";
import { AMENDMENT_SAMPLES, formatEur } from "@/lib/samples";

type Case = { id: string; decision: string; latency_ms: number; citations: number };

const decisionDot: Record<string, string> = {
  covered: "bg-vc-ok-soft",
  not_covered: "bg-vc-bad-soft",
  undetermined: "bg-vc-info-soft",
};

/** Small chart for the hero panels. */
function Spark({ values, bars = false }: { values: number[]; bars?: boolean }) {
  const id = useId();
  const w = 300;
  const h = 64;
  const max = Math.max(...values);
  const min = bars ? 0 : Math.min(...values);
  const x = (i: number) => (i / (values.length - 1)) * w;
  const y = (v: number) => h - 4 - ((v - min) / Math.max(1, max - min)) * (h - 10);

  if (bars) {
    const bw = w / values.length;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
        {values.map((v, i) => (
          <rect key={i} x={i * bw + 1.5} y={y(v)} width={bw - 3} height={h - y(v)} fill="rgba(255,255,255,0.22)" />
        ))}
      </svg>
    );
  }

  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = values.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.16)" />
          <stop offset="1" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} pathLength={1} className="vc-draw" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      <circle cx={x(last)} cy={y(values[last])} r="3" fill="#fff" />
      <circle cx={x(last)} cy={y(values[last])} r="7" fill="rgba(255,255,255,0.18)" />
    </svg>
  );
}

export function Hero({ cases, p95, citations, cited }: { cases: Case[]; p95: number; citations: number; cited: number }) {
  const open = useIntro(60);

  return (
    <section className="relative isolate overflow-hidden bg-[#1c1c1e] text-white">
      {/* Photo area: full colour, the original dark fade from the bottom */}
      <div className="relative isolate">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[620px] overflow-hidden md:inset-0 md:h-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-pic.webp"
          alt=""
          data-fade=""
          fetchPriority="high"
          draggable={false}
          className="size-full object-cover object-[center_62%]"
          style={{
            transform: open ? "scale(1.03)" : "scale(1.12)",
            opacity: open ? 1 : 0,
            transition: "transform 2600ms var(--ease-vc), opacity 1200ms var(--ease-vc)",
          }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(28,28,30,0.4)_0%,rgba(28,28,30,0.8)_30%,rgba(28,28,30,0)_70%)]" />
        <div className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(to_bottom,rgba(28,28,30,0.65),rgba(28,28,30,0))]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,#1c1c1e,rgba(28,28,30,0))] md:hidden" />
      </div>
      <div className={`${wrap} relative pt-28`}>
        {/* Headline, bottom left over the photo */}
        <div className="flex min-h-[clamp(400px,60svh,620px)] flex-col justify-end pb-12">
          <FadeUp show={open}>
            <p className={`${micro} inline-flex items-center gap-2 text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]`}>
              <span aria-hidden="true" className="size-1.5 bg-white" />
              Synthetic data only
            </p>
          </FadeUp>
          <FadeUp show={open} delay={120}>
            <h1 className="mt-5 max-w-[16ch] text-[clamp(2.6rem,7.2vw,6.25rem)] font-medium leading-[0.98] tracking-[-0.045em] text-white">
              Crash report
              <br />
              to clear decision.
            </h1>
          </FadeUp>
        </div>

        <FadeUp show={open} delay={350} className="grid md:grid-cols-2 lg:grid-cols-3">
          <div className="vc-panel flex flex-col justify-between gap-8 p-6 md:col-span-2 lg:col-span-1">
            <p className="max-w-[19rem] text-[13px] leading-[1.6] text-white/70">
              Send the form, the estimate and a photo. Get a decision that cites every source.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/claims/new" className={button.cream}>
                Start a claim
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/claims/new?sample=1" className={button.ghost}>
                Run a sample
              </Link>
            </div>
          </div>

          <div className="vc-panel flex flex-col p-6 max-lg:border-t-0 lg:border-l-0">
            <div className="flex items-center justify-between gap-3">
              <span className={`${micro} text-white/45`}>Latency per case, ms</span>
              <span className={tagDark}>p95</span>
            </div>
            <p className={`${figure} mt-3 text-[1.9rem] text-white`}>{p95} ms</p>
            <div className="mt-auto pt-4">
              <Spark values={cases.map((c) => c.latency_ms)} />
            </div>
            <span className={`${micro} mt-2 text-white/30`}>Evaluation data</span>
          </div>

          <div className="vc-panel flex flex-col p-6 max-lg:border-t-0 md:border-l-0">
            <div className="flex items-center justify-between gap-3">
              <span className={`${micro} text-white/45`}>Citations per case</span>
              <span className={`${tagDark} border-vc-ok-soft/40 text-vc-ok-soft`}>
                {cited}/{citations} resolved
              </span>
            </div>
            <p className={`${figure} mt-3 text-[1.9rem] text-white`}>{citations}</p>
            <div className="mt-auto pt-4">
              <Spark values={cases.map((c) => c.citations)} bars />
            </div>
            <span className={`${micro} mt-2 text-white/30`}>Evaluation data</span>
          </div>
        </FadeUp>
      </div>
      </div>

      {/* Ticker */}
      <div className="relative mt-0 overflow-hidden border-y border-white/10 bg-black/20">
        <div className="vc-marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex" aria-label={copy ? undefined : "Evaluation cases"} aria-hidden={copy ? true : undefined}>
              {cases.map((c) => (
                <li key={c.id} className={`${micro} flex items-center gap-2.5 whitespace-nowrap border-r border-white/10 px-6 py-8 text-white/45`}>
                  <span className="text-white/80">{c.id}</span>
                  <span aria-hidden="true" className={`size-1 rounded-full ${decisionDot[c.decision] ?? "bg-white"}`} />
                  {c.decision.replaceAll("_", " ")}
                  <span className="text-white/70">{c.latency_ms} ms</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Built on */}
      {/* <div className={`${wrap} grid grid-cols-1 md:grid-cols-[220px_1fr]`}>
        <p className={`${micro} flex items-center py-6 text-white/40 md:border-r md:border-white/10`}>Built on</p>
        <ul className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 pb-8 text-white/55 md:py-7 md:pl-12">
          <li className="text-[19px] font-medium tracking-[-0.03em]">FastAPI</li>
          <li className="font-vc-mono text-[17px] font-medium tracking-[0.04em]">YOLO</li>
          <li className="text-[19px] font-light italic tracking-[-0.02em]">Tesseract</li>
          <li className="text-[19px] font-medium tracking-[-0.04em]">ollama</li>
          <li className="text-[19px] font-medium tracking-[-0.05em]">Next.js</li>
        </ul>
      </div> */}
    </section>
  );
}

export function Practice({ stats }: { stats: [string, string][] }) {
  return (
    <section className={frame}>
      <div className={`${pad} pb-16 pt-24`}>
        <FadeUp>
          <SectionHead label="What it does" index="01" name="Practice" />
        </FadeUp>
        <FadeUp delay={80}>
          <h2 className={`${h2} mt-10 max-w-[44rem]`}>
            VeriClaim checks every claim against the policy in force that day, so each decision stands on cited evidence.
          </h2>
        </FadeUp>
      </div>
      <dl className="grid grid-cols-2 border-y border-vc-line md:grid-cols-4">
        {stats.map(([value, label], i) => (
          <FadeUp
            key={label}
            delay={i * 70}
            className={`border-vc-line px-6 py-7 md:px-8 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "max-md:border-t" : ""} md:border-l md:first:border-l-0 md:first:pl-14`}
          >
            <dd className={`${figure} text-[2rem]`}>{value}</dd>
            <dt className={`${micro} mt-3 text-vc-ink-3`}>{label}</dt>
          </FadeUp>
        ))}
      </dl>
      <div className="h-24" />
    </section>
  );
}

export function Band({ stats }: { stats: [string, string][] }) {
  return (
    <section className="relative isolate overflow-hidden bg-vc-night text-white">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-20 w-full md:w-[64%] [mask-image:linear-gradient(to_right,transparent,black_35%)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/demo/damage.jpg" alt="" loading="lazy" draggable={false} className="size-full object-cover object-[40%_60%] grayscale brightness-[0.62] contrast-[1.1]" />
        <div className="absolute inset-0 bg-[#2b3a5c] mix-blend-color" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-vc-night/25" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,14,24,0.78)_0%,rgba(11,14,24,0.3)_50%,rgba(11,14,24,0)_100%),linear-gradient(to_top,rgba(11,14,24,0.75),transparent_40%)]" />
      <svg aria-hidden="true" className="absolute inset-0 -z-10 size-full" preserveAspectRatio="none" viewBox="0 0 1000 600" fill="none">
        <path d="M0 520 L560 330" stroke="rgba(255,255,255,0.14)" vectorEffect="non-scaling-stroke" />
        <path d="M1000 260 L560 330" stroke="rgba(255,255,255,0.1)" vectorEffect="non-scaling-stroke" />
        <path d="M520 600 C 540 420, 640 300, 1000 240" stroke="rgba(255,255,255,0.16)" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className={`${wrap} flex min-h-[600px] flex-col justify-between gap-16 py-16`}>
        <FadeUp className="max-w-[27rem]">
          <h2 className={`${h2} text-white`}>Built for decisions you can audit.</h2>
          <p className="mt-4 text-[13.5px] leading-[1.6] text-white/60">Every figure points back to a line in a document.</p>
          <Link href="/reviews" className={`${button.cream} mt-8`}>
            Open the review queue
            <ArrowRight aria-hidden="true" />
          </Link>
        </FadeUp>
        <FadeUp delay={150} className="vc-panel grid grid-cols-2 self-end sm:w-[420px]">
          {stats.map(([value, label], i) => (
            <div key={label} className={`px-5 py-5 ${i ? "border-l border-white/[0.08]" : ""}`}>
              <p className={`${figure} text-[1.9rem]`}>{value}</p>
              <p className={`${micro} mt-3 text-white/45`}>{label}</p>
            </div>
          ))}
        </FadeUp>
      </div>
    </section>
  );
}

const STEPS = [
  { title: "Submit", tags: ["Form", "PDF", "Photo"], href: "/claims/new" },
  { title: "Extract", tags: ["OCR", "YOLO"], href: "/evaluation" },
  { title: "Decide", tags: ["Policy", "Citations"], href: "/evaluation" },
  { title: "Review", tags: ["Human queue"], href: "/reviews" },
];

export function Workflow({ figures }: { figures: [string, string][] }) {
  return (
    <section className={frame}>
      <div className={`${pad} pb-14 pt-24`}>
        <FadeUp>
          <SectionHead label="How it works" index="02" name="Workflow" />
        </FadeUp>
        <FadeUp delay={80}>
          <h2 className={`${h2} mt-10`}>
            Four steps,
            <br />
            one claim file.
          </h2>
        </FadeUp>
      </div>
      <ol className="border-t border-vc-line">
        {STEPS.map((step, i) => (
          <FadeUp as="li" key={step.title} delay={i * 70} className="border-b border-vc-line">
            <Link
              href={step.href}
              className={`${pad} group grid grid-cols-[40px_minmax(0,1fr)_auto_20px] items-center gap-5 py-7 transition-colors hover:bg-vc-mist-2/70 md:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)_160px_20px]`}
            >
              <span className={`${micro} text-vc-ink-4`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[17px] tracking-[-0.02em]">{step.title}</span>
              <span className="hidden flex-wrap gap-1.5 md:flex">
                {step.tags.map((t) => (
                  <span key={t} className={tag}>
                    {t}
                  </span>
                ))}
              </span>
              <span className="text-right">
                <span className={`${figure} block text-[18px]`}>{figures[i][0]}</span>
                <span className={`${micro} mt-1.5 block text-vc-ink-3`}>{figures[i][1]}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-3.5 text-vc-ink-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-vc-ink" />
            </Link>
          </FadeUp>
        ))}
      </ol>
      <div className="h-24" />
    </section>
  );
}

export function Versions() {
  const { estimate, amendment, before, after } = AMENDMENT_SAMPLES;
  const deductibleBefore = estimate - before.eligible;
  const deductibleAfter = estimate - after.eligible;
  return (
    <section className="vc-dark relative isolate overflow-hidden">
      <svg aria-hidden="true" className="absolute -right-40 top-0 -z-10 h-[130%] opacity-80" viewBox="0 0 800 900" fill="none">
        <circle className="vc-spin" cx="560" cy="380" r="520" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 7" />
      </svg>

      <div className={`${wrap} relative py-24 md:py-32`}>
        <FadeUp>
          <SectionHead dark label="Policy versions" index="03" name="Amendments" />
        </FadeUp>
        <FadeUp delay={80}>
          <h2 className={`${h2} mt-10 text-white`}>
            Same claim,
            <br />
            two dates.
          </h2>
        </FadeUp>

        <FadeUp delay={160} className="relative mt-16 h-[440px] max-lg:hidden">
          {/* Timeline */}
          <div className="absolute inset-x-0 top-10 h-px bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.22)_0_4px,transparent_4px_8px)]" />
          {[
            { left: "2%", date: "Estimate", note: formatEur(estimate) },
            { left: "30%", date: before.date, note: "Base policy" },
            { left: "58%", date: after.date, note: `Amendment ${amendment}`, strong: true },
            { left: "86%", date: "Deductible", note: `${formatEur(deductibleBefore)} → ${formatEur(deductibleAfter)}` },
          ].map((point) => (
            <div key={point.date} className="absolute top-0 -translate-x-1/2 text-center" style={{ left: point.left }}>
              <p className={`${micro} ${point.strong ? "text-white" : "text-white/45"}`}>{point.date}</p>
              <p className={`${micro} text-white/30`}>{point.note}</p>
              <span aria-hidden="true" className={`mx-auto mt-[7px] block size-[7px] ${point.strong ? "bg-white" : "bg-white/50"}`} />
            </div>
          ))}

          {/* Rings */}
          <div className="absolute left-[30%] top-[112px] grid size-[240px] -translate-x-1/2 place-items-center rounded-full border border-dashed border-white/35 text-center">
            <div>
              <p className={`${figure} text-[2.2rem] text-white/75`}>{formatEur(before.eligible)}</p>
              <p className={`${micro} mt-2 text-white/40`}>Eligible · {before.date}</p>
            </div>
          </div>
          <div className="absolute left-[58%] top-[80px] grid size-[320px] -translate-x-1/2 place-items-center rounded-full border border-dashed border-white/55 bg-white/[0.03] text-center">
            <div>
              <p className={`${figure} text-[2.6rem] text-white`}>{formatEur(after.eligible)}</p>
              <p className={`${micro} mt-2 text-white/55`}>Eligible · {after.date}</p>
            </div>
          </div>
          <div className="absolute left-[86%] top-[170px] -translate-x-1/2 text-center">
            <p className={`${figure} text-[2.2rem] text-white/75`}>{amendment}</p>
            <p className={`${micro} mt-2 text-white/40`}>Cited on {after.date}</p>
          </div>
        </FadeUp>

        {/* Small screens */}
        <dl className="mt-12 grid grid-cols-2 border-y border-white/10 lg:hidden">
          <div className="py-5 pr-4">
            <dd className={`${figure} text-[1.9rem] text-white/75`}>{formatEur(before.eligible)}</dd>
            <dt className={`${micro} mt-2 text-white/45`}>Eligible · {before.date}</dt>
          </div>
          <div className="border-l border-white/10 py-5 pl-5">
            <dd className={`${figure} text-[1.9rem] text-white`}>{formatEur(after.eligible)}</dd>
            <dt className={`${micro} mt-2 text-white/45`}>
              Eligible · {after.date} · {amendment}
            </dt>
          </div>
        </dl>

        <FadeUp delay={200} className="mt-10 lg:-mt-20">
          <p className="max-w-[17rem] text-[13px] leading-[1.6] text-white/55">One estimate, two incident dates, two deductibles.</p>
          <Link href="/claims/new?sample=1" className={`${button.cream} mt-6`}>
            Compare both samples
            <ArrowRight aria-hidden="true" />
          </Link>
        </FadeUp>
      </div>
    </section>
  );
}
