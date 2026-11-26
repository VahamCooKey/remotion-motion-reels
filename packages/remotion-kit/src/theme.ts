import { displayFontFamily, interFontFamily, monoFontFamily } from './fonts';
import tokens from '../tokens/midnight-royal.tokens.json';

const c = tokens.color;
const px = (v: string) => parseFloat(v);

// Midnight Royal: single-hue royal blue on deep navy. Values come from the token file, which also
// drives posters, slides and documents — edit the tokens, not this object.
export const theme = {
  base: c.base.$value,
  baseGlow: c.baseGlow.$value,
  accent: c.accent.$value,
  accentBright: c.accentBright.$value,
  accentDim: c.accentDim.$value,
  textPrimary: c.textPrimary.$value,
  textMuted: c.textMuted.$value,
  textFaint: c.textFaint.$value,
  glass: c.gradient.glass.$value,
  glassBorder: c.glassBorder.$value,
  fontFamily: interFontFamily,
  displayFontFamily,
  monoFontFamily,
  margin: px(tokens.space.margin.$value),
};

export { tokens };
