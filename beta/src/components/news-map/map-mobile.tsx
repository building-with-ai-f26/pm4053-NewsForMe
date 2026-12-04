import { mobileStorylines, type StoryMap } from "@/lib/story-map";
import { MapCard } from "./map-card";
import type { Selection } from "./map-panel";

/** Phone view: each storyline as a newest-first list with connector rows between cards. */
export function MapMobile({ map, onSelect }: { map: StoryMap; onSelect: (s: Selection) => void }) {
  return (
    <div className="space-y-8">
      {mobileStorylines(map).map(({ line, items, joins }) => (
        <section key={line.id} aria-label={line.title}>
          <h3 className="font-serif text-lg font-semibold">{line.title}</h3>
          <ol className="mt-3">
            {items.map((n, i) => (
              <li key={n.id}>
                {i > 0 ? (
                  <div className="flex items-center gap-2 py-1.5 pl-4 text-xs text-muted-foreground">
                    <span aria-hidden="true" className="h-4 border-l-2 border-border" />
                    {joins[i - 1] ?? ""}
                  </div>
                ) : null}
                <div className={n.kind === "turning_point" ? "" : n.column === "today" ? "" : "min-h-[84px]"}>
                  <MapCard node={n} state="normal" selected={false} onClick={() => onSelect({ kind: "node", id: n.id })} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
