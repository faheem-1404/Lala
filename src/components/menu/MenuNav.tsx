"use client";

import { useEffect, useState } from "react";
import { MENU_CATEGORIES } from "@/data/menu";
import { scrollToId } from "@/components/providers/ScrollProvider";
import { lalaAudio } from "@/utils/audio";

interface MenuNavProps {
  query?: string;
  onQuery?: (q: string) => void;
  matches?: number | null;
  diet?: "all" | "veg" | "non-veg";
  onDiet?: (d: "all" | "veg" | "non-veg") => void;
}

/** Refined category navigation with search and diet filter. */
export function MenuNav({ query = "", onQuery, matches = null, diet = "all", onDiet }: MenuNavProps) {
  const [active, setActive] = useState<string>(MENU_CATEGORIES[0].id);
  const [light, setLight] = useState(false);

  useEffect(() => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-menu-cat]"));
    if (!blocks.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) {
          const el = vis.target as HTMLElement;
          setActive(el.dataset.menuCat!);
          setLight(el.dataset.navTone === "light");
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.1, 0.5] },
    );
    blocks.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [query, diet]);

  return (
    <nav
      aria-label="Menu categories and filters"
      className={`sticky z-30 transition-colors duration-500 ${light ? "text-burgundy-deep" : "text-cream"}`}
      style={{ top: "var(--nav-h)", background: light ? "rgba(251,243,232,0.96)" : "rgba(27,10,7,0.94)", backdropFilter: "blur(8px)" }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-2.5 md:flex-row md:items-center md:justify-between md:gap-6 md:px-10">
        {/* Category horizontal scroller */}
        <ul className="flex min-w-0 flex-1 items-center gap-6 overflow-x-auto py-1 md:gap-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MENU_CATEGORIES.map((c) => {
            const on = active === c.id;
            return (
              <li key={c.id} className="shrink-0">
                <a
                  href={`#menu-${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    lalaAudio?.tick();
                    scrollToId(`menu-${c.id}`);
                  }}
                  aria-current={on ? "true" : undefined}
                  className={`relative inline-block py-1 text-[0.6875rem] tracking-[0.22em] uppercase transition-opacity ${on ? "opacity-100 font-semibold" : "opacity-55 hover:opacity-100"}`}
                >
                  <span className="mr-1.5 opacity-50">{c.number}</span>
                  {c.shortName}
                  <span className={`absolute inset-x-0 -bottom-0.5 h-px bg-gold transition-transform duration-500 [transition-timing-function:var(--ease-expo)] ${on ? "scale-x-100" : "scale-x-0"}`} style={{ transformOrigin: "left" }} />
                </a>
              </li>
            );
          })}
        </ul>

        {/* Filter controls: diet tabs + search */}
        <div className="flex items-center gap-4 shrink-0 pb-1 md:pb-0">
          {onDiet && (
            <div className="flex items-center gap-1 rounded-full border border-current/15 p-0.5 text-[0.625rem] tracking-[0.16em] uppercase">
              <button
                type="button"
                onClick={() => { lalaAudio?.tick(); onDiet("all"); }}
                className={`rounded-full px-2.5 py-1 transition-colors ${diet === "all" ? (light ? "bg-burgundy-deep text-cream" : "bg-cream text-burgundy-deep font-semibold") : "opacity-60 hover:opacity-100"}`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => { lalaAudio?.tick(); onDiet("veg"); }}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors ${diet === "veg" ? (light ? "bg-burgundy-deep text-cream" : "bg-cream text-burgundy-deep font-semibold") : "opacity-60 hover:opacity-100"}`}
              >
                <span className="diet-mark !w-2 !h-2" aria-hidden="true" /> Veg
              </button>
              <button
                type="button"
                onClick={() => { lalaAudio?.tick(); onDiet("non-veg"); }}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors ${diet === "non-veg" ? (light ? "bg-burgundy-deep text-cream" : "bg-cream text-burgundy-deep font-semibold") : "opacity-60 hover:opacity-100"}`}
              >
                <span className="diet-mark non-veg !w-2 !h-2" aria-hidden="true" /> Non-veg
              </button>
            </div>
          )}

          {onQuery && (
            <label className="relative w-40 sm:w-48 shrink-0">
              <span className="sr-only">Search the menu</span>
              <input
                type="search"
                role="searchbox"
                value={query}
                onChange={(e) => onQuery(e.target.value)}
                placeholder="Search menu..."
                className="menu-search text-xs"
              />
              <span className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[0.625rem] tracking-[0.14em] uppercase opacity-50" aria-hidden="true">
                {matches === null ? "⌕" : `${matches}`}
              </span>
            </label>
          )}
        </div>
      </div>
      <div className="ink-rule" />
    </nav>
  );
}
