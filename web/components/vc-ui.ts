/* VeriClaim tokens as class strings. Square corners, hairlines, mono micro labels. */

const btn =
  "group/btn inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2.5 font-vc-sans text-[13px] font-medium leading-none tracking-[-0.005em] whitespace-nowrap transition-[background-color,border-color,color] duration-200 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg:last-child]:translate-x-0.5 disabled:pointer-events-none disabled:opacity-40";

export const button = {
  /* On dark surfaces */
  cream: `${btn} h-10 px-4 bg-vc-cream text-vc-ink hover:bg-white`,
  ghost: `${btn} h-10 px-4 border border-white/15 bg-white/[0.02] text-white hover:border-white/40`,
  ghostSm: `${btn} h-8 px-3 text-[12px] border border-white/15 text-white hover:border-white/40`,
  /* On light surfaces */
  ink: `${btn} h-10 px-4 bg-vc-ink text-white hover:bg-vc-slate`,
  inkLg: `${btn} h-11 px-5 bg-vc-ink text-white hover:bg-vc-slate`,
  line: `${btn} h-10 px-4 border border-vc-line-2 bg-vc-white text-vc-ink hover:border-vc-ink`,
  lineSm: `${btn} h-8 px-3 text-[12px] border border-vc-line-2 bg-vc-white text-vc-ink hover:border-vc-ink`,
};

const field =
  "w-full rounded-none border border-vc-line-2 bg-vc-white font-vc-sans text-[14px] leading-6 text-vc-ink transition-colors duration-200 placeholder:text-vc-ink-4 hover:border-vc-ink-3 focus-visible:border-vc-ink focus-visible:outline-none disabled:opacity-50";

export const input = `${field} h-10 px-3`;
export const textarea = `${field} min-h-[120px] resize-y px-3 py-2.5`;
export const select = `${field} h-10 cursor-pointer appearance-none pl-3 pr-9 [background-image:var(--vc-chevron)] [background-position:right_12px_center] [background-repeat:no-repeat] [background-size:12px_12px]`;

/* Type */
export const micro = "font-vc-mono text-[10px] font-normal uppercase leading-[14px] tracking-[0.1em]";
export const label = "mb-2 block font-vc-mono text-[10px] uppercase leading-[14px] tracking-[0.1em] text-vc-ink-3";
export const title = "font-vc-sans font-light tracking-[-0.035em]";
export const h2 = "font-vc-sans text-[clamp(1.6rem,2.6vw,2.1rem)] font-normal leading-[1.12] tracking-[-0.03em]";
export const figure = "font-vc-sans font-normal leading-none tracking-[-0.04em] tabular-nums";

export const tag =
  "inline-flex items-center border border-vc-line-2 px-1.5 py-[4px] font-vc-mono text-[9.5px] uppercase leading-none tracking-[0.08em] text-vc-ink-2";
export const tagDark =
  "inline-flex items-center border border-white/15 px-1.5 py-[4px] font-vc-mono text-[9.5px] uppercase leading-none tracking-[0.08em] text-white/70";

export const alert =
  "flex items-start gap-3 border border-vc-bad/30 bg-vc-bad/[0.05] px-4 py-3 text-[13.5px] leading-5 text-vc-ink before:mt-[6px] before:size-1.5 before:shrink-0 before:rounded-full before:bg-vc-bad before:content-['']";

/* Layout: a framed column with hairline edges, as on the light sections. */
export const frame = "mx-auto w-full max-w-[1280px] border-vc-line min-[1281px]:border-x";
export const pad = "px-6 md:px-14";
export const wrap = "mx-auto w-full max-w-[1280px] px-6 md:px-14";
