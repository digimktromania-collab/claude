import { Composition } from "remotion";
import { TL } from "./lib";
import { Main } from "./Main";

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Main} durationInFrames={TL.durationInFrames} fps={30} width={1080} height={1920} />
);
