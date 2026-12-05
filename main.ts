// Draw the Cutest Puppy — a golden puppy drawn entirely with code (shapes/pixels/procedural).
// Writes one PNG (800x800, under 1 MiB) to /output/entry.png. Node 22, stdlib only, no network.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 800;
const H = 800;
const px = new Uint8Array(W * H * 4);

type RGB = [number, number, number];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function blend(x: number, y: number, c: RGB, alpha: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = Math.round(lerp(px[i], c[0], alpha));
  px[i + 1] = Math.round(lerp(px[i + 1], c[1], alpha));
  px[i + 2] = Math.round(lerp(px[i + 2], c[2], alpha));
  px[i + 3] = 255;
}

function setPx(x: number, y: number, c: RGB): void {
  blend(x, y, c, 1);
}

function fillCircle(cx: number, cy: number, r: number, c: RGB, alpha = 1): void {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r) blend(x, y, c, alpha);
    }
  }
}

function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB, alpha = 1): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) blend(x, y, c, alpha);
    }
  }
}

function fillRect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y1)); y++) {
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++) setPx(x, y, c);
  }
}

function thickLine(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB): void {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    fillCircle(lerp(x0, x1, t), lerp(y0, y1, t), w / 2, c);
  }
}

function arcPoints(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): [number, number][] {
  const pts: [number, number][] = [];
  const steps = 48;
  for (let s = 0; s <= steps; s++) {
    const a = a0 + ((a1 - a0) * s) / steps;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}

function strokeArc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, c: RGB): void {
  const pts = arcPoints(cx, cy, rx, ry, a0, a1);
  for (let i = 1; i < pts.length; i++) thickLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
}

function fillTriangle(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: RGB): void {
  const minX = Math.floor(Math.min(ax, bx, cx));
  const maxX = Math.ceil(Math.max(ax, bx, cx));
  const minY = Math.floor(Math.min(ay, by, cy));
  const maxY = Math.ceil(Math.max(ay, by, cy));
  const d = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w0 = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / d;
      const w1 = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / d;
      const w2 = 1 - w0 - w1;
      if (w0 >= 0 && w1 >= 0 && w2 >= 0) setPx(x, y, c);
    }
  }
}

function heart(cx: number, cy: number, s: number, c: RGB): void {
  fillCircle(cx - s * 0.45, cy - s * 0.25, s * 0.5, c);
  fillCircle(cx + s * 0.45, cy - s * 0.25, s * 0.5, c);
  fillTriangle(cx - s * 0.95, cy - s * 0.1, cx + s * 0.95, cy - s * 0.1, cx, cy + s, c);
}

// ---- palette ----
const SKY_TOP: RGB = [255, 233, 201];
const SKY_BOT: RGB = [255, 214, 168];
const GRASS: RGB = [143, 201, 122];
const GRASS_DARK: RGB = [124, 189, 107];
const FUR: RGB = [233, 169, 78];
const FUR_LIGHT: RGB = [246, 200, 126];
const EAR: RGB = [160, 106, 53];
const EAR_DARK: RGB = [138, 90, 43];
const CREAM: RGB = [255, 243, 220];
const DARK: RGB = [43, 29, 22];
const NOSE: RGB = [58, 42, 32];
const TONGUE: RGB = [242, 125, 141];
const TONGUE_DARK: RGB = [226, 98, 118];
const COLLAR: RGB = [217, 79, 79];
const GOLD: RGB = [255, 201, 60];
const BLUSH: RGB = [244, 150, 150];
const WHITE: RGB = [255, 255, 255];
const SUN: RGB = [255, 214, 120];

// ---- background: warm sky gradient ----
for (let y = 0; y < H; y++) {
  const t = y / H;
  const c: RGB = [
    Math.round(lerp(SKY_TOP[0], SKY_BOT[0], t)),
    Math.round(lerp(SKY_TOP[1], SKY_BOT[1], t)),
    Math.round(lerp(SKY_TOP[2], SKY_BOT[2], t)),
  ];
  fillRect(0, y, W, y + 1, c);
}

// ---- sun glow + soft clouds ----
fillCircle(120, 110, 62, SUN, 0.55);
fillCircle(120, 110, 44, SUN, 0.85);
fillCircle(120, 110, 32, [255, 228, 150]);
fillEllipse(640, 120, 90, 26, WHITE, 0.85);
fillEllipse(700, 105, 60, 22, WHITE, 0.85);
fillEllipse(150, 210, 70, 20, WHITE, 0.7);

// ---- grass ----
fillRect(0, 640, W, H, GRASS);
fillEllipse(400, 800, 520, 120, GRASS_DARK);
for (let x = 20; x < W; x += 46) {
  thickLine(x, 660, x + 6, 640, 3, GRASS_DARK);
}

// ---- puppy body (sitting, front-facing) ----
fillEllipse(400, 580, 172, 148, FUR); // body
fillEllipse(400, 610, 108, 96, CREAM); // belly patch

// ---- floppy ears (behind head) ----
thickLine(268, 235, 238, 440, 96, EAR_DARK);
thickLine(532, 235, 562, 440, 96, EAR_DARK);
thickLine(272, 250, 246, 420, 62, EAR);
thickLine(528, 250, 554, 420, 62, EAR);

// ---- head ----
fillCircle(400, 330, 150, FUR);
fillEllipse(400, 300, 118, 96, FUR_LIGHT, 0.5); // soft forehead light
fillEllipse(400, 400, 88, 56, CREAM); // muzzle

// ---- eyes: big, round, sparkling ----
for (const ex of [328, 472]) {
  fillCircle(ex, 300, 36, DARK);
  fillCircle(ex, 300, 34, [30, 20, 15]);
  fillCircle(ex - 12, 288, 12, WHITE);
  fillCircle(ex + 10, 312, 5, WHITE, 0.9);
}
// happy eyebrows
strokeArc(328, 292, 40, 26, Math.PI * 1.15, Math.PI * 1.85, 6, FUR);
strokeArc(472, 292, 40, 26, Math.PI * 1.15, Math.PI * 1.85, 6, FUR);

// ---- blush ----
fillEllipse(282, 372, 28, 16, BLUSH, 0.55);
fillEllipse(518, 372, 28, 16, BLUSH, 0.55);

// ---- nose + mouth + tongue ----
fillEllipse(400, 362, 32, 24, NOSE);
fillEllipse(392, 355, 9, 6, [120, 100, 90], 0.8);
strokeArc(400, 380, 34, 26, 0.15 * Math.PI, 0.85 * Math.PI, 6, DARK); // smile
thickLine(400, 402, 400, 420, 5, DARK);
fillEllipse(400, 452, 30, 44, TONGUE); // tongue out
fillEllipse(400, 452, 30, 44, TONGUE_DARK, 0.25);
thickLine(400, 428, 400, 478, 4, TONGUE_DARK);

// ---- collar + bone tag ----
strokeArc(400, 470, 118, 46, 0.2 * Math.PI, 0.8 * Math.PI, 22, COLLAR);
fillCircle(400, 512, 24, GOLD);
fillCircle(388, 508, 8, WHITE);
fillCircle(412, 508, 8, WHITE);
fillRect(388, 506, 412, 518, WHITE);

// ---- front paws ----
fillEllipse(328, 692, 50, 30, FUR_LIGHT);
fillEllipse(472, 692, 50, 30, FUR_LIGHT);
for (const px0 of [312, 328, 344]) thickLine(px0, 678, px0, 700, 3, EAR_DARK);
for (const px0 of [456, 472, 488]) thickLine(px0, 678, px0, 700, 3, EAR_DARK);

// ---- a bone on the grass ----
fillCircle(622, 700, 12, WHITE);
fillCircle(622, 722, 12, WHITE);
fillCircle(686, 700, 12, WHITE);
fillCircle(686, 722, 12, WHITE);
fillRect(622, 700, 686, 722, WHITE);

// ---- floating hearts + a butterfly + grass flowers (extra charm) ----
heart(196, 196, 26, [244, 120, 140]);
heart(612, 168, 20, [244, 120, 140]);
heart(648, 240, 13, [248, 150, 165]);
// butterfly: two wing pairs + body, fluttering near the puppy's ear
fillEllipse(618, 132, 16, 22, [255, 170, 200]);
fillEllipse(644, 132, 16, 22, [255, 190, 210]);
fillEllipse(620, 156, 11, 14, [255, 150, 185]);
fillEllipse(642, 156, 11, 14, [255, 150, 185]);
thickLine(631, 128, 631, 168, 5, DARK);
for (const [fx, fy, fc] of [
  [96, 700, [255, 255, 255]],
  [150, 730, [255, 220, 120]],
  [730, 690, [255, 255, 255]],
  [60, 760, [255, 180, 200]],
] as [number, number, RGB][]) {
  for (const [ox, oy] of [[0, -9], [9, 0], [0, 9], [-9, 0]]) fillCircle(fx + ox, fy + oy, 6, fc);
  fillCircle(fx, fy, 6, GOLD);
}

// ---- PNG encode (stdlib zlib + hand-rolled CRC32) ----
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const raw = Buffer.alloc(H * (1 + W * 4));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 4)] = 0; // filter: none
  Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", png);
console.log(`Wrote /output/entry.png (${png.length} bytes, ${W}x${H})`);
