import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { fetchLatestStoryMap } from "@/lib/api";
import { SAMPLE_STORY_MAP } from "@/lib/sample-story-map";
import { defaultSelection, filterMap, shortDate, type StoryMap } from "@/lib/story-map";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { MapKey } from "./map-card";
import { MapMobile } from "./map-mobile";
import { MapPanel, type Selection } from "./map-panel";

const MapCanvas = lazy(() => import("./map-canvas"));

function MapSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading your map">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-[480px] w-full rounded-xl" />
    </div>
  );
}

/** My News Map: storylines over time, built by n8n into story_maps. */
export function NewsMap({ userId }: { userId: string }) {
  const [data, setData] = useState<{ map: StoryMap | null; topics: string[] } | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [showTurningPoints, setShowTurningPoints] = useState(true);
  const [selection, setSelection] = useState<Selection>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    let cancelled = false;
    fetchLatestStoryMap(userId).then((r) => {
      if (cancelled) return;
      const map = r.map ?? (import.meta.env.DEV ? SAMPLE_STORY_MAP : null);
      const topics = r.topics.length ? r.topics : map === SAMPLE_STORY_MAP ? [...new Set(map.nodes.map((n) => n.topic).filter((t): t is string => !!t))] : [];
      setData({ map, topics });
      if (map) {
        const first = defaultSelection(map);
        setSelection(first ? { kind: "node", id: first } : null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const shown = useMemo(
    () => (data?.map ? filterMap(data.map, { topic, showTurningPoints }) : null),
    [data, topic, showTurningPoints],
  );

  const select = (s: Selection) => {
    setSelection(s);
    if (isMobile) setSheetOpen(true);
  };

  if (!data) return <div className="mt-6"><MapSkeleton /></div>;
  if (!data.map || !shown) {
    return (
      <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-border bg-card p-10 text-center shadow-card">
        <h3 className="text-2xl">My News Map</h3>
        <p className="mx-auto mt-2 max-w-sm text-muted-foreground">Your map builds after your next brief. Check back tomorrow.</p>
      </div>
    );
  }

  // Keep the selection valid after filtering.
  const visible = selection && (shown.nodes.some((n) => n.id === selection.id) || shown.links.some((l) => l.id === selection.id)) ? selection : null;

  return (
    <div className="mt-4">
      <p className="text-center text-sm text-muted-foreground">Built from your brief on {shortDate(data.map.map_date)}</p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {[null, ...data.topics].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-semibold transition-colors",
                topic === t ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {t ?? "All"}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <Switch checked={showTurningPoints} onCheckedChange={setShowTurningPoints} />
          Show turning points
        </label>
      </div>

      {!isMobile ? (
        <div className="mt-4">
          <MapKey />
        </div>
      ) : null}

      {shown.nodes.length === 0 ? (
        <p className="mt-8 text-center text-muted-foreground">No stories for this topic on your map yet.</p>
      ) : isMobile ? (
        <div className="mt-6">
          <MapMobile map={shown} onSelect={select} />
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto">
              <SheetTitle className="sr-only">Story details</SheetTitle>
              <div className="pt-2">
                <MapPanel map={data.map} selection={selection} onSelect={setSelection} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_340px] gap-5">
          <ClientOnly fallback={<MapSkeleton />}>
            <Suspense fallback={<MapSkeleton />}>
              <MapCanvas map={shown} selection={visible} onSelect={setSelection} />
            </Suspense>
          </ClientOnly>
          <aside aria-label="Story details" className="h-[600px] overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-card">
            <MapPanel map={data.map} selection={visible} onSelect={setSelection} />
          </aside>
        </div>
      )}
    </div>
  );
}
