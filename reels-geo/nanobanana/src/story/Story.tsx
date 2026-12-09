/**
 * "Nano Banana: Split into layers" — Geo, 2026-12-09.
 * Hook + memory (full, face) → layers explainer over the loading screen (full, no zoom) → screen demo with top-band
 * labels (full, no zoom) → prompt vs manual (full, no zoom) → brand colours (split) → outro (full, no captions).
 * Face is very close to the camera here: full-screen graphics sit on the chest (y ≥ 1220), never above the head.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { At, Box, Chapter, clamp, Content, Element, Italic, pop, rel, Retro, Sfx, useScene } from "../kit";
import { B, cardShadow, GOLD, GREEN, GREY, INK, ORANGE, PAPER, SAND, SANS, SERIF, T, TE } from "../lib";

/* ---------------------------------------------------------------- poster mock (her demo image) */
type Pal = { bg: string; arch: string; sun: string; mug: string; text: string };
const ORIGINAL: Pal = { bg: "#F3EEE8", arch: "#E07A5F", sun: "#F7C948", mug: "#E8B99C", text: "#5B3A2E" };
const BRAND: Pal = { bg: "#F3ECE0", arch: "#1F9D55", sun: "#C6A15B", mug: "#D97757", text: "#1F1E1D" };
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
};
const palAt = (t: number): Pal => ({ bg: mix(ORIGINAL.bg, BRAND.bg, t), arch: mix(ORIGINAL.arch, BRAND.arch, t), sun: mix(ORIGINAL.sun, BRAND.sun, t), mug: mix(ORIGINAL.mug, BRAND.mug, t), text: mix(ORIGINAL.text, BRAND.text, t) });

/** one layer of the poster, drawn in a 400x540 box */
const Layer: React.FC<{ k: number; pal: Pal }> = ({ k, pal }) => (
  <svg width={400} height={540} viewBox="0 0 400 540" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {k === 0 ? <rect width={400} height={540} rx={18} fill={pal.bg} /> : null}
    {k === 0 ? <path d="M90 470 V250 A110 110 0 0 1 310 250 V470 Z" fill={pal.arch} /> : null}
    {k === 1 ? <circle cx={200} cy={255} r={62} fill={pal.sun} /> : null}
    {k === 2 ? (
      <g>
        <path d="M128 360 h128 v70 a40 40 0 0 1 -40 40 h-48 a40 40 0 0 1 -40 -40 z" fill={pal.mug} />
        <path d="M256 375 a28 28 0 0 1 0 52" stroke={pal.mug} strokeWidth={14} fill="none" />
      </g>
    ) : null}
    {k === 3 ? <text x={200} y={95} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} letterSpacing={3} fill={pal.text}>SLOW</text> : null}
    {k === 3 ? <text x={200} y={140} textAnchor="middle" fontFamily="Georgia, serif" fontSize={40} letterSpacing={3} fill={pal.text}>MORNINGS</text> : null}
    {k === 4 ? <text x={200} y={515} textAnchor="middle" fontFamily="Georgia, serif" fontSize={16} letterSpacing={2} fill={pal.text} opacity={0.7}>COFFEE · CALM · CREATE</text> : null}
  </svg>
);

const LAYER_NAMES = ["Background", "Sun", "Mug", "Headline text", "Tagline"];

/** poster that explodes into its 5 layers (3D exploded view) as `p` goes 0 → 1 */
const Poster: React.FC<{ p: number; pal: Pal; scale?: number }> = ({ p, pal, scale = 1 }) => (
  <div style={{ width: 400, height: 540, transform: `scale(${scale})`, perspective: 1400 }}>
    <div style={{ position: "relative", width: 400, height: 540, transformStyle: "preserve-3d", transform: `rotateX(${p * 58}deg) rotateZ(${-p * 32}deg)` }}>
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k} style={{ position: "absolute", left: 0, top: 0, width: 400, height: 540, transform: `translateZ(${p * k * 85}px)`, borderRadius: 18, background: k > 0 && p > 0.02 ? `rgba(255,253,248,${0.22 * p})` : undefined, border: k > 0 && p > 0.02 ? `3px solid rgba(217,119,87,${0.8 * p})` : undefined, boxShadow: p > 0.02 ? `0 ${20 * p}px ${40 * p}px rgba(31,30,29,${0.18 * p})` : undefined }}>
          <Layer k={k} pal={pal} />
        </div>
      ))}
    </div>
  </div>
);

/** the list of layer names, revealed one by one (top layer first, like her Layers panel) */
const LayerList: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {[4, 3, 2, 1, 0].map((k, i) => (
      <div key={k} style={{ opacity: i < n ? 1 : 0, transform: `translateX(${i < n ? 0 : 40}px)`, display: "flex", alignItems: "center", gap: 12, background: PAPER, border: `2px solid ${SAND}`, borderRadius: 18, padding: "10px 18px", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: INK, boxShadow: "0 8px 20px rgba(31,30,29,0.10)" }}>
        <span style={{ width: 36, height: 36, borderRadius: 18, background: ORANGE, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{5 - i}</span>
        {LAYER_NAMES[k]}
      </div>
    ))}
  </div>
);

/* ================================================================ full: hook + memory (chest) */
const ChestCard: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const { frame, fps, out } = useScene(6);
  const s = pop(frame, at, fps);
  return (
    <div style={{ position: "absolute", top: 1215, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${s}) rotate(-2deg)`, opacity: Math.min(1, s * 2) }}>{children}</div>
    </div>
  );
};

const Hook: React.FC = () => (
  <ChestCard at={rel(T("Google"), 0) - 4}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, background: PAPER, borderRadius: 30, padding: "14px 34px 14px 20px", boxShadow: cardShadow, fontFamily: SANS, color: INK }}>
      <span style={{ fontSize: 78 }}>🍌</span>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontWeight: 900, fontSize: 56, letterSpacing: -1 }}>Nano <Italic size={66} color={ORANGE}>Banana</Italic></span>
        <span style={{ fontWeight: 800, fontSize: 28, color: GREEN, letterSpacing: 1 }}>GRATUIT · DE LA GOOGLE</span>
      </div>
    </div>
  </ChestCard>
);

const Memory: React.FC = () => {
  const st = B("memory").start;
  return (
    <>
      <ChestCard at={rel(T("halucinații"), st) - 3}>
        <div style={{ background: INK, color: "#fff", borderRadius: 999, padding: "16px 40px", fontFamily: SANS, fontWeight: 900, fontSize: 54, boxShadow: cardShadow }}>
          🤯 câte <Italic size={64} color={ORANGE}>halucinații</Italic>!
        </div>
      </ChestCard>
      {/* retro accent: her question marks pop beside the shoulder */}
      <Retro id={69} x={790} y={1000} w={170} anim="pop" at={rel(T("Oh"), st)} rot={10} />
    </>
  );
};

/* ================================================================ layers explainer over the loading screen */
const LayersExplainer: React.FC = () => {
  const { frame, fps, v } = useScene(8);
  const st = B("layers").start;
  const card = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const splitAt = rel(T("Split"), st);
  const p = interpolate(frame, [splitAt, splitAt + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const labelsFrom = rel(T("bucățele"), st);
  const labels = Math.max(0, Math.min(5, Math.floor((frame - labelsFrom) / 5) + 1));
  const canva = rel(T("Canva"), st);
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <AbsoluteFill style={{ background: "rgba(243,236,224,0.94)", opacity: card }} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${pop(frame, splitAt - 2, fps)})`, background: ORANGE, color: "#fff", borderRadius: 999, padding: "12px 36px", fontFamily: SANS, fontWeight: 900, fontSize: 46, boxShadow: cardShadow }}>
          NOU: <Italic size={56}>Split into layers</Italic>
        </div>
      </div>
      <div style={{ position: "absolute", top: 450, left: 210, transform: `translateY(${(1 - card) * 120}px)`, opacity: card }}>
        <Poster p={p} pal={ORIGINAL} scale={1.05} />
      </div>
      <div style={{ position: "absolute", top: 560, right: 50 }}>
        <LayerList n={frame >= labelsFrom ? labels : 0} />
      </div>
      {/* her retro Canva logo pops when she compares it to Canva */}
      <Retro id={282} x={80} y={300} w={150} anim="pop" at={canva} rot={-8} />
    </AbsoluteFill>
  );
};

/* ================================================================ screen demo: top-band labels only */
const Label: React.FC<{ n: string; children: React.ReactNode; s: number }> = ({ n, children, s }) => (
  <div style={{ transform: `scale(${s})`, opacity: Math.min(1, s * 2), display: "flex", alignItems: "center", gap: 12, background: "rgba(31,30,29,0.88)", color: "#fff", borderRadius: 999, padding: "10px 28px 10px 10px", fontFamily: SANS, fontWeight: 900, fontSize: 40, boxShadow: cardShadow }}>
    <span style={{ width: 52, height: 52, borderRadius: 26, background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{n}</span>
    {children}
  </div>
);

const Demo: React.FC = () => {
  const { frame, fps, out } = useScene(6);
  const st = B("demo").start;
  const steps = [
    { n: "1", t: "Selectezi un element", at: T("soarele") },
    { n: "2", t: "Îi schimbi culoarea", at: T("culoare") },
    { n: "3", t: "Îl muți", at: T("miști obiectul") },
    { n: "4", t: "Orice strat: fundal, cană…", at: T("fundalul") },
  ];
  const cur = steps.reduce((acc, s, i) => (frame >= rel(s.at, st) ? i : acc), -1);
  const arrows = [
    { a: "↑", at: T("sus") },
    { a: "↓", at: T("jos") },
    { a: "←", at: T("stânga") },
    { a: "→", at: T("dreapta") },
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {cur >= 0 ? (
          <Label key={cur} n={steps[cur].n} s={pop(frame, rel(steps[cur].at, st), fps)}>
            {steps[cur].t}
          </Label>
        ) : (
          <Label n="▶" s={pop(frame, 0, fps)}>Uite cum funcționează</Label>
        )}
        {cur === 2 ? (
          <div style={{ display: "flex", gap: 14 }}>
            {arrows.map((ar) => {
              const on = frame >= rel(ar.at, st);
              const s = pop(frame, rel(ar.at, st), fps);
              return (
                <div key={ar.a} style={{ width: 92, height: 92, borderRadius: 24, background: on ? ORANGE : "rgba(255,253,248,0.9)", color: on ? "#fff" : GREY, fontFamily: SANS, fontWeight: 900, fontSize: 56, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.9 + 0.1 * s : 0.9})`, boxShadow: cardShadow }}>{ar.a}</div>
              );
            })}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const PromptManual: React.FC = () => {
  const { frame, fps, out } = useScene(6);
  const st = B("prompt_manual").start;
  const a = pop(frame, rel(T("prompt"), st), fps);
  const b = pop(frame, rel(T("manuală"), st), fps);
  const chip = (txt: React.ReactNode, s: number, bg: string) => (
    <div style={{ transform: `scale(${s})`, opacity: Math.min(1, s * 2), background: bg, color: "#fff", borderRadius: 999, padding: "14px 34px", fontFamily: SANS, fontWeight: 900, fontSize: 44, boxShadow: cardShadow }}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, alignItems: "center" }}>
        {chip("💬 cu prompt", a, INK)}
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: "#fff", opacity: b, textShadow: "0 3px 12px rgba(0,0,0,.6)" }}>sau</span>
        {chip("✋ manual", b, ORANGE)}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================ brand colours (split panel) */
const Brand: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("brand").start;
  const insp = pop(frame, rel(T("inspira"), st), fps);
  const copy = pop(frame, rel(T("copiezi"), st), fps);
  const recolorAt = rel(T("culorile"), st);
  const t = interpolate(frame, [recolorAt, recolorAt + 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pal = palAt(t);
  const sw = [BRAND.bg, BRAND.mug, BRAND.arch, INK, BRAND.sun];
  return (
    <Content v={v} top={230}>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ width: 400 * 0.78, height: 540 * 0.78 }}>
          <div style={{ transformOrigin: "0 0", transform: "scale(0.78)", borderRadius: 18, boxShadow: cardShadow }}>
            <Poster p={0} pal={pal} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 460 }}>
          <Box style={{ transform: `scale(${insp})`, opacity: Math.min(1, insp * 2), padding: "16px 24px", display: "flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 38 }}>
            <span style={{ width: 46, height: 46, borderRadius: 23, background: GREEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>✓</span>
            Te inspiri
          </Box>
          <Box style={{ transform: `scale(${copy})`, opacity: Math.min(1, copy * 2), padding: "16px 24px", display: "flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 38, color: GREY }}>
            <span style={{ width: 46, height: 46, borderRadius: 23, background: "#D93A3A", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>✗</span>
            <span style={{ textDecoration: "line-through" }}>Copiezi</span>
          </Box>
          <div style={{ opacity: t, fontFamily: SANS, fontWeight: 900, fontSize: 34, color: INK }}>
            în <Italic size={44} color={ORANGE}>culorile brandului tău</Italic>
          </div>
          <div style={{ display: "flex", gap: 10, opacity: t }}>
            {sw.map((c, i) => (
              <div key={i} style={{ width: 64, height: 64, borderRadius: 32, background: c, border: `3px solid ${PAPER}`, boxShadow: "0 4px 10px rgba(0,0,0,0.15)", transform: `scale(${pop(frame, recolorAt + i * 3, fps)})` }} />
            ))}
          </div>
        </div>
      </div>
      {/* retro accent: an orange brush stroke sweeps under the poster as it recolours */}
      <Retro id={202} x={-40} y={10} w={240} anim="pop" at={recolorAt} rot={-10} z={-1} />
    </Content>
  );
};

/* ================================================================ outro */
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = B("outro").start;
  const l1 = pop(frame, rel(T("digital"), st) - 3, fps);
  const l2 = pop(frame, rel(T("Geo"), st) - 3, fps);
  const wakeAt = rel(T("Deșteaptă-te"), st);
  const wake = spring({ frame: frame - wakeAt, fps, config: { damping: 12, stiffness: 160 } });
  const band = interpolate(frame, [wakeAt, wakeAt + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const line: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, fontSize: 80, color: "#fff", letterSpacing: -2, textShadow: "0 5px 22px rgba(0,0,0,.6)", lineHeight: 1.05 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.8) 85%)", opacity: interpolate(frame, [0, 8], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1260, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
        <div style={{ display: "flex", gap: 28, transform: `scale(${1 - 0.1 * wake})` }}>
          <div style={{ ...line, opacity: l1, transform: `translateY(${(1 - l1) * 40}px)` }}>Fii <Italic size={98} color={ORANGE}>digital.</Italic></div>
          <div style={{ ...line, opacity: l2, transform: `translateY(${(1 - l2) * 40}px)` }}>Fii <Italic size={98} color={ORANGE}>GEO.</Italic></div>
        </div>
        <div style={{ ...line, fontSize: 104, opacity: wake, transform: `translateY(${(1 - wake) * 70}px)`, marginTop: 6 }}>Deșteaptă-te,</div>
        <div style={{ ...line, fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 140, letterSpacing: 0, opacity: wake }}>române!</div>
        <div style={{ display: "flex", width: 500 * band, height: 16, borderRadius: 8, overflow: "hidden", marginTop: 4 }}>
          <div style={{ flex: 1, background: "#002B7F" }} /><div style={{ flex: 1, background: "#FCD116" }} /><div style={{ flex: 1, background: "#CE1126" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================ exports */
export const PanelGraphics: React.FC = () => (
  <AbsoluteFill>
    <At name="chapter brand" start={B("brand").start} end={B("brand").end}><Chapter n="✦" label="INSPIRAȚIE, NU COPIERE" /></At>
    <At name="Brand" start={B("brand").start} end={B("brand").end}><Brand /></At>
  </AbsoluteFill>
);

export const FullGraphics: React.FC = () => (
  <AbsoluteFill>
    <At name="HOOK" start={0} end={B("hook").end}><Hook /></At>
    <At name="Halucinații" start={B("memory").start} end={B("memory").end}><Memory /></At>
    <At name="Split into layers" start={B("layers").start} end={B("layers").end}><LayersExplainer /></At>
    <At name="Demo" start={B("demo").start} end={B("demo").end}><Demo /></At>
    <At name="Prompt sau manual" start={B("prompt_manual").start} end={B("prompt_manual").end}><PromptManual /></At>
    <At name="Outro" start={B("outro").start} end={B("outro").end}><Outro /></At>
  </AbsoluteFill>
);

export const Sounds: React.FC = () => (
  <>
    <Sfx type="whoosh" at={0} />
    <Sfx type="sting" at={T("Google") - 0.1} />
    <Sfx type="pop" at={T("Oh")} />
    <Sfx type="riser" at={T("halucinații") - 0.9} gain={0.6} />
    <Sfx type="pop" at={T("halucinații")} />
    <Sfx type="whoosh" at={B("layers").start} />
    <Sfx type="sparkle" at={T("Split")} />
    <Sfx type="pop" at={T("Canva")} />
    <Sfx type="cascade" at={T("bucățele")} gain={0.7} />
    <Sfx type="whoosh" at={B("demo").start} />
    <Sfx type="mouseclick" at={T("soarele")} />
    <Sfx type="click" at={T("culoare")} />
    <Sfx type="tick" at={T("sus")} />
    <Sfx type="tick" at={T("jos")} />
    <Sfx type="tick" at={T("stânga")} />
    <Sfx type="tick" at={T("dreapta")} />
    <Sfx type="pop" at={T("fundalul")} />
    <Sfx type="pop" at={T("prompt")} />
    <Sfx type="pop" at={T("manuală")} />
    <Sfx type="whoosh" at={B("brand").start} />
    <Sfx type="success" at={T("inspira")} />
    <Sfx type="stamp" at={T("copiezi")} />
    <Sfx type="sparkle" at={T("culorile")} />
    <Sfx type="pop" at={T("digital")} />
    <Sfx type="pop" at={T("Geo")} />
    <Sfx type="whoosh" at={T("Deșteaptă-te")} />
    <Sfx type="sting" at={TE("române")} />
  </>
);

export const _gold = GOLD;
export const _sand = SAND;
export const _el = Element;
