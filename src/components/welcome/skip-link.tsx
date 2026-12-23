"use client";

import type { ReactNode } from "react";
import { rememberSkip } from "./preference";

export function SkipLink({ children, className }: { children: ReactNode; className?: string }) {
  return <a href="/store" onClick={rememberSkip} className={className}>{children}</a>;
}
