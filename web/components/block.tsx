import type { ReactNode } from "react";
import { micro } from "@/components/vc-ui";

/**
 * Report row: index and title on the left, content on the right.
 * Sized by its own width (container queries), so it also fits narrow panels.
 */
export function Block({
  id,
  index,
  title,
  note,
  children,
}: {
  id: string;
  index?: string;
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="@container border-t border-vc-line pt-6">
      <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-[220px_minmax(0,1fr)] @2xl:gap-10">
        <header className="flex items-baseline gap-3 @2xl:block">
          {index && <span className={`${micro} text-vc-ink-4`}>{index}</span>}
          <h3 id={id} className="text-[15px] font-normal tracking-[-0.015em] text-vc-ink @2xl:mt-2">
            {title}
          </h3>
          {note && <p className={`${micro} text-vc-ink-3 @max-2xl:ml-auto @2xl:mt-2`}>{note}</p>}
        </header>
        <div className="@container min-w-0">{children}</div>
      </div>
    </section>
  );
}
