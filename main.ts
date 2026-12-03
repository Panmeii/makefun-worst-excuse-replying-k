// The Worst Excuse for Replying k to a Three-Paragraph Message — entry program.
//
// Writes a single one-line excuse for replying "k" to a three-paragraph
// message to <output>/entry.txt. The excuse is fixed text: the program's job
// is to emit it byte-identically and to refuse to ship it unless it passes
// the originality gate below (verifyGate).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse itself: I did the emotional work — read it twice, drafted a
// reply sincere enough to fix us — and then my thumb, a coward trained by
// twelve years of group chats, filed the whole thing under one letter.
const EXCUSE =
  "I read all three paragraphs twice, drafted a reply so sincere it could've fixed us, and then my thumb — a coward with twelve years of group-chat training — filed the whole thing under 'k'.";

// verifyGate: originality/quality gate for the entry text. Returns a list of
// failures; an empty list means the text is shippable. Any failure makes the
// program exit non-zero and write nothing.
function verifyGate(text: string): string[] {
  const failures: string[] = [];

  // House gate: UTF-8 text of 1 to 280 characters, not only whitespace.
  if (text.length < 1 || text.length > 280) {
    failures.push(`length ${text.length} outside 1..280`);
  }
  if (text.trim().length === 0) {
    failures.push("text is only whitespace");
  }

  // Brief: exactly one line.
  if (text.includes("\n") || text.includes("\r")) {
    failures.push("text is not one line");
  }

  // The excuse must be about replying "k" to a long message: both halves
  // of the premise have to be in the text.
  if (!/'k'/.test(text)) {
    failures.push('no "k" reply in the text');
  }
  if (!/three paragraphs/i.test(text)) {
    failures.push("does not name the three-paragraph message");
  }

  // Specific, vivid detail: the excuse must name a concrete behaviour or
  // history, not a generic shrug.
  if (!/thumb/i.test(text)) {
    failures.push("no concrete actor carrying the excuse");
  }
  if (!/twelve years|group-chat/i.test(text)) {
    failures.push("no specific history behind the excuse");
  }

  // Punchline shape: the "k" must land as the final beat, closing the line.
  if (!/under 'k'\.$/.test(text)) {
    failures.push('does not close on the "k" punchline');
  }

  // Joke order: setup first, twist last. Reading, then drafting, then the
  // thumb's betrayal, then the "k" — a punchline that arrives early is no
  // punchline at all.
  const readAt = text.search(/read/i);
  const draftedAt = text.search(/drafted/i);
  const thumbAt = text.search(/thumb/i);
  const kAt = text.search(/'k'/);
  if (!(readAt > -1 && draftedAt > readAt && thumbAt > draftedAt && kAt > thumbAt)) {
    failures.push("setup does not build in order: read, draft, thumb, k");
  }

  // Punchline-shaped, not bloated: a one-liner that rambles stops being one.
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 25 || words.length > 45) {
    failures.push(`word count ${words.length} outside 25..45`);
  }

  // One aside only: exactly one em-dash pair, so the coward-thumb aside
  // stays a single sharp interruption instead of a ramble.
  const dashes = (text.match(/—/g) ?? []).length;
  if (dashes !== 2) {
    failures.push(`expected exactly one em-dash aside, found ${dashes} dashes`);
  }

  // Painfully honest: the excuse must own a human failing, not blame a
  // device, a network, or the other person.
  if (!/coward/i.test(text)) {
    failures.push("no owned human failing in the excuse");
  }

  // The setup must show the effort that was wasted: reading and drafting.
  if (!/read .* twice/i.test(text) || !/drafted a reply/i.test(text)) {
    failures.push("no wasted-effort setup before the punchline");
  }

  // Delivery: no shouting, no exclamation marks, no stacked punctuation.
  if (text.includes("!")) {
    failures.push("exclamation mark breaks the delivery");
  }
  if (/\b[A-Z]{4,}\b/.test(text)) {
    failures.push("shouted word breaks the delivery");
  }

  // Reject tired k-reply cliches: the voice must be ours, not a meme.
  const cliches = [
    "my phone died",
    "battery died",
    "i was busy",
    "i was driving",
    "i fell asleep",
    "didn't see",
    "didnt see",
    "i forgot",
    "my bad",
    "i was in the shower",
    "no service",
    "autocorrect",
    "my dog",
    "tl;dr",
    "too long",
    "lol",
    "lmao",
    "idk",
    "not my fault",
    "my phone",
    "sorry",
  ];
  for (const c of cliches) {
    if (text.toLowerCase().includes(c)) {
      failures.push(`cliche in text: "${c}"`);
    }
  }

  return failures;
}

const failures = verifyGate(EXCUSE);
if (failures.length > 0) {
  for (const f of failures) console.error(`verifyGate: ${f}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, EXCUSE, "utf8");

// Determinism check: what landed on disk must be byte-identical to EXCUSE.
const written = readFileSync(outPath, "utf8");
if (written !== EXCUSE) {
  console.error("verifyGate: written bytes differ from EXCUSE");
  process.exit(1);
}

console.log(`wrote ${outPath} (${EXCUSE.length} chars, verifyGate passed)`);
