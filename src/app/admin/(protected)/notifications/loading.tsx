export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading notifications"
      className="grid gap-5 motion-safe:animate-pulse"
    >
      <div className="h-12 w-56 rounded-lg bg-muted" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div className="h-28 rounded-xl bg-muted" key={i} />
        ))}
      </div>
      <div className="h-60 rounded-xl bg-muted" />
    </div>
  );
}
