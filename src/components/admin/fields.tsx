import type { ComponentProps, ReactNode } from "react";
import { Input, controlClassName } from "@/components/ui/input";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 space-y-2"><span className="block text-sm font-semibold">{label}</span>{children}</label>;
}

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return <Field label={label}><Input {...props} /></Field>;
}

export function SelectField({ label, ...props }: ComponentProps<"select"> & { label: string }) {
  return <Field label={label}><select className={controlClassName} {...props} /></Field>;
}

export function TextAreaField({ label, ...props }: ComponentProps<"textarea"> & { label: string }) {
  return <Field label={label}><textarea className={controlClassName} rows={4} {...props} /></Field>;
}

export function CheckField({ children, ...props }: ComponentProps<"input"> & { children: ReactNode }) {
  return <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
    <input type="checkbox" className="size-4 shrink-0 accent-primary" {...props} />{children}
  </label>;
}
