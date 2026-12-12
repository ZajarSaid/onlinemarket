import Link from "next/link";
import { categoryIcon, StoreIcon } from "./store-icon";

type Category = { name: string; slug: string; description?: string };

export function CategoryTiles({ categories, showDescriptions = false }: { categories: Category[]; showDescriptions?: boolean }) {
  return (
    <ul className={showDescriptions ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"}>
      {categories.map((category) => (
        <li key={category.slug} className="min-w-0">
          <Link href={"/categories/" + category.slug} className="surface-card group flex h-full min-h-24 flex-col items-center justify-center gap-2 px-3 py-4 text-center hover:bg-raised motion-safe:transition-colors motion-safe:duration-150">
            <StoreIcon name={categoryIcon(category.slug)} className="size-7 shrink-0 text-primary" />
            <span className="text-sm font-semibold [overflow-wrap:anywhere]">{category.name}</span>
            {showDescriptions && category.description && <p className="w-full text-sm text-muted-foreground [overflow-wrap:anywhere]">{category.description}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
