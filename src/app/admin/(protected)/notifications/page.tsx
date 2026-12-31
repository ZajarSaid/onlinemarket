import { requireOwner } from "@/server/auth/require-owner";
import { getDatabase } from "@/server/db/client";
import { members, photos } from "@/modules/notifications/store";
import { enabled } from "@/modules/notifications/config";
import { Workspace } from "./workspace";

export default async function Notifications() {
  await requireOwner();
  const db = getDatabase();
  const [people, images, campaigns, stats] = await Promise.all([
    members(db),
    photos(),
    db.campaign.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        deliveries: {
          orderBy: { attempt: "desc" },
          select: {
            subscriberId: true,
            state: true,
            attempt: true,
            reason: true,
            deliveredAt: true,
          },
        },
      },
    }),
    db.delivery.groupBy({ by: ["state"], _count: true }),
  ]);
  const count = (...keys: string[]) =>
    stats.reduce((n, s) => n + (keys.includes(s.state) ? s._count : 0), 0);
  const active = new Set(people.map((p) => p.id));
  return (
    <Workspace
      people={people}
      images={images}
      live={{
        sms: enabled("SMS"),
        wa: enabled("WhatsApp"),
        media: enabled("WhatsApp", true),
      }}
      link={process.env.BETTER_AUTH_URL + "/unsubscribe?key=" + "x".repeat(36)}
      stats={[
        people.length,
        count("SENT", "DELIVERED"),
        count("DELIVERED"),
        count("FAILED"),
      ]}
      history={campaigns.map(({ deliveries, createdAt, status, ...draft }) => {
        const latest = new Map(
          [...deliveries].reverse().map((d) => [d.subscriberId, d]),
        );
        return {
          draft,
          status,
          date: createdAt.toISOString().slice(0, 10),
          total: latest.size,
          retries: [...latest.values()].filter(
            (d) =>
              d.state === "FAILED" &&
              active.has(d.subscriberId) &&
              d.attempt < 3,
          ).length,
          queued: deliveries.filter((d) => d.state === "QUEUED").length,
          details: deliveries.map((d) =>
            [
              d.subscriberId.slice(0, 5),
              "Attempt " + d.attempt,
              d.state,
              d.reason,
              d.deliveredAt?.toISOString(),
            ]
              .filter(Boolean)
              .join(" · "),
          ),
        };
      })}
    />
  );
}
