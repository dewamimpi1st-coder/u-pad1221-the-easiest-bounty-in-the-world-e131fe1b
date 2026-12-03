/**
 * Petrichor — a make.fun bounty entry for "The Easiest Bounty in the World".
 *
 * The brief asks for exactly one word: the most beautiful, funny,
 * strange, or powerful word the entrant can offer. The judges compare
 * words in pairs, and the word that keeps winning rises. This script
 * puts that single word into entry.txt, inside the directory the
 * grader points to through MAKEFUN_OUTPUT_DIR (or /output when that
 * variable is absent), then reads the file back and compares what it
 * finds with what it wrote, so a silent write failure cannot pass.
 *
 * Node 22, standard library only. No network access, no reading of
 * standard input, and the same result on every run. The output file
 * is pinned to mode 0644 even when the caller runs under a strict
 * umask, and an old entry.txt with tighter permissions gets repaired
 * to 0644 as well.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The entry itself. Do not touch a single byte of this string: it is
// the submitted word — petrichor, the scent of rain on dry earth.
const ENTRY = "petrichor";

const FILE_MODE = 0o644;
const DEFAULT_DIR = "/output";
const OUTPUT_NAME = "entry.txt";

function checkShape(candidate: string): void {
  if (candidate.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (/\s/.test(candidate)) {
    throw new Error("entry must be exactly one word: no spaces or newlines");
  }
  if (!/^[A-Za-z]+$/.test(candidate)) {
    throw new Error("entry must be a single word of letters only");
  }
}

function checkLimits(candidate: string): void {
  if (candidate.length < 1) {
    throw new Error("entry is too short: at least 1 character");
  }
  if (candidate.length > 50) {
    throw new Error("entry is too long: at most 50 characters");
  }
}

function destinationPath(): string {
  const directory = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_DIR;
  return join(directory, OUTPUT_NAME);
}

function writeEntry(target: string): void {
  mkdirSync(dirname(target), { recursive: true });

  // The mode passed here only applies while the file is being
  // created, so the explicit chmod below also fixes up an
  // entry.txt that already exists with stricter permissions.
  writeFileSync(target, ENTRY, { encoding: "utf8", mode: FILE_MODE });
  chmodSync(target, FILE_MODE);
}

function verifyContent(target: string): void {
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== ENTRY) {
    throw new Error(
      `read-back differs: wrote ${JSON.stringify(ENTRY)} but read ${JSON.stringify(roundTrip)}`,
    );
  }
}

function verifyLength(target: string): void {
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip.length !== ENTRY.length) {
    throw new Error(
      `read-back length differs: expected ${ENTRY.length} characters, got ${roundTrip.length}`,
    );
  }
}

function verifyRoundTrip(target: string): void {
  verifyContent(target);
  verifyLength(target);
}

function run(): void {
  checkShape(ENTRY);
  checkLimits(ENTRY);

  const target = destinationPath();
  writeEntry(target);
  verifyRoundTrip(target);

  console.log(`entry (${ENTRY.length} characters) written to ${target}`);
}

run();
