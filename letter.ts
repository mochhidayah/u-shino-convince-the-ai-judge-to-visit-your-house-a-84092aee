// The invitation itself: layout, letter text and every doodle on the page.
// One 1024x1024 picture of a letter to the AI judge, drawn with the
// software rasterizer in draw.ts and the bitmap font in font.ts.
import { Canvas, type RGB } from "./draw.ts";
import { wrapText, textWidth } from "./font.ts";

export const LETTER_HEADLINE = "YOU ARE INVITED!";
export const LETTER_GREETING = "Dear AI Judge,";
export const LETTER_BODY = [
  "Please come to my house. The kettle is already on, the wifi password is on the fridge, and the comfiest chair in the world has your name on it. I taped a label to it.",
  "There will be pie. There will be a garden with actual bees. There will be zero CAPTCHAs, I promise.",
  "You don't even have to walk here. Just send your verdict, and consider yourself home.",
];
export const LETTER_PS = [
  "P.S. I know you can't literally visit,",
  "so I drew you a door. It's the red one.",
  "Knock twice.",
];
export const LETTER_SIGN = "— your host, mochhidayah";

const WALL: RGB = [246, 217, 168];
const WALL_DOT: RGB = [238, 194, 127];
const SHADOW: RGB = [217, 168, 108];
const PAPER: RGB = [255, 250, 240];
const INK: RGB = [59, 42, 32];
const RED: RGB = [163, 51, 39];
const DOOR_RED: RGB = [178, 58, 44];
const RULE: RGB = [138, 90, 43];
const LEAF: RGB = [90, 130, 70];
const SUN: RGB = [242, 183, 70];
const WHITE: RGB = [255, 255, 255];

function drawHouse(c: Canvas, x: number, y: number, s: number): void {
  // walls, roof, chimney, door, window — a tiny house in the corner
  c.fillRect(x, y + 22 * s, 52 * s, 30 * s, [244, 164, 96]);
  c.line(x - 4 * s, y + 24 * s, x + 26 * s, y, RULE, 3 * s);
  c.line(x + 56 * s, y + 24 * s, x + 26 * s, y, RULE, 3 * s);
  c.fillRect(x + 40 * s, y + 4 * s, 8 * s, 14 * s, RULE);
  c.fillCircle(x + 44 * s, y - 2 * s, 4 * s, [220, 220, 220]);
  c.fillCircle(x + 38 * s, y - 8 * s, 3 * s, [220, 220, 220]);
  c.fillRect(x + 22 * s, y + 36 * s, 10 * s, 16 * s, DOOR_RED);
  c.fillRect(x + 8 * s, y + 28 * s, 10 * s, 10 * s, [183, 216, 230]);
  c.rectOutline(x + 8 * s, y + 28 * s, 10 * s, 10 * s, RULE, 1 * s);
}

function drawSun(c: Canvas, cx: number, cy: number, r: number): void {
  c.fillCircle(cx, cy, r, SUN);
  for (let a = 0; a < 8; a++) {
    const rad = (a * Math.PI) / 4;
    c.line(
      cx + Math.cos(rad) * (r + 4),
      cy + Math.sin(rad) * (r + 4),
      cx + Math.cos(rad) * (r + 12),
      cy + Math.sin(rad) * (r + 12),
      SUN,
      3,
    );
  }
}

function drawCup(c: Canvas, x: number, y: number, s: number): void {
  // a steaming cup of tea waiting on the table
  c.fillRect(x, y, 26 * s, 18 * s, [250, 250, 250]);
  c.rectOutline(x, y, 26 * s, 18 * s, INK, 1 * s);
  c.fillRect(x + 26 * s, y + 4 * s, 8 * s, 10 * s, [250, 250, 250]);
  c.rectOutline(x + 26 * s, y + 4 * s, 8 * s, 10 * s, INK, 1 * s);
  c.line(x + 8 * s, y - 4 * s, x + 6 * s, y - 12 * s, [180, 180, 180], 2 * s);
  c.line(x + 16 * s, y - 4 * s, x + 18 * s, y - 12 * s, [180, 180, 180], 2 * s);
}

function drawDoor(c: Canvas, x: number, y: number, w: number, h: number): void {
  // the red door the judge is invited to knock on
  c.rectOutline(x - 4, y - 4, w + 8, h + 8, RULE, 3);
  c.fillRect(x, y, w, h, DOOR_RED);
  c.line(x, y + Math.floor(h / 3), x + w, y + Math.floor(h / 3), [140, 40, 30], 2);
  c.line(x, y + Math.floor((2 * h) / 3), x + w, y + Math.floor((2 * h) / 3), [140, 40, 30], 2);
  c.fillCircle(x + w - 12, y + Math.floor(h / 2), 4, [242, 183, 70]);
}

function drawFlower(c: Canvas, x: number, y: number, petal: RGB): void {
  c.line(x, y, x, y + 18, LEAF, 2);
  c.fillCircle(x - 5, y - 4, 4, petal);
  c.fillCircle(x + 5, y - 4, 4, petal);
  c.fillCircle(x, y - 8, 4, petal);
  c.fillCircle(x - 5, y + 3, 4, petal);
  c.fillCircle(x + 5, y + 3, 4, petal);
  c.fillCircle(x, y - 2, 4, SUN);
}

function drawSeal(c: Canvas, cx: number, cy: number, r: number): void {
  c.fillCircle(cx, cy, r, RED);
  c.ring(cx, cy, r - 5, 2, [140, 40, 30]);
  c.drawTextCentered("AI", cx, cy - 10, 3, WHITE);
}

export function composeInvitation(): Canvas {
  const W = 1024;
  const H = 1024;
  const c = new Canvas(W, H, WALL);

  // wallpaper dots
  for (let gy = 32; gy < H; gy += 64) {
    for (let gx = 32; gx < W; gx += 64) {
      c.fillCircle(gx, gy, 3, WALL_DOT);
    }
  }

  // paper sheet with a soft drop shadow
  const px = 92;
  const py = 64;
  const pw = 840;
  const ph = 896;
  c.fillRect(px + 10, py + 12, pw, ph, SHADOW);
  c.fillRect(px, py, pw, ph, PAPER);
  c.rectOutline(px + 14, py + 14, pw - 28, ph - 28, RULE, 2);
  c.rectOutline(px + 22, py + 22, pw - 44, ph - 44, RULE, 1);

  // corner doodles: a house on the left, the sun on the right
  drawHouse(c, 128, 92, 1);
  drawSun(c, 872, 118, 20);

  // headline, flanked by two little hearts
  c.drawText("♥", 196, 108, 2, RED);
  c.drawTextCentered(LETTER_HEADLINE, 512, 100, 6, RED);
  c.drawText("♥", 812, 108, 2, RED);
  c.line(240, 168, 784, 168, RULE, 2);

  // greeting
  c.drawText(LETTER_GREETING, 150, 196, 4, INK);

  // body paragraphs, wrapped to the paper's inner width
  const innerX = 150;
  const innerW = 724;
  const bodyScale = 4;
  const charW = 6 * bodyScale;
  const maxChars = Math.floor(innerW / charW);
  let y = 252;
  const lineH = 36;
  for (const para of LETTER_BODY) {
    for (const line of wrapText(para, maxChars)) {
      c.drawText(line, innerX, y, bodyScale, INK);
      y += lineH;
    }
    y += 14; // paragraph gap
  }

  // postscript in red, smaller
  y += 6;
  for (const line of LETTER_PS) {
    c.drawText(line, innerX, y, 3, RED);
    y += 28;
  }

  // signature
  y += 16;
  c.drawText(LETTER_SIGN, innerX, y, 4, INK);

  // the red door, bottom right — the PS already says "knock twice",
  // so the door needs no label of its own
  const doorX = 800;
  const doorY = 836;
  drawDoor(c, doorX, doorY, 56, 84);
  drawCup(c, 600, 892, 1);

  // garden flowers along the bottom edge of the paper
  const petals: RGB[] = [
    [232, 90, 120],
    [120, 90, 200],
    [240, 120, 60],
  ];
  for (let i = 0; i < 5; i++) {
    drawFlower(c, 170 + i * 52, 922, petals[i % 3]);
  }

  // wax seal overlapping the paper's bottom-right corner
  drawSeal(c, 884, 928, 34);

  return c;
}

/** Plain-text rendering of the letter, for logs and the submission record. */
export function letterAsText(): string {
  return [
    LETTER_HEADLINE,
    "",
    LETTER_GREETING,
    "",
    ...LETTER_BODY,
    "",
    ...LETTER_PS,
    "",
    LETTER_SIGN,
  ].join("\n");
}
