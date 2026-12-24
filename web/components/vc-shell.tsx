"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Sunburst } from "@/components/sunburst";
import { FadeUp, useIntro } from "@/components/motion";
import { button, micro, title as titleCls, wrap } from "@/components/vc-ui";

export const NAV = [
  { label: "New claim", href: "/claims/new" },
  { label: "Review queue", href: "/reviews" },
  { label: "Evaluation", href: "/evaluation" },
];

export function Logo() {
  return (
    <Link href="/" aria-label="VeriClaim home" className="group inline-flex items-center gap-2 text-white">
      <Sunburst className="size-4 transition-transform duration-700 group-hover:rotate-45" />
      <span className="text-[14px] font-medium tracking-[-0.02em]">VeriClaim</span>
    </Link>
  );
}

function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-white transition-[background-color,border-color] duration-300 ${
        scrolled || open ? "border-b border-white/10 bg-vc-night/85 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className={`${wrap} flex h-16 items-center justify-between gap-6 md:grid md:grid-cols-[1fr_auto_1fr]`}>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-[12px] tracking-[-0.005em] transition-colors ${active ? "text-white" : "text-white/70 hover:text-white"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center justify-end gap-3">
          <Link href="/claims/new" className={`${button.ghostSm} max-sm:hidden`}>
            Start a claim
            <ArrowRight aria-hidden="true" />
          </Link>
          <button
            type="button"
            className={`${button.ghostSm} md:hidden`}
            aria-expanded={open}
            aria-controls="vc-mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <nav id="vc-mobile-nav" aria-label="Main" className="border-t border-white/10 md:hidden">
          {[{ label: "Home", href: "/" }, ...NAV].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`${wrap} flex items-center justify-between border-b border-white/10 py-4 text-[14px] text-white/80`}
            >
              {item.label}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

/** "● Label" on the left, "01 / Name" on the right. */
export function SectionHead({ label, index, name, dark = false }: { label: string; index: string; name: string; dark?: boolean }) {
  return (
    <div className={`${micro} flex items-center justify-between gap-4 ${dark ? "text-white/50" : "text-vc-ink-3"}`}>
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className={`size-1 rounded-full ${dark ? "bg-white" : "bg-vc-ink"}`} />
        {label}
      </span>
      <span>
        {index} / {name}
      </span>
    </div>
  );
}

/** Soft light column falling from the top edge. */
export function Beam({ size = "lg" }: { size?: "lg" | "sm" }) {
  const big = size === "lg";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className={`vc-beam absolute left-1/2 top-0 ${big ? "h-[78%] w-[260px]" : "h-full w-[200px] opacity-60"} bg-[radial-gradient(50%_100%_at_50%_0%,rgba(235,240,255,0.55),rgba(190,200,230,0.12)_55%,transparent_80%)] blur-2xl`}
      />
      {big && (
        <>
          <div className="absolute left-1/2 top-[30%] h-[46%] w-[64px] -translate-x-1/2 bg-[linear-gradient(to_bottom,transparent,rgba(255,255,255,0.75)_70%,rgba(255,255,255,0.95))] blur-xl" />
          <div className="absolute left-1/2 top-[66%] h-[120px] w-[460px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.7),rgba(200,210,235,0.18)_55%,transparent)] blur-md" />
          <svg className="absolute left-1/2 top-[56%] h-[260px] w-[1400px] -translate-x-1/2" viewBox="0 0 1400 260" fill="none">
            <ellipse cx="700" cy="130" rx="690" ry="110" stroke="rgba(255,255,255,0.12)" />
            <ellipse cx="700" cy="150" rx="470" ry="70" stroke="rgba(255,255,255,0.08)" />
            <circle cx="72" cy="112" r="2.5" fill="rgba(255,255,255,0.7)" />
            <circle cx="1080" cy="96" r="2" fill="rgba(255,255,255,0.6)" />
            <circle cx="420" cy="213" r="1.5" fill="rgba(255,255,255,0.5)" />
          </svg>
        </>
      )}
    </div>
  );
}

/** Dark header band for workspace pages. */
export function PageHeader({
  label,
  index,
  name,
  title,
  actions,
  facts,
}: {
  label: string;
  index: string;
  name: string;
  title: ReactNode;
  actions?: ReactNode;
  facts?: [string, ReactNode][];
}) {
  const open = useIntro();
  return (
    <section className="vc-dark relative z-20">
      <Beam size="sm" />
      <div className={`${wrap} relative pt-28`}>
        <FadeUp show={open}>
          <SectionHead dark label={label} index={index} name={name} />
        </FadeUp>
        <div className="mt-10 grid gap-8 pb-12 lg:grid-cols-12 lg:items-end">
          <FadeUp show={open} delay={100} className="lg:col-span-8">
            <h1 className={`${titleCls} text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.04] text-white`}>{title}</h1>
          </FadeUp>
          {actions && (
            <FadeUp show={open} delay={200} className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
              {actions}
            </FadeUp>
          )}
        </div>
        {facts && (
          <FadeUp show={open} delay={280}>
            <dl className="vc-panel grid grid-cols-2 lg:grid-cols-4">
              {facts.map(([term, value], i) => (
                <div
                  key={term}
                  className={`min-w-0 border-white/[0.08] px-5 py-4 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "max-lg:border-t" : ""} lg:border-l lg:first:border-l-0`}
                >
                  <dt className={`${micro} text-white/45`}>{term}</dt>
                  <dd className="mt-2 text-[15px] tracking-[-0.01em] text-white [overflow-wrap:anywhere]">{value}</dd>
                </div>
              ))}
            </dl>
          </FadeUp>
        )}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-vc-night text-white">
      <div className={`${wrap} grid gap-10 border-b border-white/10 py-14 md:grid-cols-12`}>
        <div className="md:col-span-6">
          <Logo />
          <p className="mt-4 max-w-[22rem] text-[13px] leading-[1.6] text-white/50">Crash report to clear decision.</p>
        </div>
        <ul className="grid gap-2.5 text-[13px] md:col-span-3">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-white/60 transition-colors hover:text-white">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-[12.5px] leading-[1.6] text-white/45 md:col-span-3">
          Demo photo by{" "}
          <a className="text-white/70 underline decoration-white/20 underline-offset-[3px] hover:text-white" href="https://commons.wikimedia.org/wiki/File:Broken_car_front_bumper.jpg">
            Santeri Viinamäki
          </a>
          ,{" "}
          <a className="text-white/70 underline decoration-white/20 underline-offset-[3px] hover:text-white" href="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA 4.0
          </a>
          , cropped.
        </p>
      </div>
      <div className={`${wrap} ${micro} flex flex-wrap items-center justify-between gap-3 py-5 text-white/35`}>
        <span>©2026 VeriClaim · NullRoot</span>
        <span>Synthetic data only</span>
      </div>
    </footer>
  );
}

export function VcShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <Nav />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
