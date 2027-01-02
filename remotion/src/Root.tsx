import React from "react";
import { Composition } from "remotion";
import { FPS, H, TOTAL_SEC, W } from "./theme";
import { TrojanVideo } from "./Video";
import { DURATION } from "./v6/shared";
import { V1Noir } from "./v6/V1Noir";
import { V2Swiss } from "./v6/V2Swiss";
import { V3Kinetic } from "./v6/V3Kinetic";
import { V4Terminal } from "./v6/V4Terminal";
import { V5Soft } from "./v6/V5Soft";
import { loadFonts } from "./theme";
import { Cooking, COOK_TOTAL } from "./cook/Cooking";
import { Cooking2, COOK2_TOTAL } from "./cook/Cooking2";
import { PowerVideo, PE_TOTAL } from "./pe/PowerVideo";
import { ProductPromo, JERSEY_09, PROMO_BEATS } from "./tiktok/ProductPromo";
import { Review, JERSEY_REVIEW } from "./tiktok/Review";

loadFonts();

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TrojanAwareness" component={TrojanVideo} durationInFrames={Math.ceil(TOTAL_SEC * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="V1-Noir" component={V1Noir} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="V2-Swiss" component={V2Swiss} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="V3-Kinetic" component={V3Kinetic} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="V4-Terminal" component={V4Terminal} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Cooking-AyamMasakLemak" component={Cooking} durationInFrames={Math.ceil(COOK_TOTAL * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="TikTok-Jersey09" component={ProductPromo} defaultProps={JERSEY_09} durationInFrames={Math.ceil(PROMO_BEATS * 0.48 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="TikTok-Review-Jersey09" component={Review} defaultProps={JERSEY_REVIEW} durationInFrames={Math.ceil(JERSEY_REVIEW.cues.total * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Cooking-v2" component={Cooking2} durationInFrames={Math.ceil(COOK2_TOTAL * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="PowerElectronics-BM" component={PowerVideo} durationInFrames={Math.ceil(PE_TOTAL * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V5-Soft" component={V5Soft} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
  </>
);
