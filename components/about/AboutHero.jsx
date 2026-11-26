"use client";

import Link from "next/link";
import MaskedLines from "../ui/MaskedLines.jsx";
import Reveal from "../ui/Reveal.jsx";
import Parallax from "../ui/Parallax.jsx";
import { CrawlAnchor } from "../ui/CrawlStage.jsx";
import { useSiteContent } from "../SiteContentProvider.jsx";

// Positions/colours are design; the labels come from the dashboard.
const CHIP_STYLES = [
  { pos: "left-[4%] top-[58%]", tone: "bg-coral text-white", speed: 0.45 },
  { pos: "left-[44%] top-[14%]", tone: "bg-white text-plum", speed: -0.3 },
  { pos: "left-[30%] top-[78%]", tone: "bg-mango text-plum", speed: 0.25 },
];

export default function AboutHero() {
  const { about } = useSiteContent();
  const lines = about.heroLines.map((text, i, all) =>
    i === all.length - 1 ? { text, className: "text-vice-pink" } : text,
  );
  const CHIPS = about.chips.slice(0, CHIP_STYLES.length).map((label, i) => ({ label, ...CHIP_STYLES[i] }));

  return (
    <section className="relative px-6 pb-28 pt-36 md:px-16 md:pt-44">
      {/* floating chips — each drifts at its own speed */}
      {CHIPS.map((chip) => (
        <Parallax
          key={chip.label}
          speed={chip.speed}
          className={`pointer-events-none absolute hidden md:block ${chip.pos}`}
        >
          <span
            className={`inline-block -rotate-3 rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider shadow-lg ${chip.tone}`}
          >
            {chip.label}
          </span>
        </Parallax>
      ))}

      <div className="relative z-10 mx-auto grid max-w-7xl items-end gap-14 lg:grid-cols-12">
        {/* left column sits above the CrawlAnchor card / any overlay */}
        <div className="relative z-40 lg:col-span-8">
          {/* label: own stacking layer, always above the heading */}
          <div className="relative z-50 pointer-events-auto text-xs uppercase tracking-[0.4em] text-plum/60 md:text-sm">
            <Reveal as="div">
              <span className="inline-block py-2">Our story</span>
            </Reveal>
          </div>

          {/* heading is decorative: it must never swallow clicks */}
          <div className="pointer-events-none relative z-10">
            <MaskedLines
              lines={lines}
              className="mt-6 font-display text-[14vw] font-black uppercase leading-[0.88] tracking-tight md:text-[8.5vw]"
              lineClassName="text-plum"
            />
          </div>
        </div>

        <div className="relative z-30 lg:col-span-4">
          <CrawlAnchor
            pad={14}
            dx={16}
            dy={16}
            radius={40}
            className="rounded-3xl bg-white p-8 shadow-sm"
          >
            <p className="text-lg leading-relaxed text-plum/80">
              {about.heroIntro}
            </p>
            <Link
              href="/events"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-white transition-transform duration-300 ease-spring hover:-translate-y-0.5"
            >
              Explore events <span aria-hidden>↗</span>
            </Link>
          </CrawlAnchor>
        </div>
      </div>
    </section>
  );
}