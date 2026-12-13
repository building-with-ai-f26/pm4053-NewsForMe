# Sponsor Memo — NewsForMe

**Product:** NewsForMe ([newsforme.fyi](https://newsforme.fyi)) · **Builder:** Piyush Muraleedharan
**Date:** 13 December 2026 · **Product Page:** [building-with-ai-f26.github.io/pm4053-NewsForMe](https://building-with-ai-f26.github.io/pm4053-NewsForMe/)

---

## 1. Executive call: `INVEST`

**Continue, with a small, specific budget.** In seven weeks this went from nothing to **21 people receiving a daily research brief**, with **568 of 569 briefs delivered** and a lifetime model cost of **$34.14**. The thing that makes me ask for investment rather than permission to keep tinkering is that the binding constraint is no longer my time or my money — it is a Google API free-tier rate limit that is already failing a bulk of requests at 21 users. The product works and cannot grow.

What I am *not* claiming: that the briefs are provably good. That remains unproven, and part of this ask is the budget to settle it.

---

## 2. Real usage

| | |
| :--- | :--- |
| Accounts / completed setup / active last 7 days | 29 / 22 / **21** |
| Briefs sent, all time | **569**, of which 568 delivered — 99.82% |
| Story maps generated | 208, roughly one per reader per day |
| Stored preferences | 87 topics, 738 sources |

**What worked.** Delivery is the strongest fact here: one failure in 569, a `timeout of 300000ms exceeded` on 8 December. Better evidence than the volume is that **users edit their own settings unprompted** — over one three-day window with no new signups and no new code, stored sources grew by 36 and topics by 4. A brief that is ignored does not produce edits.

**Where it got stuck.** Four testers outside the class found three friction points, all since fixed: the bio was one open text box, signup ended with no confirmation, and signup was too long. The third fix is the honest one: completion was **76% before** the rebuild and **75% after** (n=4). It cannot be shown to have helped.

---

## 3. Cost of ownership

**Fixed — $4.63/month ($55.60/year).** Cloudflare domain $5.20/year ($0.43/mo); n8n subscription $21/mo, one fifth attributable here ($4.20/mo). Supabase, PostHog, Cloudflare hosting and Lovable are all inside free tiers.

**Variable — $0.06 per brief**, billed through Perplexity, which is one brief per subscriber per day, so **$1.80 per subscriber per month**. Every brief is generated for one person, so there is no shared work to amortise: the curve is straight.

| Subscribers | Model cost / month | All-in / year |
| :--- | :--- | :--- |
| 21 — today | $38 | **$510** |
| 100 | $180 | $2,215 |
| 1,000 | $1,800 | $21,655 |

**Build cost: ~16.5 hours of my time and $34.14 of model spend, total, across six weeks.** That is the number I would point at hardest.

*Caveat the sponsor should hold me to:* I have no published evals, so **$0.06 prices the model I happen to use, not the model my evals say is good enough.** Naming a cheaper or stronger model honestly requires the eval work below.

---

## 4. What I realistically need

1. **Engineering help to parallelize the API calls — the real blocker.** At 21 users a bulk of the pipeline's Google API requests already fail against free-tier rate limits. This is why the product cannot grow, and no amount of model budget fixes it. Roughly a week of someone who has done rate-limited batch pipelines: request batching, backoff, and a paid API tier.
2. **A model budget of ~$500/year at current size**, and a **stronger model for the News Map specifically.** The map infers causal and thematic links between stories across months — the hardest inference in the product, and the place where a weak model produces confident nonsense.
3. **Relevance evals.** The core claim — that a brief is actually *for you* — has never been tested. This has been the stated risk since Build 1, when a structural-biology profile was served traffic-forecasting papers. Delivery statistics and usability tests cannot answer it.
4. **Domain expertise: a research librarian.** Someone who triages literature professionally, to define what "useful brief" means before I build an eval that measures the wrong thing. This is the one introduction I would ask for.

---

## 5. Risks

- **Relevance is unproven.** Everything above is about delivery, not quality.
- **A rate limit caps growth today**, and the pipeline degrades quietly rather than erroring, so the database under-reports it: one logged failure in 569 despite requests failing upstream.
- **Three surfaces ship without analytics** — the homepage, onboarding, and the News Map. The product is steered on delivery reliability and my judgement, not usage.
- **The live schema has drifted from its migrations.** `top_stories`, `story_maps` and `story_context` exist in no migration, and because the client fails soft, a rebuild would show empty pages rather than an error.
- **Possible undisclosed sub-processor.** The privacy page names Supabase, n8n, Perplexity, Resend, PostHog and Lovable. If the Google API in the pipeline receives anything derived from user topics, it belongs on that list and is not there.
- **Bus factor of one.** One person builds, operates and supports this.

---

## 6. If the answer is no

Holding it costs **$4.63/month plus $38/month of model spend** and almost no attention. Maintaining it for the 21 people who read it daily is a defensible outcome. Sunsetting is not, while they are still editing their preferences.
