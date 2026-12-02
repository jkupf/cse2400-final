# Palimpsest

A scrolling story through the Old City of Jerusalem in which the website itself is rewritten era by era.

CSE 2004 Web Development, final project.

## Proposal

For my final project I'm building Palimpsest, a scrolling story through the Old City of Jerusalem in which the website itself gets rewritten era by era, with Herodian stone, Byzantine mosaic, Early Islamic, Crusader, Mamluk and Ottoman ornament layering onto the page as the reader moves through time. Every border and motif will be traced from a real artifact pulled live from the collection APIs of the Metropolitan Museum, the Art Institute of Chicago, the Cleveland Museum of Art and the Victoria and Albert Museum, so clicking an ornament opens the object it came from and explains what that era left on the city. The story ends on an interactive isometric map of the Old City where visitors can toggle eras on and off, explore individual buildings, and see how each period built on the one before it.

## The concept

Palimpsest is a scroll story through Jerusalem's Old City where the website itself is rewritten era by era. Each chapter adds a layer of real ornament (stone, mosaic, arches, domes, tile) on top of the last, and nothing is erased. The story ends on an illustrated isometric map where every era's marks sit together and the visitor roams freely.

The ornaments are not invented. Each border, frame and motif is drawn from a real object in the Met, Art Institute of Chicago, Cleveland Museum of Art or V&A collections, and clicking it shows that object and explains what that era left on the city.

A visitor should leave knowing three things:

- The city they see today is built in layers, and most buildings reuse earlier ones.
- Each era had a recognizable visual language they can now spot.
- The ornaments came from real artifacts they can look up.

## The eras

Six eras to start, cut to five if time gets tight (Mamluk is the easiest to drop). Dates are approximate and need checking against a real source before they go on the site.

| Era | Roughly | Landmark to anchor it | Layer it adds to the page |
| --- | --- | --- | --- |
| Herodian | 37 BCE to 70 CE | Western Wall's drafted-margin stones | Ashlar block texture, carved stone type, limestone palette |
| Byzantine | 4th to 7th c. | Church of the Holy Sepulchre, Madaba map | Tessera mosaic borders, gold and lapis accents |
| Early Islamic | 7th to 11th c. | Dome of the Rock | Octagonal frames, vine-scroll ornament, Kufic-inspired headings |
| Crusader | 1099 to 1187 | Rebuilt Holy Sepulchre facade | Pointed-arch section dividers, heraldic red |
| Mamluk | 13th to 16th c. | Market and madrasa facades | Ablaq striped stone bands, muqarnas corner pieces |
| Ottoman | 1517 to 1917 | Suleiman's city walls and gates | Iznik-style tile panels, crenellated top border |

The Armenian ceramic tradition (from 1919) could be a short coda on the map rather than a full chapter. The story should give each community's history equal care and stick to architecture and craft, since Jerusalem's history is contested.

## Page structure

The site is one long scroll page plus two small supporting pages, which keeps GitHub Pages deployment simple.

1. **Opening.** A bare limestone page with the title and one line on what a palimpsest is. Scrolling down starts the story.
2. **Era chapters (one per era).** Each has a short text panel, a small isometric vignette of its landmark, and the moment where that era's ornament layer locks onto the page frame. A timeline rail on the side shows where you are and lets you jump.
3. **The map.** An isometric SVG of the Old City with every era's buildings in place. Visitors pan, hover buildings, and toggle eras on and off to see what each one contributed.
4. **Fragments page.** Every artifact the ornaments came from, with links back to the museum records. This is where the API results are most visible.
5. **About page.** Sources, the APIs used, and a short note on process.

## APIs and how they're used

All of these are free. An API that needs a key is fine as long as the key is a public, read-only one (such as an api.data.gov key), since it will be visible in the site's JavaScript.

| API | What it gives the site | How it's used |
| --- | --- | --- |
| [Met Museum Collection API](https://metmuseum.github.io/) | Object records with images, dates, culture, medium | Each era has a hand-picked list of object IDs. The page fetches each record live and shows it in the fragment card. |
| [Art Institute of Chicago API](https://api.artic.edu/docs/) | Artwork records plus IIIF images | The Herodian coins and one Byzantine glass piece. IIIF region crops return 403, so show just the traced detail by cropping the full image in CSS. |
| [Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org/) | CC0 artwork records and images, no key | Byzantine and Crusader objects the Met and AIC lack, including the reliquary cross made in Crusader Jerusalem. |
| [V&A Collections API](https://developers.vam.ac.uk/) | Object records with IIIF images, no key | Mamluk and Ottoman pieces from Jerusalem and Palestine. Images are licensed for non-commercial use, not public domain, so credit the V&A on each card. |
| [iTunes Search API](https://performance-partners.apple.com/search-api) | 30-second music previews | A quiet ambient background layer: one preview per era (oud, Byzantine chant, and so on), off by default with a sound toggle. |

The objects are picked by hand rather than letting a search fill the page. The curation is the originality, and it avoids search results that are broken or off-topic.

Tested from the live GitHub Pages site (2026-11-30): all three APIs allow browser requests (CORS `*`), so no JSONP is needed, and iTunes previews play in an `<audio>` element. The Met retired its old `/v1/search`; use `/v1.1/search?q=…&hasImages=true&limit=…` (paginated). Object records still come from `/v1/objects/{id}`. Every object chosen must have `isPublicDomain: true` and a `primaryImageSmall`.

Tested the 29 chosen objects against all four museum APIs (2026-12-02): every record loads with a CORS header, the right license (Met and AIC public domain, Cleveland CC0, V&A non-commercial) and a working image. One catch: Cleveland's Cloudflare cache ignores the Origin header, so a plain `/api/artworks/{id}` can come back from cache without `Access-Control-Allow-Origin` and the browser blocks it. Always add a site-specific query, `/api/artworks/{id}?src=palimpsest`, so the cached copy is one the site itself created, with the header. V&A records come from `https://api.vam.ac.uk/v2/museumobject/{id}` and images from the IIIF base in `meta.images._iiif_image`.

## Chosen objects

Picked from [candidates.html](candidates.html) on 2026-12-02. Every one was made in or excavated in present-day Israel or the Palestinian territories, per the museum record.

| Era | Object | Source |
| --- | --- | --- |
| Herodian | Coin with a parasol, Herod Agrippa I, 42–43 | AIC 20292 |
| Herodian | Coin with an olive wreath, Pontius Pilate, 30–31 | AIC 10339 |
| Herodian | Coin with a palm branch, Valerius Gratus, 24–25 | AIC 10342 |
| Herodian | Coin with a stalk of grain, 9–10 | AIC 10322 |
| Herodian | Coin with shields and spears, Antonius Felix, 54 | AIC 10352 |
| Herodian | Coin with a seven-branched palm tree, 134–135 (Bar Kokhba revolt, later than this era) | AIC 10317 |
| Byzantine | Glass hexagonal jug with Jewish symbols, late 6th–early 7th c. | Met 239725 |
| Byzantine | Glass hexagonal jug, 6th–early 7th c. | Met 256729 |
| Byzantine | Wooden mold for eulogia (blessing) bread, 600s–900s | CMA 128158 |
| Byzantine | Glass stemmed cup, 4th–5th c. | Met 252998 |
| Byzantine | Glass amphoriskos, 3rd–5th c. | AIC 67475 |
| Early Islamic | Reed mat, Tiberias, first half 10th c. | Met 449682 |
| Early Islamic | Molded earthenware lamp, Samaria, 7th–8th c. | Met 451657 |
| Early Islamic | Carved bone head of a figure, Sbaita, 7th–8th c. | Met 449180 |
| Early Islamic | Ivory chess piece, Sbaita, 9th–11th c. | Met 449181 |
| Crusader | Gold double-arm reliquary cross, Latin Kingdom of Jerusalem, c. 1100–1200 | CMA 151367 |
| Crusader | Lead pilgrim's flask, c. 1099–1200 | CMA 160978 |
| Crusader | Reliquary of the True Cross (cross made in the Latin Kingdom), c. 1214 | CMA 130314 |
| Crusader | Glazed lamp from near Acre, ca. 1220–71 | Met 26460 |
| Crusader | Catapult projectile from Montfort Castle, ca. 1250 | Met 651123 |
| Mamluk | Glass bracelet, Egypt or Palestine, 14th–16th c. | Met 446029 |
| Mamluk | Jug, Palestine, 1250–1300 | V&A O114623 |
| Mamluk | Painted earthenware fragment, Palestine or Syria, 13th c. | V&A O337508 |
| Mamluk | Painted earthenware bowl fragment, Palestine or Syria, 13th c. | V&A O337501 |
| Ottoman | Cuerda seca tile panel fragment, Jerusalem, ca. 1550 | V&A O97939 |
| Ottoman | Embroidered Sabbath cover with the Temple and Western Wall, early 19th c. | V&A O172706 |
| Ottoman | Silver-gilt ring with a Hebrew inscription, Jerusalem, 1870–73 | V&A O75567 |
| Ottoman | Embroidered dress, Palestine, 19th c. | Met 126645 |
| Ottoman | Embroidered headscarf, Palestine, 19th c. | Met 86251 |

## Interactions

Every one of these is something the visitor does and the page answers.

| Interaction | Where | Why it's more than decoration |
| --- | --- | --- |
| Ornament layers lock onto the page frame as you scroll | Era chapters | The core idea: the page's own design changes with the story |
| Click an ornament to open its source artifact | Everywhere | Ties the visual design to the API data |
| Timeline rail that tracks progress and jumps to an era | Side of the story | Navigation that shows the layering |
| Era toggles on the map | Map | Visitors peel layers off and see what each era added |
| Hover a building for a tooltip, click for a detail panel | Map | Free exploration after the guided story |
| Sound toggle with per-era ambience | Header | Optional, off by default |

## Build order

Work happens in sprints rather than on a fixed schedule. Each phase ends at a gate that should be true on the live site before moving on. Commit small and often so the history shows the work spread out.

1. **Foundation.** Make the repo and publish a placeholder to GitHub Pages first. Pick the eras and 4 to 6 objects each (done, see Chosen objects). Test the Met, Art Institute, Cleveland, V&A and iTunes calls. Draw one ornament and one test building.
   *Gate: the live site shows one real Met object.*
2. **The scroll story.** Write the opening and every era chapter. Build the layer system that locks ornaments onto the frame. Add fragment cards fed by the APIs, and the timeline rail.
   *Gate: the whole story scrolls end to end on the live site.*
3. **The map and supporting pages.** Draw the isometric Old City, then add era toggles, hover tooltips and detail panels. Build the fragments page and the about page.
   *Gate: every graded feature works on the deployed site.*
4. **Polish, the last 10 percent.** Type, spacing, motion timing, phone layouts, keyboard access, HTML validation, title and meta tags. Add sound only once everything else is done.

## Risks and open questions

- **The map is the biggest effort.** Draw one isometric building first and time it before committing to the full city. Fallback: a flat illustrated map with the same toggles.
- **The ornaments need my own hand.** Trace or redraw motifs as SVG by hand (Figma, Inkscape, or on paper). This is where the site stops looking generated.
- **Museum images vary.** Some objects have no public image. Pick two or three backups per era.
- **Scroll animations can get janky.** Plain CSS plus IntersectionObserver is enough; a library like GSAP is fine if wanted.
- **Scope if time runs short.** Drop to five eras and skip the sound toggle.
- **Framework.** Plain HTML, CSS and JS, since it deploys to GitHub Pages with no build step.
