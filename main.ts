// Cutest Dog Picture Showdown: validates the shipped dog picture, then copies
// it to MAKEFUN_OUTPUT_DIR/entry.png (the file the judge reads).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "out");
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const buf = readFileSync(join(here, "entry.png"));
const isPng = buf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
if (!isPng && !isJpeg) {
  throw new Error("entry.png is neither a PNG nor a JPEG file");
}
if (buf.length > MAX_BYTES) {
  throw new Error(`entry.png is ${buf.length} bytes, over the 1 MiB cap`);
}
// Dimensions: PNG stores them in the IHDR chunk; JPEG in its first SOF marker.
let width;
let height;
if (isPng) {
  width = buf.readUInt32BE(16);
  height = buf.readUInt32BE(20);
} else {
  let off = 2;
  width = 0;
  height = 0;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) throw new Error("corrupt JPEG: bad marker");
    const marker = buf[off + 1];
    const len = buf.readUInt16BE(off + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      height = buf.readUInt16BE(off + 5);
      width = buf.readUInt16BE(off + 7);
      break;
    }
    off += 2 + len;
  }
  if (!width || !height) throw new Error("corrupt JPEG: no SOF marker found");
}
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), buf);
console.log(`wrote ${width}x${height} ${isPng ? "PNG" : "JPEG"} (${buf.length} bytes) to ${join(outDir, "entry.png")}`);
