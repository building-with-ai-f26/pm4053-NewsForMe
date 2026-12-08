import { useEffect, useState } from "react";
import { NewsMap } from "@/components/news-map/news-map";
import { isDemoEmail } from "@/lib/demo";
import { parseAbout, FIELDS } from "@/lib/persona";
import { fetchLatestBriefing, type LatestBriefing } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type Tab = "news" | "map";

/** Signed-in homepage: today's top stories from the latest brief, plus My News Map. */
export function HomeTabs() {
  const [tab, setTab] = useState<Tab>("news");
  const [briefing, setBriefing] = useState<LatestBriefing | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [demoBio, setDemoBio] = useState<DemoBio | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (!user || cancelled) return;
      setUserId(user.id);
      if (isDemoEmail(user.email)) {
        const { data: p } = await supabase.from("profiles").select("full_name,role,about").eq("id", user.id).maybeSingle();
        if (cancelled) return;
        setDemoBio({ name: String(p?.full_name ?? "PhD scholar"), role: String(p?.role ?? ""), about: String(p?.about ?? "") });
      }
      const latest = await fetchLatestBriefing(user.id);
      if (cancelled) return;
      setBriefing(latest);
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const demo = demoBio !== null;
  const activeTab: Tab = demo ? "news" : tab;
  return (
    <div
      className={cn(
        activeTab === "map"
          ? "relative left-1/2 w-[min(72rem,calc(100vw-2.5rem))] -translate-x-1/2"
          : "mx-auto w-full max-w-2xl",
      )}
    >
      {demoBio ? <BioCard bio={demoBio} /> : null}
      {demo ? (
        <h2 className="mt-8 text-center text-2xl">Today's top news</h2>
      ) : (
      <div className="flex justify-center gap-2" role="tablist" aria-label="Your news">
        <TabButton active={tab === "news"} onClick={() => setTab("news")}>
          Today's top news
        </TabButton>
        <TabButton active={tab === "map"} onClick={() => setTab("map")}>
          My News Map
        </TabButton>
      </div>
      )}

      {activeTab === "news" ? (
        <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-border bg-card p-6 shadow-card sm:p-8">
          {!loaded ? (
            <p className="text-sm text-muted-foreground">Loading your stories...</p>
          ) : briefing && briefing.stories.length > 0 ? (
            <>
              <div className="text-sm text-muted-foreground">
                From your latest brief{briefing.subject ? `: ${briefing.subject}` : ""}
              </div>
              <div className="mt-5 space-y-5 border-t border-border pt-5">
                {briefing.stories.map((s) => (
                  <article key={s.title}>
                    {s.topic ? (
                      <div className="text-xs font-bold uppercase tracking-wide text-link">{s.topic}</div>
                    ) : null}
                    <h4 className="mt-0.5 text-lg leading-snug">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-link">
                          {s.title}
                        </a>
                      ) : (
                        s.title
                      )}
                    </h4>
                    {s.summary ? (
                      <p className="mt-1 font-serif text-[17px] leading-relaxed text-foreground/85">{s.summary}</p>
                    ) : null}
                    {s.why_it_matters ? (
                      <p className="mt-2 font-serif text-[15px] leading-relaxed text-muted-foreground">
                        <span className="font-sans text-xs font-bold uppercase tracking-wide text-link">Why it matters: </span>
                        {s.why_it_matters}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center">
              <h3 className="text-2xl">Your first brief is on its way.</h3>
              <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
                Once it lands in your inbox, the stories worth your time will show up here too.
              </p>
            </div>
          )}
        </div>
      ) : userId ? (
        <NewsMap userId={userId} />
      ) : null}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
        active ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

type DemoBio = { name: string; role: string; about: string };

/** Bio for the demo account, read from its profile. Structured answers show as labeled lines. */
function BioCard({ bio }: { bio: DemoBio }) {
  const parsed = parseAbout(bio.about);
  const rows = parsed?.persona
    ? FIELDS[parsed.persona]
        .map((f) => {
          const v = parsed.fields[f.key];
          return { label: f.label, value: Array.isArray(v) ? v.join(", ") : (v ?? "") };
        })
        .filter((r) => r.value)
    : [];
  return (
    <section aria-label="Bio" className="rounded-xl border border-border bg-card p-6 shadow-card sm:p-8">
      <div className="text-xs font-bold uppercase tracking-wide text-link">Demo account</div>
      <h2 className="mt-1 text-2xl">{bio.name}</h2>
      {bio.role ? <p className="mt-1 text-muted-foreground">{bio.role}</p> : null}
      {rows.length ? (
        <dl className="mt-4 space-y-2 font-serif text-[16px]">
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="inline font-sans text-sm font-semibold">{r.label}: </dt>
              <dd className="inline">{r.value}</dd>
            </div>
          ))}
        </dl>
      ) : bio.about && !parsed ? (
        <p className="mt-4 font-serif text-[16px] leading-relaxed">{bio.about}</p>
      ) : null}
      {parsed?.extra ? <p className="mt-3 font-serif text-[16px] leading-relaxed">{parsed.extra}</p> : null}
    </section>
  );
}
