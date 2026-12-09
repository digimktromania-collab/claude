"""Turn Whisper words + edit.json into the Remotion timeline (cuts, captions, layout modes, zooms).

usage:
  python3 -I build_edit.py PROJECT --words   # print the transcript with word indices (to write edit.json)
  python3 -I build_edit.py PROJECT           # build src/data/timeline.json + src/Cuts.tsx

PROJECT/edit.json:
{
  "fixes":  {"25": "schimbă-mi", "28": ""},          # raw word index -> text ("" = drop, time merges into previous word)
  "blocks": [                                         # the story, in the NEW order; from/to = raw word indices, inclusive
    {"name": "hook", "mode": "full",  "from": 19, "to": 25},
    {"name": "idei", "mode": "split", "from": 35, "to": 42},
    {"name": "demo", "mode": "full", "from": 60, "to": 120, "zoom": false},   # screen recording: no punch-in
    {"name": "outro","mode": "full",  "from": 200, "to": 207, "captions": false}
  ],
  "keywords": ["Apps.", "gratuit."]                    # words shown in italic serif in captions (exact text)
}
Needs PROJECT/work/transcript.raw.json (transcribe.py) and PROJECT/work/face.json (face_track.py).
"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = sys.argv[1]
FPS, PAD, MIN_PAUSE = 30, 0.07, 0.30

raw = json.load(open(os.path.join(PROJ, "work/transcript.raw.json")))["words"]
if "--words" in sys.argv:
    print(" ".join(f"[{i}]{w['text']}@{w['start']:.2f}" for i, w in enumerate(raw)))
    sys.exit(0)

E = json.load(open(os.path.join(PROJ, "edit.json")))
W = [dict(text=w["text"], s=float(w["start"]), e=float(w["end"]), i=i) for i, w in enumerate(raw)]
for k, v in E.get("fixes", {}).items():
    W[int(k)]["text"] = v
for k in range(len(W) - 1, 0, -1):            # "" = drop word, extend the previous one
    if W[k]["text"] == "":
        W[k - 1]["e"] = W[k]["e"]
KEYS = set(E.get("keywords", []))

energy = json.loads(subprocess.run([sys.executable, "-I", os.path.join(HERE, "pauses.py"), os.path.join(PROJ, "public/source.mp4"), "8"],
                                   capture_output=True, text=True).stdout)

SEG, blocks, out_f = [], [], 0
for b in E["blocks"]:
    i, j = b["from"], b["to"]
    prev_end = W[i - 1]["e"] if i > 0 else 0.0
    next_start = W[j + 1]["s"] if j + 1 < len(W) else W[j]["e"] + 0.4
    a = W[i]["s"] - min(0.06, max(0.0, W[i]["s"] - prev_end) * 0.5)
    z = W[j]["e"] + min(0.14, max(0.0, next_start - W[j]["e"]) * 0.6)
    gaps = [[W[k]["e"], W[k + 1]["s"]] for k in range(i, j) if W[k + 1]["s"] - W[k]["e"] > MIN_PAUSE]
    ps = sorted([p for p in energy if p[0] > a and p[1] < z] + gaps)
    merged = []
    for s, e in ps:
        if merged and s <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], e)
        else: merged.append([s, e])
    keep, cur = [], a
    for s, e in merged:
        s2, e2 = s + PAD, e - PAD
        if e2 - s2 > 0.05 and s2 > cur:
            keep.append([cur, s2]); cur = e2
    keep.append([cur, z])
    st = out_f
    for s, e in keep:
        tb = round(s * FPS); dur = round(e * FPS) - tb
        if dur <= 0: continue
        SEG.append(dict(srcStart=tb / FPS, srcEnd=(tb + dur) / FPS, trimBefore=tb, from_=out_f, dur=dur, block=b["name"]))
        out_f += dur
    blocks.append(dict(name=b["name"], mode=b["mode"], start=st / FPS, end=out_f / FPS, captions=b.get("captions", True), zoom=b.get("zoom", True), i=i, j=j))
TOTAL = out_f

def remap(t, block):
    segs = [g for g in SEG if g["block"] == block]
    for g in segs:
        if g["srcStart"] - 1e-6 <= t <= g["srcEnd"] + 1e-6: return (g["from_"] + (t - g["srcStart"]) * FPS) / FPS
    for g in segs:
        if t < g["srcStart"]: return g["from_"] / FPS
    return (segs[-1]["from_"] + segs[-1]["dur"]) / FPS

words = []
for bl in blocks:
    for k in range(bl["i"], bl["j"] + 1):
        w = W[k]
        if w["text"] == "": continue
        words.append(dict(text=w["text"], start=round(remap(w["s"], bl["name"]), 3), end=round(remap(w["e"], bl["name"]), 3),
                          key=w["text"] in KEYS, block=bl["name"], mode=bl["mode"], raw=k))

def chunk(c):
    n = len(c)
    if n <= 4: return [c]
    k = -(-n // 4); sizes = [n // k + (1 if r < n % k else 0) for r in range(k)]
    out, p = [], 0
    for s_ in sizes: out.append(c[p:p + s_]); p += s_
    return out

captions = []
for bl in blocks:
    ws = [w for w in words if w["block"] == bl["name"]]
    clauses, cur = [], []
    for n, w in enumerate(ws):
        cur.append(w)
        if w["text"][-1] in ".,!?" or n == len(ws) - 1: clauses.append(cur); cur = []
    glued = []
    for c in clauses:
        if glued and (len(c) == 1 or len(glued[-1]) == 1) and len(glued[-1]) + len(c) <= 4 and glued[-1][-1]["text"][-1] not in ".!?":
            glued[-1] += c
        else: glued.append(c)
    pages = [ch for c in glued for ch in chunk(c)]
    for n, p in enumerate(pages):
        end = pages[n + 1][0]["start"] if n + 1 < len(pages) else bl["end"]
        captions.append(dict(start=p[0]["start"], end=round(end, 3), mode=bl["mode"],
                             words=[dict(text=w["text"], start=w["start"], end=w["end"], key=w["key"]) for w in p]))

modes = []
for b in blocks:
    if modes and modes[-1]["mode"] == b["mode"]: modes[-1]["end"] = b["end"]
    else: modes.append(dict(mode=b["mode"], start=b["start"], end=b["end"]))
zooms = [dict(start=b["start"], end=b["end"], scale=1.06 if n % 2 == 0 else 1.10) for n, b in enumerate([b for b in blocks if b["mode"] == "full" and b["zoom"]])]

speech = []
for w in words:
    if speech and w["start"] - speech[-1][1] < 0.35: speech[-1][1] = w["end"]
    else: speech.append([w["start"], w["end"]])

FACE = json.load(open(os.path.join(PROJ, "work/face.json")))
ft = np.array(FACE["t"]); fb = np.array(FACE["box"])
k = 25; kern = np.ones(k) / k
fbs = np.stack([np.convolve(np.pad(fb[:, c], (k // 2, k // 2), mode="edge"), kern, "valid") for c in range(4)], 1)
def src_of(fr):
    for g in SEG:
        if g["from_"] <= fr < g["from_"] + g["dur"]: return g["srcStart"] + (fr - g["from_"]) / FPS
    return SEG[-1]["srcEnd"]
face_box = []
for fr in range(TOTAL):
    tt = src_of(fr)
    x, y, w_, h = [float(np.interp(tt, ft, fbs[:, c])) for c in range(4)]
    face_box.append([round((x + w_ / 2) * 1080), round((y + h / 2) * 1920), round(w_ * 1080), round(h * 1920)])

os.makedirs(os.path.join(PROJ, "src/data"), exist_ok=True)
json.dump(dict(fps=FPS, durationInFrames=TOTAL, blocks=[{k2: v for k2, v in b.items() if k2 not in ("i", "j")} for b in blocks],
               modes=modes, words=[{k2: w[k2] for k2 in ("text", "start", "end", "block")} for w in words],
               captions=captions, zooms=zooms, speech=speech, faceBox=face_box),
          open(os.path.join(PROJ, "src/data/timeline.json"), "w"), ensure_ascii=False)
json.dump(dict(language="ro", words=[dict(text=w["text"], start=w["s"], end=w["e"]) for w in W if w["text"]]),
          open(os.path.join(PROJ, "transcript.json"), "w"), ensure_ascii=False, indent=1)

clips = "\n".join(f'      <Video name="{g["block"]} ({g["srcStart"]:.2f}s–{g["srcEnd"]:.2f}s)" src={{SRC}} trimBefore={{{g["trimBefore"]}}} from={{{g["from_"]}}} durationInFrames={{{g["dur"]}}} style={{STYLE}} />' for g in SEG)
open(os.path.join(PROJ, "src/Cuts.tsx"), "w").write(f'''// Generated by build_edit.py — story order from edit.json, pauses > {MIN_PAUSE}s removed.
import {{ Video }} from "@remotion/media";
import {{ AbsoluteFill, staticFile }} from "remotion";

const SRC = staticFile("source.mp4");
const STYLE: React.CSSProperties = {{ width: "100%", height: "100%", objectFit: "cover" }};

export const Cuts: React.FC = () => (
  <AbsoluteFill>
{clips}
  </AbsoluteFill>
);
''')
fmt = lambda x: f"{int(x // 60)}:{x % 60:05.2f}"
print(f"clips={len(SEG)} total={TOTAL / FPS:.2f}s")
for b in blocks: print(f"  {fmt(b['start'])}-{fmt(b['end'])} {b['mode']:5s} {b['name']}")
print("captions:", " | ".join(" ".join(w["text"] for w in c["words"]) for c in captions))
