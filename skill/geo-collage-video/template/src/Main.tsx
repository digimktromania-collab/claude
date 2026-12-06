import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { Cuts } from "./Cuts";
import { Music } from "./kit";
import { faceAt, PANEL_H, splitOffset, splitProgress, zoomAt } from "./layout";
import { BEIGE, ORANGE, TL } from "./lib";
import { FullGraphics, PanelGraphics, Sounds } from "./story/Story";

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(frame / (TL.durationInFrames - 1)) * 100}%`, background: ORANGE }} />;
};

/**
 * Layout engine — do not edit per video. Per-video work happens in story/Story.tsx and edit.json.
 * Full mode: her footage fills the frame. Split mode: a beige panel slides down (top 900 px),
 * her face moves into the lower window. Graphics never touch her face.
 */
export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const p = splitProgress(frame);
  const [cx, cy] = faceAt(frame);
  const zoom = 1 + (zoomAt(frame) - 1) * (1 - p);
  const ty = splitOffset(frame) * p;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translateY(${ty}px) scale(${zoom})`, transformOrigin: `${cx}px ${cy}px`, filter: "contrast(1.06) saturate(1.1) brightness(1.02)" }}>
        <Cuts />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 62%, rgba(0,0,0,0.32) 100%)" }} />

      <FullGraphics />

      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, transform: `translateY(${(p - 1) * (PANEL_H + 20)}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: BEIGE, backgroundImage: "radial-gradient(rgba(31,30,29,0.09) 2px, transparent 2px)", backgroundSize: "34px 34px", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", overflow: "hidden" }}>
          <PanelGraphics />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -8, height: 8, background: ORANGE }} />
      </div>

      <Captions />
      <ProgressBar />
      <Music speech={TL.speech as [number, number][]} total={TL.durationInFrames} />
      <Sounds />
    </AbsoluteFill>
  );
};
