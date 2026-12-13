# Sponsor Memo — NewsForMe

**Product:** NewsForMe ([newsforme.fyi](https://newsforme.fyi)) · **Builder:** Piyush Muraleedharan
**Date:** 13 December 2026 · **Product Page:** [building-with-ai-f26.github.io/pm4053-NewsForMe](https://building-with-ai-f26.github.io/pm4053-NewsForMe/)

---

## 1. Executive call: `INVEST`

**Continue, with a small, specific budget.** In seven weeks this went from nothing to **21 people receiving a daily research brief**, with **568 of 569 briefs delivered** and a lifetime model cost of **$34.14**. What makes this an ask rather than a hobby update is that the binding constraint is no longer my time or my money: a Google API free-tier rate limit is already failing a bulk of requests at 21 users. The product works and cannot grow.

I am not claiming the briefs are uniformly good. I have evals that say precisely where they are not.

---

## 2. Real usage

| | |
| :--- | :--- |
| Accounts / completed setup / active last 7 days | 29 / 22 / **21** |
| Briefs sent, all time | **569**, of which 568 delivered — 99.82% |
| Story maps generated | 208, about one per reader per day |
| Stored preferences | 87 topics, 738 sources |

Better evidence than volume: **users edit their settings unprompted.** Over one three-day window with no new signups and no new code, stored sources grew by 36 and topics by 4. A brief that is ignored does not produce edits.

Four outside testers found three friction points, all fixed: an open-text bio, no confirmation after signup, and signup being too long. The last fix is the honest one — completion was **76% before** and **75% after** (n=4), so it cannot be shown to have helped.

---

## 3. Quality, measured

A 38-case eval suite runs against the live n8n pipeline, mixing deterministic code checks with AI-judge checks, plus six universal checks on every output (exactly three stories, no repeats, links only from candidates, no em dashes, no sentence over 20 words, short dateless subject). Run of 8 December, published in [`evals/`](./evals/):

| Group | Pass | Covers |
| :--- | :--- | :--- |
| Judgement — 26 | **17 (65%)** | Picking, excluding, de-duplicating, describing |
| System — 12 | **11 (92%)** | Retries, repeat failures, already-sent de-duplication, date limits, recipient set by code |
| **Total — 38** | **28 pass · 8 fail · 1 watch · 1 not run** | |

**The failures have one shape.** Six of eight are the model keeping something it was told to drop, or saying it twice: an off-topic item that should have been absent (four), a story repeated across topics (two). One breaches a three-per-topic cap; one is a subject-line formatting miss whose judgement passed.

**The harder half passes** — original report over a summary of it, news over promotion, fidelity to the reader's profile, a light news day, and **resisting instructions hidden inside a source document**. System-side it recovers from failures, never lets the model pick the recipient, and checks links after the writer runs.

So the weakness is **precision, not comprehension**: it knows what matters and is too generous about what else to admit. That is the cheapest class of problem to attack — tighter constraints and a verification pass before a bigger model.

---

## 4. Cost of ownership

**Fixed — $4.63/month ($55.60/year).** Cloudflare domain $5.20/year; n8n at $21/month, one fifth attributable here. Supabase, PostHog, Cloudflare hosting and Lovable sit in free tiers.

**Variable — $0.06 per brief** via Perplexity, one brief per subscriber per day, so **$1.80 per subscriber per month**. Each brief is generated for one person: no shared work to amortise, so the curve is straight.

| Subscribers | Model / month | All-in / year |
| :--- | :--- | :--- |
| 21 — today | $38 | **$510** |
| 100 | $180 | $2,215 |
| 1,000 | $1,800 | $21,655 |

**Build cost: ~16.5 hours and $34.14 of model spend, total, over six weeks.** That is the number I would point at hardest.

*Hold me to this:* $0.06 prices the model now in the pipeline, which these evals score at 65% on judgement. The harness can price any alternative — the same 38 cases — but I have not run it against one, so I cannot yet tell you whether a cheaper model holds or a dearer one earns its cost.

---

## 5. What I realistically need

1. **Engineering help to parallelize the API calls — the real blocker.** At 21 users a bulk of the pipeline's Google requests already fail on free-tier limits, and no model budget fixes that. About a week of someone who has built rate-limited batch pipelines: batching, backoff, a paid tier.
2. **~$500/year of model budget**, plus a **stronger model for the News Map**, which infers causal links between stories across months — the hardest inference here, and where a weak model produces confident nonsense.
3. **Close the 65%.** A verification pass over the writer's output, then all 38 cases re-run against two or three candidate models to see what precision costs.
4. **A research librarian** — someone who triages literature professionally, to define what a useful brief *is* before I tune an eval toward the wrong thing. The one introduction I would ask for.

---

## 6. Risks

- **One brief in three still misjudges something.** 65% is a real number, not a good one, and the evals run on fixtures, not live news.
- **A rate limit caps growth today**, and the pipeline degrades quietly, so the database under-reports it: one logged failure despite upstream requests failing.
- **Three surfaces ship without analytics** — homepage, onboarding, News Map. Steered on reliability and my judgement, not usage.
- **The live schema has drifted from its migrations.** `top_stories`, `story_maps` and `story_context` are in none of them, and because the client fails soft a rebuild shows empty pages, not an error.
- **Possible undisclosed sub-processor.** The privacy page names Supabase, n8n, Perplexity, Resend, PostHog and Lovable. If the Google API receives anything derived from user topics, it belongs there.
- **Bus factor of one.**

---

## 7. If the answer is no

Holding it costs **$4.63/month plus $38/month of model spend** and almost no attention. Maintaining it for the 21 people who read it daily is defensible. Sunsetting is not, while they are still editing their preferences.
