"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode, type RefObject } from "react";

/** Flips to true one tick after mount, so the hidden state is painted first. */
export function useIntro(delay = 40) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(id);
  }, [delay]);
  return open;
}

/** True once the element has entered the viewport (and stays true). */
export function useInView<T extends Element>(ref: RefObject<T | null>, rootMargin = "0px 0px -8% 0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;
    if (typeof IntersectionObserver === "undefined") return setInView(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin, inView]);
  return inView;
}

/** Fade and rise. Pass `show` to control it; otherwise it plays in view. */
export function FadeUp({
  children,
  show,
  delay = 0,
  className = "",
  as: Tag = "div",
  style,
}: {
  children?: ReactNode;
  show?: boolean;
  delay?: number;
  className?: string;
  as?: ElementType;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref);
  const on = show ?? seen;
  return (
    <Tag
      ref={ref}
      data-fade=""
      className={className}
      style={{
        ...style,
        opacity: on ? 1 : 0,
        transform: on ? "none" : "translate3d(0,18px,0)",
        transition: `opacity 1000ms var(--ease-vc) ${on ? delay : 0}ms, transform 1000ms var(--ease-vc) ${on ? delay : 0}ms`,
      }}
    >
      {children}
    </Tag>
  );
}
