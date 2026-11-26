import React from "react";
import { Composition } from "remotion";
import { ArtCraftV3, DURATION } from "./v3/video";

// Shipped 2026-10-13: the Instagram cut ends on Follow, the YouTube Shorts cut on Subscribe + bell.
// Earlier V1/V2 compositions live in archive/v1-v2 (Root-v2.tsx registers them).
export const Root: React.FC = () => (
  <>
    <Composition id="ArtCraft-Reel-V3" component={ArtCraftV3} width={1080} height={1920} fps={30} durationInFrames={DURATION} defaultProps={{ lens: 24, cta: "follow" as const }} />
    <Composition id="ArtCraft-Reel-V3-YT" component={ArtCraftV3} width={1080} height={1920} fps={30} durationInFrames={DURATION} defaultProps={{ lens: 24, cta: "subscribe" as const }} />
  </>
);
