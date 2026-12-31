export function mobile(phone: string) {
  const digits = phone.replace(/^\+/, "");
  return /^255[67]\d{8}$/.test(digits) ? "+" + digits : null;
}

export function segments(body: string) {
  let units = 0;
  for (const c of body) {
    if ("^{}\\[~]|€\f".includes(c)) units += 2;
    else if (
      /^[a-zA-Z0-9 !-?]$/.test(c) ||
      "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ¤¡ÄÖÑÜ§¿äöñüà".includes(c)
    )
      units++;
    else return body.length <= 70 ? 1 : Math.ceil(body.length / 67);
  }
  return units <= 160 ? Number(units > 0) : Math.ceil(units / 153);
}

export type Draft = {
  id: string;
  revision: number;
  name: string;
  channel: string;
  audience: string;
  selected: string[];
  message: string;
  image: string | null;
};
export type Member = { id: string; label: string; recent: boolean };
export function audience(d: Draft, people: Member[]) {
  const ids = new Set(d.selected);
  return people.filter(
    (p) =>
      d.audience === "All" ||
      (d.audience === "Recent" ? p.recent : ids.has(p.id)),
  );
}

export function outcome(states: string[]) {
  if (states.some((s) => !["DELIVERED", "FAILED", "SUPPRESSED"].includes(s)))
    return "PROCESSING";
  if (!states.includes("DELIVERED")) return "FAILED";
  return states.every((s) => s === "DELIVERED")
    ? "DELIVERED"
    : "PARTIALLY_DELIVERED";
}

export function content(message: string, link: string) {
  return "OnlineMarket: " + message + "\nUnsubscribe: " + link;
}
