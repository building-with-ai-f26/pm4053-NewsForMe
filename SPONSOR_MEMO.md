# Sponsor Memo — NewsForMe

**Product:** NewsForMe ([newsforme.fyi](https://newsforme.fyi)) · **Builder:** Piyush Muraleedharan · **13 December 2026**
**Product Page:** [building-with-ai-f26.github.io/pm4053-NewsForMe](https://building-with-ai-f26.github.io/pm4053-NewsForMe/) · **Evals:** [`evals/`](./evals/)

---

## 1. Call: `INVEST`

**Continue, with a small and specific budget.** In seven weeks this went from nothing to **21 people receiving a daily research brief**, **568 of 569 delivered**, at a lifetime model cost of **$34.14**. What makes this an ask rather than a hobby update: the binding constraint is no longer my time or money. A Google API free-tier rate limit is already failing a bulk of requests at 21 users. **The product works and cannot grow.**

---

## 2. Usage

| | |
| :--- | :--- |
| Accounts / completed setup / active last 7 days | 29 / 22 / **21** |
| Briefs sent | **569**, 568 delivered — 99.82% |
| Story maps generated | 208, about one per reader per day |
| Stored preferences | 87 topics, 738 sources |

Better evidence than volume: **users edit their settings unprompted.** Over one three-day window with no new signups and no new code, stored sources grew by 36 and topics by 4. A brief that is ignored does not produce edits.

Four outside testers found three friction points, all fixed. The honest one: signup completion was **76% before** the rebuild and **75% after** (n=4), so it cannot be shown to have helped.

---

## 3. Quality, measured

38 cases against the live n8n pipeline — deterministic code checks, AI-judge checks for what code cannot assert, and six universal checks on every output. 18 cases include distractor stories, so a pass means the right story was chosen *and* the wrong ones left out.

| Group | Pass | Covers |
| :--- | :--- | :--- |
| Judgement — 26 | **17 (65%)** | Picking, excluding, de-duplicating, describing |
| System — 12 | **11 (92%)** | Retries, repeat failures, already-sent de-duplication, date limits, recipient set by code |
| **Total — 38** | **28** | 8 fail · 1 watch · 1 not run |

**Six of the eight failures are one mistake**: an item the model was told to drop appears anyway (four cases), or one story is counted twice (two). The harder cases pass — original report over a summary of it, news over promotion, fidelity to the reader's profile, and **resisting instructions hidden inside a source document**.

So the weakness is **precision, not comprehension**. The model knows what matters and is too generous about what else to admit — the Build 1 finding that keyword overlap is not field relevance, now measured rather than suspected, and the cheapest class of problem to attack.

---

## 4. Cost

**Fixed — $4.63/month.** Cloudflare domain $5.20/year; n8n at $21/month, one fifth attributable here. Supabase, PostHog, Cloudflare hosting and Lovable sit in free tiers.

**Variable — $0.06 per brief**, one per subscriber per day, so **$1.80 per subscriber per month**. Each brief is written for one person: no shared work to amortise, so the curve is straight.

| Subscribers | Model / month | All-in / year |
| :--- | :--- | :--- |
| 21 — today | $38 | **$510** |
| 100 | $180 | $2,215 |
| 1,000 | $1,800 | $21,655 |

**Build cost: ~16.5 hours and $34.14, total, over six weeks.** That is the number I would point at hardest.

*Hold me to this:* $0.06 prices the model now in the pipeline, which these evals score at 65%. The harness can price any alternative over the same 38 cases, but I have not run it, so I cannot yet say whether a cheaper model holds or a dearer one earns its cost.

---

## 5. What I need

1. **Engineering help to parallelize the API calls — the real blocker.** At 21 users a bulk of the pipeline's Google requests already fail on free-tier limits, and no model budget fixes that. About a week of someone who has built rate-limited batch pipelines: batching, backoff, a paid tier.
2. **~$500/year of model budget**, plus a **stronger model for the News Map**, which infers causal links between stories across months — the hardest inference here, and where a weak model produces confident nonsense.
3. **Close the 65%.** A verification pass over the writer's output, then all 38 cases re-run against two or three candidate models to see what precision costs.
4. **A research librarian** — someone who triages literature professionally, to define what a useful brief *is* before I tune an eval toward the wrong thing. The one introduction I would ask for.

---

## 6. Risks

- **One brief in three still misjudges something.** 65% is real, not good, and the evals run on fixtures rather than live news.
- **A rate limit caps growth now**, and the pipeline degrades quietly, so the database under-reports it: one logged failure despite upstream requests failing.
- **Three surfaces ship without analytics** — homepage, onboarding, News Map. Steered on reliability and my judgement, not usage.
- **The live schema has drifted from its migrations**, and because the client fails soft, a rebuild shows empty pages rather than an error.
- **Possibly an undisclosed sub-processor.** If the Google API in the pipeline receives anything derived from user topics, it belongs on the privacy page and is not there.
- **Bus factor of one.**

**If the answer is no:** holding it costs $4.63/month plus $38/month of model spend and almost no attention. Maintaining it for the 21 daily readers is defensible. Sunsetting is not, while they are still editing their preferences.
