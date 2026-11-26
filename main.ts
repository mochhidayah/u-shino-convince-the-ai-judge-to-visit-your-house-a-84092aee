// Entrypoint: draw the invitation letter and write it to /output/entry.png.
// The picture is composed by letter.ts on the rasterizer in draw.ts,
// using the bitmap font in font.ts. No network, no image libraries.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { composeInvitation, letterAsText } from "./letter.ts";

const OUT_DIR = process.env.MAKEFUN_OUTPUT ?? "/output";
mkdirSync(OUT_DIR, { recursive: true });

const canvas = composeInvitation();
const png = canvas.toPng();
if (png.length > 1_048_576) {
  throw new Error(`entry.png too large: ${png.length} bytes (cap 1 MiB)`);
}
const target = join(OUT_DIR, "entry.png");
writeFileSync(target, png);

// Keep a local mirror for inspection whenever the sandbox dir differs.
if (OUT_DIR !== "./out") {
  mkdirSync("./out", { recursive: true });
  writeFileSync("./out/entry.png", png);
}

console.log(`wrote ${target} (${png.length} bytes, 1024x1024)`);
console.log(letterAsText());
