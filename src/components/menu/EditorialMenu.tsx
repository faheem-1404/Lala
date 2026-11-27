"use client";

import { useMemo, useState } from "react";
import { MENU_CATEGORIES, MENU_ITEMS } from "@/data/menu";
import { CategoryBlock } from "./CategoryBlock";
import { MenuNav } from "./MenuNav";
import { useEditorial } from "@/hooks/useEditorial";
import { swiggyLink, whatsappLink } from "@/utils/links";
import { IconArrow, IconWhatsApp } from "@/components/ui/Icons";
import { lalaAudio } from "@/utils/audio";

/** 08 — The counter. A typeset menu composed category by category; data from src/data/menu.ts only. */
export function EditorialMenu() {
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<"all" | "veg" | "non-veg">("all");
  const ref = useEditorial<HTMLElement>();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && diet === "all") return null;
    return MENU_ITEMS.filter((i) => {
      if (i.status === "draft" || i.available === false) return false;
      if (diet === "veg" && i.diet !== "veg") return false;
      if (diet === "non-veg" && i.diet !== "non-veg") return false;
      if (q && !i.name.toLowerCase().includes(q) && !i.description?.toLowerCase().includes(q)) return false;
      return true;
    }).length;
  }, [query, diet]);

  return (
    <section ref={ref} id="menu" aria-labelledby="menu-title" className="relative z-10">
      <div data-nav-tone="dark" className="tone-cocoa">
        <div className="mx-auto max-w-[1440px] px-6 pb-16 pt-28 md:px-10 md:pb-24 md:pt-44">
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p data-reveal className="eyebrow mb-6">08 — The menu</p>
              <h2 id="menu-title" data-reveal className="display-hero">
                The counter.
              </h2>
            </div>
            <div className="md:col-span-4 md:pb-3">
              <p data-reveal className="text-sm leading-relaxed text-cream/65">
                Names as listed on Swiggy. Prices are on request until the shop confirms them — ask on WhatsApp or order online. Photographs are representative of the dish, not of LALA&apos;s own plates.
              </p>
              <div data-reveal className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[0.75rem] tracking-[0.2em] uppercase">
                <a href={swiggyLink()} target="_blank" rel="noopener noreferrer" className="link-sweep inline-flex items-center gap-2" onClick={() => lalaAudio?.tick()}>
                  Order on Swiggy <IconArrow className="w-3.5 h-3.5" />
                </a>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link-sweep inline-flex items-center gap-2" onClick={() => lalaAudio?.tick()}>
                  <IconWhatsApp className="w-3.5 h-3.5" /> Ask on WhatsApp
                </a>
              </div>
              <div data-reveal className="mt-6 flex items-center gap-5 text-[0.625rem] tracking-[0.18em] uppercase text-cream/50">
                <button
                  type="button"
                  onClick={() => setDiet((d) => (d === "veg" ? "all" : "veg"))}
                  className={`inline-flex items-center gap-2 transition-opacity ${diet === "veg" ? "opacity-100 font-semibold text-cream" : "opacity-70 hover:opacity-100"}`}
                >
                  <span className="diet-mark" aria-hidden="true" /> Vegetarian
                </button>
                <button
                  type="button"
                  onClick={() => setDiet((d) => (d === "non-veg" ? "all" : "non-veg"))}
                  className={`inline-flex items-center gap-2 transition-opacity ${diet === "non-veg" ? "opacity-100 font-semibold text-cream" : "opacity-70 hover:opacity-100"}`}
                >
                  <span className="diet-mark non-veg" aria-hidden="true" /> Non-vegetarian
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <MenuNav query={query} onQuery={setQuery} matches={matches} diet={diet} onDiet={setDiet} />
      {matches === 0 ? (
        <div className="tone-cocoa py-28 text-center px-6">
          <p className="font-display italic text-[1.4rem] text-cream/70 md:text-[1.8rem]">
            Nothing on the menu matches &ldquo;{query}&rdquo;{diet !== "all" ? ` in ${diet}` : ""}.
          </p>
          <button
            type="button"
            onClick={() => { setQuery(""); setDiet("all"); }}
            className="btn mt-6"
          >
            Show full menu
          </button>
        </div>
      ) : (
        MENU_CATEGORIES.map((c) => (
          <CategoryBlock key={c.id} c={c} diet={diet} query={query} />
        ))
      )}
    </section>
  );
}
