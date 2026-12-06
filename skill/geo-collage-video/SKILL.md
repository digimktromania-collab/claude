---
name: geo-collage-video
description: Edit Geo's vertical talking-head videos (Reels/TikTok) in her tech-creator style - clear story order, split screen with a beige graphics panel above her face (never on the face), 3-4-word captions with the spoken word in orange, punch-in zooms, sounds tied to on-screen events, lo-fi music, plus an occasional retro Canva element as an accent. Use whenever Geo asks to edit, cut, subtitle, animate or add graphics/sound to one of her videos.
---

# Geo video edit (v2 — "Claude Apps" style)

Turns a raw vertical talking-head video into a finished 1080x1920 / 30 fps edit, built with Remotion. The reference
is the "Claude tocmai a lansat Claude Apps" reel Geo approved: professional, clean, easy to follow. Talk to Geo in
Romanian. Never publish; deliver the MP4 (and the project on request).

## What Geo wants (her words, condensed)
- **Clear flow over literal brief.** She is happy for you to re-order and cut her sentences, drop confusing ones
  ("Înainte de a-ți spune…", "Faci lucrul ăsta"), and ignore parts of her prompt that would make the video worse.
  Story: hook → what it is → examples → numbered steps → CTA. Say what you cut.
- **Never cover her face.** Explanations happen in a split screen: beige panel on top (graphics + captions), her
  face whole in the lower window. Personal moments (hook, "e simplu", CTA, outro) are full screen with graphics only
  above her head or on her chest.
- **Sounds that mean something** (logo sting, notification, typing, mouse click, success, birds' wings…). No random sounds.
- **Retro Canva elements only as accents** (≈1 every 10-15 s, never as a collage). E.g. (her example, not a rule)
  talking about e-mail → her vintage envelope opens and little birds fly out of it. Invent the fitting gesture per topic. Her old collage/paper-label style felt "cheap"; do not go back to it.
- **No blur/fog on her face**, even if lip sync is imperfect. Imperfect sync usually comes from WhatsApp compression:
  ask her to send the original file from the phone gallery, not via WhatsApp. The prep step converts to constant 30 fps.
- Brand palette: **beige + orange** first, then green, black, gold (tokens in `template/src/lib.ts`).

## Workflow
1. **Setup** (≈5 min, run in background): `scripts/new_project.sh VIDEO PROJECT_DIR`. It copies `template/`,
   the elements and the sound kit, converts the video (30 fps constant, voice −14 LUFS), tracks her face,
   transcribes (faster-whisper large-v3, ro, word timestamps) and prints the words with indices.
   Needs `pip install faster-whisper "opencv-python-headless<5"`. If she sent her script, rerun
   `scripts/transcribe.py work/voice16k.wav work/transcript.raw.json script.txt` with it as a spelling hint.
2. **Plan the story** from the indexed words: write `PROJECT/edit.json` (blocks in the new order, `full`/`split`,
   text fixes, keywords — schema at the top of `scripts/build_edit.py`). Read `references/story-and-layout.md`.
   Then `python3 -I scripts/build_edit.py PROJECT` (cuts pauses > 0.3 s, builds captions, zooms, face track).
3. **Write `PROJECT/src/story/Story.tsx`**: `PanelGraphics` (split-screen beats), `FullGraphics` (above head / chest)
   and `Sounds`. Anchor everything to words with `T("phrase")` / `TE("phrase")` — never hand-typed seconds.
   Use the kit (`src/kit.tsx`): Chapter, Content, Box, Typewriter, Chip, Stepper, Cursor, PromptBubble, AboveHead,
   Retro, BurstFrom, Sfx. The shipped Story.tsx is the worked example from the Claude Apps reel — copy patterns from it.
   Pick retro elements from `references/retro-elements.md` (catalog by theme + numbered contact sheets).
4. **Check stills** before any full render: `npx tsc --noEmit`, then
   `npx remotion still Reel out/s.jpg --frame=N --scale=0.4` for one frame per beat + one mid-transition.
   Look at them: face never covered, nothing in the top 120 px / bottom 250 px, diacritics right.
5. **Render**: `npx remotion render Reel out/full.mp4 --crf=17 --concurrency=4`, then a phone-friendly copy
   (`ffmpeg -i out/full.mp4 -c:v libx264 -preset slow -b:v 3000k -maxrate 4000k -bufsize 8000k -profile:v high
   -level 4.1 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k out/final.mp4`). Files above ~50 MB or
   H.264 level 5 often fail to open in the Claude app on her phone — always send the level 4.1 copy (~15-25 MB).
6. **Deliver** in Romanian: a short table of moments (time → what she says → what appears → sound), what you cut
   and why, and anything not verified (you checked stills, not every frame; you did not listen end to end).

## Hard rules
- Do not alter her face, voice or speed. No avatars, clones, stock footage. Jump cuts and re-ordering are fine.
- Romanian diacritics (ș ț ă â î) everywhere; Claude is spelled "Claude" even if she says "Clod".
- Fonts are bundled locally (Inter, Instrument Serif) — the render browser cannot reach Google Fonts.
- Keep costs low: local tools only (Whisper, OpenCV, synthesized sounds). No paid generation unless she asks.
- Do not invent brand logos for third parties; her elements include some app logos — use them only when the
  video talks about that app.

## Optional effects (when the video calls for it)
- Background replacement / things behind her (cascade of her posts, objects growing from her head): person matting
  with `rembg` (`u2net_human_seg`, ~0.45 s/frame) into an alpha WebM, composited with `<OffthreadVideo transparent>`.
  See `references/advanced-effects.md`.
