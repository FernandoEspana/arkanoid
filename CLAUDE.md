# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Arkanoid/Breakout game built with plain HTML, CSS, and JavaScript — **zero dependencies**. No build step, no package manager, no framework. The game itself is not implemented yet; only the sprite-rendering layer (`assets/spritesheet.js`) and the spec-driven workflow exist so far.

Keep it dependency-free. Do not introduce npm, bundlers, or frameworks unless a spec explicitly calls for it.

## Running

There is no build. Open `index.html` in a browser, or serve the folder statically (e.g. `python3 -m http.server`) so the spritesheet PNG loads over HTTP rather than `file://`.

## Spec-driven workflow

Feature work follows a two-command spec flow. Do not write feature code outside it.

- **`/spec <description>`** — designs a spec through guided questions, writes it to `specs/NN-slug.md` in `Draft` state. Never writes code; produces only the `.md`.
- **`/spec-impl <NN-slug>`** — implements an **already-`Approved`** spec. Refuses any other state (`Draft`, `In review`, etc.). Creates/switches to branch `spec-NN-slug`, then implements the plan step by step, pausing after each step for diff review.

Rules that matter when operating here:
- A spec only becomes `Approved` by human edit — never flip the state yourself.
- Specs are numbered sequentially (`01-`, `02-`…); the next number comes from scanning `specs/`.
- `specs/.spec-config.yml` holds `AutoCreateBranch` (default `true`). When `false`, `/spec-impl` asks `[y/N]` before creating the branch.
- Skill replies match the language of the initiating prompt (the README and skills are authored expecting Spanish or English).
- Skill definitions live in both `.claude/skills/` and `.agents/skills/` (the `.agents` copies are the source with `template.md`). `skills-lock.json` pins them to the `Klerith/fernando-skills` GitHub source.

## Spritesheet rendering (`assets/spritesheet.js`)

The only implemented module. Draws from `assets/spritesheet-breakout.png`, which is copied into an offscreen canvas on load so pixels can be read/drawn without CORS taint.

- `loadSpritesheet(cb)` — async image load; queues `cb`s and fires them once the sheet is ready. Call before any drawing; `drawSprite`/`drawFrame` no-op until loaded.
- `drawSprite(ctx, name, x, y, w, h)` — `name` is a key in `SPRITES` (`paddle`, `ball`), or `block_<color>` to index `SPRITES.blocks` (e.g. `block_red`).
- `drawFrame(ctx, frame, ...)` — draws one explosion animation frame; `EXPLOSION_FRAMES[color]` is a 4-frame array, `EXPLOSION_DURATION` = 150ms total.
- Sprite coordinates are hard-coded source rects (`sx/sy/sw/sh`) into the sheet. Blocks are 32×16, paddle 162×14, ball 16×16.

## Conventions

- Source rect coordinates use origin top-left; blocks/ball/paddle dimensions above are the sheet's native sizes.
- The existing code uses spaces inside parens (`f( x )`) and `const`/`let`. Match this style.
