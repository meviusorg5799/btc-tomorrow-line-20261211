import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Entry for make.fun bounty "BTC Tomorrow: The Sharpest One-Line Call".
// The entry text lives in entry.txt next to this script; this program
// validates it against the gate and copies it to the output directory.
// Node 22 stdlib only, no network, no environment secrets.

const scriptDir = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(scriptDir, "entry.txt"), "utf8");
const text = raw.trim();

// Gate: one sentence, 1-160 characters, not only whitespace.
// Count code points (not UTF-16 units) so the length matches the gate.
const charCount = [...text].length;
if (charCount < 1 || charCount > 160) {
  throw new Error(`entry must be 1-160 characters, got ${charCount}`);
}
if (text.trim().length === 0) {
  throw new Error("entry must not be only whitespace");
}
const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
if (sentences.length !== 1) {
  throw new Error(`entry must be a single sentence, got ${sentences.length}`);
}

// Sanity: a price call needs an exact dollar level and a dated close.
if (!/\$\d[\d,]*/.test(text)) {
  throw new Error("entry must name an exact BTC/USD price level");
}
if (!/Dec 14/.test(text)) {
  throw new Error("entry must date the close it calls (Dec 14)");
}

const wordCount = text.split(/\s+/).filter(Boolean).length;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(
  `wrote ${charCount} characters (${wordCount} words) to ${join(outDir, "entry.txt")}`,
);
