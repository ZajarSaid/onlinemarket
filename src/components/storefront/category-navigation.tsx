import Link from "next/link";
import { StoreIcon, categoryIcon } from "./store-icon";

export function CategoryNavigation({ categories, selected }: {
  categories: { name: string; slug: string }[];
  selected?: string;
}) {
  return <nav aria-label="Shop by category" className="overflow-x-auto overscroll-x-contain py-3">
    <ul className="mx-auto flex w-max items-center gap-2 px-1 py-1 sm:gap-5">
      {[{ name: "All", slug: "" }, ...categories].map(({ slug, name }) =>
        <li key={slug}>
          <Link href={slug ? "/categories/" + slug : "/store"} aria-current={slug === (selected ?? "") ? "page" : undefined}
            className="flex min-h-11 max-w-56 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-primary-hover hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
            <StoreIcon name={slug ? categoryIcon(slug) : "grid"} className="size-6 shrink-0" />
            <span className="[overflow-wrap:anywhere]">{name}</span>
          </Link>
        </li>)}
    </ul>
  </nav>;
}
