# Scope

The scope says how much of an existing design may change. Pick it before planning, write it at the top of the plan, and keep every change inside it. Refinement keeps the existing look and improves it, a redesign replaces it. Never split the difference into polish on a look the plan discards. A tell that can only be fixed above the chosen scope goes under "Needs a bigger scope" in the report, with the scope that would fix it.

## Always kept, at every scope

- Routes and URLs, data, business logic, features, forms and what they send, sign in, payments, analytics and tracking hooks.
- Every piece of real content and every fact (names, prices, numbers, dates, legal text). Copy may be rewritten only where the scope says so, and never changes a fact.
- The brand name and logo file.
- Accessibility and SEO may only get better: headings, labels, alt text, focus, contrast, titles, meta, structured data.
- The project's stack, framework, component library and file layout. Styles change inside them.

## The four scopes

| Scope | May change | Must keep |
|---|---|---|
| `polish` | Design tokens and details: spacing values, radius, shadows, borders, gradients removed, type sizes and weights, letter spacing, contrast, focus rings, selection, scrollbars, icon set (emoji and glyph icons replaced by one real set), stock copy phrases, button labels, em dashes, fake proof removed | Layout, section order, components, palette hues, font families, pictures, motion |
| `restyle` | Everything in polish, plus the palette, font families and type scale, component styling, icon style, picture treatment and crops, motion, the hero's styling | Layout grid, section order and count, the DOM structure of components and their behaviour, the content order |
| `redesign` | Everything in restyle, plus composition: section layouts, the hero composition, navigation pattern, section order, new pictures, an art direction taken from researched references | Content, facts, routes, features, flows and their steps, brand name and logo |
| `rebuild` | Everything above, plus the visual identity (brand colours and type beyond the logo), copy rewritten in the subject's own voice, new sections that present existing facts better | Facts, routes, features, flows, brand name and logo |

## Choosing

- No scope given and no `auto`: ask the user once, with this table in four lines, recommending the scope the slop rating points to in [tells.md](tells.md) (Mild `polish`, Moderate `restyle`, Heavy `redesign`), or the smallest scope that removes every strong tell found.
- `auto` without a scope: `restyle`.
- A design system or component library shared by other apps: `polish` or `restyle` only, and the tokens change in the library, not per page.
- App screens (dashboards, admin, settings): `redesign` keeps every column, filter, field, action and state, and may change how they are laid out.

## Checks the scope adds to the audit

- **Parity**: every route, link, form, control, state and piece of content listed in the baseline still exists and works. One missing item is a High finding.
- **Out of scope**: a change above the chosen scope is a High finding, even when it looks better. Revert it and list it under "Needs a bigger scope".
