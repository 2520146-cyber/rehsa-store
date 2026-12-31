"use client";
/* Scroll-experience primitives: reveal-on-scroll, image wipe, parallax, 3D tilt */
import { useEffect, useRef, type ReactNode, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function Reveal({
  children, className = "", delay = 0, as = "div",
}: { children: ReactNode; className?: string; delay?: number; as?: "div" | "section" | "span" | "li" }) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      className={className}
      initial={reduce ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}

export function ImgReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, margin: "0px 0px -5% 0px" }}
      transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Parallax({ children, rate = 0.15, className = "" }: { children: ReactNode; rate?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    let ticking = false;
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) { ticking = false; return; }
      const prog = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.transform = `translateY(${(-prog * rate * 100).toFixed(2)}px)`;
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", onScroll);
  }, [rate, reduce]);

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" } as CSSProperties}>
      {children}
    </div>
  );
}

export function Tilt({ children, className = "", strength = 6 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    /* children opt in with data-tilt-depth: translate along Z for layered parallax */
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-tilt-depth]"));
    const glare = el.querySelector<HTMLElement>(".tilt-glare");
    let raf = 0;
    const TRACK = "transform .15s cubic-bezier(.22,1,.36,1)";
    const RELEASE = "transform .6s cubic-bezier(.22,1,.36,1)";

    const move = (ev: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;   /* -0.5 … 0.5 */
        const y = (ev.clientY - r.top) / r.height - 0.5;
        el.style.transition = TRACK;
        el.style.transform = `perspective(900px) rotateX(${(-y * strength).toFixed(2)}deg) rotateY(${(x * strength).toFixed(2)}deg) scale3d(1.024, 1.024, 1.024)`;
        el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
        if (glare) glare.style.opacity = "1";
        for (const layer of layers) {
          const d = parseFloat(layer.dataset.tiltDepth || "0");
          layer.style.transform = `translateZ(${d}px)`;
        }
      });
    };
    const leave = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      el.style.transition = RELEASE;
      el.style.transform = "";
      if (glare) glare.style.opacity = "0";
      for (const layer of layers) layer.style.transform = "";
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [strength, reduce]);

  return (
    <div ref={ref} className={`${className} tilt`} style={{ transformStyle: "preserve-3d", willChange: "transform" }}>
      {children}
    </div>
  );
}
