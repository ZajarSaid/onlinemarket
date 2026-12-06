import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 space-y-2"><span className="block text-sm font-semibold">{label}</span>{children}</label>;
}

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return <Field label={label}><Input {...props} /></Field>;
}

const control = "min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground";

export function SelectField({ label, ...props }: ComponentProps<"select"> & { label: string }) {
  return <Field label={label}><select className={control} {...props} /></Field>;
}

export function TextAreaField({ label, ...props }: ComponentProps<"textarea"> & { label: string }) {
  return <Field label={label}><textarea className={control} rows={4} {...props} /></Field>;
}

export function CheckField({ children, ...props }: ComponentProps<"input"> & { children: ReactNode }) {
  return <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
    <input type="checkbox" className="size-4 accent-primary" {...props} />{children}
  </label>;
}
