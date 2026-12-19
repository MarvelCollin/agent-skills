# Tells

A tell is a default nobody chose: a device that makes a page read as generated because models produce it whenever nothing else was decided. This catalog merges the research of 2026-12-19 (69 sources, 17 published design skills, Reddit complaint data and two automated scans of launch sites) into one list with IDs.

## How to use it

- **Clusters, not single tells.** One tell proves little. Several together are the signal. Score the page, never ban a look on one hit.
- **The brief and the brand win.** A purple that is the real brand colour, a serif the client already owns, an eyebrow the design system requires: these are chosen, so they pass. Write the reason in the plan.
- **Replace, never just remove.** Every fix names what goes in its place: the subject's own picture, words, numbers or idea. Removing tells and leaving a quiet empty page is the next tell.
- **Never swap one default for another.** Banning Inter made models reach for Space Grotesk. Banning purple made them reach for cream and terracotta. A fix is a concrete direction taken from the subject, the references or the brand, never "a different nice palette".
- **Detect** names the inspector or lint rule id where one measures it (`inspect:id`, `lint:id`). Everything else is checked by eye on the screenshots.
- **Weight**: S strong (named by three or more independent source groups), M medium, W weak or contested. Contested items are reported, never removed automatically.

## Slop score

Add 2 for every distinct S tell found and 1 for every M tell. W tells are listed, not scored. A tell counts once per site, however often it repeats.

| Score | Rating | Usual scope to fix it |
|---|---|---|
| 0 to 2, no S tell | Clean | none, or two or three refinements offered to the user |
| 3 to 8 | Mild | `polish` |
| 9 to 16 | Moderate | `restyle` |
| 17 and more | Heavy | `redesign`, or `rebuild` when the identity itself is the default |

## Type

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| TY1 | Inter, Roboto, Geist, Arial, DM Sans, Plus Jakarta Sans, Manrope or the system stack as the only face | S | lint:default-font, computed font-family | Faces chosen for this subject with a written reason, display plus readable body. On tool screens a tuned workhorse face is fine |
| TY2 | The "tasteful default" display faces: Instrument Serif, Fraunces, Playfair, Cormorant, Newsreader, Space Grotesk, Syne, Sora, Bricolage Grotesque, Young Serif, Outfit | S | computed heading font-family | Pick a face only for a reason no other face meets. "Books want a serif" is not a reason |
| TY3 | One word of the headline in italic, another colour, or a gradient | S | inspect:mixed-font-headline | Emphasis from the words, size or weight |
| TY4 | Eyebrow or kicker: small tracked capitals above a heading, pill badge above the hero headline | S | inspect:eyebrow, inspect:micro-label, lint:eyebrow | Delete it. The heading names its part alone |
| TY5 | Flat hierarchy: timid size steps, one weight, nine similar sizes | S | inspect:size-count, inspect:focal-point | Five sizes far apart, display three times the body or more, weight extremes |
| TY6 | Monospace as a technical costume, middot meta strings, arrows glued to every link | S | inspect:mono, lint:mono | Mono only for code, data or measurement. Plain sentences. An arrow only where it means go |
| TY7 | Type mechanics: tiny text, long measure, tight leading, headlines over two lines | S | inspect:small-text, inspect:tiny-text, inspect:measure, inspect:headline-lines | Real scale and measure tested with real copy at every width |

## Colour

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| CO1 | Indigo, violet or purple primary, purple to blue gradient | S | inspect:palette-purple, lint:purple | A colour tied to something real in the business, used flat and by role |
| CO2 | Gradient text, gradients on many surfaces, gradient buttons | S | inspect:gradient-text, inspect:gradient, lint:gradient | Solid fills. At most one restrained gradient that means something |
| CO3 | Cream ground with serif display and terracotta, clay or sage accent (Claude's own house style) | S | inspect:palette-claude, inspect:palette-terracotta, inspect:palette-cream | A direction from the subject or the brand. Any two of the three is the signal |
| CO4 | Near-black with one neon accent, coloured glows and halos, permanent dark mode | S | inspect:shadow, inspect:button-fx, inspect:text-shadow | No glow. Light or dark chosen from the use scene: who, where, under what light |
| CO5 | Timid palette spread evenly, colours without jobs | S | inspect:colour-sprawl | A strategy (restrained, committed, full, drenched), one dominant colour, one accent for the main action |
| CO6 | Grey text on coloured surfaces, low contrast muted text | S | inspect:contrast, inspect:grey-body | 4.5:1 body, 3:1 large, secondary text tinted from its surface |

## Layout

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| LA1 | Centred hero: badge, big headline, restating subline, two equal buttons, glow behind | S | inspect:all-centred, inspect:hero-words, inspect:first-action | Open with the most characteristic thing of the subject. Left or split composition. One primary action, the second as a text link |
| LA2 | Three identical icon, title and blurb cards | S | inspect:icon-cards, inspect:card-rows | A composition per idea: the product doing the job, a list in large type, a picture per item, unequal sizes |
| LA3 | Stock section order (hero, logos, features, testimonial, pricing, FAQ, CTA) and one section template repeated | S | eye: write one layout word per section | Order by the argument. No layout word twice in a row |
| LA4 | Uniform everything: one radius, one padding, same card height, everything centred | S | inspect:radius-mix, inspect:all-centred | Radius by role, spacing from one scale, varied section size and pace |
| LA5 | 01 / 02 / 03 markers on content that is not a sequence | S | inspect:numbering, lint:numbering | Numbers only for a real process or timeline |
| LA6 | Stat strip of round vanity numbers ("10K+", "99.9%") | S | eye, lint:placeholder-data | Each real number inside the sentence it proves, with its source |
| LA7 | Logo marquee and logos of non-customers | S | eye | Real customers with permission, two or three named results, or nothing |
| LA8 | Bento grid of rounded tiles | W | inspect:card-rows | Keep when the cells really differ in weight. Contested, report only |
| LA9 | Mobile collapse into one long stack, full-height phone hero | S | inspect:overflow, inspect:side-scroll, lint:h-screen | Recompose for the phone, hero 70 to 80 percent of the screen so content peeks |

## Components

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| CP1 | shadcn or Tailwind defaults shipped untouched (slate or zinc base, 0.5rem radius, stock Card classes) | S | lint:framework-colour, components.json | Theme the library first: real primary, deliberate radius, own neutral ramp |
| CP2 | Cards everywhere, cards inside cards | S | eye, inspect:outlined-box | Cards only for actionable groups, grouping by space |
| CP3 | Coloured stripe on one side of a rounded card | S | eye | Full border, tint, or a leading label |
| CP4 | Glass panels as decoration | S | inspect:glass, lint:glass | Solid surfaces. One blurred sticky bar at most |
| CP5 | Hairline border plus wide soft shadow, the same grey shadow under every card | S | inspect:heavy-shadow, inspect:shadow, lint:shadow | Tone steps. Shadows only on raised elements, one light source |
| CP6 | Pills everywhere: pill buttons, pill badges, gradient "Most popular" pill | S | inspect:pill-nav, eye | A small radius scale. The featured plan marked by weight |
| CP7 | Pulsing dots and fake "live" indicators | S | lint:bounce, eye | Status only when it is real |
| CP8 | Every button primary, equal button pairs | S | inspect:first-action, eye | One primary per view |
| CP9 | A modal as the default container | M | eye | Inline or page flows unless focus must be protected |

## Pictures

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| IM1 | Abstract 3D blobs, undraw illustrations, staged stock, no real product anywhere | S | inspect:few-pictures, inspect:no-real-pictures | Real product, real place, real people. Credited open collections when the client has none |
| IM2 | Glow orbs, grid paper and dot backgrounds, gradient blobs | S | inspect:gradient, eye | Remove, or a backdrop drawn from the subject |
| IM3 | Mixed picture styles and drift between pages | S | eye: all pages side by side | One picture style, one light, one grade, shared crops |
| IM4 | Floating dashboard mockup or tilted device frame of fake bars | S | inspect:ui-wrapper, eye | Real interface at true size, legible |
| IM5 | Geometric masks faking a photo cut-out | W | eye | A real alpha matte or a cut-out asset |

## Icons

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| IC1 | Emoji or sparkle glyphs as icons and bullets | S | inspect:emoji, lint:emoji | One real SVG set, or no icon |
| IC2 | Rounded square or tinted circle icon tile above every heading | S | inspect:icon-tiles | No tile. Icon in text colour, or none |
| IC3 | An icon on every item that explains nothing | S | eye | Icons only where they carry meaning. Real tool logos when naming a tool |
| IC4 | Mixed icon sets, strokes and rainbow tiles | S | inspect:rainbow-chart, eye | One library, one stroke, one size |

## Copy

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| CY1 | Buzzwords: elevate, unlock, empower, seamless, supercharge, effortless, powerful, robust, cutting-edge | S | lint:copy | The fact the word was hiding |
| CY2 | A headline any competitor could use | S | eye: cover the logo | What it does, for whom, with one concrete detail |
| CY3 | Em dashes, "not X, it's Y", aphoristic fragments ("Fast. Secure. Simple.") | S | lint:em-dash, lint:copy | Full sentences with one specific example |
| CY4 | Invented testimonials, default cast (Priya, Marcus, Acme, Nimbus), five stars everywhere | S | lint:placeholder-data, eye | Real quotes with names and permission, or no section |
| CY5 | "Get started" and "Learn more" on every button | S | lint:cta-copy | The label says what happens |
| CY6 | Residue: lorem ipsum, [Company Name], stale year, default favicon | S | lint:lorem | Real copy and metadata |
| CY7 | Decorative subtitles under every heading, notes explaining obvious UI | S | eye | Each line does one job or goes |
| CY8 | Title Case everywhere, exclamation marks, "Oops" errors | S | eye | Sentence case, errors name the problem and the way out |

## Motion

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| MO1 | Fade and rise on every section | S | eye on the film frames | One authored moment, the rest still |
| MO2 | Hover lift or scale on every card, transform hovers on nav links | S | eye | Motion that answers an action |
| MO3 | Bounce or elastic easing, linear easing, slow routine transitions, `transition: all` | S | lint:bounce, lint:ease-in, lint:transition-all, lint:scale-zero | Ease out, 150 to 300 ms, named properties |
| MO4 | Count-up stats, marquees, shimmer, endless loops | S | eye | Animate on state change only |
| MO5 | Scrolljacking, parallax on every section | S | eye | Native scroll, one parallax at most |
| MO6 | Reduced motion ignored, reveals that leave blank bands | S | inspect:reduced-hidden, inspect:empty-screens, inspect:late-title | Start visible, reduced motion shows everything complete |

## States and interaction

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| IN1 | Missing hover, focus, pressed, loading, empty and error states | S | eye, keyboard pass | Every state designed |
| IN2 | Everything visible at once, no progressive disclosure | M | eye | Show the next step when it is needed |
| IN3 | Browser default selection, caret, scrollbars and focus rings | W | eye | Themed from the palette |
| IN4 | Decoration that costs speed: blur, loops, heavy heroes | S | performance trace | Remove the cost or the decoration |

## App screens

Run the inspector with `--app` for these.

| ID | Tell | W | Detect | Fix |
|---|---|---|---|---|
| AP1 | A grid of KPI cards as the first thing on every screen | S | inspect:kpi-size, inspect:icon-tiles | Start inside the task. Name each number, its time range and the action it supports. Tables carry the work |
| AP2 | Hero and marketing copy inside a dashboard | S | inspect:app-title-size | No hero in an app screen |
| AP3 | Fake charts, donuts of round percentages, sparklines and rings standing in for content | S | inspect:rainbow-chart, inspect:placeholder-data | A chart answers a question, with direct labels |
| AP4 | Floating rounded sidebar, emoji navigation, a sidebar on the phone | S | inspect:sidebar-phone | A solid rail only when the information architecture needs it |
| AP5 | A status badge on every row | M | eye | Status only where it changes what the user does |
| AP6 | Default toasts, spinners, modals and chart styling | M | eye | Styled to the product, skeletons where content loads |
| AP7 | Marketing devices on a tool: asymmetry, display serif, cream editorial look | S | eye | Precision and restraint, predictable structure |

## Sources

The full research with every source and its date is summarised here. Main sources:

- Anthropic: [Improving frontend design through skills](https://claude.com/blog/improving-frontend-design-through-skills), [frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), [prompting for frontend aesthetics](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics)
- [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, its craft floor and detector rules
- [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx, its copy tells, icons, cards and redesign rules
- [vibecoded-design-tells](https://github.com/JCarterJohnson/vibecoded-design-tells): tells ranked from 3,033 Reddit comments
- Adrian Krebs, [Design slop](https://adriankrebs.ch/blog/design-slop/) (1,590 Show HN sites scored) and [design-slop-cop](https://github.com/AdrianKrebs/design-slop-cop)
- [Uncodixfy](https://github.com/cyxzdev/Uncodixfy) for app screens, [Hallmark](https://github.com/Nutlope/hallmark), [unslop](https://github.com/heydamir/unslop), [unslop-anything](https://github.com/erkamyaman/unslop-anything), [ux-skill ban list](https://github.com/Laith0003/ux-skill)
- NN/g, [AI prototyping](https://www.nngroup.com/articles/ai-prototyping/) and [Radical vs incremental redesign](https://www.nngroup.com/articles/radical-incremental-redesign/)
- shadcn, [shadcn create changelog](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create)
