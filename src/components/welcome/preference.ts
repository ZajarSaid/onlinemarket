export const welcomeCookie = "onlinemarket_welcome_v1";

export function rememberSkip() {
  try {
    document.cookie = welcomeCookie + "=skipped; Path=/; Max-Age=31536000; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
  } catch {
    // Storage can be blocked. The ordinary link must still navigate.
  }
}
