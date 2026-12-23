import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const controlClassName = "ui-control min-h-11 min-w-0 w-full rounded-md border border-input bg-raised px-3 py-2 text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-muted motion-safe:transition-colors motion-safe:duration-150";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        controlClassName,
        className,
      )}
      {...props}
    />
  );
}
