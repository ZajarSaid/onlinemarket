import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-center text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-colors motion-safe:duration-120",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground pointer-fine:hover:bg-primary-hover",
        outline: "border border-input bg-background text-foreground pointer-fine:hover:bg-muted",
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
