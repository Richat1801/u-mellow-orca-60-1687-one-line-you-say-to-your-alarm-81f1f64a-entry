// One Line You Say to Your Alarm Clock
// Deterministic entry: a small bank of original half-asleep bargains is
// scored against the published judge criteria, in order, and the winner
// is written to /output/entry.txt. No network, no randomness, no clock.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const CANDIDATES: string[] = [
  "Nine more minutes, please. Tomorrow-me will wake at five to pay for it; he doesn't know yet, and I'm not telling him.",
  "Five more minutes and I'll skip breakfast, shower in four, and blame traffic like a professional.",
  "Okay, I'm up. I'm just lying here with my eyes closed to prove it.",
  "Ring again in nine minutes and I'll get up so fast yesterday-me will feel it.",
  "If you stop now, I'll go to bed at nine tonight and we can both pretend I mean it.",
  "Please. I'll trade you nine minutes now for an hour tomorrow, and tomorrow-me can do the maths.",
  "Shut up. The bed has custody of me until seven and you're not the court.",
  "One more snooze and I'll run to work, skip coffee, and arrive looking like this on purpose.",
];

// Judge criteria, most important first:
// 1. spoken to the alarm clock, bargaining not to get up
// 2. a specific bargain, threat, or lie (snooze math, tomorrow-you)
// 3. instantly recognisable to anyone who has hit snooze
// 4. deadpan, sleepy voice, no stage directions
// 5. compact and clean
function score(line: string): number {
  const text = line.toLowerCase();
  let points = 0;

  // Criterion 1: direct address / bargaining with the clock itself.
  if (/\b(please|shut up|ring again|if you stop)\b/.test(text)) points += 30;
  if (/\b(minutes|snooze)\b/.test(text)) points += 20;

  // Criterion 2: the specific lie only a half-asleep person makes.
  if (/\b(nine|five|four) (more )?minutes\b/.test(text)) points += 25; // snooze math
  if (text.includes("tomorrow-me")) points += 25; // negotiating with tomorrow-you
  if (/\b(pay for it|trade you|owe)\b/.test(text)) points += 15; // a real bargain
  if (/\b(at five|at nine|until seven)\b/.test(text)) points += 10; // a concrete time promised

  // Criterion 3: the caught-in-the-act detail.
  if (/\b(doesn't know yet|not telling him|pretend i mean it|eyes closed)\b/.test(text)) points += 15;
  if (/\b(skip breakfast|blame traffic|skip coffee|run to work)\b/.test(text)) points += 8;

  // Criterion 4: deadpan — penalise exclamation and stage-direction brackets.
  if (line.includes("!") || line.includes("[") || line.includes("*")) points -= 20;

  // Criterion 5: compact — a gentle length penalty, never decisive alone.
  points -= line.length / 20;

  return points;
}

function pickWinner(lines: string[]): string {
  let best = lines[0];
  let bestScore = score(best);
  for (const line of lines.slice(1)) {
    const s = score(line);
    if (s > bestScore) {
      best = line;
      bestScore = s;
    }
  }
  return best;
}

const winner = pickWinner(CANDIDATES);

// Gate: UTF-8, one line, 1-160 characters, not only white space.
if (winner.includes("\n") || winner.trim().length === 0 || winner.length > 160) {
  throw new Error(`entry line fails the gate: ${winner.length} chars`);
}

const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, winner + "\n", "utf8");
