"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StoreIcon } from "@/components/storefront/store-icon";

export function VariantCarousel({ children, count }: { children: ReactNode; count: number }) {
  const track = useRef<HTMLUListElement>(null);
  const id = useId();
  const [position, setPosition] = useState({ index: 0, last: 0 });
  const { index, last } = position;

  useEffect(() => {
    const list = track.current!;
    function measure() {
      const step = list.children.length > 1
        ? list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left : 0;
      const last = step > 0 ? Math.round((list.scrollWidth - list.clientWidth) / step) : 0;
      const index = step > 0 ? Math.max(0, Math.min(last, Math.round(list.scrollLeft / step))) : 0;
      setPosition((old) => old.index === index && old.last === last ? old : { index, last });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    if (list.firstElementChild) observer.observe(list.firstElementChild);
    list.addEventListener("scroll", measure);
    measure();
    return () => { observer.disconnect(); list.removeEventListener("scroll", measure); };
  }, [count]);

  function go(to: number) {
    const list = track.current;
    const item = list?.children[to];
    if (list && item) list.scrollTo({ left: item.getBoundingClientRect().left - list.children[0].getBoundingClientRect().left });
  }

  const start = Math.max(0, Math.min(index - 2, last - 4));
  return <div className="@container min-w-0" role="region" aria-label="Product variants" aria-roledescription="carousel">
    <ul ref={track} id={id} tabIndex={0} aria-label="Variant cards"
      className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3 motion-safe:scroll-smooth [&>li]:w-full [&>li]:shrink-0 [&>li]:snap-start @lg:[&>li]:w-[calc((100%-1rem)/2)] @3xl:[&>li]:w-[calc((100%-2rem)/3)] @5xl:[&>li]:w-[calc((100%-3rem)/4)]">
      {children}
    </ul>
    {last > 0 && <div className="flex flex-wrap items-center justify-center gap-1">
      <Button className="size-11 p-0" variant="outline" aria-label="Previous variant" aria-controls={id} disabled={!index} onClick={() => go(index - 1)}>
        <StoreIcon name="arrow" className="size-4 rotate-180" />
      </Button>
      {Array.from({ length: Math.min(last + 1, 5) }, (_, offset) => start + offset).map((page) => (
        <button key={page} type="button" className="grid h-11 w-6 place-items-center rounded-md hover:bg-muted"
          aria-label={"Show variants starting at " + (page + 1)} aria-current={page === index ? "true" : undefined}
          aria-controls={id} onClick={() => go(page)}>
          <span className={page === index ? "h-2 w-5 rounded-full bg-primary" : "size-2 rounded-full bg-muted-foreground"} />
        </button>
      ))}
      <Button className="size-11 p-0" variant="outline" aria-label="Next variant" aria-controls={id} disabled={index === last} onClick={() => go(index + 1)}>
        <StoreIcon name="arrow" className="size-4" />
      </Button>
      <span aria-live="polite" className="w-full text-center text-xs text-muted-foreground">
        {index + 1}{last + 1 < count && "–" + (index + count - last)} of {count}
      </span>
    </div>}
  </div>;
}
