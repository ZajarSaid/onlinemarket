import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/latin-400.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "OnlineMarketApp",
  description: "Clothing and accessories storefront.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
