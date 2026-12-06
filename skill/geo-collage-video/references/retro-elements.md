# Geo's retro Canva elements (306, in assets/elements/ atlases)

Use them as **accents** — one meaningful object that reacts to what she says, ~1 every 10-15 s. Never a collage,
never on her face, never more than 2 on screen. In the panel they sit beside/behind the main card; in full-screen
moments above her head or beside it. Each accent gets a matching sound (see sound-design.md).
Numbered contact sheets: `references/elements_sheet_0..6.jpg` (look before choosing; ids are the atlas keys).
In code: `<Element id={20} w={300}/>`, `<Retro id={233} x y w anim="pop" at={…}/>`, `<BurstFrom …/>` (src/kit.tsx).

## By theme (ids)
- **E-mail / message / send**: envelopes 20 (vintage, wax seal + letters), 10 & 15 (sealed, lavender), 23, 193 (open,
  cream), 24 (burgundy + letter), 240 (envelope window), 272 (outline), 274 (envelope + paper plane), 276 (green
  mail icon), 273 (new message window); paper planes 107, 106, 109; letters/notes 12, 250.
- **Birds / flight / freedom**: 16 (swallow, golden), 13 (bird with newspaper texture), butterflies 261 (monarch),
  103, 258, 259, 260, 113 (plane).
- **Notification / attention**: bell 233, megaphone 164, warning 230, "SCAM" 38, stop hand 160, exclamation 137, 165,
  question marks 133, 67, 68, 69.
- **Success / yes / no**: checks 219, 227, 228, 232, 235 ("YES"), verified 234; no/cross 229, 231, 220, 226.
- **Time / schedule / daily**: clock 2, alarm clock 52, hourglass 5, calendar 136.
- **Ideas / AI / brain**: light bulb 54, brain 66, AI chip 278, brain+hands 304, sparkles 110, 210, 306, 209.
- **Money / sales**: money bag 32, 40, dollar 27, wallet 41, cash 42, 45, 26 (raining bills), coin character 34, 36,
  scale time-money 31.
- **Tools / computer / phone**: retro PC 61, 62, 60, laptop 57, 53, phone in hand 49, 51, mouse 63, 64, keyboard
  hands 65, pixel cursor 83, loading bars 87, 85, search 298.
- **Writing / content**: pencil 143, quill 6, 154, hand writing 78, 141, 50, open book 7, 8, books 4, notes 175, 177,
  190, 92, 173.
- **Security / secret / access**: keys 147, 150, 268, 267, padlocks 266, 264, 265.
- **Photos / proof / portfolio**: polaroids 179, 180, 189, 191, 184, 186, 181, camera 185, photo 183, 182.
- **Arrows & marks (for pointing at things in the panel)**: hand-drawn arrows 194, 195, 199, 196, 197, 217, 218,
  222, 224; circles 225, 216, 221; brush strokes 202 (orange), 208 (green), 201, 207.
- **Celebration / love**: hearts 176, flowers 97, 99, 100-104, 88, 90, graduation cap 112 (Academia!).
- **Brand logos (only when the video is about that product)**: Claude 280, Canva 282/286, LinkedIn 284/299,
  Pinterest 296, Snapchat 297, Office files 290/291/300/301/302, HubSpot 287, CapCut 295. Do not use the OpenAI
  logos (279, 285, 288, 289) in Claude content.

## Recipes (kit.tsx)
- **E-mail → birds** (one example Geo gave of the idea — not a rule; invent the fitting gesture for each topic): `<BurstFrom source={20} sourceW={320} x={380} y={420}
  flyers={[16, 13, 16]} at={rel(T("e-mail"), start)} />` + `<Sfx type="paper" at={T("e-mail")} />` +
  `<Sfx type="flutter" at={T("e-mail") + 0.35} />`. Envelope 10/15 + paper plane 107 also works.
- **Notification**: bell 233 `anim="pop"` beside the panel card, slight shake, `notify` sound.
- **"Gata / done / verificat"**: check 219 or verified 234 with `anim="stamp"` + `stamp` sound.
- **Time / daily**: clock 2 or alarm 52 `anim="drop"` + `tick`.
- **Idea**: bulb 54 `anim="rise"` above her head in full mode + `sparkle`.
- **Pointing at something in the panel**: arrow 195/199 `anim="pop"` next to the target + `pop`.
- **Academia / learning CTA**: graduation cap 112 dropping onto the CTA card + `stamp`.

## Rules
- The recipes are examples. For each accent, ask: what would this object naturally DO when she says the word? (open, fly, ring, drop, stamp, unlock…) and animate that.
- Match meaning; if nothing in the catalog fits, use no element (the kit graphics are enough).
- Size: 180-360 px wide in the panel; 140-260 px above the head.
- Retro elements sit **beside** kit cards, not on top of text. Keep the beige panel breathing.
- New elements Geo sends: add them to the atlases (or drop PNGs in `public/elements/extra/` and use `<Img>`).
