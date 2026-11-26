import words from './words.json';

export const FPS = 30;
// Silent frames before the VO starts, so the hook can build in before "AI".
export const LEAD = 15;
export const TOTAL_DURATION_FRAMES = 870 + LEAD;

export const toFrames = (seconds: number) => Math.round(seconds * FPS);

// Whisper folds the pause before a phrase into its first word, so those words would pop in early.
// Measured voice onsets (seconds, from the VO loudness) override the Whisper start.
const ONSET: Record<number, number> = { 6: 2.15, 10: 4.65, 12: 5.78, 16: 8.7, 25: 12.66, 32: 16.52, 43: 22.92, 50: 26.22 };

// Timeline time (seconds) of word #i in words.json (Whisper word timestamps, shifted by the lead-in).
export const at = (i: number) => (ONSET[i] ?? words.words[i].start) + LEAD / FPS;
export const end = (i: number) => words.words[i].end + LEAD / FPS;

// [absolute start frame (VO time, before the lead-in), length of the transition INTO this scene (0 = hard cut), ambient intensity].
// The transition into scene i runs over [start, start + into].
const CUTS: [number, number, number][] = [
  [0, 0, 0.55],
  [100, 12, 0.3], // quick staggered lift-out of the hook, capabilities rise in underneath
  [259, 0, 0.35], // hard cut on "Forget"
  [366, 12, 0.3], // circle reveal out of the clicked "Meet the agents" button
  [536, 8, 1], // glitch cut into "Voice. Video. Real."
  [664, 14, 0.8], // light sweep into the CTA
].map(([from, into, ambient], i): [number, number, number] => [i === 0 ? 0 : from + LEAD, into, ambient]);

export const SCENES = CUTS.map(([from, into, ambient], i) => ({
  from,
  into,
  ambient,
  duration: (i < CUTS.length - 1 ? CUTS[i + 1][0] + CUTS[i + 1][1] : TOTAL_DURATION_FRAMES) - from,
}));

// Frame where the cursor clicks "Meet the agents"; the circle reveal into scene 4 starts here.
export const AGENTS_CLICK = SCENES[3].from;
