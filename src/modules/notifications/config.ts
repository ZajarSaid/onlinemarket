import "server-only";
const env = process.env;
export function enabled(channel: string, image = false) {
  return Boolean(
    env.NOTIFICATIONS_LIVE === "true" &&
    env.BETTER_AUTH_URL?.startsWith("https://") &&
    env.TWILIO_ACCOUNT_SID &&
    env.TWILIO_AUTH_TOKEN &&
    env.QSTASH_TOKEN &&
    (env.NOTIFICATION_JOB_SECRET?.length ?? 0) >= 32 &&
    (channel === "SMS"
      ? env.TWILIO_SMS_FROM
      : env.TWILIO_WA_FROM &&
        (image ? env.TWILIO_IMAGE_SID : env.TWILIO_TEXT_SID)),
  );
}
export async function enqueue(id: string) {
  const r = await fetch(
    "https://qstash.upstash.io/v2/publish/" +
      env.BETTER_AUTH_URL +
      "/api/notifications/jobs",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.QSTASH_TOKEN,
        "Upstash-Forward-Authorization":
          "Bearer " + env.NOTIFICATION_JOB_SECRET,
        "Content-Type": "application/json",
        "Upstash-Retries": "5",
      },
      body: JSON.stringify({ id }),
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!r.ok) throw Error("Queue unavailable");
}
