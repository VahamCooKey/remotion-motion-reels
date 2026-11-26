# Remotion motion reels

Two motion-graphics reels written entirely as code in [Remotion](https://www.remotion.dev) (React + TypeScript). Every title, chart, counter, card, cursor, rebuilt app interface, camera move and transition is a React component. A new version of a reel is a re-render, not a re-edit.

Case study: https://ganeshdg.com/work/automated-content

| Reel | Format | Length | What it is |
| --- | --- | --- | --- |
| [`reels/ai-advancements`](reels/ai-advancements) | 1080×1440, 30 fps | 30 s | A year of AI in 30 seconds. Kinetic type, glass cards, glow charts and live counters, all drawn in code. |
| [`reels/artcraft`](reels/artcraft) | 1080×1920, 30 fps | 46 s | Four free alternatives to Adobe apps, with each app's interface rebuilt and animated in code. Two cuts: Instagram (Follow end card) and YouTube Shorts (Subscribe end card). |

## How the output is driven

- **Word timing.** The voiceover is transcribed with Whisper to get a timestamp for every word (`src/data/words.json`). A script corrects each one against the measured voice onset, and scenes, text reveals and cuts are timed from this data (`src/data/timing.ts` in AI Advancements), so animation lands on the syllable.
- **Scene data.** Each scene reads its content (headlines, chart values, counters, which component to use) as data and props, not hand-placed layers.
- **Design tokens.** Each look has a token file in `packages/remotion-kit/tokens/` with colours, type, spacing, springs, easing, effect strengths and sound levels. The blue AI Advancements look and the warm ArtCraft look are separate design systems built from the same approach.
- **Sound design as code.** Sound effects are placed from a cue list with each file's measured peak frame, so the loudest moment of every sound lands exactly on its hit. Music ducks under the voice with volume curves.

## Run it

Requires Node 20+.

```sh
npm install
npm run icons -w artcraft        # downloads the product icons the ArtCraft reel shows
npm run start -w ai-advancements # Remotion Studio, live preview with a timeline
npm run start -w artcraft
```

## Export to video

```sh
npm run render -w ai-advancements   # out/ai-advancements.mp4
npm run render -w artcraft          # out/artcraft.mp4 (Instagram cut)
npm run render:yt -w artcraft       # out/artcraft-yt.mp4 (YouTube Shorts cut)
```

Remotion renders every frame of the composition in headless Chromium and encodes the result to an H.264 MP4 with FFmpeg. The ArtCraft config renders on the GPU through Chromium's ANGLE backend (`Config.setChromiumOpenGlRenderer('angle')` in `remotion.config.ts`), which made my renders about 8× faster than the default.

## Audio is not included

The music and sound effects are third-party licensed, so no audio files are in this repository. The reels render silently by default. To hear them, add your own files and set `WITH_AUDIO = true` in each reel's `src/audio.ts`:

- **AI Advancements** (`reels/ai-advancements/public/`): `VO.mp3`, `music.mp3`, and `sfx/` with `click`, `glitch`, `impact`, `riser`, `shimmer` and `whoosh` (`.mp3`).
- **ArtCraft** (`reels/artcraft/public/audio/`): `vo.wav`, `music.wav`, and `click`, `key-1`, `key-2`, `key-3`, `lens-focus`, `metallic`, `riser`, `scan`, `shutter`, `stamp-a`, `stamp-b`, `success`, `thump` and `tick-1` (`.wav`).

With audio off, the AI Advancements ribbon that normally reacts to the voice follows a smooth noise curve instead.

## Layout

```
packages/remotion-kit/   shared scene components, transitions, fonts and design tokens
reels/ai-advancements/   6 scenes, word-timed data, sound design
reels/artcraft/          v3 scenes, software-UI chrome, camera and lens effects
```

## Credits

- Product icons are the property of their owners and are downloaded from the official sources listed in `reels/artcraft/public/lib/creative-design/brands/SOURCES.md`; they are not part of this repository's licence.
- Fonts: Inter, Inter Tight and JetBrains Mono through `@remotion/google-fonts`.
- Built with Remotion. Remotion has its own licence terms for companies: see https://www.remotion.dev/license.

## License

Code and the original artwork in this repository: MIT. See [LICENSE](LICENSE).

Made by Ganesh Datta G · https://ganeshdg.com
