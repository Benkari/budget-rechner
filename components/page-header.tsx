import { AustriaChip } from "@/components/austria-chip";

export function PageHeader({
  kicker,
  title,
  lead,
}: {
  kicker: string;
  title: string;
  lead: string;
}) {
  return (
    <header className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 pt-16 pb-4 text-center sm:pt-20">
      <p className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
        <AustriaChip className="h-3 w-4" />
        {kicker}
      </p>
      <h1 className="text-3xl font-semibold tracking-tighter text-balance sm:text-5xl">
        {title}
      </h1>
      <p className="max-w-xl text-lg text-pretty text-muted-foreground">{lead}</p>
    </header>
  );
}
