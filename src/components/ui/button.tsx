import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-action inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-center text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-[background-color,color,border-color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98] disabled:active:scale-100",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border border-input bg-raised text-foreground hover:bg-muted",
        secondary: "bg-muted text-foreground hover:bg-primary-soft",
        destructive: "bg-destructive text-primary-foreground hover:bg-destructive/90",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}

export function ButtonLink({ className, variant, children }: {
  className?: string;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  children: ReactElement;
}) {
  return <Slot className={cn(buttonVariants({ variant }), className)}>{children}</Slot>;
}
