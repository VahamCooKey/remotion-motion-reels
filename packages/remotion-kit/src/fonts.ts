import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadInterTight } from '@remotion/google-fonts/InterTight';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

const inter = loadInter('normal', {
  weights: ['400', '500', '600'],
  subsets: ['latin'],
});
const interTight = loadInterTight('normal', {
  weights: ['300', '400', '500', '600'],
  subsets: ['latin'],
});
const jetBrainsMono = loadJetBrainsMono('normal', {
  weights: ['500'],
  subsets: ['latin'],
});

export const interFontFamily = inter.fontFamily;
export const displayFontFamily = interTight.fontFamily;
export const monoFontFamily = jetBrainsMono.fontFamily;
