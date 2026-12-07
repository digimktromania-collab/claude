/**
 * "Nu e o problemă de creativitate, e de strategie" — Geo, 2026-12-07.
 * Hook (full) → ① Contextul (split: prompt slab ✗, context ✓, obiectiv) → ② 1 idee → 7 perspective (split)
 * → Tu decizi (full) → cadou în descriere (full) → Deșteaptă-te, române! (full, no captions)
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AboveHead, At, Box, Chapter, clamp, Content, Element, Italic, pop, PromptBubble, rel, Retro, Sfx, useScene } from "../kit";
import { B, cardShadow, GREEN, GREY, INK, ORANGE, PAPER, SAND, SANS, SERIF, T, TE, TL } from "../lib";

type W = { text: string; start: number; end: number };
/** words spoken from phrase a to phrase b (inclusive), for word-by-word bubbles */
const wordsBetween = (a: string, b: string) => {
  const s = T(a);
  const e = TE(b);
  return (TL.words as W[]).filter((w) => w.start >= s - 1e-3 && w.start <= e).map((w) => ({ text: w.text, start: w.start }));
};

/* ================================================================ HOOK (full, above head) */
const Hook: React.FC = () => {
  const { frame, fps, v } = useScene(6);
  const st = 0;
  const line = pop(frame, rel(T("problemă de creativitate"), st), fps);
  const strike = interpolate(frame, [rel(T("Ai problemă"), st), rel(T("Ai problemă"), st) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const strat = spring({ frame: frame - rel(T("strategie"), st), fps, config: { damping: 9, stiffness: 200, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 24%)" }} />
      {/* retro accent: her vintage alarm clock rings at "dimineață" */}
      <Retro id={52} x={70} y={120} w={150} anim="drop" at={rel(T("dimineață"), st)} rot={-10} />
      <div style={{ position: "absolute", top: 130, left: 200, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ transform: `scale(${line})`, opacity: Math.min(1, line * 2), position: "relative", background: PAPER, borderRadius: 22, padding: "10px 28px", boxShadow: cardShadow, fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK }}>
          nu e <Italic size={62} color={GREY}>creativitate</Italic>
          <div style={{ position: "absolute", left: "38%", right: 18, top: "52%", height: 8, borderRadius: 4, background: "#D93A3A", transformOrigin: "left", transform: `scaleX(${strike}) rotate(-3deg)` }} />
        </div>
        <div style={{ transform: `scale(${strat}) rotate(-3deg)`, opacity: Math.min(1, strat * 2), background: ORANGE, borderRadius: 24, padding: "6px 36px 12px", boxShadow: cardShadow, fontFamily: SANS, fontWeight: 900, fontSize: 92, color: "#fff", letterSpacing: -2 }}>
          e <Italic size={110}>strategie.</Italic>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================ ① CONTEXT */
const BadPrompt: React.FC = () => {
  const { frame, fps } = useScene();
  const st = B("bad_prompt").start;
  const xAt = rel(T("conținut"), st);
  const chat = pop(frame, rel(T("ChatGPT"), st), fps);
  return (
    <>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${chat})`, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: INK }}>
          Ce <Italic size={56} color="#D93A3A">NU</Italic> fac:
        </div>
      </div>
      <PromptBubble label="Promptul slab" sceneStart={st} top={360} words={wordsBetween("dă-mi", "conținut")} />
      {/* red X stamp when the weak prompt is finished */}
      <Retro id={229} x={850} y={300} w={150} anim="stamp" at={xAt} rot={-8} />
    </>
  );
};

const Context: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("context").start;
  const rows = [
    { t: "Cine sunt", at: T("cine sunt") },
    { t: "Cui mă adresez", at: T("cui mă adresez") },
    { t: "Publicul meu", at: T("publicul") },
    { t: "Ce problemă rezolv", at: T("ce problemă rezolv") },
    { t: "Unde vreau să ajung", at: T("unde vreau să ajung") },
  ];
  return (
    <Content v={v} top={240}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: INK, marginBottom: 18 }}>
        Îi dau <Italic size={60} color={ORANGE}>context</Italic>
      </div>
      <Box style={{ width: 820, padding: "18px 34px" }}>
        {rows.map((r, i) => {
          const s = pop(frame, rel(r.at, st), fps);
          const last = i === rows.length - 1;
          return (
            <div key={r.t} style={{ display: "flex", alignItems: "center", gap: 20, height: 66, borderBottom: last ? "none" : `2px solid ${SAND}`, opacity: 0.35 + 0.65 * Math.min(1, s) }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: s > 0.5 ? (last ? ORANGE : GREEN) : SAND, color: "#fff", fontWeight: 900, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * s})` }}>✓</div>
              <span style={{ fontFamily: SANS, fontWeight: last ? 900 : 700, fontSize: 38, color: last ? ORANGE : INK }}>{r.t}</span>
            </div>
          );
        })}
      </Box>
    </Content>
  );
};

const Goals: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("goals").start;
  const chips = [
    { t: "💰 Vânzare", at: T("vânzare"), bg: GREEN },
    { t: "👉 Call to action", at: T("call to action"), bg: ORANGE },
    { t: "🧲 Lead magnet", at: T("lead magnet"), bg: INK },
  ];
  return (
    <Content v={v}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: INK, marginBottom: 28 }}>
        Unde vreau <Italic size={64} color={ORANGE}>să ajung?</Italic>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {chips.map((c) => (
          <div key={c.t} style={{ transform: `scale(${pop(frame, rel(c.at, st), fps)})`, background: c.bg, color: "#fff", borderRadius: 999, padding: "16px 44px", fontFamily: SANS, fontWeight: 900, fontSize: 48, boxShadow: cardShadow }}>{c.t}</div>
        ))}
      </div>
      {/* retro accent: the target with the dart lands as she names the goal */}
      <Retro id={114} x={720} y={150} w={200} anim="flyRight" at={rel(T("vânzare"), st) - 4} rot={6} />
    </Content>
  );
};

/* ================================================================ ② 1 IDEE → 7 PERSPECTIVE */
const OneIdea: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("one_idea").start;
  const card = pop(frame, rel(T("singură idee"), st), fps);
  const splitAt = rel(T("despic"), st);
  const rays = interpolate(frame, [splitAt, splitAt + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const seven = pop(frame, rel(T("șapte perspective"), st), fps);
  return (
    <Content v={v}>
      <div style={{ position: "relative", width: 900, height: 420 }}>
        {new Array(7).fill(0).map((_, i) => {
          const a = (-90 + (i - 3) * 26) * (Math.PI / 180);
          const len = 300 * rays;
          return (
            <div key={i} style={{ position: "absolute", left: 450, top: 300, width: len, height: 6, borderRadius: 3, background: i % 2 ? ORANGE : INK, opacity: 0.85, transformOrigin: "0 50%", transform: `rotate(${(a * 180) / Math.PI}deg)` }} />
          );
        })}
        <div style={{ position: "absolute", left: 450 - 190, top: 230, width: 380, transform: `scale(${card})`, opacity: Math.min(1, card * 2) }}>
          <Box style={{ padding: "22px 30px", textAlign: "center", fontWeight: 900, fontSize: 56 }}>
            1 <Italic size={70} color={ORANGE}>idee</Italic>
          </Box>
        </div>
        <div style={{ position: "absolute", right: 40, top: 40, transform: `scale(${seven}) rotate(8deg)`, background: ORANGE, color: "#fff", borderRadius: 999, width: 150, height: 150, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 64, boxShadow: cardShadow }}>×7</div>
        {/* retro accent: the idea bulb rises next to the card */}
        <Retro id={54} x={60} y={90} w={150} anim="rise" at={rel(T("singură idee"), st) + 3} rot={-8} />
      </div>
    </Content>
  );
};

const Perspectives: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("perspectives").start;
  const tiles = [
    { e: "🎓", t: "Tutorial", at: T("tutorial") },
    { e: "⚠️", t: "Greșeală frecventă", at: T("greșeală frecventă") },
    { e: "🔍", t: "Exemplu concret", at: T("exemplu concret") },
    { e: "⚖️", t: "Comparație", at: T("comparație") },
    { e: "💬", t: "Răspuns la un comentariu", at: T("răspuns") },
  ];
  const more = pop(frame, rel(T("follower"), st), fps);
  return (
    <Content v={v} top={235}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, color: GREY, marginBottom: 14 }}>
        1 idee → <span style={{ color: ORANGE }}>7 perspective</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, width: 960 }}>
        {tiles.map((t, i) => {
          const s = pop(frame, rel(t.at, st), fps);
          return (
            <div key={t.t} style={{ transform: `scale(${s}) rotate(${(1 - s) * (i % 2 ? 10 : -10)}deg)`, opacity: Math.min(1, s * 2) }}>
              <Box style={{ width: i < 3 ? 296 : 450, height: 150, padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, borderRadius: 26 }}>
                <span style={{ fontSize: 54 }}>{t.e}</span>
                <span style={{ fontWeight: 900, fontSize: 34, lineHeight: 1.1 }}>
                  <span style={{ color: ORANGE }}>{i + 1}.</span> {t.t}
                </span>
              </Box>
            </div>
          );
        })}
        <div style={{ transform: `scale(${more})`, opacity: Math.min(1, more * 2), border: `3px dashed ${GREY}`, borderRadius: 26, width: 930, height: 70, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 32, color: GREY }}>
          + încă 2 unghiuri, după publicul tău
        </div>
      </div>
      {/* retro accent: a speech bubble pops when she mentions a follower's comment */}
      <Retro id={130} x={790} y={-30} w={150} anim="pop" at={rel(T("comentariu"), st)} rot={10} />
    </Content>
  );
};

/* ================================================================ full-screen: decide, CTA, outro */
const Decide: React.FC = () => {
  const { frame, fps } = useScene(6);
  const st = B("decide").start;
  const together = pop(frame, rel(T("Întotdeauna"), st), fps);
  return (
    <AboveHead at={rel(T("decidă"), st) - 6} top={120}>
      <div style={{ position: "relative", background: PAPER, borderRadius: 34, padding: "20px 40px", boxShadow: cardShadow, fontFamily: SANS, color: INK, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontWeight: 900, fontSize: 60, letterSpacing: -1 }}>
          Tu <span style={{ color: ORANGE }}>decizi.</span> AI-ul execută.
        </span>
        <span style={{ height: 70 * Math.min(1, together), overflow: "hidden", opacity: together }}>
          <Italic size={58} color={GREEN}>strategia o creăm împreună</Italic>
        </span>
        <div style={{ position: "absolute", right: 150, bottom: -60 }}>
          <Retro id={48} x={0} y={0} w={170} anim="pop" at={rel(T("împreună"), st)} rot={-6} />
        </div>
      </div>
    </AboveHead>
  );
};

const Gift: React.FC = () => {
  const st = B("cta").start;
  return (
    <AboveHead at={rel(T("cadou"), st) - 4} top={120}>
      <div style={{ position: "relative", background: PAPER, borderRadius: 34, padding: "18px 40px 18px 26px", boxShadow: cardShadow, fontFamily: SANS, color: INK, display: "flex", alignItems: "center", gap: 20 }}>
        <span style={{ fontSize: 90 }}>🎁</span>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: 900, fontSize: 50 }}>Un mic cadou</span>
          <Italic size={60} color={ORANGE}>te așteaptă în descriere</Italic>
        </div>
        <div style={{ position: "absolute", right: -40, bottom: -150 }}>
          <Element id={217} w={90} />
        </div>
      </div>
    </AboveHead>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = B("outro").start;
  const l1 = pop(frame, rel(T("geo"), st) - 3, fps);
  const l2 = pop(frame, rel(T("digital"), st) - 3, fps);
  const wakeAt = rel(T("Deșteaptă-te"), st);
  const wake = spring({ frame: frame - wakeAt, fps, config: { damping: 12, stiffness: 160 } });
  const band = interpolate(frame, [wakeAt, wakeAt + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const line: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, fontSize: 86, color: "#fff", letterSpacing: -2, textShadow: "0 5px 22px rgba(0,0,0,.6)", lineHeight: 1.05 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.8) 82%)", opacity: interpolate(frame, [0, 8], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <div style={{ display: "flex", gap: 30, transform: `scale(${1 - 0.1 * wake})` }}>
          <div style={{ ...line, opacity: l1, transform: `translateY(${(1 - l1) * 40}px)` }}>Fii <Italic size={104} color={ORANGE}>GEO.</Italic></div>
          <div style={{ ...line, opacity: l2, transform: `translateY(${(1 - l2) * 40}px)` }}>Fii <Italic size={104} color={ORANGE}>digital.</Italic></div>
        </div>
        <div style={{ ...line, fontSize: 112, opacity: wake, transform: `translateY(${(1 - wake) * 70}px)`, marginTop: 8 }}>Deșteaptă-te,</div>
        <div style={{ ...line, fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 150, letterSpacing: 0, opacity: wake }}>române!</div>
        <div style={{ display: "flex", width: 520 * band, height: 16, borderRadius: 8, overflow: "hidden", marginTop: 6 }}>
          <div style={{ flex: 1, background: "#002B7F" }} /><div style={{ flex: 1, background: "#FCD116" }} /><div style={{ flex: 1, background: "#CE1126" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================ exports */
export const PanelGraphics: React.FC = () => (
  <AbsoluteFill>
    <At name="① chapter" start={B("bad_prompt").start} end={B("goals").end}><Chapter n="1" label="CONTEXTUL" /></At>
    <At name="Prompt slab" start={B("bad_prompt").start} end={B("bad_prompt").end}><BadPrompt /></At>
    <At name="Context" start={B("context").start} end={B("context").end}><Context /></At>
    <At name="Obiectiv" start={B("goals").start} end={B("goals").end}><Goals /></At>
    <At name="② chapter" start={B("one_idea").start} end={B("perspectives").end}><Chapter n="2" label="1 IDEE · 7 PERSPECTIVE" /></At>
    <At name="1 idee" start={B("one_idea").start} end={B("one_idea").end}><OneIdea /></At>
    <At name="Perspective" start={B("perspectives").start} end={B("perspectives").end}><Perspectives /></At>
  </AbsoluteFill>
);

export const FullGraphics: React.FC = () => (
  <AbsoluteFill>
    <At name="HOOK" start={0} end={B("hook").end}><Hook /></At>
    <At name="Tu decizi" start={B("decide").start} end={B("decide").end}><Decide /></At>
    <At name="Cadou" start={B("cta").start} end={B("cta").end}><Gift /></At>
    <At name="Outro" start={B("outro").start} end={B("outro").end}><Outro /></At>
  </AbsoluteFill>
);

export const Sounds: React.FC = () => (
  <>
    <Sfx type="whoosh" at={0} />
    <Sfx type="tick" at={T("dimineață")} />
    <Sfx type="ding" at={T("dimineață") + 0.25} />
    <Sfx type="pop" at={T("problemă de creativitate")} />
    <Sfx type="paper" at={T("Ai problemă")} />
    <Sfx type="stamp" at={T("strategie")} />
    <Sfx type="whoosh" at={B("bad_prompt").start} />
    <Sfx type="typing" at={T("dă-mi") + 0.05} dur={TE("conținut") - T("dă-mi") - 0.1} />
    <Sfx type="stamp" at={T("conținut")} />
    <Sfx type="whoosh" at={B("context").start} />
    <Sfx type="click" at={T("cine sunt")} />
    <Sfx type="click" at={T("cui mă adresez")} />
    <Sfx type="click" at={T("publicul")} />
    <Sfx type="click" at={T("ce problemă rezolv")} />
    <Sfx type="success" at={T("unde vreau să ajung")} />
    <Sfx type="whoosh" at={B("goals").start} />
    <Sfx type="whoosh" at={T("vânzare") - 0.13} gain={0.8} />
    <Sfx type="pop" at={T("vânzare")} />
    <Sfx type="pop" at={T("call to action")} />
    <Sfx type="pop" at={T("lead magnet")} />
    <Sfx type="whoosh" at={B("one_idea").start} />
    <Sfx type="sparkle" at={T("singură idee")} />
    <Sfx type="cascade" at={T("despic")} gain={0.7} />
    <Sfx type="sting" at={T("șapte perspective")} />
    <Sfx type="pop" at={T("tutorial")} />
    <Sfx type="pop" at={T("greșeală frecventă")} />
    <Sfx type="pop" at={T("exemplu concret")} />
    <Sfx type="pop" at={T("comparație")} />
    <Sfx type="pop" at={T("răspuns")} />
    <Sfx type="notify" at={T("comentariu")} />
    <Sfx type="whoosh" at={B("decide").start} />
    <Sfx type="pop" at={T("decidă") - 0.2} />
    <Sfx type="success" at={T("împreună")} />
    <Sfx type="whoosh" at={B("cta").start} />
    <Sfx type="notify" at={T("cadou") - 0.13} />
    <Sfx type="pop" at={T("geo")} />
    <Sfx type="pop" at={T("digital")} />
    <Sfx type="whoosh" at={T("Deșteaptă-te")} />
    <Sfx type="sting" at={TE("române")} />
  </>
);
