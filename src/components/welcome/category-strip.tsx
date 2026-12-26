"use client";

import { useState } from "react";
import { StoreIcon } from "@/components/storefront/store-icon";

import { artworkPosition } from "./category-art";

export type WelcomeCategory = { name: string; slug: string };

export function CategoryStrip({ categories }: { categories: WelcomeCategory[] }) {
  const [paused, setPaused] = useState(false);
  if (!categories.length) return null;
  const moving = categories.length > 1;
  // Each cycle must fill at least one desktop viewport before its duplicate starts.
  const count = moving ? Math.ceil(5 / categories.length) * categories.length : 1;

  return <section aria-labelledby="welcome-categories" className="page-container min-w-0 pb-8">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 id="welcome-categories" className="text-xl font-bold text-primary-hover sm:text-2xl">Categories available</h2>
      {moving && <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume category scrolling" : "Pause category scrolling"}
        className="grid size-11 shrink-0 place-items-center rounded-full text-primary-hover motion-reduce:hidden">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path fill="currentColor" d={paused ? "M9 7v10l8-5z" : "M8 8h3v8H8zM13 8h3v8h-3z"} />
        </svg>
      </button>}
    </div>
    <div className="category-window flex overflow-hidden" data-moving={moving} data-paused={paused}>
      {Array.from({ length: moving ? 2 : 1 }, (_, cycle) =>
        <ul key={cycle} aria-hidden={cycle === 1} className="category-cycle gap-2"
          style={{ animationDuration: count * 5 + "s" }}>
          {Array.from({ length: count }, (_, index) => {
            const category = categories[index % categories.length];
            const position = artworkPosition(category.name);
            return <li key={index} aria-hidden={index >= categories.length} className="min-w-0 text-center">
              {position ? (
                <div aria-hidden="true" className="aspect-square w-full rounded-xl bg-muted"
                  style={{ backgroundImage: "url(/images/marketing/category-examples.webp)", backgroundSize: "306% 306%", backgroundPosition: position }} />
              ) : (
                <div className="grid aspect-square w-full place-items-center rounded-xl bg-muted text-primary">
                  <StoreIcon name="tag" className="size-2/5" />
                </div>
              )}
              <span className="mt-2 block text-sm font-semibold text-primary-hover [overflow-wrap:anywhere] sm:text-base">{category.name}</span>
            </li>;
          })}
        </ul>)}
    </div>
    <p className="mt-3 text-center text-xs text-muted-foreground">Photos are examples. Stock may vary.</p>
  </section>;
}
