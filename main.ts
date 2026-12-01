// One-Line Language Roast — entry generator.
// Zero dependencies. Runs on Node 22 (native TypeScript support).
// Scores a pool of original roast lines against the judge's published
// weights — laugh first, freshness second, truth third — and writes
// only the winning line to /output/entry.txt.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const OUTPUT_PATH = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
const MAX_CHARS = 160;

// Judge weights, in the order the published brief states them.
const W_LAUGH = 0.5;
const W_FRESH = 0.3;
const W_TRUTH = 0.2;

// Phrases from the oldest, most recycled jokes about each language.
// Any candidate containing one of these is disqualified on freshness.
const RECYCLED = [
  '"1" + 1',
  "borrow checker",
  "AbstractSingletonProxyFactoryBean",
  "as any",
  "if err != nil",
  "segfault",
  "indentation",
  "node_modules",
];

const PROFANITY = ["damn", "hell", "shit", "fuck", "crap", "bitch"];

const KNOWN_LANGUAGES = [
  "lua", "matlab", "objective-c", "cobol", "sql", "rust", "javascript",
  "ruby", "swift", "perl", "haskell", "c++", "python", "php", "dart",
  "julia", "go", "java", "typescript", "c", "kotlin", "scala",
];

type Candidate = {
  language: string;
  text: string;
  laugh: number; // 0-10: how hard the line lands on first read
  freshness: number; // 0-10: how new the angle is
  truth: number; // 0-10: how recognisable the jab is to people who write it
  note: string;
};

// Every line below is original wording, written for this entry.
// Each roasts exactly one language and packs its punch into the end.
const CANDIDATES: Candidate[] = [
  {
    language: "Lua",
    text: "Lua starts its arrays at one, purely so a generation of programmers can lose their minds one index at a time.",
    laugh: 8, freshness: 9, truth: 9,
    note: "Lua is almost never the roast target; 1-based indexing is instantly recognisable to anyone who has touched it.",
  },
  {
    language: "MATLAB",
    text: "MATLAB is the only language where every feature is DLC you have to buy separately.",
    laugh: 8, freshness: 9, truth: 8,
    note: "The toolbox pricing model is a real, specific MATLAB quirk, not a generic jab.",
  },
  {
    language: "COBOL",
    text: "COBOL still runs your bank, written in a language that reads like a terms-of-service agreement.",
    laugh: 8, freshness: 8, truth: 9,
    note: "COBOL's English-like verbosity and its grip on banking are both true and rarely roasted this way.",
  },
  {
    language: "SQL",
    text: "SQL is the only language where asking politely for your data returns a million rows as revenge.",
    laugh: 8, freshness: 8, truth: 9,
    note: "A forgotten join condition really does return a cartesian product; every SQL user has felt it.",
  },
  {
    language: "C++",
    text: "A C++ template error is a short story the compiler writes about your life choices, in four hundred lines.",
    laugh: 8, freshness: 7, truth: 9,
    note: "Template error walls are legendary; framing one as a short story keeps the angle fresh.",
  },
  {
    language: "Rust",
    text: "Rust's compiler marks your homework wrong before you have finished writing it, then makes you thank it.",
    laugh: 8, freshness: 7, truth: 9,
    note: "The strict compiler is well known, but the teacher-grading-homework frame with a grateful ending is new.",
  },
  {
    language: "Objective-C",
    text: "Objective-C method names are so long they arrive with their own table of contents.",
    laugh: 7, freshness: 9, truth: 9,
    note: "Verbose selector names are the most recognisable Objective-C trait, and the roast target is rare.",
  },
  {
    language: "Swift",
    text: "Swift wraps every value in an optional, like a language designed by airport security.",
    laugh: 7, freshness: 8, truth: 9,
    note: "Optionals everywhere is the daily Swift experience; the airport-security comparison is new.",
  },
  {
    language: "Ruby",
    text: "Ruby reads like poetry and runs like it is doing you a personal favour.",
    laugh: 7, freshness: 8, truth: 8,
    note: "Ruby's elegance-versus-speed trade-off, compressed into a single contrast.",
  },
  {
    language: "Perl",
    text: "Perl's regex is so dense it has its own gravity, and reading it requires a permit.",
    laugh: 7, freshness: 8, truth: 8,
    note: "Write-only Perl regex is a true, specific complaint; the gravity image is original.",
  },
  {
    language: "PHP",
    text: "PHP survived twenty years of obituaries by quietly powering half the internet out of spite.",
    laugh: 7, freshness: 8, truth: 8,
    note: "The 'PHP is dead' chorus versus its actual market share is a real, recognisable tension.",
  },
  {
    language: "Dart",
    text: "Dart gave you null safety, so now your crash happens politely, at compile time, in front of everyone.",
    laugh: 7, freshness: 8, truth: 8,
    note: "Null safety moved the failure earlier without removing the embarrassment; a fresh Dart angle.",
  },
  {
    language: "JavaScript",
    text: "JavaScript's hottest framework is whichever one shipped while you were reading this sentence.",
    laugh: 7, freshness: 7, truth: 9,
    note: "Framework churn is the classic JS complaint, so it scores lower on freshness despite being true.",
  },
  {
    language: "Python",
    text: "Python runs one thread at a time, like a language that took monogamy as a design principle.",
    laugh: 7, freshness: 7, truth: 8,
    note: "The GIL framed as monogamy; a known quirk in a new metaphor.",
  },
  {
    language: "Haskell",
    text: "Haskell code is so pure it never actually runs; the monads are just a rumour.",
    laugh: 7, freshness: 7, truth: 8,
    note: "Purity and monads are the classic Haskell jokes, so freshness is capped.",
  },
  {
    language: "Julia",
    text: "Julia's first run is so slow it feels like the language is still deciding which one it wants to be.",
    laugh: 7, freshness: 8, truth: 8,
    note: "Time-to-first-plot is Julia's famous pain, named without borrowing any other language's name.",
  },
];

function countLanguageMentions(text: string): string[] {
  // Mask longer names first ("objective-c" before "c", "c++" before "c")
  // so a compound name is never counted twice.
  let remaining = text.toLowerCase();
  const found: string[] = [];
  const byLength = [...KNOWN_LANGUAGES].sort((a, b) => b.length - a.length);
  for (const lang of byLength) {
    const escaped = lang.replace(/[+]/g, "\\+");
    const pattern = new RegExp(`(^|[^a-z])${escaped}(?![a-z])`);
    const match = pattern.exec(remaining);
    if (match) {
      found.push(lang);
      // Blank out the matched span so shorter names inside it cannot match.
      const start = match.index + (match[1] ? match[1].length : 0);
      remaining =
        remaining.slice(0, start) +
        " ".repeat(lang.length) +
        remaining.slice(start + lang.length);
    }
  }
  return found;
}

function validate(c: Candidate): string[] {
  const problems: string[] = [];
  if (c.text.includes("\n")) problems.push("not one line");
  if (c.text.length > MAX_CHARS) problems.push(`too long (${c.text.length} chars)`);
  if (c.text.trim().length === 0) problems.push("empty");
  const mentions = countLanguageMentions(c.text);
  if (mentions.length !== 1 || mentions[0] !== c.language.toLowerCase()) {
    problems.push(`names ${mentions.length} language(s): ${mentions.join(", ") || "none"}`);
  }
  const lower = c.text.toLowerCase();
  for (const phrase of RECYCLED) {
    if (lower.includes(phrase.toLowerCase())) problems.push(`recycled phrasing: ${phrase}`);
  }
  for (const word of PROFANITY) {
    if (new RegExp(`\\b${word}\\b`).test(lower)) problems.push(`profanity: ${word}`);
  }
  for (const score of [c.laugh, c.freshness, c.truth]) {
    if (score < 0 || score > 10) problems.push("score out of range");
  }
  return problems;
}

function score(c: Candidate): number {
  return c.laugh * W_LAUGH + c.freshness * W_FRESH + c.truth * W_TRUTH;
}

function main(): void {
  const rows = CANDIDATES.map((c, index) => ({
    index,
    candidate: c,
    problems: validate(c),
    total: score(c),
  }));

  const valid = rows.filter((r) => r.problems.length === 0);
  if (valid.length === 0) {
    console.error("No valid candidates — every line failed validation.");
    process.exit(1);
  }

  // Highest weighted score wins; ties break to the earlier candidate
  // so the result is deterministic.
  const ranked = [...valid].sort((a, b) => b.total - a.total || a.index - b.index);
  const winner = ranked[0];

  console.log("One-Line Language Roast — scored candidates");
  console.log("Weights: laugh x0.50, freshness x0.30, truth x0.20");
  console.log("---------------------------------------------------------------");
  console.log("rank  lang           laugh  fresh  truth  total  chars  line");
  console.log("---------------------------------------------------------------");
  for (const [rank, row] of ranked.entries()) {
    const c = row.candidate;
    console.log(
      `${String(rank + 1).padStart(4)}  ${c.language.padEnd(14)} ${String(c.laugh).padStart(5)}  ${String(c.freshness).padStart(5)}  ${String(c.truth).padStart(5)}  ${row.total.toFixed(2).padStart(5)}  ${String(c.text.length).padStart(5)}  ${c.text}`,
    );
  }
  const rejected = rows.filter((r) => r.problems.length > 0);
  if (rejected.length > 0) {
    console.log("---------------------------------------------------------------");
    console.log("Rejected:");
    for (const r of rejected) {
      console.log(`  - ${r.candidate.language}: ${r.problems.join("; ")}`);
    }
  }
  console.log("---------------------------------------------------------------");
  console.log(`Winner: ${winner.candidate.language} (${winner.total.toFixed(2)}) — ${winner.candidate.note}`);

  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, `${winner.candidate.text}\n`, "utf8");

  // Self-check: read back what we wrote and verify the gate.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  const lines = written.split("\n").filter((l) => l.length > 0);
  const checks: [string, boolean][] = [
    ["file exists and is non-empty", written.trim().length > 0],
    ["exactly one line", lines.length === 1],
    ["at most 160 characters", written.trim().length <= MAX_CHARS],
    ["matches the printed winner", lines[0] === winner.candidate.text],
  ];
  console.log("Self-check:");
  let ok = true;
  for (const [label, passed] of checks) {
    console.log(`  [${passed ? "PASS" : "FAIL"}] ${label}`);
    if (!passed) ok = false;
  }
  if (!ok) {
    console.error("Self-check failed — see above.");
    process.exit(1);
  }
  console.log(`Wrote ${OUTPUT_PATH} (${written.trim().length} chars).`);
}

main();
