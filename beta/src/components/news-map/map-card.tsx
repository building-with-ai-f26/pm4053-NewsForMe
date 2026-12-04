import { cn } from "@/lib/utils";
import { cardSize, monthYear, shortDate, type MapNode } from "@/lib/story-map";

/** One story or turning point as a real button. state: lit = selected/linked, dim = faded. */
export function MapCard({
  node,
  state,
  selected,
  onClick,
  className,
}: {
  node: MapNode;
  state: "lit" | "dim" | "normal";
  selected: boolean;
  onClick: () => void;
  className?: string;
}) {
  const size = cardSize(node);
  const dateText = node.kind === "turning_point" ? monthYear(node.date) : shortDate(node.date);
  const label =
    node.kind === "turning_point"
      ? `Turning point, ${dateText}: ${node.title}`
      : `${node.topic ? `${node.topic}, ` : ""}${dateText}: ${node.title}`;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "nodrag nopan block h-full w-full overflow-hidden rounded-lg border bg-card text-left shadow-card transition-[opacity,border-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        state === "lit" ? "border-primary" : "border-border",
        selected && "ring-2 ring-primary",
        state === "dim" && "opacity-35",
        size === "large" && "p-4",
        size === "medium" && "p-3",
        size === "small" && "px-3 py-2",
        className,
      )}
    >
      {size === "large" ? (
        <>
          {node.topic ? (
            <span className="inline-block rounded-full bg-foreground px-2 py-0.5 text-[11px] font-semibold text-background">{node.topic}</span>
          ) : null}
          <span className="mt-2 line-clamp-3 block font-serif text-[17px] font-semibold leading-snug">{node.title}</span>
          <span className="mt-1 block truncate text-xs text-muted-foreground">{node.sources.map((s) => s.name).join(" · ")}</span>
        </>
      ) : size === "medium" ? (
        <>
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{dateText}</span>
          <span className="mt-0.5 line-clamp-2 block font-serif text-[14px] leading-snug">{node.title}</span>
          <span className="mt-0.5 block text-[11px] text-muted-foreground">
            {node.sources.length} {node.sources.length === 1 ? "source" : "sources"}
          </span>
        </>
      ) : (
        <span className="flex items-start gap-2">
          <span aria-hidden="true" className={cn("mt-1 h-2.5 w-2.5 shrink-0 rotate-45", state === "lit" ? "bg-primary" : "bg-foreground")} />
          <span className="min-w-0">
            <span className="block text-[10px] font-bold tracking-wide text-muted-foreground">{dateText}</span>
            <span className="line-clamp-2 block text-[12px] font-semibold leading-tight">{node.title}</span>
          </span>
        </span>
      )}
    </button>
  );
}

/** Key for line styles and the turning point marker. */
export function MapKey() {
  const Line = ({ dash, width, opacity, arrow }: { dash?: string; width: number; opacity?: number; arrow?: boolean }) => (
    <svg width="34" height="10" aria-hidden="true" className="shrink-0">
      <line x1="1" y1="5" x2={arrow ? 27 : 33} y2="5" stroke="currentColor" strokeWidth={width} strokeDasharray={dash} opacity={opacity ?? 1} />
      {arrow ? <path d="M26 1 L33 5 L26 9 Z" fill="currentColor" /> : null}
    </svg>
  );
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Map key">
      <li className="flex items-center gap-1.5 text-foreground"><Line width={1.5} arrow /> Led to</li>
      <li className="flex items-center gap-1.5 text-foreground"><Line width={4} /> Same event</li>
      <li className="flex items-center gap-1.5 text-foreground"><Line width={1.5} dash="5 4" /> Same company or person</li>
      <li className="flex items-center gap-1.5 text-foreground"><Line width={1.5} dash="1 4" opacity={0.6} /> Same theme</li>
      <li className="flex items-center gap-1.5 text-foreground">
        <span aria-hidden="true" className="h-2.5 w-2.5 rotate-45 bg-foreground" /> Turning point
      </li>
    </ul>
  );
}
