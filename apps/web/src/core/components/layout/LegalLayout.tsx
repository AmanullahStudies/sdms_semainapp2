"use client";

import { useRef, useMemo } from "react";
import { motion, type Variants, useInView } from "framer-motion";
import Link from "next/link";

/* ─────────────────────────────────────────
   TYPES
───────────────────────────────────────── */
export interface TocItem {
  id: string;
  label: string;
}

export interface LegalPageProps {
  badge: string;
  title: string;
  description: string;
  updated: string;
  toc: TocItem[];
  children: React.ReactNode;
  ctaPrimary?: { label: string; href: string };
  ctaSecondary?: { label: string; href: string };
  ctaTertiary?: { label: string; href: string };
  complianceBadge?: string;
}

/* ─────────────────────────────────────────
   ANIMATION
───────────────────────────────────────── */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ─────────────────────────────────────────
   PARTICLES
───────────────────────────────────────── */
export function Particles({ count = 14 }: { count?: number }) {
  const pts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 7.14) % 100}%`,
        top: `${(i * 9.09) % 100}%`,
        dur: 7 + (i % 4),
        delay: i % 5,
      })),
    [count],
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {pts.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-[3px] h-[3px] rounded-full bg-amber-400/20"
          style={{ left: p.left, top: p.top }}
          animate={{ y: [0, -70, 0], opacity: [0.2, 0.6, 0.2] }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────
   TOC LINK
───────────────────────────────────────── */
export function TocLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="group flex items-start gap-2.5 py-1.5 text-[13px] leading-snug text-stone-400 hover:text-amber-400 transition-colors duration-200"
    >
      <span className="mt-[5px] w-1 h-1 rounded-full flex-shrink-0 bg-amber-600/50 group-hover:bg-amber-400 transition-colors duration-200" />
      <span>{label}</span>
    </a>
  );
}

/* ─────────────────────────────────────────
   SECTION BLOCK — the core blog article section
───────────────────────────────────────── */
export function SectionBlock({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });

  return (
    <motion.section
      id={id}
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className="scroll-mt-28 group"
    >
      {/* Section rule + number */}
      <div className="flex items-center gap-4 mb-6">
        <div className="h-px flex-1 bg-gradient-to-r from-amber-500/40 to-transparent" />
      </div>

      <h2 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold text-amber-400 mb-7 leading-tight">
        {title}
      </h2>

      <div className="prose-legal">{children}</div>
    </motion.section>
  );
}

/* ─────────────────────────────────────────
   PROSE HELPERS
───────────────────────────────────────── */
export function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-stone-300 leading-[1.85] text-[15px] md:text-base mb-5">
      {children}
    </p>
  );
}

export function Sub({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-amber-500/90 font-semibold text-[11px] uppercase tracking-[0.12em] mt-8 mb-3">
      {children}
    </h3>
  );
}

export function Ul({ items }: { items: string[] }) {
  return (
    <ul className="mb-5 space-y-2">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-3 text-stone-300 text-[15px] md:text-base leading-relaxed"
        >
          <span className="text-amber-600 mt-[6px] flex-shrink-0 text-[8px]">
            ◆
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function InfoGrid({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-3 my-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-amber-500/15 bg-amber-500/[0.04] px-5 py-4"
        >
          <p className="text-amber-600 text-[10px] font-bold uppercase tracking-widest mb-1">
            {item.label}
          </p>
          <p className="text-stone-200 text-sm">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

export function CardGrid({
  items,
}: {
  items: { title: string; desc: string; icon?: string }[];
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-3 my-5">
      {items.map((item) => (
        <div
          key={item.title}
          className="rounded-xl border border-amber-500/15 bg-black/30 px-5 py-4"
        >
          {item.icon && <div className="text-2xl mb-2">{item.icon}</div>}
          <p className="text-amber-400 font-semibold text-sm mb-1">
            {item.title}
          </p>
          <p className="text-stone-400 text-[13px] leading-relaxed">
            {item.desc}
          </p>
        </div>
      ))}
    </div>
  );
}

export function StepList({
  steps,
}: {
  steps: { num: string; title: string; desc: string }[];
}) {
  return (
    <div className="my-5 space-y-3">
      {steps.map((s) => (
        <div
          key={s.num}
          className="flex gap-5 rounded-xl border border-amber-500/15 bg-amber-500/[0.03] px-5 py-4"
        >
          <span className="text-amber-500 font-black text-base w-7 flex-shrink-0 leading-tight pt-0.5">
            {s.num}
          </span>
          <div>
            <p className="text-amber-400 font-semibold text-sm mb-0.5">
              {s.title}
            </p>
            <p className="text-stone-400 text-[13px] leading-relaxed">
              {s.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CompareGrid({
  left,
  right,
}: {
  left: { title: string; items: string[] };
  right: { title: string; items: string[] };
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-3 my-5">
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.04] px-5 py-4">
        <p className="text-emerald-400 font-semibold text-sm mb-3">
          {left.title}
        </p>
        <ul className="space-y-1.5">
          {left.items.map((item, i) => (
            <li key={i} className="text-stone-300 text-[13px] flex gap-2">
              <span className="text-emerald-400 flex-shrink-0">&#10003;</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-red-500/25 bg-red-500/[0.04] px-5 py-4">
        <p className="text-red-400 font-semibold text-sm mb-3">{right.title}</p>
        <ul className="space-y-1.5">
          {right.items.map((item, i) => (
            <li key={i} className="text-stone-300 text-[13px] flex gap-2">
              <span className="text-red-400 flex-shrink-0">&#10007;</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN LAYOUT WRAPPER
───────────────────────────────────────── */
export default function LegalLayout({
  badge,
  title,
  description,
  updated,
  toc,
  children,
  ctaPrimary,
  ctaSecondary,
  ctaTertiary,
  complianceBadge,
}: LegalPageProps) {
  return (
    <main className="bg-[#080808] text-gray-100 overflow-x-hidden min-h-screen">
      {/* ── HERO ── */}
      <section className="relative px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-32 pb-16 overflow-hidden">
        <Particles count={10} />

        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-semibold tracking-wide uppercase mb-6"
          >
            <span>{badge}</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.08 }}
            className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-black leading-[1.05] tracking-tight mb-6"
          >
            <span className="bg-gradient-to-br from-amber-300 via-amber-500 to-orange-600 bg-clip-text text-transparent">
              {title}
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.14 }}
            className="text-stone-400 text-base md:text-lg max-w-2xl leading-relaxed mb-4"
          >
            {description}
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center gap-4"
          >
            <span className="text-stone-600 text-xs">{updated}</span>
            {complianceBadge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-amber-500/20 bg-amber-500/[0.06] text-amber-300/80 text-[11px]">
                {complianceBadge}
              </span>
            )}
          </motion.div>
        </div>

        {/* Decorative bottom rule */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent origin-left"
        />
      </section>

      {/* ── BODY ── */}
      <section className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-14 pb-32">
        <div className="flex gap-14 xl:gap-20 items-start">
          {/* ── SIDEBAR TOC ── */}
          <aside className="hidden lg:block w-56 xl:w-64 flex-shrink-0">
            <div className="sticky top-28">
              <p className="text-amber-600 text-[10px] font-bold uppercase tracking-[0.15em] mb-4">
                Contents
              </p>
              <nav className="space-y-0">
                {toc.map((item) => (
                  <TocLink
                    key={item.id}
                    href={`#${item.id}`}
                    label={item.label}
                  />
                ))}
              </nav>

              {/* Sidebar ornament */}
              <div className="mt-8 pt-8 border-t border-amber-500/10">
                <p className="text-stone-600 text-[11px] leading-relaxed">
                  Questions? Contact us at{" "}
                  <a
                    href="mailto:Contact@alhijaz.agency"
                    className="text-amber-600 hover:text-amber-400 transition-colors"
                  >
                    Contact@alhijaz.agency
                  </a>
                </p>
              </div>
            </div>
          </aside>

          {/* ── ARTICLE ── */}
          <article className="flex-1 min-w-0">
            {/* Vertical rule on left edge */}
            <div className="relative">
              <div className="hidden xl:block absolute -left-8 top-0 bottom-0 w-px bg-gradient-to-b from-amber-500/20 via-amber-500/10 to-transparent" />

              <div className="space-y-16">{children}</div>
            </div>

            {/* ── FOOTER CTA ── */}
            <div className="mt-20 pt-10 border-t border-amber-500/15 flex flex-wrap gap-3">
              {ctaPrimary && (
                <Link
                  href={ctaPrimary.href}
                  className="px-8 py-3.5 font-bold text-sm text-black rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 hover:from-orange-500 hover:to-amber-500 shadow-lg transition-all hover:scale-105"
                >
                  {ctaPrimary.label}
                </Link>
              )}
              {ctaSecondary && (
                <Link
                  href={ctaSecondary.href}
                  className="px-8 py-3.5 font-bold text-sm text-amber-400 rounded-xl border border-amber-500/40 hover:bg-amber-500/10 transition-all"
                >
                  {ctaSecondary.label}
                </Link>
              )}
              {ctaTertiary && (
                <Link
                  href={ctaTertiary.href}
                  className="px-8 py-3.5 font-bold text-sm text-amber-700 rounded-xl border border-amber-700/30 hover:bg-amber-700/10 transition-all"
                >
                  {ctaTertiary.label}
                </Link>
              )}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
