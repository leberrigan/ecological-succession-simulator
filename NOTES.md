# Handover notes

Written 23 December 2026, after the six-city demos were finished. No work was left half done.

## How it got here
Built step by step at the user's request:
1. A slider version of an R Gray-Scott script, then a page with several reaction-diffusion modes (both in `earlier-tools/`).
2. The environment simulator: "compounds" with their own mode and links, drawn as coloured pixels; then elevation with water flowing over it, compounds acting as each other's activator or suppressor, and Nova Scotia lidar with a map picker.
3. Habitats: emergent plants, bogs, thickets, slope and aspect, windfall, fire, beavers with dams and head ponds, map scale, choice of where a river starts.
4. Succession: ice melts, lichens build soil, then grasses, bogs, shrubs, conifers, hardwoods, with mixed forest. Hover text saying what is there.
5. Simpler and faster, centred on Halifax; timeline in years; warming climate and temperature graph.
6. City demos: Fredericton, Quebec City, Montreal, Ottawa, Toronto, Vancouver.

What the user asked for along the way, and which still applies:
- New plants arrive as one pixel that grows, and only where they can survive (`canLive`, `sprout`).
- Soil must not wash away so easily that land stays lichen-only; headlands and islands need soil too.
- Bogs should not take over; there should be more forest, and forest should be mixed.
- Water leaves at the lowest point of the edge, and can enter from outside.
- Storm damage is a few pixels, on certain slopes only. A beaver dam's possible width shrinks as the water gets faster.
- Living things must work at Large (they once failed to spread there).

## Code map (search by name; line numbers move)
- `MODES`, `ROLES`, `PLACES`, `SITE`, `EVENTS`: the lists of settings behind the editor.
- `DEMOS`: all demos. `icehills` holds the succession plants; `succession` (Halifax) reuses them; `CITIES` holds what differs per city and is turned into demos just below it. A new demo also needs its id in `STAGES` to appear under "Succession".
- `HISTORIES`: climate, stage names and old water levels for each region. `env.history` picks one (default `maritime`, which is also what older files get). Read through `past()`, `along()`, `yearsAgo()`, `warmthAt()`.
- `load` / `exported`: open and save. Every field goes through a `clean...` function; a new field needs a default that keeps old files the same.
- `linkHere`, `openLink`, `asked`, `showLink`, `fromDemo`: permalinks. `#demo=<id>` while a demo is untouched (`fromDemo.text` still matches `sceneText()`), otherwise the save JSON deflated into `#env=`. `land: "<demo id>"` borrows that demo's terrain instead of carrying 320 x 200 heights in the address; `load` reads it through `landOf`. Links over 16,000 characters are refused, which is what picker-made terrain comes to. `location` and `history` are touched only behind a `typeof` guard, because `tools/h.mjs` has neither.
- `restart`, `advance`: set up, and one step. `isSuccession()` sends succession scenes to the faster `succeed()`; other demos use the full reaction-diffusion code.
- `makeLand`, `updateZ`, `flow`, `flowOnce`, `findGates`: land and moving water. `metres` = real heights, `Z` = scaled land. `lakes` = cells that are lake, river or sea when the land has a water map; use `underSea(i)` and not height, because Toronto's lake is 74 m up.
- `buildSoil`, `wear`: soil. `measureFit`, `setupHabitat`, `updateHabitat`: where plants suit.
- `meltIce`, `raiseWater`, `drowned`, `flood`, `underwater()`: ice, and old seas and lakes. The old water stops plants and soil; it does not change the land or push the streams. The level only ever falls.
- `windfall`, `wildfire`, `burn`, `settleBeavers`, `planDam`, `headPond`, `keepBeavers`: events.
- `draw`, `whatIsAt`, `showClimate`, `eventText`, `clockText`: picture, hover, graph, status line. `shown[i]` = which compound coloured a pixel, -1 for none.
- `readElevation`, `openMap`, `useArea`: live federal elevation and the Nova Scotia picker. `useArea` puts the history back to `maritime`.
- The final `Promise.all` unpacks the embedded land, fills in `DEMOS.x.terrain` and starts Halifax. Terrain does not exist before that, so tests must wait for it (`ready()` in `tools/h.mjs`); otherwise they silently run on invented hills.

Embedded land: 320 x 200 heights, stored as differences from one cell to the next in 0.1 m steps (Int16), deflate-raw, base64. `terrain.water` is run lengths starting with land, adding up to 64,000.

## Adding another city
1. In `tools/city-data/`: `node get.mjs <id> <lat> <lon>` saves heights (`<id>.f32`). Add the place to `PLACES` in `wms.mjs`, run `node wms.mjs <id>` for the water map. The 250k layer is the one to use; the 50k layer came back empty at this scale.
2. Add the id to `ids` and `test` in `prep.mjs`, and run it to rebuild `cities.json` and a check picture. It fills pits only for Montreal (quarries), and only for Montreal takes Île Notre-Dame back out (see Made land).
3. Copy the new `z` and `water` into `CITY_LAND`, add the city to `CITIES`, and add a history if none fits.

Guessing water from flat elevation does not work: farmland looks like lakes.

## Made land
The elevation is today's, so whatever was built since the ice age is in it. Île Notre-Dame is the
worst of it in these six maps: the Seaway dike of 1959, then in 1965 fifteen million tonnes of
rock from the metro tipped into the St Lawrence for Expo 67, making a 3 km island where there
had been open water. `drown` in `prep.mjs` puts it back under water. The outline is OpenStreetMap
relation 15956767 (`place=island`, "Île Notre-Dame"), thinned to 22 m, which is 16 points and
picks out the same cells as the full 91; every cell it touches becomes river, as deep as the
water within four cells of it. That changed 43 cells, none by more than 3.6 m, and left Île
Sainte-Hélène an island and the south shore alone.

Still in the maps, and smaller: the Montreal harbour piers, Cité du Havre, and the Expo 67 fill
that made Île Sainte-Hélène several times its old size. The other five cities were not checked
for made land.

## Lessons that cost time
- `soggy` in `measureFit` is 0.2 on purpose, for every demo with a timeline; higher lets bogs take over.
- Changing a slider's maximum can alter older demos, because values are clamped on load.
- At 50 km across, slopes average out to be gentle, so storms need a low `windmin` to happen at all.
- `slopeScale` takes off the lowest height only when there is a water map. Doing it for all land changed one of the user's saved files.
- Arrivals (`arr`) and how strongly one plant harms another set the forest mix. In the Ontario and Montreal demos, hardwood harms conifer at 0.11; in Vancouver, conifer harms hardwood at 0.09.

## City results: share of land today, %
Small unless noted. Shrub, bog and bare ground make up most of the rest.

| | Conifer | Hardwood | Large: conifer / hardwood |
|---|---|---|---|
| Fredericton | 43 | 37 | not run |
| Quebec City | 42 | 37 | started, not run to today |
| Montreal | 26 | 46 | 25 / 42 |
| Ottawa | 26 | 45 | not run |
| Toronto | 26 | 44 | 24 / 39 |
| Vancouver | 67 | 11 | 68 / 10 |

Halifax at Medium, checked before the cities were added: 40 / 34.

## What is known, estimated or left out
- **Estimated:** all of Fredericton's water heights; Quebec City's highest sea (190 m); Lake Iroquois at 124 m, read from the foot of the old shore bluff in the elevation; levels between known dates; how long the ice takes to clear each map.
- **Rough:** temperature curves follow published timing, not exact values. Plant settings were tuned to look plausible, not fitted to survey data.
- **Left out:** Lake Ontario's later low stand; the Fraser delta growing; land tilting as it rebounds.
- **Not found:** a firm date for ice leaving Toronto; a published highest sea level for Quebec City.

## Sources
Items marked (summary) were read only as search summaries.
- Fredericton lakes, Broster and Dickinson 2015: https://journals.lib.unb.ca/index.php/ag/article/view/22071
- New Brunswick vegetation, Pine Ridge Pond: https://www.cambridge.org/core/journals/quaternary-research/article/multiproxy-investigation-of-lateglacial-climate-and-vegetation-change-at-pine-ridge-pond-southwest-new-brunswick-canada/D46485892D2B89C22735B7858F609C8C
- Champlain Sea: https://en.wikipedia.org/wiki/Champlain_Sea ; Occhietti 2007 (summary): https://www.erudit.org/en/journals/gpq/2007-v61-n2-3-gpq3583/038987ar/
- Ottawa Valley: https://publications.gc.ca/collections/collection_2017/rncan-nrcan/M44-86-23-eng.pdf
- Champlain Sea shorelines: https://ruor.uottawa.ca/server/api/core/bitstreams/40c7567f-9a7e-4a95-b215-7a4f61bddf71/content ; https://gq.mines.gouv.qc.ca/documents/EXAMINE/TH1843/TH1843.pdf
- End of the sea at Quebec (summary): https://www.erudit.org/en/revue/gpq/2001/v55/n1/005660ar.pdf
- Eastern summer temperatures, Kerwin 2004: https://experts.arizona.edu/en/publications/pollen-based-summer-temperature-reconstructions-for-the-eastern-c/ ; late cooling: https://hal.archives-ouvertes.fr/hal-01457709
- Lake Iroquois: https://cdnsciencepub.com/doi/pdf/10.1139/cjes-2019-0076 ; https://en.wikipedia.org/wiki/Glacial_Lake_Iroquois ; later low lake: https://onlinelibrary.wiley.com/doi/10.1111/bor.12351
- Vancouver sea level: https://emrlibrary.gov.yk.ca/gsc/current_research/2002-A/2002_a16.pdf ; https://www.cambridge.org/core/product/92D5BA40B8E21CBFDC4E5B28414516F1/core-reader
- Vancouver climate and forest: https://link.springer.com/article/10.1007/s10933-017-9998-3 ; https://open.library.ubc.ca/collections/831/items/1.0052472
- Elevation: Government of Canada HRDEM lidar mosaic and MRDEM-30. Lakes and rivers: CanVec 1:250,000.
- Île Notre-Dame outline: OpenStreetMap relation 15956767, read through Nominatim. Its history: https://en.wikipedia.org/wiki/Notre_Dame_Island

The sources for Halifax's climate curve and timeline are in the original conversation, not listed here.

## The original conversation
`C:\Users\lberrigan\.claude\projects\C--Users-lberrigan-Claude-Code-Lightweight-Bluetooth-data\52f0a3e6-a409-4e86-a6e3-6d595cc7019c.jsonl`
It is very long: search it, don't read it whole. It started in the "Lightweight Bluetooth data" folder, which is otherwise a separate project.
