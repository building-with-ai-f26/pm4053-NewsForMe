import { ExternalLink } from "lucide-react";
import { LINK_TYPE_LABELS, monthYear, shortDate, type MapNode, type StoryMap } from "@/lib/story-map";

export type Selection = { kind: "node" | "link"; id: string } | null;

const H = ({ children }: { children: React.ReactNode }) => (
  <h4 className="mt-5 text-xs font-bold uppercase tracking-wide text-link">{children}</h4>
);

function NodeButton({ node, onSelect }: { node: MapNode; onSelect: (s: Selection) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect({ kind: "node", id: node.id })}
      className="mt-1 block w-full rounded-md border border-border px-3 py-2 text-left font-serif text-[15px] leading-snug hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="block font-sans text-xs text-muted-foreground">
        {node.kind === "turning_point" ? monthYear(node.date) : shortDate(node.date)}
      </span>
      {node.title}
    </button>
  );
}

/** Details for the selected story, turning point or link. */
export function MapPanel({ map, selection, onSelect }: { map: StoryMap; selection: Selection; onSelect: (s: Selection) => void }) {
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  if (!selection) return <p className="text-sm text-muted-foreground">Pick a story to see how it connects.</p>;

  if (selection.kind === "link") {
    const link = map.links.find((l) => l.id === selection.id);
    if (!link) return null;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    return (
      <div>
        <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {LINK_TYPE_LABELS[link.type]} · {link.label}
        </div>
        <H>Why these connect</H>
        <p className="mt-1 font-serif text-[16px] leading-relaxed">{link.reason || "These stories share a thread."}</p>
        <H>Stories</H>
        {a ? <NodeButton node={a} onSelect={onSelect} /> : null}
        {b ? <NodeButton node={b} onSelect={onSelect} /> : null}
        {link.evidence.length ? (
          <>
            <H>Evidence</H>
            <ul className="mt-1 space-y-1">
              {link.evidence.map((e) => (
                <li key={e.url + e.name}>
                  <a href={e.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-link hover:underline">
                    {e.name} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    );
  }

  const node = byId.get(selection.id);
  if (!node) return null;
  const links = map.links.filter((l) => l.from === node.id || l.to === node.id);
  const tp = node.kind === "turning_point";
  const led = tp ? links.filter((l) => l.from === node.id && l.type === "led_to") : [];
  const sourceList = (
    <ul className="mt-1 space-y-2">
      {node.sources.map((s) => (
        <li key={s.url + s.name}>
          <a href={s.url} target="_blank" rel="noreferrer" className="group block text-sm">
            <span className="inline-flex items-center gap-1 font-semibold text-link group-hover:underline">
              {s.name} <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </span>
            {s.title ? <span className="block font-serif text-foreground/85">{s.title}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {tp ? `Turning point · ${monthYear(node.date)}` : `${node.topic ?? "Story"} · ${shortDate(node.date)}`}
      </div>
      <h3 className="mt-1 font-serif text-xl leading-snug">{node.title}</h3>
      {tp ? (
        <>
          <H>Why it's on your map</H>
          <p className="mt-1 font-serif text-[16px] leading-relaxed">{node.why_it_matters || node.summary}</p>
          {led.length ? (
            <>
              <H>Led to</H>
              {led.map((l) => {
                const other = byId.get(l.to);
                return other ? <NodeButton key={l.id} node={other} onSelect={onSelect} /> : null;
              })}
            </>
          ) : null}
          <H>Original coverage</H>
          {sourceList}
        </>
      ) : (
        <>
          {node.summary ? (
            <>
              <H>Quick summary</H>
              <p className="mt-1 font-serif text-[16px] leading-relaxed">{node.summary}</p>
            </>
          ) : null}
          {node.why_it_matters ? (
            <>
              <H>Why it matters</H>
              <p className="mt-1 font-serif text-[16px] leading-relaxed">{node.why_it_matters}</p>
            </>
          ) : null}
          {links.length ? (
            <>
              <H>How it connects</H>
              {links.map((l) => {
                const other = byId.get(l.from === node.id ? l.to : l.from);
                if (!other) return null;
                return (
                  <div key={l.id} className="mt-2">
                    <button type="button" onClick={() => onSelect({ kind: "link", id: l.id })} className="text-xs font-semibold text-muted-foreground hover:text-foreground">
                      {l.label}
                    </button>
                    <NodeButton node={other} onSelect={onSelect} />
                  </div>
                );
              })}
            </>
          ) : null}
          {node.sources.length ? (
            <>
              <H>Sources</H>
              {sourceList}
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
