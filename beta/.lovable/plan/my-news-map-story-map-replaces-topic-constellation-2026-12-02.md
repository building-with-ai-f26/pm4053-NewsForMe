# My News Map: story map (replaces Topic constellation)

## What changes for readers
- The "My News Map" tab loses its lock and shows a real map of how today's stories connect to earlier news.
- Under the tabs: "Built from your brief on Dec 2" (from the map's date).
- Time runs left to right in four columns: "A year+ ago", "Earlier", "This week", "Today". Older columns are narrower and dimmer; Today gets the most room.
- Rows are storylines; storylines with a story from today come first. Cards sharing a spot stack.
- Card sizes: Today = large (topic chip, serif title, source names); This week / Earlier = medium (date, title, source count); Turning points = small with a diamond and a date like "MAR 2026".
- Lines between cards, each labelled: led to = solid with arrow (older to newer), same event = thick solid, same entity = dashed, same theme = dotted and lighter. A key row above the map explains them and the turning point marker.
- First Today card is selected on load; its lines and linked cards light up orange, everything else fades.
- Side panel (about 340px) for a story, a turning point, or a line label, with the sections listed in the brief (Quick summary, Why it matters, How it connects, Sources / Why it's on your map, Led to, Original coverage / Why these connect, both stories, evidence). Items inside are clickable.
- Topic filter chips (All plus the reader's topics) and a "Show turning points" switch.
- Map tab widens the page to max-w-6xl; news tab stays max-w-2xl.
- Phones (under 768px): no canvas; each storyline is a vertical list, newest first, with small connector rows ("led to", "Stripe") between cards. Tapping opens the panel as a bottom sheet.
- States: loading skeleton; empty "Your map builds after your next brief. Check back tomorrow."

## Look
- The brief says "dark theme", but the site today is white with near-black text and orange accents (Substack style). The map will use the existing tokens exactly, so it matches the current light site, with orange as accent, serif for story text and sans for labels.

## Data (you run this in Supabase SQL Editor)
- Your migration as written, plus the grants it needs or the app can't read the table:
  - `grant select on public.story_maps to authenticated;`
  - `grant all on public.story_maps to service_role;`
  - `grant all on public.story_context to service_role;`
- n8n will write these tables; building the n8n step that produces maps is a separate task.

## Technical details
- `src/lib/story-map.ts`: zod schema for MAP CONTRACT v1 (length caps, enums, max counts, led_to direction, every non-highlight node linked, turning points need a source url); pure functions: `columnForDate`, `layoutMap` (storyline order, column x-widths, row y, stacking), `filterMap` (topic + turning-point toggle, drops orphaned links), `neighbours` (highlight set for a selection).
- `src/lib/story-map.test.ts`: tests for the column rule (0 / 1-7 / 8-365 / >365), schema rejecting bad maps, storyline ordering, stacking, filtering.
- `src/lib/sample-story-map.ts`: valid sample map, used only when `import.meta.env.DEV` and no data.
- `fetchLatestStoryMap(userId)` in `src/lib/api.ts`: newest row with status 'ready', parsed with zod; invalid = empty.
- `src/components/news-map/`: `news-map.tsx` (states, filters, panel), `map-canvas.tsx` (@xyflow/react, custom node and edge types, fitView, pan/zoom, lazy-loaded in the browser only), `map-mobile.tsx`, `map-panel.tsx`. Nodes are buttons with aria-labels; keyboard focus works.
- `home-tabs.tsx`: remove lock, swap content, width depends on tab.
- Update AGENTS.md with the map rules. Work on a branch and open a PR.
