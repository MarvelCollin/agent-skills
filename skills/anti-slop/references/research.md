# Research

The design comes from real, shipped sites studied in a browser, mixed with what only this subject has. A first draft from memory is the average of every site and reads as generated. Research first, then design.

## 1. Subject inventory

Write down what only this subject has, in `design/reference-notes.md` under "Inventory":

- the name and what it means, the place (street, town, landscape), the people
- the numbers that matter (prices, hours, sizes, dates, counts)
- the one constraint the business lives by (a tide, a firing, a booking slot, a season)
- the materials, tools, objects and sounds of the trade
- the assets that already exist (photos, logo, colours, copy, product shots)
- who visits and what they came to do in the first ten seconds

The idea in the plan has to come from this list.

## 2. Where to look

Open the galleries in the browser. Many block fetch tools, and their thumbnails are useless without the live site.

| For | Galleries |
|---|---|
| Sites and landing pages | Awwwards (Sites of the Day, Honors, category and technology collections), CSS Design Awards (Website of the Day), The FWA, Godly, SiteInspire, Land-book, One Page Love, Httpster |
| 3D and WebGL | Awwwards collections for WebGL and three.js, the three.js showcase on threejs.org, Codrops demos and articles |
| App screens and dashboards | real product sites, public demos and docs of shipped software first, then Dribbble and Mobbin for patterns |
| Illustration and art direction | Behance and Dribbble, as mood only |

Search by the subject's industry and by the device you want (kinetic type, scroll scene, liquid, product configurator, split stage, horizontal gallery). A Dribbble shot was never built: take mood from it, take structure and motion from live sites.

## 3. Shortlist

Open at least 8 candidates and keep only sites that are live, fast enough and match the subject's register. For each write one line: what it does that this project needs. In `3d` mode at least two must run real WebGL that carries their idea.

## 4. Deep study of the best 3 to 5

For each site, on its home page:

- **Effects**: every scroll animation, transition, cursor, hover, page transition, type treatment, how pictures move, what happens on first load. Scroll slowly, then fast, both ways.
- **Build**: the network panel and sources tell how it is made: GSAP and ScrollTrigger, Lenis, three.js, OGL, Lottie, Rive, Barba or Swup, CSS scroll timelines, video. Note sizes of the heaviest assets.
- **Measures**: fonts (computed styles), the palette and its proportions, grid columns and margins, section heights, the largest type size against body size.
- **Feel**: what makes it good in one sentence, and what is weak.
- **Screenshots** into `design/shots/refs/`.

## 5. Mix

Give each kept site one role: skeleton (page structure and rhythm), type, motion, section composition, colour behaviour. One site may hold two roles. The result reads as one design with one palette and one type system.

Take ideas, proportions and interaction patterns. Never copy a brand, logo, text, photo, illustration or code. When the user picks one site to follow, make the same kind of effects and feel with a different concept: similar, never the same.

## 6. Notes format

`design/reference-notes.md`:

```markdown
# Reference notes

## Inventory
...

## Shortlist (opened <date>)
- <url>: <one line>

## Studied
### <site name> (<url>, opened <date>)
- Effects: ...
- Built with: ...
- Measures: ...
- Takes: <role and what exactly>
- Changes: <what this project does differently>
```

Only sites you really opened go in the notes.
