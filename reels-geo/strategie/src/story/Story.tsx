/**
 * PER-VIDEO FILE. This is the worked example from the approved "Claude Apps" reel; rewrite it for each video.
 * - PanelGraphics: beats shown in the beige panel (split-screen blocks).
 * - FullGraphics:  beats for full-screen blocks — above the head (y≈140) or on the chest (y≥1150) only.
 * - Sounds:        one <Sfx> per on-screen event, anchored to the same words.
 * Anchor with T("phrase") / TE("phrase"); B("block") gives a block's start/end (see edit.json).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AboveHead, At, Box, BurstFrom, Chapter, Chip, clamp, Content, Cursor, Element, Italic, pop, rel, Retro, Sfx, Stepper, Typewriter, useScene } from "../kit";
import { ClaudeMark } from "../Logos";
import { B, cardShadow, f, GREEN, GREY, INK, ORANGE, PAPER, SAND, SANS, SERIF, T, TE } from "../lib";

/* ------------------------------------------------------------ ① ideas overview */
const Ideas: React.FC = () => {
  const { frame, fps, v } = useScene();
  const twoAt = rel(T("două aplicații"), B("ideas").start);
  const cards = [
    { n: "1", e: "🖼️", t: "Redimensionează", s: "poze pentru social media" },
    { n: "2", e: "⏰", t: "Reminder", s: "să postezi zilnic" },
  ];
  return (
    <Content v={v}>
      <div style={{ display: "flex", gap: 34 }}>
        {cards.map((c, i) => {
          const s = pop(frame, twoAt + i * 5, fps);
          return (
            <Box key={c.n} style={{ width: 410, height: 380, padding: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${s}) rotate(${(1 - s) * (i ? 8 : -8)}deg)`, opacity: Math.min(1, s * 2) }}>
              <div style={{ width: 58, height: 58, borderRadius: 29, background: ORANGE, color: "#fff", fontWeight: 900, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>{c.n}</div>
              <div style={{ fontSize: 110, lineHeight: 1.1 }}>{c.e}</div>
              <div style={{ fontWeight: 900, fontSize: 44, letterSpacing: -1 }}>{c.t}</div>
              <div style={{ fontWeight: 600, fontSize: 30, color: GREY, textAlign: "center" }}>{c.s}</div>
            </Box>
          );
        })}
      </div>
    </Content>
  );
};

/* ------------------------------------------------------------ idea card with typed prompt */
const IdeaCard: React.FC<{ n: string; emoji: string; title: string; prompt: string; typeStart: number; typeEnd: number; footer: React.ReactNode; children?: React.ReactNode }> = ({ n, emoji, title, prompt, typeStart, typeEnd, footer, children }) => {
  const { v } = useScene();
  return (
    <Content v={v}>
      <Box style={{ width: "100%", padding: "30px 38px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 20 }}>
          <div style={{ width: 84, height: 84, borderRadius: 24, background: "#FBEDE6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>{emoji}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontWeight: 800, fontSize: 28, color: ORANGE, letterSpacing: 2 }}>IDEEA #{n}</span>
            <span style={{ fontWeight: 900, fontSize: 46, letterSpacing: -1 }}>{title}</span>
          </div>
        </div>
        <div style={{ background: "#F7F4EE", borderRadius: 22, padding: "20px 26px", minHeight: 170 }}>
          <div style={{ fontWeight: 800, fontSize: 24, color: GREY, marginBottom: 6, letterSpacing: 1 }}>PROMPTUL TĂU ↓</div>
          <Typewriter text={prompt} start={typeStart} end={typeEnd} size={40} />
        </div>
        {footer}
      </Box>
      {children}
    </Content>
  );
};

const App1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = B("app1_label").start;
  return (
    <IdeaCard
      n="1"
      emoji="🖼️"
      title="Resize poze pe desktop"
      prompt="Creează o aplicație pe desktop care redimensionează pozele pentru Facebook, TikTok și Instagram."
      typeStart={rel(T("Creează o aplicație care să o"), st)}
      typeEnd={rel(T("Instagram"), st)}
      footer={
        <div style={{ display: "flex", gap: 14, marginTop: 22, justifyContent: "center" }}>
          <Chip s={pop(frame, rel(T("Facebook"), st), fps)} bg="#1877F2">Facebook</Chip>
          <Chip s={pop(frame, rel(T("TikTok"), st), fps)} bg="#111">TikTok</Chip>
          <Chip s={pop(frame, rel(T("Instagram"), st), fps)} bg="linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)">Instagram</Chip>
        </div>
      }
    />
  );
};

const App2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = B("app2").start;
  return (
    <IdeaCard
      n="2"
      emoji="⏰"
      title="Reminder de postare"
      prompt="Creează o aplicație care să-mi amintească în fiecare zi să postez pe TikTok la ora 18."
      typeStart={rel(T("Creează o aplicație care să-mi"), st)}
      typeEnd={rel(T("ora 18"), st)}
      footer={
        <div style={{ display: "flex", gap: 14, marginTop: 22, justifyContent: "center" }}>
          <Chip s={pop(frame, rel(T("ora 18"), st), fps)} bg={ORANGE}>🕕 18:00</Chip>
          <Chip s={pop(frame, rel(T("ora 18"), st) + 5, fps)} bg="#111">în fiecare zi</Chip>
        </div>
      }
    >
      {/* retro accent: her vintage alarm clock drops into the card's empty top-right corner */}
      <Retro id={52} x={800} y={35} w={130} anim="drop" at={rel(T("fiecare zi"), st)} rot={8} />
    </IdeaCard>
  );
};

const Recap: React.FC = () => {
  const { frame, fps, v } = useScene();
  const a = pop(frame, 0, fps);
  const b = pop(frame, rel(T("install app", 1), B("recap").start), fps);
  return (
    <Content v={v}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: INK, marginBottom: 30 }}>
        Pe scurt <Italic size={64} color={ORANGE}>doar 2 pași</Italic>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Box style={{ transform: `scale(${a})`, padding: "28px 34px", fontWeight: 900, fontSize: 46, whiteSpace: "nowrap" }}>💬 Creează app</Box>
        <span style={{ fontSize: 64, fontWeight: 900, color: INK, opacity: b }}>→</span>
        <div style={{ transform: `scale(${b})`, background: ORANGE, color: "#fff", borderRadius: 34, padding: "28px 34px", fontFamily: SANS, fontWeight: 900, fontSize: 46, whiteSpace: "nowrap", boxShadow: cardShadow }}>⊕ Install app</div>
      </div>
    </Content>
  );
};

/* ------------------------------------------------------------ notification + retro bell accent */
const Notif: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("notif").start;
  const at = rel(T("notificare"), st);
  const b = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 150 } });
  return (
    <Content v={v}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, marginBottom: 22, letterSpacing: -1 }}>
        Îți trimite <Italic size={66} color={ORANGE}>notificări</Italic>
      </div>
      <div style={{ position: "relative", width: 900, height: 300, borderRadius: 30, overflow: "hidden", background: "linear-gradient(135deg,#F2D9C4 0%,#D97757 55%,#8A5A3C 100%)", boxShadow: cardShadow }}>
        <div style={{ position: "absolute", right: 22, top: 40, width: 600, transform: `translateX(${(1 - b) * 680}px)`, background: "rgba(255,253,248,0.95)", borderRadius: 24, padding: "20px 24px", display: "flex", gap: 18 }}>
          <div style={{ width: 76, height: 76, borderRadius: 18, background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <ClaudeMark size={50} color="#fff" />
          </div>
          <div style={{ fontFamily: SANS, color: INK }}>
            <div style={{ fontWeight: 900, fontSize: 30 }}>Reminder TikTok · acum</div>
            <div style={{ fontWeight: 600, fontSize: 28, lineHeight: 1.25 }}>E ora 18:00 — postează pe TikTok! 🎬</div>
          </div>
        </div>
      </div>
      {/* retro accent: her vintage bell pops beside the banner */}
      <Retro id={233} x={-30} y={60} w={170} anim="pop" at={at + 2} rot={-12} />
    </Content>
  );
};

/* ------------------------------------------------------------ share: envelope -> birds (retro recipe) */
const Share: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("share").start;
  const team = pop(frame, rel(T("team-ului"), st), fps);
  return (
    <Content v={v}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: INK, letterSpacing: -1, marginBottom: 10 }}>
        O poți <Italic size={66} color={ORANGE}>da mai departe</Italic>
      </div>
      <div style={{ position: "relative", width: 960, height: 420 }}>
        <BurstFrom source={20} sourceW={280} x={340} y={130} flyers={[16, 13, 16]} at={rel(T("share-uiești"), st)} />
      </div>
      <div style={{ transform: `scale(${team})`, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: GREY }}>prieteni · colegi · echipa ta</div>
    </Content>
  );
};

/* ------------------------------------------------------------ ② how: 3 steps */
const StepInstall: React.FC<{ frame: number; fps: number; dotsAt: number; instAt: number }> = ({ frame, fps, dotsAt, instAt }) => {
  const menu = spring({ frame: frame - dotsAt - 3, fps, config: { damping: 16, stiffness: 220 } });
  const ring = interpolate(frame, [dotsAt - 4, dotsAt + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const marker = interpolate(frame, [instAt, instAt + 9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const toDots = interpolate(frame, [0, dotsAt], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const toInst = interpolate(frame, [instAt - 12, instAt], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = interpolate(toDots, [0, 1], [460, 840]) + (520 - 840) * toInst;
  const cy = interpolate(toDots, [0, 1], [300, 52]) + (330 - 52) * toInst;
  const down = (frame >= dotsAt && frame < dotsAt + 4) || (frame >= instAt && frame < instAt + 4);
  const rows = ["Copy", "Download", "Publish", "Install as app"];
  return (
    <div style={{ position: "relative", width: 960, height: 420 }}>
      <Box style={{ position: "absolute", left: 0, top: 0, width: 960, height: 104, padding: "0 30px", display: "flex", alignItems: "center", borderRadius: 26 }}>
        <span style={{ fontWeight: 900, fontSize: 38 }}>✳︎ Reminder TikTok</span>
        <div style={{ marginLeft: "auto", position: "relative", width: 86, height: 62, borderRadius: 16, background: "#F0EDE5", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {[0, 1, 2].map((i) => <i key={i} style={{ width: 11, height: 11, borderRadius: 6, background: INK, display: "block" }} />)}
          <svg width={140} height={110} viewBox="0 0 140 110" style={{ position: "absolute", left: -27, top: -24, overflow: "visible" }}>
            <ellipse cx={70} cy={55} rx={64} ry={46} fill="none" stroke={ORANGE} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} />
          </svg>
        </div>
      </Box>
      <Box style={{ position: "absolute", right: 0, top: 120, width: 560, padding: "10px 0", transformOrigin: "top right", transform: `scale(${menu})`, opacity: menu }}>
        {rows.map((r, i) => {
          const last = i === rows.length - 1;
          return (
            <div key={r} style={{ position: "relative", height: 70, display: "flex", alignItems: "center", padding: "0 36px", fontSize: 34, fontWeight: last ? 900 : 600, background: last && marker > 0 ? "#FBEDE6" : "transparent" }}>
              {r}
              {last ? (
                <svg width={300} height={20} viewBox="0 0 300 20" style={{ position: "absolute", left: 30, top: 56, overflow: "visible" }}>
                  <path d="M 4 10 C 80 4, 200 16, 296 8" fill="none" stroke={ORANGE} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - marker} />
                </svg>
              ) : null}
            </div>
          );
        })}
      </Box>
      <Cursor x={cx} y={cy} down={down} />
    </div>
  );
};

const How: React.FC = () => {
  const { frame, fps, v } = useScene();
  const st = B("how_prompt").start;
  const s2 = rel(B("how_artifact").start, st);
  const s3 = rel(B("how_install").start, st);
  const step = frame < s2 ? 0 : frame < s3 ? 1 : 2;
  const local = step === 0 ? frame : step === 1 ? frame - s2 : frame - s3;
  const swap = spring({ frame: local, fps, config: { damping: 16, stiffness: 190 } });
  const sendAt = rel(T("trimiți"), st);
  return (
    <>
      <div style={{ opacity: v }}>
        <Stepper steps={["Scrii promptul", "Claude lucrează", "Install App"]} step={step} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 320, height: 400, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(v, swap), transform: `translateX(${(1 - swap) * 120}px)` }}>
        {step === 0 ? (
          <Box style={{ width: "100%", padding: "28px 30px" }}>
            <div style={{ fontWeight: 800, fontSize: 28, color: GREY, marginBottom: 14 }}>Scrie în Claude ce aplicație vrei:</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18, background: "#F7F4EE", borderRadius: 24, padding: "20px 20px 20px 26px", border: `3px solid ${frame >= sendAt ? ORANGE : SAND}` }}>
              <div style={{ flex: 1, minHeight: 110 }}>
                <Typewriter text="Creează o aplicație care să-mi amintească să postez pe TikTok la ora 18." start={4} end={sendAt - 2} size={38} />
              </div>
              <div style={{ width: 78, height: 78, borderRadius: 39, background: ORANGE, color: "#fff", fontSize: 44, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>↑</div>
            </div>
          </Box>
        ) : step === 1 ? (
          <Box style={{ width: "100%", padding: "24px 28px", display: "flex", alignItems: "center", gap: 18 }}>
            <ClaudeMark size={60} rotate={local * 4} />
            <span style={{ fontWeight: 900, fontSize: 40 }}>Artefact</span>
            <span style={{ fontWeight: 700, fontSize: 30, color: GREY, marginLeft: "auto" }}>Claude lucrează…</span>
          </Box>
        ) : (
          <StepInstall frame={local} fps={fps} dotsAt={rel(T("cele trei butoane"), B("how_install").start)} instAt={rel(T("Install App"), B("how_install").start)} />
        )}
      </div>
    </>
  );
};

/* ------------------------------------------------------------ full-screen beats */
const Hook: React.FC = () => {
  const { frame, fps, v } = useScene(6);
  const tile = pop(frame, 0, fps);
  const band = spring({ frame: frame - 3, fps, config: { damping: 17, stiffness: 150 } });
  const free = pop(frame, rel(T("gratuit"), 0), fps);
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 26%)" }} />
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ transform: `scale(${tile}) rotate(${(1 - tile) * -90}deg)`, background: PAPER, borderRadius: 30, padding: 14, boxShadow: cardShadow }}>
            <ClaudeMark size={92} rotate={frame * 0.6} />
          </div>
          <div style={{ transform: `translateX(${(1 - band) * 900}px)`, background: ORANGE, borderRadius: 24, padding: "6px 40px 14px", boxShadow: cardShadow }}>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 100, color: "#fff", letterSpacing: -3 }}>
              Claude <Italic size={118}>Apps</Italic>
            </span>
          </div>
        </div>
        <div style={{ transform: `scale(${free})`, background: GREEN, color: "#fff", borderRadius: 999, padding: "10px 28px", fontFamily: SANS, fontWeight: 900, fontSize: 38 }}>✓ Merge și pe planul gratuit</div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = B("outro").start;
  const wakeAt = rel(T("Deșteaptă-te"), st);
  const wake = spring({ frame: frame - wakeAt, fps, config: { damping: 12, stiffness: 160 } });
  const band = interpolate(frame, [wakeAt, wakeAt + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const line: React.CSSProperties = { fontFamily: SANS, fontWeight: 900, fontSize: 96, color: "#fff", letterSpacing: -2, textShadow: "0 5px 22px rgba(0,0,0,.6)", lineHeight: 1.05 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.8) 82%)", opacity: interpolate(frame, [0, 8], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ ...line, opacity: wake, transform: `translateY(${(1 - wake) * 70}px)` }}>Deșteaptă-te,</div>
        <div style={{ ...line, fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 150, letterSpacing: 0, opacity: wake }}>române!</div>
        <div style={{ display: "flex", width: 520 * band, height: 16, borderRadius: 8, overflow: "hidden", marginTop: 6 }}>
          <div style={{ flex: 1, background: "#002B7F" }} /><div style={{ flex: 1, background: "#FCD116" }} /><div style={{ flex: 1, background: "#CE1126" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================ exports */
export const PanelGraphics: React.FC = () => (
  <AbsoluteFill>
    <At name="① chapter" start={B("ideas").start} end={B("share").end}><Chapter n="1" label="IDEI DE APLICAȚII" /></At>
    <At name="2 idei" start={B("ideas").start} end={B("ideas").end}><Ideas /></At>
    <At name="Ideea #1" start={B("app1_label").start} end={B("app1").end}><App1 /></At>
    <At name="Ideea #2" start={B("app2").start} end={B("app2").end}><App2 /></At>
    <At name="Notificare" start={B("notif").start} end={B("notif").end}><Notif /></At>
    <At name="Share" start={B("share").start} end={B("share").end}><Share /></At>
    <At name="② chapter" start={B("how_prompt").start} end={B("recap").end}><Chapter n="2" label="CUM O FACI" /></At>
    <At name="3 pași" start={B("how_prompt").start} end={B("how_install").end}><How /></At>
    <At name="Recap" start={B("recap").start} end={B("recap").end}><Recap /></At>
  </AbsoluteFill>
);

export const FullGraphics: React.FC = () => (
  <AbsoluteFill>
    <At name="HOOK" start={0} end={B("hook_free").end}><Hook /></At>
    <At name="Simplu" start={B("simple").start} end={B("simple").end}>
      <AboveHead at={rel(T("copil"), B("simple").start)}>
        <div style={{ background: PAPER, borderRadius: 30, padding: "18px 36px", boxShadow: cardShadow, fontFamily: SANS, fontWeight: 900, fontSize: 50, color: INK }}>
          👶 Simplu, <Italic size={62} color={ORANGE}>chiar și la 5 ani</Italic>
        </div>
      </AboveHead>
    </At>
    <At name="CTA" start={B("cta").start} end={B("cta").end}>
      <AboveHead at={rel(T("comentarii"), B("cta").start) - 4}>
        <div style={{ position: "relative", background: PAPER, borderRadius: 34, padding: "22px 40px", boxShadow: cardShadow, fontFamily: SANS, color: INK, display: "flex", alignItems: "center", gap: 22 }}>
          <span style={{ fontSize: 84 }}>💬</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontWeight: 900, fontSize: 46 }}>Scrie-mi în comentarii</span>
            <Italic size={56} color={ORANGE}>ce aplicație ai creat?</Italic>
          </div>
          <div style={{ position: "absolute", right: -95, top: -85 }}><Element id={107} w={120} /></div>
        </div>
      </AboveHead>
    </At>
    <At name="Outro" start={B("outro").start} end={B("outro").end}><Outro /></At>
  </AbsoluteFill>
);

export const Sounds: React.FC = () => (
  <>
    <Sfx type="whoosh" at={0} />
    <Sfx type="sting" at={0.12} />
    <Sfx type="success" at={T("gratuit")} />
    <Sfx type="whoosh" at={B("ideas").start} />
    <Sfx type="pop" at={T("două aplicații")} />
    <Sfx type="pop" at={T("două aplicații") + 0.17} />
    <Sfx type="whoosh" at={B("app1_label").start} />
    <Sfx type="typing" at={T("Creează o aplicație care să o") + 0.25} dur={T("Instagram") - T("Creează o aplicație care să o") - 0.25} />
    <Sfx type="pop" at={T("Facebook")} />
    <Sfx type="pop" at={T("TikTok")} />
    <Sfx type="pop" at={T("Instagram")} />
    <Sfx type="whoosh" at={B("app2").start} />
    <Sfx type="typing" at={T("Creează o aplicație care să-mi") + 0.25} dur={T("ora 18") - T("Creează o aplicație care să-mi") - 0.25} />
    <Sfx type="tick" at={T("fiecare zi")} />
    <Sfx type="pop" at={T("ora 18")} />
    <Sfx type="notify" at={T("notificare")} />
    <Sfx type="paper" at={T("share-uiești")} />
    <Sfx type="flutter" at={T("share-uiești") + 0.35} />
    <Sfx type="whoosh" at={B("how_prompt").start} />
    <Sfx type="typing" at={B("how_prompt").start + 0.15} dur={T("trimiți") - B("how_prompt").start - 0.25} />
    <Sfx type="send" at={T("trimiți")} />
    <Sfx type="whoosh" at={B("how_artifact").start} />
    <Sfx type="whoosh" at={B("how_install").start} />
    <Sfx type="mouseclick" at={T("cele trei butoane")} />
    <Sfx type="mouseclick" at={T("Install App")} />
    <Sfx type="success" at={T("Install App") + 0.12} />
    <Sfx type="pop" at={B("recap").start} />
    <Sfx type="success" at={T("install app", 1)} />
    <Sfx type="whoosh" at={B("simple").start} />
    <Sfx type="pop" at={T("copil")} />
    <Sfx type="whoosh" at={B("cta").start} />
    <Sfx type="notify" at={T("comentarii") - 0.13} />
    <Sfx type="whoosh" at={T("Deșteaptă-te")} />
    <Sfx type="sting" at={TE("române")} />
  </>
);

// keep f() exported usage for custom timing helpers
export const _unused = f;
