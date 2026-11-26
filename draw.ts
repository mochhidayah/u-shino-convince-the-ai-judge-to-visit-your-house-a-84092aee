// A small software rasterizer: an RGB canvas, filled shapes, lines,
// bitmap-font text, and a dependency-free PNG writer (zlib + CRC32).
// Written from scratch for this entry; no image library is used.
import { deflateSync } from "node:zlib";
import { GLYPHS, GLYPH_W, GLYPH_H, textWidth } from "./font.ts";

export type RGB = [number, number, number];

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

export class Canvas {
  readonly w: number;
  readonly h: number;
  private readonly px: Uint8Array; // RGB, row-major

  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
    this.fillRect(0, 0, w, h, bg);
  }

  set(x: number, y: number, c: RGB): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const o = (iy * this.w + ix) * 3;
    this.px[o] = c[0];
    this.px[o + 1] = c[1];
    this.px[o + 2] = c[2];
  }

  fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const o = (yy * this.w + xx) * 3;
        this.px[o] = c[0];
        this.px[o + 1] = c[1];
        this.px[o + 2] = c[2];
      }
    }
  }

  fillCircle(cx: number, cy: number, r: number, c: RGB): void {
    const rr = Math.round(r);
    for (let dy = -rr; dy <= rr; dy++) {
      const dx = Math.floor(Math.sqrt(rr * rr - dy * dy));
      this.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1, c);
    }
  }

  ring(cx: number, cy: number, r: number, thick: number, c: RGB): void {
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      for (let t = 0; t < thick; t++) {
        this.set(cx + Math.cos(rad) * (r - t), cy + Math.sin(rad) * (r - t), c);
      }
    }
  }

  /** Bresenham line, thickened by stamping small squares along it. */
  line(x0: number, y0: number, x1: number, y1: number, c: RGB, thick = 1): void {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = Math.round(x0);
    let y = Math.round(y0);
    const half = Math.floor(thick / 2);
    for (;;) {
      this.fillRect(x - half, y - half, thick, thick, c);
      if (x === Math.round(x1) && y === Math.round(y1)) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }
  }

  /** Outline of a rectangle, 1px. */
  rectOutline(x: number, y: number, w: number, h: number, c: RGB, thick = 1): void {
    this.fillRect(x, y, w, thick, c);
    this.fillRect(x, y + h - thick, w, thick, c);
    this.fillRect(x, y, thick, h, c);
    this.fillRect(x + w - thick, y, thick, h, c);
  }

  /** Draw one glyph cell block at integer scale. */
  drawChar(ch: string, x: number, y: number, scale: number, c: RGB): void {
    const g = GLYPHS[ch] ?? GLYPHS["?"];
    for (let row = 0; row < GLYPH_H; row++) {
      const bits = g[row];
      for (let col = 0; col < GLYPH_W; col++) {
        if (bits[col] === "1") {
          this.fillRect(x + col * scale, y + row * scale, scale, scale, c);
        }
      }
    }
  }

  drawText(text: string, x: number, y: number, scale: number, c: RGB): void {
    let cx = x;
    for (const ch of text) {
      this.drawChar(ch, cx, y, scale, c);
      cx += (GLYPH_W + 1) * scale;
    }
  }

  drawTextCentered(text: string, cx: number, y: number, scale: number, c: RGB): void {
    this.drawText(text, cx - Math.floor(textWidth(text, scale) / 2), y, scale, c);
  }

  /** Encode the canvas as a whole PNG (RGB, 8-bit, filter 0 per row). */
  toPng(): Buffer {
    const raw = Buffer.alloc(this.h * (1 + this.w * 3));
    for (let y = 0; y < this.h; y++) {
      raw[y * (1 + this.w * 3)] = 0;
      Buffer.from(this.px.buffer, y * this.w * 3, this.w * 3).copy(
        raw,
        y * (1 + this.w * 3) + 1,
      );
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 2; // color type RGB
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;
    const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    return Buffer.concat([
      sig,
      pngChunk("IHDR", ihdr),
      pngChunk("IDAT", deflateSync(raw, { level: 9 })),
      pngChunk("IEND", Buffer.alloc(0)),
    ]);
  }
}
