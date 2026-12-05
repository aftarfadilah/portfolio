import { readFileSync, writeFileSync } from "node:fs";

const file = "src/components/StatusBar.tsx";
const src = readFileSync(file, "utf8");

const match = src.match(/const BRANCHES = \[([\s\S]*?)\];/);
if (!match) throw new Error("BRANCHES array not found in StatusBar.tsx");

const branches = [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);

// Deterministic rotation: shifts by (days since epoch) mod length,
// so each day starts on a different "now playing" branch.
const day = Math.floor(Date.now() / 86_400_000);
const n = day % branches.length;
const rotated = [...branches.slice(n), ...branches.slice(0, n)];

const replacement = `const BRANCHES = [\n${rotated
  .map((b) => `  "${b}",`)
  .join("\n")}\n];`;

if (match[0] === replacement) {
  console.log(`No change — already on: ${rotated[0]}`);
} else {
  writeFileSync(file, src.replace(match[0], replacement));
  console.log(`Branch of the day: ${rotated[0]}`);
}
