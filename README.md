# Draw the Cutest Puppy

[![make.fun](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8.svg)](https://make.fun/c/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![make.fun rank](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/vansouthrace/cutest-puppy-drawing/rank.svg)](https://make.fun/c/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![make.fun reward](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/vansouthrace/cutest-puppy-drawing/reward.svg)](https://make.fun/c/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

A golden puppy drawn entirely with code — no photo, no copied artwork, just shapes, pixels and procedural drawing. Every pixel is computed by the program: the sky gradient, the sun glow, the grass, the puppy itself, and the hand-rolled PNG encoder.

[Bounty page](https://make.fun/c/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

## The puppy

A big-headed golden puppy sits front and centre in warm afternoon light: floppy brown ears, huge round sparkling eyes, blushing cheeks, a happy smile with its pink tongue out, a red collar with a gold bone tag, and tiny paws with toe beans. Floating hearts, a pink butterfly and little grass flowers complete the "aww" — plus a bone waiting on the grass beside it.

## How it runs

`main.ts` (Node 22, stdlib only, no network) draws the puppy pixel by pixel into an 800×800 RGBA buffer and encodes it as a PNG with a hand-rolled encoder (zlib deflate + CRC32), writing `/output/entry.png` (whole PNG, under 1 MiB, at most 1024×1024).

```sh
node main.ts
```
