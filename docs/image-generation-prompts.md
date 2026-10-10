# Image generation prompts

Use only after the plan in `docs/image-generation-plan.md` is approved. Do not bake words, logos, watermarks, or buttons into any picture.

Shared style for every prompt below:

> Photographed, not illustrated. Natural petals and stems, correct flower anatomy, soft daylight, quiet premium florist look, accurate colours, no plastic shine, no extra fingers or warped vases, no text, no logo, no watermark, no border.

## Batch 1 — Hero stills

**IMG-001** `public/hero/hero-poster.webp` — 1280×720

> A 16:9 florist film still. A wrapped blush-and-cream bouquet is centred so a square crop still shows the flowers. Soft indoor daylight, warm neutral room, shallow depth of field. No person required. No words.

**IMG-002** `public/hero/gift-bundle.webp` — 1600×1600

> Square product photograph of a hand-tied mixed bouquet only: red and blush roses, one white lily, small filler blooms, blush paper, ribbon. Soft beige interior, window light from the left. Bouquet fills the centre with even margin. No person, no teddy, no balloons, no words.

**IMG-003** `public/hero/best-sellers.webp` — 1600×1600

> Square photograph of three arrangements on a pale stone table against a warm wall. Left: red and blush roses in a low clear vase. Centre: peach and cream roses in a clear glass vase. Right: a pink phalaenopsis orchid. Even spacing, all three fully visible, soft daylight. No labels, no ribbons with writing, no words.

## Batch 2 — Occasion circles

Same setup for IMG-004–IMG-010: square, 1000×1000, bouquet centred with margin (the site masks them into a rounded circle), plain warm off-white ground, no text.

| ID | Prompt subject |
|---|---|
| IMG-004 birthday | Apricot gerberas, small white berries, eucalyptus, paper wrap. Cheerful but not neon. |
| IMG-005 anniversary | Peach garden roses in a clear glass vase, a few waxflower stems, dark foliage, water visible. |
| IMG-006 love | A classic hand-tied bunch of pink roses and eucalyptus in soft paper. |
| IMG-007 congratulations | A single pink phalaenopsis stem, plain ground, vertical, fully in frame. |
| IMG-008 thank-you | Blush roses, pale carnations, white lisianthus, eucalyptus, kraft wrap. Overhead three-quarter view. |
| IMG-009 get-well | A small tidy bunch of red-and-white striped tulips, wrapped, on a light ground. Calm, not a field. |
| IMG-010 sympathy | White oriental lilies in a simple clear vase, few stems, lots of quiet space, no bright accents. |

## Batch 3 — Product frames

1600×1600, catalogue lighting, full bunch inside the square unless the row says “detail”.

| ID | Prompt |
|---|---|
| IMG-014 | Same blush rose, carnation, lisianthus, and eucalyptus wrap as a premium thank-you bouquet. Second angle: side view showing the paper wrap and stems. No vase. |
| IMG-015 | Same blush wrap. Third angle: tighter view of the centre rose and carnations, still recognisably the same bouquet. |
| IMG-016 | Close detail of peach garden roses and waxflower in the same clear glass vase, waterline and stems visible. Not a loose unwrapped bunch. |
| IMG-017 | White oriental lilies arranged in a clear vase, sharp focus, plain light-grey ground. A finished product, not a blurred field. |
| IMG-018 | Detail of one white lily bloom and stamens from that same vase arrangement. Sharp, not motion-blurred. |
| IMG-019 | Second angle of apricot gerberas with eucalyptus in blue-grey paper. Side view of the wrap. |
| IMG-020 | Low mixed seasonal flowers set in a natural wicker basket, colour photograph, table height, plain ground. The basket is clearly visible. |
| IMG-021 | Top-down detail of the same basket arrangement, flowers filling the basket, colour, sharp. |
| IMG-022 | Detail of the colour-study bouquet: roses, ranunculus, orange protea, purple anemone. Same flowers, closer, still in focus. |
| IMG-023 | A hand-tied bunch of red-and-white striped tulips in paper, studio ground. Not a field of growing tulips. |
| IMG-024 | Full hand-tied bunch of pink roses and eucalyptus, entire bouquet visible in the square, for a product card. |
| IMG-025 | A wrapped bunch of white daisies with yellow centres, florist paper, studio ground. Not a meadow. |
| IMG-026 | A smaller pink phalaenopsis in a simple ceramic pot on a desk, bright indirect light. Must not match the cut-stem gift orchid. |
| IMG-027 | Detail of that potted orchid: two blooms and a leaf, same pot colour, no lilies. |

## Batch 4 — Homepage banners

**IMG-011** `public/banners/birthday.webp` — 1600×1000

> Wide photograph. Apricot gerbera wrap on the left and centre. Right third is a soft empty wall so a headline can sit beside the photo in HTML. No text in the image.

**IMG-012** `public/banners/tulips.webp` — 1600×640

> Very wide, short frame. Red-and-white tulip blooms kept in the vertical centre so a 256px-tall crop still shows the flowers. Soft daylight. No text.

**IMG-013** `public/banners/seasonal.webp` — 1600×640

> Very wide, short frame. A few seasonal stems (iris and a little foliage) centred vertically on a pale ground. No text.

## Do not prompt

- Replacements for IMG-R01–IMG-R08.
- The 21 unused JPEGs in `public/flowers/`.
- Empty states, icons, or admin art.
