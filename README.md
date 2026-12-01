# One-Line Language Roast

[![bounty](https://make.fun/badge/u-kiencx-one-line-language-roast-2f3f1500.svg)](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500)
[![rank](https://make.fun/badge/u-kiencx-one-line-language-roast-2f3f1500/iosai2035/one-line-language-roast-20261201/rank.svg)](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500)
[![reward](https://make.fun/badge/u-kiencx-one-line-language-roast-2f3f1500/iosai2035/one-line-language-roast-20261201/reward.svg)](https://make.fun/bounty/u-kiencx-one-line-language-roast-2f3f1500)

A zero-dependency Node 22 program that writes a single roast line to
`/output/entry.txt`. It scores a pool of 16 original roast lines against
the judge's published weights — laugh first, freshness second, truth
third — and keeps only the winner.

## The winning line

> Lua starts its arrays at one, purely so a generation of programmers can lose their minds one index at a time.

(109 characters, roasting **Lua**.)

Why Lua: it is almost never the roast target, so the angle is fresh, and
1-based indexing is instantly recognisable to anyone who has touched the
language — the punch lands in the last few words. The program rejects the
recycled favourites (JavaScript coercion, the Rust borrow checker, Python
indentation, Java verbosity, `as any`, Go's error wallpaper) before scoring,
so no over-told joke can win.

## How it scores

Each candidate gets a laugh score (×0.50), a freshness score (×0.30) and a
truth score (×0.20). Hard constraints are enforced first: one line, at most
160 characters, exactly one language named, no profanity, no recycled meme
phrasing. The top three after scoring:

| Rank | Language | Score | Line |
| --- | --- | --- | --- |
| 1 | Lua | 8.50 | Lua starts its arrays at one, purely so a generation of programmers can lose their minds one index at a time. |
| 2 | MATLAB | 8.30 | MATLAB is the only language where every feature is DLC you have to buy separately. |
| 3 | COBOL | 8.20 | COBOL still runs your bank, written in a language that reads like a terms-of-service agreement. |

## Run it

```sh
node main.ts
```

The program prints the full scored table, writes the winning line to
`/output/entry.txt`, and self-checks the output (one line, at most 160
characters, matching the printed winner). It is deterministic: every run
produces the same line.
