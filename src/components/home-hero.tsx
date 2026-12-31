"use client";
/* Cinematic hero with staged entrance animation */
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Icons } from "@/components/icons";

type HeroData = {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  sub?: string;
  ctaText?: string;
  ctaLink?: string;
  cta2Text?: string;
  cta2Link?: string;
  image?: string;
  video?: string;
  meta?: { b: string; s: string }[];
};

export default function HomeHero({ data }: { data: Record<string, unknown> }) {
  const d = data as HeroData;
  const reduce = useReducedMotion();

  const line = (i: number) => ({
    initial: reduce ? false : { y: "112%" },
    animate: { y: 0 },
    transition: { duration: 1.25, delay: 0.55 + i * 0.15, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="relative min-h-[calc(100svh-76px)] flex items-end overflow-hidden bg-mocha" aria-label="Hero">
      <div className="absolute inset-0">
        {d.video ? (
          <video autoPlay muted loop playsInline src={d.video} className="w-full h-full object-cover" />
        ) : (
          d.image && (
            <motion.div
              className="w-full h-full"
              initial={reduce ? false : { scale: 1.12, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image src={d.image} alt="REHSA campaign — fine jewellery" fill priority className="object-cover" sizes="100vw" />
            </motion.div>
          )
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#2B1C19]/[0.88] via-[#2B1C19]/35 to-[#2B1C19]/25" />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 md:px-12 pb-16 md:pb-22 text-blush">
        <p className="overflow-hidden">
          <motion.span
            className="inline-block text-[0.68rem] tracking-[0.5em] uppercase text-gold-2"
            initial={reduce ? false : { y: "120%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {d.eyebrow}
          </motion.span>
        </p>

        <h1 className="display text-[clamp(2.6rem,7vw,5.6rem)] my-5 md:my-7">
          <span className="block overflow-hidden">
            <motion.span className="block" {...line(0)}>{d.titleLine1}</motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span className="block italic font-normal text-gold-2" {...line(1)}>{d.titleLine2}</motion.span>
          </span>
        </h1>

        <motion.p
          className="max-w-[460px] text-blush/80 font-light"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 1 }}
        >
          {d.sub}
        </motion.p>

        <motion.div
          className="flex flex-wrap gap-4 mt-9"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, delay: 1.25 }}
        >
          <Link href={d.ctaLink ?? "/shop"} className="btn btn-solid bg-gold-3 border-gold-3 text-white hover:text-white">
            {d.ctaText} <Icons.arrow />
          </Link>
          <Link href={d.cta2Link ?? "/about"} className="btn btn-on-dark">{d.cta2Text}</Link>
        </motion.div>

        <motion.div
          className="flex flex-wrap gap-6 md:gap-10 mt-10 md:mt-13"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, delay: 1.45 }}
        >
          {(d.meta ?? []).map((m, i) => (
            <div key={i} className="border-l border-gold-2/50 pl-4">
              <b className="block font-serif text-2xl font-normal text-gold-2">{m.b}</b>
              <span className="text-[0.64rem] tracking-[0.22em] uppercase text-blush/65">{m.s}</span>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div
        className="absolute right-4 md:right-12 bottom-9 z-10 hidden md:flex flex-col items-center gap-3 text-blush/70 text-[0.6rem] tracking-[0.34em] uppercase [writing-mode:vertical-rl]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        aria-hidden
      >
        Scroll
        <span className="w-px h-[52px] bg-blush/35 relative overflow-hidden">
          {!reduce && <motion.span className="absolute inset-x-0 top-0 h-[40%] bg-gold-2" animate={{ top: ["-40%", "110%"] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }} />}
        </span>
      </motion.div>
    </section>
  );
}
