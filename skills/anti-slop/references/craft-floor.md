# Craft floor

The checks every built page passes, whatever its direction. They are measured on the render, never assumed from the code. The inspector measures most of them, and the rest you check by eye on its screenshots.

## Type

- Two families at most, self-hosted or from a real font service, loaded with metric-matched fallbacks so nothing shifts. The display face is chosen for this subject, never the platform default.
- Five sizes, far apart. The headline is three times the body or more. Body 16 to 20 px, nothing meant to be read under 13 px.
- Headlines are titles of about five words and wrap to two lines or fewer at every width. Balanced lines, no orphan word.
- Body measure 65 to 75 characters. Centred text only up to three lines.
- Tracking no tighter than -0.04em on display, normal on body. Tabular figures in tables and prices.

## Colour

- A palette taken from the subject's world, written as proportions: the ground that holds most of the surface, the ink, one accent used for the single main action and one detail.
- Body and placeholder text 4.5:1 or more, large text 3:1 or more. Secondary text on a coloured surface is tinted from that surface, never plain grey.
- Flat colour. Depth from tone steps between surfaces.

## Space and layout

- Related things close, unrelated things far. The gap between sections is clearly larger than any gap inside one, and there is more space above a heading than below it.
- Two or three left edges reused down the page. Left and right page margins equal.
- No accidental hole: no half-width section with the other half empty, no stretch of nothing taller than half a screen.
- Each section has its own composition. The same layout twice in a row is the template showing.
- The phone layout is composed for the phone, with its own crops and line breaks. No sideways scroll, nothing past the edge.

## Pictures

- Real pictures of the subject: the client's own, credited open collections (`node <skill-dir>/scripts/assets.mjs "<query>"`), or renders made for the project. At least four on a marketing page, one moving where it fits.
- One light and one grade across the set, shared crop ratios, every picture doing a job: showing the thing, setting the place or proving a claim.
- A product with no screenshots shows a real fragment of its interface built at real size with real labels, never grey bars or a device frame of nothing.
- Every clip has a poster. Every picture has alt text and stated dimensions.

## Motion

- One authored signature move per page, the rest quiet. An entrance only where it helps reading.
- Transform and opacity (plus blur, clip-path or mask when they stay smooth). Ease out, 150 to 400 ms for interface feedback.
- Everything starts from an already visible state, so a failed or late script never leaves a blank band.
- Scroll scenes are driven by scroll progress, land on the same frame after a reload mid page, never trap the wheel, and are complete as a still image.
- Reduced motion shows every section complete and still.
- Nothing janks: no layout shift (CLS 0), no long task during scroll, 55 fps or more on a throttled phone.

## States and surfaces

- Hover, focus, active, disabled, loading, empty and error states exist for every control and data view.
- Visible focus on every interactive element, in the palette.
- Text selection, caret, scrollbars, underline offset and numerals are themed from the palette.
- Icons come from one real set or authored SVG, one stroke and weight.

## Copy

- The subject's own words: names, places, numbers, what the thing does. Controls name their action ("Book a table", "See the plans"). Errors name the problem and the way out.
- Proof only when real: real logos, real quotes with names, real numbers. A demo says it is a demo.
- No semicolons and no em dashes in site copy unless the brand's existing voice uses them.

## Coverage

- Everything the brief or the baseline lists is present and findable in seconds.
- Title, meta description, Open Graph, canonical, language, one h1, a 404 page.
