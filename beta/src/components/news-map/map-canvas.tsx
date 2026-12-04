import { useMemo, useState } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  getBezierPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { COLUMN_LABELS, layoutMap, neighbours, type LinkType, type MapNode, type StoryMap } from "@/lib/story-map";
import { cn } from "@/lib/utils";
import { MapCard } from "./map-card";
import type { Selection } from "./map-panel";

type CardData = { node: MapNode; state: "lit" | "dim" | "normal"; selected: boolean; onSelect: (s: Selection) => void };
type LabelData = { title: string; width: number; dim: number };
type MoreData = { width: number; hidden: number; onToggle: () => void };
type LinkData = { type: LinkType; label: string; state: "lit" | "dim" | "normal"; onSelect: (s: Selection) => void };

function CardNode({ data }: NodeProps<Node<CardData>>) {
  return (
    <>
      <Handle type="target" position={Position.Left} className="!opacity-0" isConnectable={false} />
      <MapCard node={data.node} state={data.state} selected={data.selected} onClick={() => data.onSelect({ kind: "node", id: data.node.id })} />
      <Handle type="source" position={Position.Right} className="!opacity-0" isConnectable={false} />
    </>
  );
}

function ColumnHeader({ data }: NodeProps<Node<LabelData>>) {
  return (
    <div style={{ width: data.width, opacity: data.dim }} className="text-center text-xs font-bold uppercase tracking-wider text-foreground">
      {data.title}
    </div>
  );
}

function RowLabel({ data }: NodeProps<Node<LabelData>>) {
  return <div style={{ width: data.width }} className="border-b border-border pb-1 font-serif text-sm font-semibold text-foreground">{data.title}</div>;
}

const STYLE: Record<LinkType, { strokeWidth: number; strokeDasharray?: string; opacity?: number }> = {
  led_to: { strokeWidth: 1.75 },
  same_event: { strokeWidth: 4.5 },
  same_entity: { strokeWidth: 1.75, strokeDasharray: "6 5" },
  same_theme: { strokeWidth: 1.75, strokeDasharray: "1.5 5", opacity: 0.6 },
};

function LinkEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, data }: EdgeProps<Edge<LinkData>>) {
  const [path, lx, ly] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  if (!data) return null;
  const s = STYLE[data.type];
  const lit = data.state === "lit";
  const color = lit ? "var(--primary)" : "var(--muted-foreground)";
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        {...(markerEnd ? { markerEnd } : {})}
        style={{ stroke: color, strokeWidth: s.strokeWidth, strokeDasharray: s.strokeDasharray, opacity: data.state === "dim" ? 0.18 : (s.opacity ?? 1) }}
      />
      <EdgeLabelRenderer>
        <button
          type="button"
          aria-label={`Connection: ${data.label}`}
          onClick={() => data.onSelect({ kind: "link", id })}
          style={{ transform: `translate(-50%, -50%) translate(${lx}px, ${ly}px)`, pointerEvents: "all" }}
          className={cn(
            "nodrag nopan absolute rounded-full border bg-card px-2 py-0.5 text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-primary",
            lit ? "border-primary text-link" : "border-border text-muted-foreground",
            data.state === "dim" && "opacity-30",
          )}
        >
          {data.label}
        </button>
      </EdgeLabelRenderer>
    </>
  );
}

function MoreChip({ data }: NodeProps<Node<MoreData>>) {
  return (
    <button
      type="button"
      onClick={data.onToggle}
      style={{ width: data.width, pointerEvents: "all" }}
      className="nodrag nopan rounded-full border border-border bg-card py-1 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-link focus-visible:outline-2 focus-visible:outline-primary"
    >
      {data.hidden > 0 ? `+${data.hidden} more` : "Show fewer"}
    </button>
  );
}

const nodeTypes = { more: MoreChip, card: CardNode, column: ColumnHeader, row: RowLabel };
const edgeTypes = { link: LinkEdge };
const COLUMN_DIM: Record<string, number> = { year_plus: 0.5, earlier: 0.65, this_week: 0.85, today: 1 };

/** Desktop map. Positions come from layoutMap, never a force layout. Browser only. */
export default function MapCanvas({ map, selection, onSelect }: { map: StoryMap; selection: Selection; onSelect: (s: Selection) => void }) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const toggle = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const layout = useMemo(() => layoutMap(map, expanded), [map, expanded]);
  const shown = new Set(layout.nodes.map((p) => p.node.id));
  const byId = useMemo(() => new Map(map.nodes.map((n) => [n.id, n])), [map]);
  const lit = neighbours(map, selection?.id ?? null);
  const any = lit.nodes.size > 0;
  const nodeState = (id: string) => (!any ? "normal" : lit.nodes.has(id) ? "lit" : "dim");

  const nodes: Node[] = [
    ...layout.columns.map((c) => ({
      id: `col-${c.column}`,
      type: "column",
      position: { x: c.x, y: -44 },
      data: { title: COLUMN_LABELS[c.column], width: c.width, dim: COLUMN_DIM[c.column] ?? 1 },
      selectable: false,
      draggable: false,
    })),
    ...layout.rows.map((r) => ({
      id: `row-${r.id}`,
      type: "row",
      position: { x: 0, y: r.y - 24 },
      data: { title: r.title, width: layout.width, dim: 1 },
      selectable: false,
      draggable: false,
    })),
    ...layout.nodes.map((p) => ({
      id: p.node.id,
      type: "card",
      position: { x: p.x, y: p.y },
      width: p.width,
      height: p.height,
      style: { width: p.width, height: p.height, pointerEvents: "all" as const, opacity: p.size === "large" ? 1 : COLUMN_DIM[p.node.column] === 1 ? 1 : 0.6 + (COLUMN_DIM[p.node.column] ?? 1) * 0.4 },
      data: { node: p.node, state: nodeState(p.node.id), selected: selection?.kind === "node" && selection.id === p.node.id, onSelect },
      draggable: false,
      selectable: false,
    })),
    ...layout.more.map((m) => ({
      id: `more-${m.key}`,
      type: "more",
      position: { x: m.x, y: m.y },
      data: { width: m.width, hidden: m.hidden, onToggle: () => toggle(m.key) },
      draggable: false,
      selectable: false,
    })),
  ];

  const edges: Edge[] = map.links.filter((l) => shown.has(l.from) && shown.has(l.to)).map((l) => {
    const a = byId.get(l.from);
    const b = byId.get(l.to);
    // Draw left to right: older node is the source.
    const flip = a && b && a.date > b.date;
    const state = !any ? "normal" : lit.links.has(l.id) ? "lit" : "dim";
    return {
      id: l.id,
      source: flip ? l.to : l.from,
      target: flip ? l.from : l.to,
      type: "link",
      data: { type: l.type, label: l.label, state, onSelect },
      ...(l.type === "led_to"
        ? { markerEnd: { type: MarkerType.ArrowClosed, color: state === "lit" ? "var(--primary)" : "var(--muted-foreground)", width: 18, height: 18 } }
        : {}),
      selectable: false,
    };
  });

  return (
    <div style={{ height: 600 }} className="w-full overflow-hidden rounded-xl border border-border bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.04 }}
        minZoom={0.3}
        maxZoom={1.75}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
      />
    </div>
  );
}
