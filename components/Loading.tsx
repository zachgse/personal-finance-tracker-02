export default function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-500"
    >
      <span className="size-5 animate-spin rounded-full border-2 border-neutral-300 border-t-black" />
      {label}
    </div>
  );
}
