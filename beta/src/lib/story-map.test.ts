import { describe, expect, it } from "vitest";
import { SAMPLE_STORY_MAP } from "./sample-story-map";
import { columnForDate, filterMap, layoutMap, neighbours, orderStorylines, parseStoryMap, type StoryMap } from "./story-map";

const clone = (): StoryMap => structuredClone(SAMPLE_STORY_MAP);

describe("columnForDate", () => {
  it("follows the day rules", () => {
    expect(columnForDate("2026-12-02", "2026-12-02")).toBe("today");
    expect(columnForDate("2026-12-01", "2026-12-02")).toBe("this_week");
    expect(columnForDate("2026-11-25", "2026-12-02")).toBe("this_week");
    expect(columnForDate("2026-11-24", "2026-12-02")).toBe("earlier");
    expect(columnForDate("2025-12-02", "2026-12-02")).toBe("earlier");
    expect(columnForDate("2025-12-01", "2026-12-02")).toBe("year_plus");
  });
});

describe("parseStoryMap", () => {
  it("accepts the sample", () => expect(parseStoryMap(SAMPLE_STORY_MAP)).not.toBeNull());
  it("rejects led_to pointing newer to older", () => {
    const m = clone();
    m.links[0] = { ...m.links[0]!, from: "n1", to: "n7" };
    expect(parseStoryMap(m)).toBeNull();
  });
  it("rejects an unlinked non-highlight node", () => {
    const m = clone();
    m.links = m.links.filter((l) => l.id !== "l5");
    expect(parseStoryMap(m)).toBeNull();
  });
  it("rejects a turning point without sources", () => {
    const m = clone();
    m.nodes[6] = { ...m.nodes[6]!, sources: [] };
    expect(parseStoryMap(m)).toBeNull();
  });
  it("has no count limits", () => {
    const m = clone();
    m.nodes.push({ ...m.nodes[0]!, id: "x1" }, { ...m.nodes[0]!, id: "x2" });
    expect(parseStoryMap(m)).not.toBeNull();
  });
  it("accepts a source with an empty or missing title", () => {
    const m = clone() as any;
    m.nodes[0].sources = [{ name: "AP", url: "https://apnews.com/" }];
    expect(parseStoryMap(m)?.nodes[0]?.sources[0]?.title).toBe("");
  });
  it("rejects a node in the wrong column", () => {
    const m = clone();
    m.nodes[3] = { ...m.nodes[3]!, column: "earlier" };
    expect(parseStoryMap(m)).toBeNull();
  });
  it("rejects junk", () => expect(parseStoryMap({ version: 2 })).toBeNull());
});

describe("orderStorylines", () => {
  it("puts storylines with a today story first", () => {
    const m = clone();
    m.storylines.unshift({ id: "old", title: "Old line" });
    m.nodes.push({ ...m.nodes[6]!, id: "n10", storyline_id: "old" });
    m.links.push({ ...m.links[0]!, id: "l9", from: "n10", to: "n1" });
    expect(orderStorylines(m).at(-1)?.id).toBe("old");
  });
});

describe("layoutMap", () => {
  it("stacks nodes sharing a cell without overlap", () => {
    const m = clone();
    m.nodes.push({ ...m.nodes[3]!, id: "n11", date: "2026-11-27" });
    const placed = layoutMap(m).nodes.filter((p) => p.node.storyline_id === "sl1" && p.node.column === "this_week");
    expect(placed).toHaveLength(2);
    expect(placed[0]!.node.id).toBe("n4");
    expect(placed[1]!.y).toBeGreaterThanOrEqual(placed[0]!.y + placed[0]!.height);
  });
  it("shows the 3 newest in a crowded cell and a +N more chip", () => {
    const m = clone();
    const cell = (l: ReturnType<typeof layoutMap>) => l.nodes.filter((p) => p.node.storyline_id === "sl2" && p.node.column === "earlier");
    const closed = layoutMap(m);
    expect(cell(closed).map((p) => p.node.id)).toEqual(["n11", "n12", "n13"]);
    expect(closed.more).toEqual([expect.objectContaining({ key: "sl2:earlier", hidden: 1 })]);
    const open = layoutMap(m, new Set(["sl2:earlier"]));
    expect(cell(open)).toHaveLength(4);
    expect(open.more[0]?.hidden).toBe(0);
  });
  it("gives today the widest column and puts it on the right", () => {
    const cols = layoutMap(clone()).columns;
    expect(cols.at(-1)?.column).toBe("today");
    expect(Math.max(...cols.map((c) => c.width))).toBe(cols.at(-1)?.width);
  });
});

describe("filterMap", () => {
  it("hides turning points and their links", () => {
    const m = filterMap(clone(), { topic: null, showTurningPoints: false });
    expect(m.nodes.some((n) => n.kind === "turning_point")).toBe(false);
    expect(m.links.some((l) => l.from === "n7")).toBe(false);
  });
  it("keeps a topic's stories and what links to them", () => {
    const m = filterMap(clone(), { topic: "Visa Immigration Updates", showTurningPoints: true });
    expect(m.nodes.map((n) => n.id).sort()).toEqual(["n3", "n6"]);
    expect(m.storylines.map((s) => s.id)).toEqual(["sl3"]);
  });
});

describe("neighbours", () => {
  it("lights up linked nodes", () => {
    const r = neighbours(clone(), "n1");
    expect([...r.nodes].sort()).toEqual(["n1", "n4", "n7"]);
    expect([...r.links].sort()).toEqual(["l1", "l2"]);
  });
});
