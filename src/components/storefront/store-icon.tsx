import type { ReactNode, SVGProps } from "react";

type IconName = "bell" | "delivery" | "shield" | "grid" | "brand" | "search" | "arrow" | "tag" | "bag" | "shirt" | "trousers" | "photo" | "phone" | "chat" | "up" | "filter" | "chevron" | "share" | "check" | "lock" | "dashboard" | "chart" | "settings" | "inbox" | "mail" | "eye" | "eye-off" | "logout" | "plus" | "user";

export function StoreIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  const shapes: Record<IconName, ReactNode> = {
    bell: <path d="M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zm5 10a2.5 2.5 0 0 0 4 0"/>,
    delivery: <><path d="M5 17H2V5h12v12H9m5-9h4l4 5v4h-2m-4 0h-2"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></>,
    shield: <><path d="m12 2 8 3v6q0 7-8 11-8-4-8-11V5z"/><path d="m8 11 3 3 5-5"/></>,
    grid: <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>,
    brand: <><path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10M7.5 4.5l9 5"/></>,
    search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    tag: <><path d="M3 4h9l9 9-8 8-10-10z"/><circle cx="7.5" cy="8" r="1"/></>,
    bag: <><path d="M5 8h14l2 13H3L5 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>,
    shirt: <path d="m8 3-5 3-2 5 5 2 2-3v11h8V10l2 3 5-2-2-5-5-3c-1 3-7 3-8 0Z"/>,
    trousers: <><path d="M6 3h12l2 18h-7l-1-12-1 12H4L6 3Z"/><path d="M6 6h12"/></>,
    photo: <><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 4-5 5 6"/></>,
    phone: <path d="M7 3H4c-1 0-1 2-1 3 1 8 7 14 15 15 1 0 3 0 3-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z"/>,
    chat: <path d="M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-.8L3 21l1.8-5A9 9 0 1 1 21 11Z"/>,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4"/><circle cx="9" cy="7" r="1.7" fill="var(--surface)" /><circle cx="14" cy="12" r="1.7" fill="var(--surface)" /></>,
    chevron: <path d="m6 9 6 6 6-6"/>,
    share: <><path d="M12 15V3m-5 5 5-5 5 5M5 13v7h14v-7"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></>,
    chart: <><path d="M4 3v17h17M8 15v-4m4 4V7m4 8V9m4 6V5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="8"/></>,
    inbox: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 13h5l2 3h4l2-3h5"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
    "eye-off": <><path d="M3 3l18 18M10 5.3a10 10 0 0 1 2-.3c6 0 10 7 10 7a19 19 0 0 1-3.2 3.8M6.7 6.7C3.8 8.8 2 12 2 12s4 7 10 7a9 9 0 0 0 4.1-1"/></>,
    logout: <><path d="M9 4H4v16h5m5-13 5 5-5 5m-6-5h11"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
    up: <path d="M12 20V4m-6 6 6-6 6 6"/>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>{shapes[name]}</svg>;
}

export function categoryIcon(slug: string): IconName {
  if (/bag|purse|handbag|mkoba|mikoba/.test(slug)) return "bag";
  if (/shirt|top|blouse|shati/.test(slug)) return "shirt";
  if (/trouser|short|pant|jean|suruali/.test(slug)) return "trousers";
  return "tag";
}
