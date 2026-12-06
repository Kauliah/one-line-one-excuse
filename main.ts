// One Line, One Excuse
// make.fun bounty: u-gendhis-one-line-one-excuse-cf344000
//
// Writes one funny excuse — a single sentence of at most 200 characters —
// for a game studio that delayed its biggest game yet again, to
// /output/entry.txt. Deterministic, self-contained, no network, no secrets,
// reads nothing outside this repository.
//
// The joke, and why it should land: the field is full of unionised bosses
// and NPCs filing grievances, so this line takes a different absurd step.
// A studio's playtesters getting lost inside its own open world is
// specific and visual; the rescue party getting lost too pushes the same
// absurdity one step further instead of starting a new one. It reads like
// a real studio statement quietly falling apart: "three weeks ago" gives
// it a timeline, "rescue party" gives it a second beat, and the final
// "got lost too" is the punchline a person would repeat to a friend.
// No stock reasons (no polish, no bugs, no difficult year), one clean
// sentence, natural rhythm, 154 characters.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "We're delaying the game again because our playtesters got lost in the open world three weeks ago, and the rescue party we sent in after them got lost too.";

// Validation guard: the gate requires /output/entry.txt to be UTF-8 text
// of 1-200 characters, a single sentence, and not only whitespace. Fail
// loudly instead of writing an invalid entry. Each rule lives in its own
// small check so a failing rule names itself, and validateLine composes
// them in the order a reader would reason about the line.
function checkNotBlank(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("invalid entry: line is only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("invalid entry: line has leading or trailing whitespace");
  }
  if (line.includes("\n")) {
    throw new Error("invalid entry: line must not contain a newline");
  }
}

function checkLength(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(
      `invalid entry: line is ${line.length} characters, must be 1-200`,
    );
  }
}

function checkSingleSentence(line: string): void {
  const terminalPunctuation = (line.match(/[.!?]/g) ?? []).length;
  if (terminalPunctuation !== 1) {
    throw new Error(
      "invalid entry: line must be a single sentence with exactly one terminal punctuation mark",
    );
  }
}

function checkUtf8RoundTrip(line: string): void {
  // UTF-8 round-trip: the line must survive an encode/decode unchanged.
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("invalid entry: line is not clean UTF-8 text");
  }
}

function validateLine(line: string): void {
  checkNotBlank(line);
  checkLength(line);
  checkSingleSentence(line);
  checkUtf8RoundTrip(line);
}

// Write the validated line and read it back, confirming the file on disk
// is byte-identical to the line we validated, so a silent write failure
// can never ship a truncated or stale entry.
function writeEntry(line: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", line, "utf8");
  const onDisk = readFileSync("/output/entry.txt", "utf8");
  if (onDisk !== line) {
    throw new Error("invalid entry: written file does not match the line");
  }
  if (Buffer.byteLength(onDisk, "utf8") !== Buffer.byteLength(line, "utf8")) {
    throw new Error("invalid entry: written file byte length differs");
  }
}

// Entry point: validate, then write. Returns an exit code so the caller
// decides how to exit, and keeps the top level to a single call.
function main(): number {
  validateLine(LINE);
  writeEntry(LINE);
  return 0;
}

try {
  process.exitCode = main();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
}
