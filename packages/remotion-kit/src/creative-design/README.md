# Creative & Design reel kit

The motion system behind the ArtCraft reel (`reels/artcraft`). Use it for 1080×1920, 30 fps kinetic explainers.

- **Tokens:** `packages/remotion-kit/tokens/creative-design.tokens.json`. Every colour, type size, spring, easing, effect strength and sound level that shipped.
- **Assets:** `reels/artcraft/public/lib/creative-design/` (`fx/lens-map.png`, `props/` chrome bust, orb, monitor). Product icons are downloaded by `npm run icons`. Components load them with `staticFile('lib/…')`.

```tsx
import {Words, Shot, Cursor, Field, Halo, Grain, Vignette, LensDefs, Cues, useFocusPull, cameraCues} from '@studio/remotion-kit/creative-design';
```

## Modules

| File | What it gives you |
| --- | --- |
| `core.tsx` | `sans` (Inter), `Watermark`, `wordFrame`, `ramp`, `pop` (spring), `mix`, easings (`out`, `inOut`, `whip`, `pushIn`), colours `C`, `gradText`, `Words` (kinetic headline), `Icon`, `Pill`, `Shot` (scene shell), `Cursor` (arrow / lasso / Illustrator pen), `Keycap` |
| `fx.tsx` | `Field` (animated background), `Halo` (one travelling light rig), `DepthIcons` (blurred floating icons), `Grain`, `Vignette`, `LensDefs` (corner chromatic aberration), `useShake` |
| `chrome.tsx` | Dim software-UI primitives: `Panel`, `Row`, `Tools`, `Ruler`, `Status` |
| `sound.tsx` | `Cues` (peak-aligned SFX), `useFocusPull` (camera-refocus cut), `cameraCues` (lens focus on cuts, shutter on chapters) |

## Stage recipe (layer order)

```
<LensDefs strength={24}/>
<AbsoluteFill style={{filter: 'url(#lens)'}}>            // corner CA over everything but the watermark
  <AbsoluteFill background=#010101 font=Inter>
    <AbsoluteFill transform={shake + focusPull}>           // camera: shake on 2-3 hits, refocus on every cut
      <Field/> <Halo keys flashes/> <DepthIcons items/> <Scenes/>
    </AbsoluteFill>
    <Vignette/> <Grain/>
  </AbsoluteFill>
</AbsoluteFill>
<Watermark platform/>   // Instagram or YouTube mark + handle, bottom-left 76/145, fades before the end card
<Audio/>       // VO at frame 3, music 0.3 with a dip under the honest beat, <Cues/>
```

## How the motion works

- **Timing comes from the VO.** Transcribe word timings (`words.json`) and set every `at` with `wordFrame(t)`. Headline words rise out of blur on their own word, so the screen reads in sync with the voice.
- **Type leads.** Inter 800, -0.045em, 120 to 230 px headlines at `top: 250`, one gradient accent word per headline, light (300) words for contrast. `Words` pads accent words for descenders (the "g" in Beginners was clipped once).
- **Scenes are shots, not slides.** `Shot` enters and exits with a camera move: `rise`, `drop`, `zoomIn`, `zoomOut`, `iris` (circle grows from centre, no blur), `mask` (reveals upward, no blur). Vary entries per scene; use `none` when the scene animates its own entry, so nothing double-animates.
- **Connective tissue.** One `Halo` keyframed across the reel; product icons that persist and transform (Adobe icons slam into slots, flip into Craft icons, become a row under the price, a 2×2 choice, then collapse into the profile avatar); the four app scenes sit on one horizontal strip and whip-pan between them (`whip` easing, horizontal blur by velocity).
- **Cuts are a camera refocus.** `useFocusPull(cuts)`: 7 frames in, blur 7 px, +22% brightness, +2.5% scale, sharp 6 frames later. Pair it with `cameraCues(cuts, chapters)` so the lens click lands on the cut. No diagonal light streaks, no wipes.
- **Elements enter from fully off frame** and stay hidden until they move (calendar −1500 px, cards −1150 px). The user flagged partly visible cards twice.
- **Cursor only with a job, as the real tool.** Lasso traces a selection, Illustrator Pen places anchors and pulls handles, the arrow drags an easing handle, scrubs a playhead, drags a marquee selection over a word, hovers the four apps and clicks Follow/Subscribe. Keys: `[frame, x, y, click?]`.
- **Background is edge-only and always moving.** `Field`: drifting orange radial from the bottom into black, corner dot grids, top/bottom square grid bands, 30 slow plus/plus-box/square/dashed/ring shapes on the edge bands, corner brackets and scrolling tick rails. Never in the centre.
- **App scenes sit inside software.** Use `chrome.tsx` panels at 62% (45% in busy scenes) that react to the action: lit tool while tracing, a Mask layer appearing, an anchor counter, live property values, level meters.
- **Honest beat gets a visual peak.** A stamp ("NOT YET.") lands on the word, holds through the cut and becomes the next scene's status tag.

## Sound

Read `assets/sfx/README.md` and `tokens.sound`. Align each cue's peak (`peak_frame_30fps` in `assets/sfx/manifest.json`) to its hit. Shipped levels: lens focus 0.0625 on every cut (trim 18), shutter 0.11 on chapter changes, one riser 0.07, thumps 0.25 to 0.3 on slams, stamp 0.4 to 0.45, clicks 0.14 to 0.3 only on real clicks, keys 0.3, ticks 0.06 every 3 frames on a price roll, success 0.25, music 0.3 dipping to 0.5× under the honest beat. No whooshes.

## Rendering and QA

1. `npx remotion render src/index.ts <id> out/<name>-full.mp4 --crf=20 --concurrency=8 --overwrite`, then `ffmpeg -i … -vf scale=720:1280 -c:v libx264 -crf 22 -c:a copy …-review.mp4` for review. High quality only after approval.
2. Always pass `--overwrite`; without it Remotion keeps the old file and you review a stale cut.
3. Stills come from a bundle (`npx remotion bundle … --out-dir=out/v3-bundle`; `npx remotion still out/v3-bundle <id> f.png --frame=N --overwrite`). Rebuild the bundle after any source change.
4. Never draw on-screen text with SVG `<text>`: it jumps between frames in parallel renders and stills don't show it. Check suspected shake by comparing consecutive frames of a short `--frames=a-b --concurrency=8` render.
5. On Windows, run Python with `-X utf8`; ffmpeg's `drawtext` crashes on this machine.
6. Instagram and YouTube versions are one component with a `cta` prop (`follow` / `subscribe`): different end card, watermark icon and an extra bell click.

## Not in the kit (rejected)

Diagonal light streaks on cuts, a centre-following grid patch and orbit rings, hand-drawn circles around words, 3D prop cursors (the chrome nib), heavy or centre chromatic aberration, glass cards, whooshes.
