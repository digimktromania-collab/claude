# Story, layout and captions

## Story order (default for tutorials / news)
1. **Hook (full screen, 2-5 s)** — the news or the result, strongest line first. Re-order if a stronger line comes
   later ("Claude tocmai a lansat Claude Apps" beats "Bună! Vestea zilei…"). Graphic: title band above her head
   (logo tile + orange band + small pill that changes with what she says, e.g. "✓ Merge și pe planul gratuit").
2. **① What you can do (split)** — overview first (e.g. "2 idei" as two cards), then each example in its own beat
   (prompt typed word by word, chips that pop when she names things).
3. **② How (split)** — numbered `Stepper` (1-2-3) that stays on top; below it one visual per step (chat input with
   typewriter + send, artifact building, UI mock with a `Cursor` that moves and clicks, marker underline). End with a
   one-line recap ("Creează app → Install app").
4. **Close (full screen)** — "e simplu" sticker above the head, CTA card above the head (match what she asks in the
   comments), outro as kinetic type on the chest with captions off (`"captions": false` on that block).

Cut: filler, false starts, sentences that point to another order ("Înainte de a-ți spune…"), half-sentences.
Keep each block a full clause so jump cuts sound natural. Tell her what you removed.

## Screen recordings / demos inside the video
When part of her footage films a screen (an app demo), make that block `full` with `"zoom": false` and never split
it (the panel would hide the UI). Keep the UI readable: only small labels in the top band (y 120-300: "① Selectezi
un element"…), direction/arrow chips and a ring around what she names, placed from stills of that moment. Captions
stay in the lower third. Face-only blocks before/after can use the panel as usual.

## Layout (1080x1920)
- **Split mode**: beige panel 0-900 px (dotted texture, orange 8 px edge), slides down in 10 frames. Her face is
  moved into the lower window automatically (face track). Panel zones: chapter pill y≈140, content y 250-720,
  captions y≈725-875 in ink. Top 120 px is TikTok UI — keep empty.
- **Full mode**: punch-in zoom 106% / 110% alternating per block, centred on the face. Graphics only above the head
  (y 110-340) or on the chest (y ≥ 1150). Captions white with outline at y≈1390.
- Captions fade out during a layout switch (they must never cross her face).
- Bottom 250 px and right 150 px column: TikTok buttons — nothing important there.

## Captions
- 3-4 words per page, broken at punctuation; never a lone last word.
- Inter Black; the word being spoken in orange (#D97757), with a tiny pop.
- Keywords (from edit.json) in Instrument Serif italic, slightly bigger. 1-2 per sentence at most.

## Density and rhythm
- One visual beat every 3-6 s while she explains; calm talking-head moments are fine for personal lines.
- At most 2 animated things at once besides captions.
- A retro accent ≈ every 10-15 s, only where it adds meaning (see retro-elements.md).

## Colours (lib.ts)
BEIGE #F3ECE0 panel · ORANGE #D97757 accent · INK #1F1E1D text/pills · GREEN #1F9D55 success/✓ ·
GOLD #C6A15B premium details · PAPER #FFFDF8 cards · SAND #E6D9C4 lines · GREY #8A8478 secondary text.
