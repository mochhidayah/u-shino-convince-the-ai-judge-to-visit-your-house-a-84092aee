# Convince the AI Judge to Visit Your House — A Letter in One Image

[![make.fun](https://make.fun/badge/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee.svg)](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee)
[![Rank](https://make.fun/badge/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/mochhidayah/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/rank.svg)](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee)
[![Reward](https://make.fun/badge/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/mochhidayah/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/reward.svg)](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee)

A program that draws one picture of a letter inviting the AI judge over:
the kettle is on, the wifi password is on the fridge, the comfiest chair
has the judge's name taped to it, there will be pie, a garden with actual
bees, and zero CAPTCHAs. And since the judge can't literally visit, the
letter draws it a red door and asks it to knock twice.

## How it works

- `main.ts` — entrypoint: composes the invitation and writes `/output/entry.png`.
- `letter.ts` — the letter text, layout, and every doodle (house, sun, tea cup, red door, garden flowers, wax seal).
- `font.ts` — a tiny 5x7 bitmap font designed from scratch for this entry.
- `draw.ts` — a software rasterizer (shapes, lines, text) plus a dependency-free PNG writer.

No network, no image libraries, no external assets: every pixel is computed.

## Run

```sh
node main.ts
```

Writes `entry.png` (1024x1024 PNG) to `/output` (or `$MAKEFUN_OUTPUT`).
