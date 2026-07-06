import { cn } from "@/lib/utils";

/** Red-white-red flag mark used as the app's logo dot. */
export function AustriaChip({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex h-3.5 w-5 shrink-0 flex-col overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgba(11,11,11,0.08)]",
        className,
      )}
    >
      <span className="flex-1 bg-[#c8102e]" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-[#c8102e]" />
    </span>
  );
}
