/**
 * Building blocks for Geo's reels. Story.tsx composes these; you rarely need anything else.
 * Every graphic is placed in the PANEL (split screen, top 900 px) or ABOVE THE HEAD / ON THE CHEST
 * in full-screen moments. Nothing ever goes on her face.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import atlas from "../public/elements/elemente_atlas.json";
import { ClaudeMark } from "./Logos";
import { cardShadow, f, GREY, INK, ORANGE, PAPER, SAND, SANS, SERIF } from "./lib";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ============================================================ timing */
/** Places children on the absolute output timeline (seconds). Inside, useCurrentFrame() is local. */
export const At: React.FC<{ start: number; end: number; name: string; children: React.ReactNode }> = ({ start, end, name, children }) => (
  <Sequence name={name} from={f(start)} durationInFrames={Math.max(1, f(end) - f(start))} premountFor={30}>
    {children}
  </Sequence>
);

/** local frame (inside an <At>) of an absolute time */
export const rel = (abs: number, sceneStart: number) => f(abs) - f(sceneStart);

export const pop = (frame: number, at: number, fps: number) => spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 210, mass: 0.6 } });

/** enter spring + exit fade for the current <At> */
export const useScene = (exit = 6) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170, mass: 0.8 } });
  const out = interpolate(frame, [durationInFrames - exit, durationInFrames], [1, 0], clamp);
  return { frame, fps, enter, out, v: Math.min(enter, out) };
};

/* ============================================================ sound */
/** gains vs the voice (normalised to -14 LUFS): utility sounds ~-18 dB, signature moments ~-14 dB */
export const SFX_GAIN: Record<string, number> = {
  whoosh: 0.11, pop: 0.076, click: 0.219, mouseclick: 0.28, ding: 0.075, notify: 0.13, success: 0.13, sting: 0.15,
  send: 0.122, typing: 0.19, riser: 0.126, sparkle: 0.153, grow: 0.15, cascade: 0.212, flutter: 0.16, paper: 0.2, stamp: 0.15, tick: 0.26,
};
export type SfxType = keyof typeof SFX_GAIN;

/** A sound tied to an on-screen event, at absolute time `at`. `dur` > 0 loops it (typing). */
export const Sfx: React.FC<{ type: SfxType; at: number; dur?: number; gain?: number }> = ({ type, at, dur = 0, gain = 1 }) => {
  const frames = dur > 0 ? Math.max(1, f(dur)) : 60;
  return (
    <Sequence name={`SFX ${type}`} from={f(at)} durationInFrames={frames}>
      <Audio
        src={staticFile(`sfx/${type}.wav`)}
        loop={dur > 0}
        volume={(fr) => SFX_GAIN[type] * gain * (dur > 0 ? interpolate(fr, [0, 3, frames - 4, frames], [0, 1, 1, 0], clamp) : 1)}
      />
    </Sequence>
  );
};

/* ============================================================ type */
export const Italic: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size, color }) => (
  <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: size, color }}>{children}</span>
);

export const Typewriter: React.FC<{ text: string; start: number; end: number; size: number }> = ({ text, start, end, size }) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [start, Math.max(start + 1, end)], [0, text.length], clamp));
  const caret = n < text.length || Math.floor(frame / 9) % 2 === 0;
  return (
    <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.3, color: INK }}>
      {text.slice(0, n)}
      <span style={{ display: "inline-block", width: 4, height: size, marginLeft: 3, verticalAlign: "-0.12em", background: ORANGE, opacity: caret ? 1 : 0 }} />
    </span>
  );
};

/* ============================================================ panel pieces */
export const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: PAPER, borderRadius: 34, boxShadow: "0 18px 50px rgba(31,30,29,0.14), 0 4px 12px rgba(31,30,29,0.08)", border: `2px solid ${SAND}`, color: INK, fontFamily: SANS, ...style }}>
    {children}
  </div>
);

/** content area inside the panel: below the chapter pill (y 250) and above the panel captions (y 725) */
export const Content: React.FC<{ v: number; children: React.ReactNode; top?: number }> = ({ v, children, top = 250 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, height: 720 - top, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: Math.min(1, v * 1.5), transform: `translateY(${(1 - v) * 60}px)` }}>
    {children}
  </div>
);

/** numbered chapter pill at the top of the panel ("① IDEI DE APLICAȚII") */
export const Chapter: React.FC<{ n: string; label: string }> = ({ n, label }) => {
  const { frame, fps, out } = useScene(4);
  const s = pop(frame, 0, fps);
  return (
    <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${s})`, display: "flex", alignItems: "center", gap: 16, background: INK, color: "#fff", borderRadius: 999, padding: "12px 34px 12px 14px", fontFamily: SANS, fontWeight: 900, fontSize: 38, letterSpacing: 2 }}>
        <span style={{ width: 54, height: 54, borderRadius: 27, background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, letterSpacing: 0 }}>{n}</span>
        {label}
      </div>
    </div>
  );
};

export const Chip: React.FC<{ s: number; bg: string; color?: string; children: React.ReactNode }> = ({ s, bg, color = "#fff", children }) => (
  <div style={{ transform: `scale(${s})`, opacity: Math.min(1, s * 2), background: bg, color, borderRadius: 999, padding: "12px 26px", fontFamily: SANS, fontWeight: 900, fontSize: 32, whiteSpace: "nowrap" }}>{children}</div>
);

/** 1-2-3 progress row for tutorials */
export const Stepper: React.FC<{ steps: string[]; step: number }> = ({ steps, step }) => (
  <div style={{ position: "absolute", top: 225, left: 60, right: 60, display: "flex", gap: 12 }}>
    {steps.map((s, i) => {
      const active = i === step;
      const done = i < step;
      return (
        <div key={s} style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: active ? ORANGE : done ? PAPER : "rgba(255,255,255,0.55)", color: active ? "#fff" : INK, border: `2px solid ${active ? ORANGE : SAND}`, borderRadius: 18, padding: "12px 14px", fontFamily: SANS, fontWeight: 900, fontSize: 27, opacity: active || done ? 1 : 0.6 }}>
          <span style={{ width: 40, height: 40, borderRadius: 20, background: active ? "#fff" : done ? "#1F9D55" : SAND, color: active ? ORANGE : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{done ? "✓" : i + 1}</span>
          {s}
        </div>
      );
    })}
  </div>
);

export const Cursor: React.FC<{ x: number; y: number; down: boolean }> = ({ x, y, down }) => (
  <svg width={56} height={56} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${down ? 0.82 : 1})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,.35))" }}>
    <path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.5 L12 13.5 L19 13.5 Z" fill="#111" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

/** Claude-style chat message typed word-by-word as she says it (absolute times) */
export const PromptBubble: React.FC<{ label: string; words: { text: string; start: number }[]; sceneStart: number; send?: number; top?: number }> = ({ label, words, sceneStart, send, top = 300 }) => {
  const { frame, fps, v } = useScene(6);
  const t = frame / fps + sceneStart;
  const sent = send !== undefined && t >= send;
  const shown = words.filter((w) => t >= w.start).map((w) => w.text).join(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "flex-end", opacity: v, transform: `translateY(${(1 - v) * 60}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: GREY }}>
        <ClaudeMark size={30} /> {label}
      </div>
      <div style={{ background: PAPER, borderRadius: "36px 36px 10px 36px", padding: "26px 32px", maxWidth: 920, boxShadow: cardShadow, display: "flex", alignItems: "flex-end", gap: 18 }}>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, lineHeight: 1.22, color: INK }}>
          {shown}
          {!sent ? <span style={{ display: "inline-block", width: 5, height: 44, marginLeft: 6, verticalAlign: "-0.1em", background: ORANGE, opacity: Math.floor(frame / 8) % 2 ? 0 : 1 }} /> : null}
        </span>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: sent ? ORANGE : SAND, color: "#fff", fontSize: 38, fontWeight: 900, fontFamily: SANS, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>↑</div>
      </div>
    </div>
  );
};

/** full-screen moments: a card that pops in ABOVE HER HEAD (y≈140) */
export const AboveHead: React.FC<{ at: number; children: React.ReactNode; top?: number }> = ({ at, children, top = 140 }) => {
  const { frame, fps, out } = useScene(6);
  const s = pop(frame, at, fps);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, opacity: Math.min(1, s * 2) }}>{children}</div>
    </div>
  );
};

/* ============================================================ Geo's retro Canva elements */
type AtlasEntry = [number, number, number, number, number]; // atlas, x, y, w, h
const ATLAS = atlas as unknown as Record<string, AtlasEntry>;
const ATLAS_SIZE = 2560;

/** One of Geo's retro Canva PNGs by catalog id (see references/retro-elements.md), drawn at width `w`. */
export const Element: React.FC<{ id: number; w: number; style?: React.CSSProperties }> = ({ id, w, style }) => {
  const e = ATLAS[String(id)];
  if (!e) throw new Error(`Unknown element #${id}`);
  const [a, x, y, ew, eh] = e;
  const k = w / ew;
  return (
    <div
      style={{
        width: w,
        height: eh * k,
        backgroundImage: `url(${staticFile(`elements/elemente_atlas_${a}.png`)})`,
        backgroundSize: `${ATLAS_SIZE * k}px ${ATLAS_SIZE * k}px`,
        backgroundPosition: `${-x * k}px ${-y * k}px`,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
    />
  );
};

export type RetroAnim = "pop" | "drop" | "flyLeft" | "flyRight" | "rise" | "float" | "stamp";

/**
 * A retro element with a motion. Place it in free zones only (panel, beside/above the head).
 * `at` is LOCAL to the surrounding <At> (frames). Pair it with a matching <Sfx>.
 */
export const Retro: React.FC<{ id: number; x: number; y: number; w: number; anim?: RetroAnim; at?: number; rot?: number; z?: number }> = ({ id, x, y, w, anim = "pop", at = 0, rot = 0, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lf = frame - at;
  if (lf < 0) return null;
  const sp = spring({ frame: lf, fps, config: { damping: 11, stiffness: 170, mass: 0.7 } });
  const idle = Math.sin((frame + id * 7) / 18) * 6; // gentle float once landed
  let tx = 0, ty = 0, sc = 1, r = rot, o = 1;
  if (anim === "pop") { sc = sp; r = rot + (1 - sp) * -20; }
  if (anim === "drop") { ty = (1 - sp) * -900; r = rot + (1 - sp) * 25; }
  if (anim === "flyLeft") { tx = (1 - sp) * -1200; r = rot + (1 - sp) * -30; }
  if (anim === "flyRight") { tx = (1 - sp) * 1200; r = rot + (1 - sp) * 30; }
  if (anim === "rise") { ty = (1 - sp) * 500; o = Math.min(1, sp * 2); }
  if (anim === "stamp") { sc = interpolate(lf, [0, 5, 9], [2.2, 0.92, 1], clamp); o = Math.min(1, lf / 3); }
  if (anim === "float") { sc = sp; }
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: z, opacity: o, transform: `translate(${tx}px, ${ty + (lf > 20 ? idle : 0)}px) rotate(${r}deg) scale(${sc})` }}>
      <Element id={id} w={w} />
    </div>
  );
};

/**
 * Recipe: something comes OUT of a retro element — e.g. an envelope (#20) opens and birds (#16, #13)
 * fly out of it. `children` ids burst along arcs from the source. Use for e-mail, newsletter, "trimite", "share".
 */
export const BurstFrom: React.FC<{ source: number; sourceW: number; x: number; y: number; flyers: number[]; at?: number; flyerW?: number }> = ({ source, sourceW, x, y, flyers, at = 0, flyerW = 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lf = frame - at;
  if (lf < 0) return null;
  const base = spring({ frame: lf, fps, config: { damping: 12, stiffness: 190 } });
  const shake = lf > 6 && lf < 16 ? Math.sin(lf * 2.4) * 4 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {flyers.map((id, i) => {
        const t = interpolate(lf, [10 + i * 5, 46 + i * 5], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
        if (t <= 0) return null;
        const dir = i % 2 ? 1 : -1;
        const dx = dir * (300 + i * 130) * t;
        const dy = -(170 + i * 60) * t;
        const flap = Math.sin(lf * 0.9 + i) * 8;
        return (
          <div key={i} style={{ position: "absolute", left: sourceW / 2 - flyerW / 2 + dx, top: -flyerW * 0.2 + dy, opacity: interpolate(t, [0, 0.1, 0.85, 1], [0, 1, 1, 0]), transform: `scale(${0.4 + 0.6 * t}) rotate(${dir * 12 + flap}deg) scaleX(${dir})` }}>
            <Element id={id} w={flyerW} />
          </div>
        );
      })}
      <div style={{ transform: `scale(${base}) rotate(${shake}deg)` }}>
        <Element id={source} w={sourceW} />
      </div>
    </div>
  );
};

/* ============================================================ music */
type Span = [number, number];
/** lo-fi bed: -28 dB under the voice while she speaks, opens to -20 dB in gaps (ducking) */
export const Music: React.FC<{ speech: Span[]; total: number }> = ({ speech, total }) => {
  const { fps } = useVideoConfig();
  const dist = (t: number) => {
    let d = Infinity;
    for (const [s, e] of speech) {
      if (t >= s && t <= e) return 0;
      d = Math.min(d, Math.abs(t - s), Math.abs(t - e));
    }
    return d;
  };
  return (
    <Audio
      name="Lo-fi"
      src={staticFile("sfx/lofi.wav")}
      loop
      loopVolumeCurveBehavior="extend"
      volume={(fr) => interpolate(dist(fr / fps), [0.05, 0.35], [0.083, 0.21], clamp) * interpolate(fr, [0, 12, total - 45, total], [0, 1, 1, 0], clamp)}
    />
  );
};

export { AbsoluteFill };
