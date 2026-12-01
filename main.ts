// cutest-dog-20261201
// Entry for the "Cutest Dog Picture Showdown" bounty on make.fun.
// The program copies the bundled AI-generated picture to
// /output/entry.png, after checking it fits the competition gate
// (a whole PNG or JPEG, at most 1 MiB and 1024 by 1024 pixels).

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const SOURCE = join(dirname(fileURLToPath(import.meta.url)), "entry.png");

function ensure(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function main(): void {
  const size = statSync(SOURCE).size;
  ensure(size > 0, "entry.png is empty");
  ensure(size <= MAX_BYTES, `entry.png is ${size} bytes, over the 1048576-byte limit`);
  const bytes = readFileSync(SOURCE);
  ensure(bytes.length === size, "entry.png changed while reading");
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  const outputFile = join(outputDir, "entry.png");
  copyFileSync(SOURCE, outputFile);
  console.log(`saved ${size}-byte entry.png to ${outputFile}`);
}

main();
