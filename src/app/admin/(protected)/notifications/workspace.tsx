"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input, controlClassName } from "@/components/ui/input";
import { StoreIcon } from "@/components/storefront/store-icon";
import {
  audience,
  segments,
  content,
  type Draft,
  type Member,
} from "@/modules/notifications/rules";
import { submit, attach } from "@/modules/notifications/actions";

type Row = {
  draft: Draft;
  date: string;
  total: number;
  status: string;
  details: string[];
  retries: number;
  queued: number;
};
type Props = {
  history: Row[];
  people: Member[];
  images: { label: string; url: string }[];
  stats: number[];
  live: { sms: boolean; wa: boolean; media: boolean };
  link: string;
};
const empty: Draft = {
  id: "",
  revision: 0,
  name: "",
  message: "",
  channel: "SMS",
  audience: "All",
  selected: [],
  image: null,
};
const panel =
  "rounded-xl border border-border bg-raised p-4 shadow-card sm:p-5";
const title = "flex items-center gap-2 text-lg font-bold";
const toast =
  "fixed right-3 top-3 z-50 flex max-w-[90vw] items-center gap-3 rounded-lg border bg-raised px-4 py-2 shadow-card";
export function Workspace({
  people,
  history,
  images,
  live,
  stats,
  link,
}: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null),
    confirm = useRef<HTMLDialogElement>(null);
  const [d, set] = useState(empty),
    [busy, pending] = useState(false),
    [error, fail] = useState(""),
    [notice, say] = useState("");
  const lock = useRef(false);
  const patch = (v: Partial<Draft>) => {
    set({ ...d, ...v });
    fail("");
  };
  const row = history.find((r) => r.draft.id === d.id);
  const read = !!row && row.status !== "DRAFT";
  const wa = d.channel === "WhatsApp";
  const ready = wa ? (d.image ? live.media : live.wa) : live.sms;
  const test = !ready || !!d.image?.startsWith("/");
  const n = read
    ? row.queued || (row.status === "PROCESSING" ? 0 : row.retries)
    : audience(d, people).length;
  const action = read ? (row.queued ? "resume" : "retry") : "send";
  const invalid = !d.name.trim()
    ? "Enter a campaign name."
    : !d.message.trim()
      ? "Write a message."
      : wa && /[\r\n\t]| {5}/.test(d.message.trim())
        ? "Use a single line for the approved template."
        : "";
  const open = (value: Draft) => {
    set(value);
    fail("");
    say("");
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  };
  async function run(kind: string, file?: File) {
    if (lock.current) return;
    lock.current = true;
    pending(true);
    fail("");
    try {
      if (file) {
        if (file.size > 850000) return fail("Choose an image under 850 KB.");
        const data = new FormData();
        data.set("image", file);
        const image = await attach(data);
        if (!image) return fail("Could not upload this image.");
        patch({ image });
        return;
      }
      const result = await submit(d, kind, n);
      if (result) {
        fail(result);
        router.refresh();
        return;
      }
      dialog.current?.close();
      say(
        kind === "draft"
          ? "Draft saved."
          : "Campaign queued. Delivery is pending.",
      );
      router.refresh();
    } catch {
      fail(
        "Connection interrupted. Refresh and check history before trying again.",
      );
    } finally {
      lock.current = false;
      pending(false);
    }
  }
  const alert = error && (
    <div
      role="alert"
      className={toast + " border-destructive text-destructive"}
    >
      {error}
      <Button variant="outline" onClick={() => fail("")}>
        Dismiss
      </Button>
    </div>
  );
  return (
    <div className="grid min-w-0 gap-5">
      {notice && (
        <div role="status" className={toast + " border-success"}>
          {notice}
          <Button variant="outline" onClick={() => say("")}>
            Dismiss
          </Button>
        </div>
      )}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <Button onClick={() => open({ ...empty, id: crypto.randomUUID() })}>
          <StoreIcon name="plus" className="size-5" />
          Add Notification
        </Button>
      </header>
      {!live.sms && !live.wa && !live.media && (
        <p className="rounded-lg bg-muted p-3 text-sm">
          Development mode · Preview and save drafts. No messages will be sent.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {["Subscribers", "Messages sent", "Delivered", "Failed"].map(
          (label, i) => (
            <div className={panel} key={label}>
              <p className="text-sm text-muted-foreground">{label}</p>
              <strong className="text-3xl tabular-nums">{stats[i]}</strong>
            </div>
          ),
        )}
      </div>
      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={title}>Campaign history</h2>
          <Button variant="outline" onClick={() => router.refresh()}>
            Refresh
          </Button>
        </div>
        {!history.length && (
          <p className="py-10 text-center text-muted-foreground">
            Your first saved draft or campaign will appear here.
          </p>
        )}
        {history.map((r) => (
          <button
            key={r.draft.id}
            onClick={() => open(r.draft)}
            className="mt-2 flex w-full flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3 text-left hover:bg-muted"
          >
            <span>
              <strong>{r.draft.name}</strong>
              <span className="block text-sm">
                {r.date} · {r.draft.channel}{" "}
                {r.total ? "· " + r.total + " recipients" : ""}
              </span>
            </span>
            <span className="rounded-full bg-muted px-3 py-1 text-sm capitalize">
              {r.status.toLowerCase().replaceAll("_", " ")}
            </span>
          </button>
        ))}
      </section>
      <dialog
        ref={dialog}
        aria-labelledby="compose"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        className="m-auto max-h-[94dvh] w-[96vw] max-w-5xl overflow-y-auto rounded-2xl bg-background p-3 text-foreground shadow-xl backdrop:bg-foreground/50 sm:p-6"
      >
        {alert}
        <header className="mb-5 flex items-center gap-3">
          <span className="hidden rounded-full bg-primary p-3 text-primary-foreground sm:block">
            <StoreIcon name="bell" className="size-6" />
          </span>
          <div className="mr-auto">
            <h2 id="compose" className="text-2xl font-bold">
              {read
                ? "Campaign details"
                : d.revision
                  ? "Edit draft"
                  : "Add Notification"}
            </h2>
            <p className="text-sm">
              {read
                ? row.status.replaceAll("_", " ")
                : "Send a message to your subscribers."}
            </p>
          </div>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            Close
          </Button>
        </header>
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className={panel + " min-w-0"}>
            {read ? (
              <>
                <h3 className={title}>{d.name}</h3>
                <p className="mb-3">{row.total} recipients</p>
                <ul className="max-h-72 overflow-auto text-sm">
                  {row.details.map((s, i) => (
                    <li key={i} className="border-t py-2">
                      {s}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <fieldset
                disabled={busy}
                className="grid min-w-0 gap-4 text-sm font-semibold"
              >
                <h3 className={title}>
                  <StoreIcon name="mail" className="size-5 text-primary" />
                  Create Notification
                </h3>
                <label>
                  Campaign name
                  <Input
                    className="mt-1"
                    required
                    maxLength={100}
                    placeholder="New arrivals"
                    value={d.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                </label>
                <fieldset>
                  <legend className="mb-1">Delivery channel</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {["SMS", "WhatsApp"].map((c, i) => (
                      <label
                        key={c}
                        className={
                          "flex cursor-pointer items-start gap-2 rounded-lg border p-3 " +
                          (d.channel !== c
                            ? "border-border"
                            : i
                              ? "border-whatsapp bg-whatsapp/5"
                              : "border-primary bg-primary/5")
                        }
                      >
                        <input
                          type="radio"
                          name="channel"
                          checked={c === d.channel}
                          className={
                            "mt-1 " + (i ? "accent-whatsapp" : "accent-primary")
                          }
                          onChange={() => patch({ channel: c, image: null })}
                        />
                        <span>
                          <span className="flex items-center gap-1">
                            <StoreIcon
                              name={i ? "phone" : "chat"}
                              className={i ? "size-4 text-whatsapp" : "size-4"}
                            />
                            {c}
                          </span>
                          <span className="mt-1 block text-xs font-normal">
                            {i ? "Text, images and links" : "Text and links"}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label>
                  Recipients
                  <select
                    className={controlClassName + " mt-1"}
                    value={d.audience}
                    onChange={(e) =>
                      patch({ audience: e.target.value, selected: [] })
                    }
                  >
                    <option value="All">
                      All subscribers ({people.length})
                    </option>
                    <option value="Recent">
                      Last 30 days ({people.filter((p) => p.recent).length})
                    </option>
                    <option value="Selected">
                      Selected customers ({d.selected.length})
                    </option>
                  </select>
                </label>
                {d.audience === "Selected" && (
                  <div className="max-h-40 overflow-auto">
                    {!people.length && "No subscribers yet."}
                    {people.map((p) => (
                      <label
                        className="flex min-h-11 items-center gap-3"
                        key={p.id}
                      >
                        <input
                          type="checkbox"
                          checked={d.selected.includes(p.id)}
                          onChange={(e) =>
                            patch({
                              selected: e.target.checked
                                ? [...d.selected, p.id]
                                : d.selected.filter((id) => id !== p.id),
                            })
                          }
                        />
                        {p.label}
                      </label>
                    ))}
                  </div>
                )}
                <label>
                  Message
                  <textarea
                    required
                    rows={5}
                    value={d.message}
                    className={controlClassName + " mt-1 font-normal"}
                    placeholder="Share an update or paste a product link"
                    maxLength={1000}
                    onChange={(e) => patch({ message: e.target.value })}
                  />
                  <span className="text-xs font-normal">
                    {d.message.length} / 1,000 characters{" "}
                    {wa
                      ? "· One line per template"
                      : "· ~" +
                        segments(content(d.message.trim(), link)) +
                        " SMS segments including opt-out"}
                  </span>
                </label>
                {wa && (live.media || (!live.wa && !live.sms) || d.image) && (
                  <div className="grid gap-2">
                    <span>Attach product image (optional)</span>
                    {d.image ? (
                      <div className="flex items-center gap-2">
                        <Image
                          alt="Attachment"
                          width={72}
                          height={72}
                          unoptimized
                          src={d.image}
                          className="size-20 rounded-lg object-cover"
                        />
                        <Button
                          variant="outline"
                          onClick={() => patch({ image: null })}
                        >
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <>
                        <select
                          aria-label="Product image"
                          className={controlClassName}
                          value=""
                          onChange={(e) =>
                            patch({ image: e.target.value || null })
                          }
                        >
                          <option value="">Choose a product image</option>
                          {images.map((p, i) => (
                            <option key={p.url} value={p.url}>
                              {p.label} · {i + 1}
                            </option>
                          ))}
                        </select>
                        <label className="grid min-w-0 gap-2 rounded-lg border border-dashed border-input p-3">
                          Upload to Cloudinary · up to 850 KB
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="min-h-11 w-full min-w-0 font-normal"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) void run("upload", f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </>
                    )}
                  </div>
                )}
                {invalid && (d.message || d.name) && (
                  <p className="text-destructive">{invalid}</p>
                )}
              </fieldset>
            )}
          </div>
          <div className="grid min-w-0 gap-4">
            <section className={panel}>
              <h3 className={title}>
                <StoreIcon name="eye" className="size-5 text-primary" />
                Message Preview
              </h3>
              <p
                className={
                  "my-3 rounded-full border py-1 text-center text-sm font-semibold " +
                  (wa ? "border-whatsapp text-whatsapp" : "border-border")
                }
              >
                {d.channel}
              </p>
              <div className="rounded-lg bg-muted p-4">
                <div
                  className={
                    "ml-auto w-[94%] rounded-xl rounded-tr-sm p-3 text-sm shadow-sm " +
                    (wa ? "bg-[var(--available-soft)]" : "bg-raised")
                  }
                >
                  {d.image && (
                    <Image
                      alt="Selected product"
                      src={d.image}
                      width={400}
                      height={200}
                      unoptimized
                      className="mb-2 h-40 w-full rounded-lg object-cover"
                    />
                  )}
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    OnlineMarket:{" "}
                    {(d.message.trim() || "Your message will appear here.")
                      .split(/(https?:\/\/\S+)/g)
                      .map((s, i) =>
                        i % 2 ? (
                          <span key={i} className="text-primary underline">
                            {s}
                          </span>
                        ) : (
                          s
                        ),
                      )}
                  </p>
                  <p className="mt-2 text-xs underline">
                    Unsubscribe: personal link
                  </p>
                </div>
              </div>
            </section>
            <section className={panel}>
              <h3 className={title}>
                <StoreIcon name="user" className="size-5 text-primary" />
                Audience Summary
              </h3>
              {[
                "Total subscribers",
                "Selected recipients",
                "Delivery channel",
              ].map((s, i) => (
                <p
                  key={s}
                  className="flex justify-between gap-2 border-b border-border py-3 text-sm"
                >
                  {s}
                  <strong>
                    {[people.length, read ? row.total : n, d.channel][i]}
                  </strong>
                </p>
              ))}
              {!read && (
                <p
                  aria-live="polite"
                  className="mt-3 rounded-lg bg-muted p-3 text-sm"
                >
                  {!n
                    ? "No eligible subscribers in this audience."
                    : test
                      ? "Preview only. Live delivery is unavailable for this selection."
                      : "Ready for " +
                        n +
                        (n === 1 ? " recipient via " : " recipients via ") +
                        d.channel +
                        "."}
                </p>
              )}
            </section>
          </div>
        </div>
        <footer className="sticky -bottom-3 mt-4 flex flex-wrap justify-end gap-2 border-t border-border bg-background py-3 sm:-bottom-6">
          {!read && (
            <Button
              variant="outline"
              disabled={busy || !!invalid}
              onClick={() => run("draft")}
            >
              Save as Draft
            </Button>
          )}
          {(!read || n > 0) && (
            <Button
              disabled={busy || !n || !!invalid || test}
              onClick={() => confirm.current?.showModal()}
            >
              {busy
                ? "Working…"
                : read
                  ? row.queued
                    ? "Resume queued"
                    : "Retry failed"
                  : "Send Notification"}
            </Button>
          )}
        </footer>
        <dialog
          ref={confirm}
          aria-labelledby="confirm"
          className="m-auto w-[92vw] max-w-sm rounded-xl bg-raised p-6 text-foreground backdrop:bg-foreground/50"
        >
          <h3 id="confirm" className={title}>
            Confirm notification
          </h3>
          <p className="my-4">
            Send “{d.name}” to {n} {n === 1 ? "recipient" : "recipients"} via{" "}
            {d.channel}? Messages cannot be recalled.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => confirm.current?.close()}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                confirm.current?.close();
                void run(action);
              }}
            >
              Confirm send
            </Button>
          </div>
        </dialog>
      </dialog>
    </div>
  );
}
