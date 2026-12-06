# Advanced effects (only when the video is about a transformation)

Worked example: the "O simplă poză în Claude" reel (pink background reveal, trees growing from her head, her posts
pouring down behind her). Use these only when she literally talks about changing the image.

## Person cut-out
`python3 -I scripts/segment.py PROJECT START_FRAME` (rembg `u2net_human_seg`, ~0.45 s/frame on CPU — start it in
the background right after setup; START_FRAME = a little before the first effect). Output:
`public/person.webm` (VP9 + alpha) and `work/head.json` (per source frame: head top y, centre x, width).
In Remotion, show it with the same jump cuts as the footage:
`<Sequence from={g.from_} durationInFrames={g.dur}><OffthreadVideo src={staticFile("person.webm")} trimBefore={g.trimBefore} transparent muted /></Sequence>`
(generate these nodes in build_edit.py next to Cuts.tsx, one per segment after START_FRAME).

## Layer order for "behind her" effects
original footage → [new background → things behind her (cascade, trees) → person cut-out] → captions/cards on the chest.
Reveal the new world with a circle growing from behind her head (`clipPath: circle(r at x y)`, 16 frames) + `sparkle`.

## Lessons from that reel
- To make room above the head, **slide the person down** (translateY ≈ 190 px) — never scale her down: scaling shows
  the straight edges of the frame on the coloured background.
- Things that grow from the head sit BEHIND the person layer with their base ~150 px below the head top, so the hair
  hides the roots.
- A cascade needs enough tiles to keep flowing until the end (loop k up to ~40 per column).
- Prompts she dictates work best as a chat bubble on her chest, typed word-by-word as she says them; hide the
  normal captions for those words. Each "Și gata!" = big serif stamp + transformation sound.
- Thumbnails cropped from phone screenshots are low-res: fine as small cards; ask for originals for big use.
