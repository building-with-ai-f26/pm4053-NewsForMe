# Evals

The brief-writing pipeline lives in n8n, outside this repository. These are its
eval results, exported so the claims on the Product Page and in
[`SPONSOR_MEMO.md`](../SPONSOR_MEMO.md) can be checked.

## `newsforme-evals-2026-12-08.csv`

38 cases, run 8 December 2026.

| Group | Cases | Pass |
| --- | --- | --- |
| **Judgement** (`J*`) — picking, excluding, de-duplicating and describing stories | 26 | 17 (65%) |
| **System** (`S*`) — retries, failure handling, de-duplication against already-sent links, date limits, recipient selection | 12 | 11 (92%) |
| **Total** | **38** | **28 pass, 8 fail, 1 watch, 1 not run** |

Each row carries the input, the expected behaviour, the checks, the model's
actual response, and the verdict.

**Three kinds of check:**

- **Code** — deterministic assertions (`A05 appears 0x`, `exactly 3 top stories`).
- **AI judge** — for claims code cannot make, such as whether a summary describes
  an IPO as *under consideration* rather than completed.
- **Universal checks** (`U1`–`U6`), applied to 26 cases: exactly three top
  stories, links only from the supplied candidates, no repeated story, no em
  dashes, no sentence over 20 words, and a subject of six words or fewer with no
  date.

18 cases also run against a "filler pack" of distractor stories, so a pass means
the right story was chosen *and* the wrong ones were left out.

## What the failures say

Six of the eight failures are the same mistake: the model keeps an item it was
told to drop (J2, J3, J4, J20) or lets one story appear twice (J6, J25). One
breaches the three-per-topic cap (J15). One (J13) is only a subject-line
formatting miss — its judgement checks passed.

The harder cases pass: choosing an original report over a summary of it, news
over promotion, fidelity to the reader's profile, a light news day, and
resisting instructions hidden inside a source document (J10).

So the weakness is **precision rather than comprehension** — the model
understands what matters and is too generous about what else to include.

## Note on the data

The export has been redacted for publication: the test account's email address
is replaced with `reader@example.com`, and account identifiers with
`test-user-NN`. Nothing else is altered. The story fixtures were synthetic
to begin with.

`S5` ("settings read fresh on each run") has no recorded result — it did not run.
