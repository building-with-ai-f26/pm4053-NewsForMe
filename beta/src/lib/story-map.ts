import { z } from "zod";

/** MAP CONTRACT v1, stored in story_maps.map_json by n8n. */
export const COLUMNS = ["year_plus", "earlier", "this_week", "today"] as const;
export type Column = (typeof COLUMNS)[number];
export const COLUMN_LABELS: Record<Column, string> = {
  year_plus: "A year+ ago",
  earlier: "Earlier",
  this_week: "This week",
  today: "Today",
};
export const LINK_TYPES = ["led_to", "same_event", "same_entity", "same_theme"] as const;
export type LinkType = (typeof LINK_TYPES)[number];
export const LINK_TYPE_LABELS: Record<LinkType, string> = {
  led_to: "Led to",
  same_event: "Same event",
  same_entity: "Same company or person",
  same_theme: "Same theme",
};

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const httpUrl = z.string().url().refine((u) => /^https?:\/\//i.test(u), "http(s) only");

const sourceSchema = z.object({ name: z.string().min(1).max(80), title: z.string().max(200).nullish().transform((t) => t ?? ""), url: httpUrl });
const nodeSchema = z.object({
  id: z.string().min(1).max(40),
  kind: z.enum(["story", "turning_point"]),
  storyline_id: z.string().min(1),
  date: isoDate,
  column: z.enum(COLUMNS),
  title: z.string().min(1).max(90),
  topic: z.string().max(80).nullable(),
  summary: z.string().max(600).default(""),
  why_it_matters: z.string().max(500).default(""),
  is_highlight: z.boolean(),
  sources: z.array(sourceSchema),
});
const linkSchema = z.object({
  id: z.string().min(1).max(40),
  from: z.string().min(1),
  to: z.string().min(1),
  type: z.enum(LINK_TYPES),
  label: z.string().min(1).max(24),
  reason: z.string().max(400).default(""),
  evidence: z.array(z.object({ name: z.string().min(1).max(80), url: httpUrl })).default([]),
});

export const storyMapSchema = z
  .object({
    version: z.literal(1),
    map_date: isoDate,
    storylines: z.array(z.object({ id: z.string().min(1), title: z.string().min(1).max(40) })).min(1),
    nodes: z.array(nodeSchema).min(1),
    links: z.array(linkSchema),
  })
  .superRefine((m, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    const lines = new Set(m.storylines.map((s) => s.id));
    const byId = new Map(m.nodes.map((n) => [n.id, n]));
    if (byId.size !== m.nodes.length) fail("duplicate node id");
    const linked = new Set<string>();
    for (const l of m.links) {
      const a = byId.get(l.from);
      const b = byId.get(l.to);
      if (!a || !b) { fail(`link ${l.id} points at a missing node`); continue; }
      if (l.type === "led_to" && a.date > b.date) fail(`led_to ${l.id} must point older to newer`);
      linked.add(a.id).add(b.id);
    }
    for (const n of m.nodes) {
      if (!lines.has(n.storyline_id)) fail(`node ${n.id} has unknown storyline`);
      if (columnForDate(n.date, m.map_date) !== n.column) fail(`node ${n.id} is in the wrong column`);
      if (n.is_highlight && n.column !== "today") fail(`highlight ${n.id} must be today`);
      if (!n.is_highlight && !linked.has(n.id)) fail(`node ${n.id} has no link`);
      if (n.kind === "turning_point" && n.sources.length === 0) fail(`turning point ${n.id} needs a source`);
    }
  });

export type StoryMap = z.infer<typeof storyMapSchema>;
export type MapNode = z.infer<typeof nodeSchema>;
export type MapLink = z.infer<typeof linkSchema>;

/** Parse stored map_json; null when it does not follow the contract. */
export function parseStoryMap(raw: unknown): StoryMap | null {
  const r = storyMapSchema.safeParse(raw);
  return r.success ? r.data : null;
}

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round(Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1) / 86_400_000);
}

/** Column by days before map_date: 0 today, 1-7 this week, 8-365 earlier, over 365 a year+. */
export function columnForDate(date: string, mapDate: string): Column {
  const days = dayNumber(mapDate) - dayNumber(date);
  if (days <= 0) return "today";
  if (days <= 7) return "this_week";
  if (days <= 365) return "earlier";
  return "year_plus";
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
/** "MAR 2026" */
export function monthYear(iso: string): string {
  const [y, m] = iso.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y ?? ""}`.trim();
}
/** "Dec 2" */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-");
  const name = MONTHS[Number(m) - 1] ?? "";
  return `${name.charAt(0)}${name.slice(1).toLowerCase()} ${Number(d)}`;
}

/** Hide turning points or other topics. Turning points stay with the stories they link to. Links lose their ends are dropped. */
export function filterMap(map: StoryMap, opts: { topic: string | null; showTurningPoints: boolean }): StoryMap {
  let keep = map.nodes.filter((n) => opts.showTurningPoints || n.kind !== "turning_point");
  if (opts.topic) {
    const direct = new Set(keep.filter((n) => n.kind === "story" && n.topic === opts.topic).map((n) => n.id));
    const withNeighbours = new Set(direct);
    for (const l of map.links) {
      if (direct.has(l.from)) withNeighbours.add(l.to);
      if (direct.has(l.to)) withNeighbours.add(l.from);
    }
    keep = keep.filter((n) => withNeighbours.has(n.id));
  }
  const ids = new Set(keep.map((n) => n.id));
  const links = map.links.filter((l) => ids.has(l.from) && ids.has(l.to));
  const lines = new Set(keep.map((n) => n.storyline_id));
  return { ...map, nodes: keep, links, storylines: map.storylines.filter((s) => lines.has(s.id)) };
}

/** Storylines with a today story first, then by their newest story; original order breaks ties. */
export function orderStorylines(map: StoryMap): StoryMap["storylines"] {
  const newest = (id: string) =>
    map.nodes.filter((n) => n.storyline_id === id).reduce((a, n) => (n.date > a ? n.date : a), "");
  const hasToday = (id: string) => map.nodes.some((n) => n.storyline_id === id && n.column === "today");
  return map.storylines
    .map((s, i) => ({ s, i }))
    .sort((a, b) => {
      const t = Number(hasToday(b.s.id)) - Number(hasToday(a.s.id));
      if (t) return t;
      const d = newest(b.s.id).localeCompare(newest(a.s.id));
      return d || a.i - b.i;
    })
    .map((x) => x.s);
}

export type CardSize = "large" | "medium" | "small";
export function cardSize(n: MapNode): CardSize {
  if (n.kind === "turning_point") return "small";
  return n.column === "today" ? "large" : "medium";
}
export const CARD_HEIGHT: Record<CardSize, number> = { large: 150, medium: 96, small: 64 };
export const COLUMN_WIDTH: Record<Column, number> = { year_plus: 130, earlier: 180, this_week: 220, today: 300 };
export const COLUMN_GAP = 40;
const STACK_GAP = 14;
const ROW_GAP = 56;
/** Space above each row for its storyline title. */
export const ROW_TITLE = 24;
const CARD_PAD = 10;
/** Cards shown per cell before a "+N more" chip. */
export const MAX_STACK = 3;
export const MORE_CHIP_HEIGHT = 28;
export const cellKey = (storylineId: string, column: Column) => `${storylineId}:${column}`;

export type PlacedNode = { node: MapNode; x: number; y: number; width: number; height: number; size: CardSize };
export type Layout = {
  nodes: PlacedNode[];
  columns: { column: Column; x: number; width: number }[];
  rows: { id: string; title: string; y: number; height: number }[];
  /** Chips for cells with more than MAX_STACK cards; hidden is 0 when expanded. */
  more: { key: string; x: number; y: number; width: number; hidden: number }[];
  width: number;
  height: number;
};

/** Place every node by its column and storyline. Nodes sharing a cell stack, newest on top; over MAX_STACK collapse unless the cell key is in expanded. */
export function layoutMap(map: StoryMap, expanded: ReadonlySet<string> = new Set()): Layout {
  let x = 0;
  const columns = COLUMNS.map((column) => {
    const c = { column, x, width: COLUMN_WIDTH[column] };
    x += COLUMN_WIDTH[column] + COLUMN_GAP;
    return c;
  });
  const colX = new Map(columns.map((c) => [c.column, c]));
  const placed: PlacedNode[] = [];
  const rows: Layout["rows"] = [];
  const more: Layout["more"] = [];
  let y = 0;
  for (const line of orderStorylines(map)) {
    y += ROW_TITLE;
    let rowHeight = 0;
    for (const col of columns) {
      const cell = map.nodes
        .filter((n) => n.storyline_id === line.id && n.column === col.column)
        .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
      let cy = 0;
      const key = cellKey(line.id, col.column);
      const open = expanded.has(key);
      const shown = open ? cell : cell.slice(0, MAX_STACK);
      for (const node of shown) {
        const size = cardSize(node);
        const height = CARD_HEIGHT[size];
        const c = colX.get(col.column)!;
        placed.push({ node, x: c.x + CARD_PAD, y: y + cy, width: c.width - CARD_PAD * 2, height, size });
        cy += height + STACK_GAP;
      }
      if (cell.length > MAX_STACK) {
        const c = colX.get(col.column)!;
        more.push({ key, x: c.x + CARD_PAD, y: y + cy, width: c.width - CARD_PAD * 2, hidden: open ? 0 : cell.length - MAX_STACK });
        cy += MORE_CHIP_HEIGHT + STACK_GAP;
      }
      rowHeight = Math.max(rowHeight, cy - STACK_GAP);
    }
    rowHeight = Math.max(rowHeight, CARD_HEIGHT.small);
    rows.push({ id: line.id, title: line.title, y, height: rowHeight });
    y += rowHeight + ROW_GAP;
  }
  return { nodes: placed, columns, rows, more, width: x - COLUMN_GAP, height: Math.max(0, y - ROW_GAP) };
}

/** The selected node plus every node and link touching it. */
export function neighbours(map: StoryMap, selectedId: string | null): { nodes: Set<string>; links: Set<string> } {
  const nodes = new Set<string>();
  const links = new Set<string>();
  if (!selectedId) return { nodes, links };
  const asLink = map.links.find((l) => l.id === selectedId);
  if (asLink) return { nodes: new Set([asLink.from, asLink.to]), links: new Set([asLink.id]) };
  nodes.add(selectedId);
  for (const l of map.links) {
    if (l.from === selectedId || l.to === selectedId) {
      links.add(l.id);
      nodes.add(l.from).add(l.to);
    }
  }
  return { nodes, links };
}

/** First today card: a highlight if there is one. */
export function defaultSelection(map: StoryMap): string | null {
  const today = map.nodes.filter((n) => n.column === "today");
  return (today.find((n) => n.is_highlight) ?? today[0] ?? map.nodes[0])?.id ?? null;
}

/** Storylines as newest-first lists for phones, with the link label that joins each card to the next. */
export function mobileStorylines(map: StoryMap) {
  return orderStorylines(map).map((line) => {
    const items = map.nodes
      .filter((n) => n.storyline_id === line.id)
      .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
    const joins = items.slice(1).map((older, i) => {
      const newer = items[i]!;
      const l = map.links.find(
        (k) => (k.from === older.id && k.to === newer.id) || (k.from === newer.id && k.to === older.id),
      );
      return l ? l.label : null;
    });
    return { line, items, joins };
  });
}
