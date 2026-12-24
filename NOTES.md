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
7. Farm fields and built-up land on the Halifax map, with abandonment and regrowth, and a `settlement` demo of the last 800 years.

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
- Climate change: `PATHWAYS`, `BY_2300`, `SOON`, `THIS_YEAR`, and the per-region `warming`/`risk` figures (`ACADIAN`, `STLAWRENCE`, and the ones written straight into `HISTORIES`). `projecting()`, `ahead()`, `climateLine()`, `riskAt()`, `stageAt()`, `buildFuture()`. See "Projecting the climate" below.
- `load` / `exported`: open and save. Every field goes through a `clean...` function; a new field needs a default that keeps old files the same.
- `linkHere`, `openLink`, `asked`, `showLink`, `fromDemo`: permalinks. `#demo=<id>` while a demo is untouched (`fromDemo.text` still matches `sceneText()`), otherwise the save JSON deflated into `#env=`. `land: "<demo id>"` borrows that demo's terrain instead of carrying 320 x 200 heights in the address; `load` reads it through `landOf`. Links over 16,000 characters are refused, which is what picker-made terrain comes to. `location` and `history` are touched only behind a `typeof` guard, because `tools/h.mjs` has neither.
- `restart`, `advance`: set up, and one step. `isSuccession()` sends succession scenes to the faster `succeed()`; other demos use the full reaction-diffusion code.
- `makeLand`, `updateZ`, `flow`, `flowOnce`, `findGates`: land and moving water. `metres` = real heights, `Z` = scaled land. `lakes` = cells that are lake, river or sea when the land has a water map; use `underSea(i)` and not height, because Toronto's lake is 74 m up.
- `buildSoil`, `wear`: soil. `measureFit`, `setupHabitat`, `updateHabitat`: where plants suit.
- `settling`, `rankLand`, `settleLand`: farm fields and built-up land (see Farms and towns). `cleared[i]` and `built[i]` are the share of a cell in field and built on; `clearOrder`/`buildOrder` are the order the land is taken in, worked out once a run; `taken` is the total and switches the whole layer on, including in `isFussy`.
- `meltIce`, `raiseWater`, `drowned`, `flood`, `underwater()`: ice, and old seas and lakes. The old water stops plants and soil; it does not change the land or push the streams. The level only ever falls. An old sea is not every cell below its level: `raiseWater` floods outward from today's water and from any edge of the map lying below the level, four ways and never through a corner, so a hollow ringed by higher ground stays dry. The fill costs more than the loop it replaced, so it is kept until the level or the shore moves (`filling`): over a flat stretch of the sea curve it is worked out once instead of every fourth step.
- `windfall`, `wildfire`, `burn`, `settleBeavers`, `planDam`, `headPond`, `keepBeavers`: events.
- `draw`, `whatIsAt`, `showClimate`, `eventText`, `clockText`: picture, hover, graph, status line. `shown[i]` = which compound coloured a pixel, -1 for none.
- `seeking`, `seekTo`, `stopSeek`, `stepAt`, `lastStep`, `graphBox`, `dateAcross`, `acrossNow`, `acrossGraph`: clicking the graph to go to a date (see Going to a date).
- `readElevation`, `openMap`, `useArea`: live elevation and the area picker, which reaches anywhere in Canada or the United States. `readHeader`/`sampleDem`/`readTile` read the GeoTIFFs; `NRCAN`, `MRDEM`, `hrdemUrl`, `quadOf`, `usgsUrl` are the addresses, and `CANADA`/`STATES`/`inBoxes` save asking for files that are not there. `useArea` gives the area the nearest past (`nearestPast`, `PAST_HOMES`), not always `maritime` as it once did.
- `REACH`, `SPOT_GROUPS`/`SPOTS`, `TOWNS`, `goToTyped`: how far the picker goes, the "Go to" list in its groups, the names drawn on the map, and the typed-position box. `onProvinceMap`, `widestView`, `zoomButtons`, `recentre`: only Nova Scotia has a stored map, so only there can the view be the whole 555 km; anywhere else it starts at 200 km, and a box carried off the province map steps in to 200 km.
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

## Farms and towns
The `clearing` setting (0 = none, 1 = as recorded) adds two masks over the land, in the manner of the ice
and the old seas. How much land is taken comes from the record: dated lines `farms` and `town` in the
history, read through `along()`. Which ground is taken comes from the land itself, ranked once at the
start of a run by `rankLand` — fields take level, drained, deep-soiled, low-lying ground first; building
spreads out from `townAt`, the landing place, and also prefers level dry ground. Each cell changes over
through a narrow window (`ramp(want - order, 0, 0.02)`), so land fades in instead of popping. Because
the order never shifts, a falling `farms` line gives up the worst land first, which is what happened:
the back lands went before the good ground. Built-up land never goes back to field.

What plants make of it is in `measureFit`: built ground pushes everything down; fields keep out trees and
shrubs but hold the crop or the hay, so a dry herb gets a floor of `cleared[i]` and a field reads as grass
rather than bare ground. When a field is let go the grass is already standing, which is how old-field
succession really begins.

Two demos use it. Halifax (`succession`) has `clearing: 1`; settlement is the last 139 of its 7,750 steps
and it ends with 2% of the land in fields and 11% built on. `settlement` is the same land and plants over
only the last 800 years at half a year to the step, with the forest already standing, so there is time to
watch. Its growth rates are the shared ones divided by four, which keeps every real rate the same and
gives four times as many steps; `wind` and `fire` are divided and `recover` multiplied for the same reason.
That demo starts the forest `everywhere`, which is also why `restart` now clears the sea: `succeed()` never
touches sea cells, so anything started there would float for ever.

On this map the order comes out at +0.61 against wet ground and +0.43 against height, but only +0.03
against slope: at 50 km across the cell slopes run 1.3 degrees at the middle and 5 at the 99th, so the
slope test (out by 8 degrees, about the limit for ploughing) hardly sorts anything and the wet ground
and the height do the work. That is the scale, not a fault; the same note explains the low `windmin`.

Roads are not drawn. At 156-312 m to a cell a road is under 5% of a pixel, and faking one would have to
look different at each picture size.

To give a city farms and towns it needs `farms`, `town` and `townAt` in its history and `clearing` set on
the demo. The six cities pass `clearing: 0` on purpose, because they inherit the Halifax settings.

## Lessons that cost time
- `soggy` in `measureFit` is 0.2 on purpose, for every demo with a timeline; higher lets bogs take over.
- Changing a slider's maximum can alter older demos, because values are clamped on load.
- At 50 km across, slopes average out to be gentle, so storms need a low `windmin` to happen at all.
- `slopeScale` takes off the lowest height only when there is a water map. Doing it for all land changed one of the user's saved files.
- `rankLand` must not run until the first field is wanted. Ranked at step 0 on the real Halifax clock there is no soil yet, so the soil term is zero everywhere and the sort falls back to raster order; the two Halifax demos then lay their fields in different places. Ranking at the first field makes them identical.
- Arrivals (`arr`) and how strongly one plant harms another set the forest mix. In the Ontario and Montreal demos, hardwood harms conifer at 0.11; in Vancouver, conifer harms hardwood at 0.09.
- The two countries' elevation files agree on almost nothing. NRCan's are BigTIFF (magic 43), in Canada Atlas Lambert metres, with no predictor; the USGS ones are plain TIFF (42), in degrees, with the floating-point predictor (tag 317 = 3). `readHeader` reads both only because every offset goes through `ptr`, which is 8 bytes wide in one and 4 in the other; `unpredict` undoes the predictor, which stores each row as byte-planes of differences with each number's bytes biggest first. One cell's size says which kind a file is: metres across in Canada, degrees in the United States, four orders of magnitude apart.
- Only the 1/3 arc-second (about 10 m) USGS product is laid out as one file per degree square that a browser can reach: `Elevation/19/` and `Elevation/1m/` hold projects and tiles instead, so no finer American data is usable from a single page. `Elevation/13/` is the United States only — a New Brunswick square gives 404.
- The whole-province 555 km view is kept for Nova Scotia alone. Anywhere else it would mean reading dozens of one-degree files at once, so the widest view off the province map is 200 km, which is also the widest box (`WIDTHS` tops out at 200), so a 200 km box exactly fills it.
- Presets have to be checked against the data, not just a map: a 50 km box on the Outer Banks is 4% land, and the Mississippi delta 21%, which leaves nothing for succession. Lake surfaces read as flat land at their own height (Lake Superior as 183 m), because a picked area has no water map.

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
- **Estimated:** the share of the Halifax map in fields and built on at each date — scaled from the provincial record for a square that is mostly city, harbour and barrens, so it is my estimate, not a measurement; all of Fredericton's water heights; Quebec City's highest sea (190 m); Lake Iroquois at 124 m, read from the foot of the old shore bluff in the elevation; levels between known dates; how long the ice takes to clear each map.
- **Rough:** temperature curves follow published timing, not exact values. The published figures for Nova Scotian improved land in 1851 do not agree (about 840,000 acres in one source; another says the 1851-91 rise was 240% to nearly 2 million, which cannot both hold), so only the 1891 peak is firm and the climb to it is roughly placed. Plant settings were tuned to look plausible, not fitted to survey data.
- **Left out:** roads, as above; Lake Ontario's later low stand; the Fraser delta growing; land tilting as it rebounds.
- **Not found:** a firm date for ice leaving Toronto; a published highest sea level for Quebec City.
- **Left out, and newly visible:** height above the sea does not change the climate. The temperature curve is the region's, with no lapse rate, so a 3,000 m ridge grows the same forest as the valley floor. That hardly showed while the picker was Nova Scotia, where the highest ground is 530 m; it shows plainly now that it reaches Banff, the Rockies and Denali. A first fix would be to take roughly 6 C off per 1,000 m in `warmthAt`, but that would move the Vancouver demo as well.
- **Left as it was:** a picked area has no water map, so its sea is still every cell at or below `SEA_LEVEL` (0.5 m) wherever it lies, with no connection asked for (`placeMap`, `where === "sea"`). There is no sea region there to fill from, only the height, and in Canada and the United States a closed hollow below half a metre is nearly always a desert basin. If it ever matters, the fix is the same one `raiseWater` now uses, flooding in from the edge of the map.
- **Borrowed:** a picked area outside the seven modelled regions takes the past of whichever of them is centred nearest (`nearestPast`). For the American west, Alaska or Hawaii that is thousands of kilometres off and plainly a stand-in, so the picker prints which past it is using and how far away it was worked out, rather than letting the guess pass unseen. Doing it properly would mean a deglaciation and climate history per region.
- **Known gap:** abandoned fields go grass, then conifer and hardwood, with almost no shrub stage. Shrub loses because conifer grows as fast and harms it while shrub harms nothing, so shrub only wins where trees cannot live at all. Fixing it means changing the shared plant set, which would move every demo; boosting shrub arrivals eightfold was tried and moved it from 0% to 2%.
- **Left out of the projection:** sea level rise. The old seas only ever fall (`flood`, `raiseWater`), by design, so putting the water back up would mean reworking that; the projected century is also only about 0.5-1 m, which is under one 0.1 m-resolution cell's worth of slope on most of these maps.
- **Stale:** `tools/baseline.html` is behind the working page for four demos, so `tools/same.mjs` reports `montreal`, `quebec`, `toronto` and `fredericton` as DIFFERENT. None of it comes from the picker work. `montreal` already disagreed with the last commit (checked by diffing `git show HEAD:environment_simulator.html` against the baseline). The other three come from the rewritten `raiseWater`, where an old sea or lake only floods ground that joins up with other water: at the first step `quebec` drowns 28,208 cells where the baseline drowned 28,214, `toronto` 16,026 against 16,052, `fredericton` 8,860 against 8,873, and those few cells carry through to soil, lichens, grasses and water. Both pages repeat themselves exactly, so none of this is chance. Nothing in the climate projection adds to it either: `tools/two.mjs` compares any two pages, and applying the working page's diff hunks to the committed one a few at a time puts all four differences at the `raiseWater` hunk, with no later hunk adding a demo to the list.

## Going to a date
Clicking the graph, or the arrow keys on it, runs the scene to that date. There is nothing kept from
earlier steps - no snapshots - so there is no way to jump: going back means `restart()` and running
forward again, and going forward means running the steps. `seekTo(ago)` turns a date into a step with
`stepAt`, restarts if that step is behind, and leaves `seeking = { to, from }` for the frame loop to
work through in 120 ms slices without the Speed slider's cap. That is no faster than Halifax already
runs (at 160x100 a step is about 12 ms, so the 40 ms slice was already the limit, not Speed 20), but
twenty times faster for `settlement` and `warming`, where Speed is 2. The whole axis is still 7,750
steps, so the Halifax run can take a minute and a half at Small and six at Large: the status line
counts the seek down, the graph shows a dashed line where it is heading, Pause reads Stop and leaves
it where it got to, and `restart()` clears it. The map is still drawn every frame while it runs, so
it reads as fast-forward rather than a frozen page.

Snapshots were considered and left out. The state is more than twenty arrays (`M`/`M2` per compound,
`opened`, `ash`, `dam`, `burning`, `drowned`, `cleared`, `built`, `ice`, `melts`, the habitat arrays)
plus `rand`'s own position, and missing one would make a rewind quietly diverge from the same run
done straight through. Replaying is slow but is exactly what `tools/same.mjs` checks: a rewind to
14,000 years ago and back to 13,000 gives the same picture as running to 13,000 once, to the bit.

The click and the hover both go through `graphBox`, which `showClimate()` records before its cache
check, so they land on the dates the curve is actually drawn at. The hover used to assume a 48 px
inset; that is right only when the fire and storm lines are off, and 80 px when they are on, so the
readout was out by up to 3% of the axis in the `warming` demo. It now matches the drawing exactly.

## Projecting the climate
The toggle under the graph ("Carry on past today into a warming climate") runs the clock past today.
Years ago then goes negative, so -74 is the year 2100 and `along()` keeps working unchanged; `ahead()`
is how far it goes, the "Years to carry on past today" slider. `climateLine()` puts two points on the
end of the region's curve, 2100 and 2300, and holds it flat after that.

Each region gets two numbers. `warming` is how much warmer its summers are projected to be than
today, in C, by 2100, under low, middle and high emissions. Those are scaled from the annual-mean
figures in Canada's Changing Climate Report, which gives provinces and regions rather than cities and
no summer-only numbers: summer warms a little less than the annual mean in southern Canada, so these
are about 0.85 of it, and set against today rather than the 1986-2005 or 1850-1900 baselines the
reports use. `BY_2300` carries 2100 on to 2300 as a multiple (1, 1.35, 1.9), which is an
extrapolation, not a published figure. All of it is as rough as the rest of the climate curves.

`risk` is how much more often fires and severe wind storms come per degree of summer warming, as a
fraction of today's rate; `riskAt()` turns that into a multiplier on the `wind` and `fire` sliders,
clamped to 0.1-8. Fire rises most in the west, where the published projections of area burned rise
most steeply (Vancouver 0.95 against the Maritimes' 0.45). The wind figure stands for the most
intense storms - for the Maritimes, post-tropical hurricanes - whose numbers are projected to rise
much less than their strength, hence 0.08-0.12. Both are estimates chosen to sit inside the published
ranges, not read off a table.

The multiplier applies across the whole timeline when the toggle is on, so an ice-age tundra gets the
0.1 floor and a projected 2300 gets several times today's fires. That makes the event line on the
graph say something instead of sitting flat, but it does mean the toggle reaches back as well as
forward. In practice the reach back is small - over the `warming` demo's 300 years of history the
cover comes out the same to a tenth of a percent with the toggle on or off, because the anomaly there
is only a few tenths of a degree. With the toggle off nothing is scaled at all, so every older demo
and saved file runs as before.

Plants recede as well as arrive: `site.warm` is the warmest climate a plant thrives in, in C against
today, 8 meaning any. Past it `measureFit` eases fit down over the next 5 C to a floor of 0.25, not 0 -
spruce and fir (`warm: 2`) give way to hardwood (`warm: 6`) around Halifax, and bog
fit falls past 3 C too, though on the Halifax map there is too little bog to see it in the figures. Every ceiling sits above the warmest summer in any region's *past* curve (the highest is
Vancouver at +2.5), so the term multiplies by exactly 1 in every existing run and nothing older moves.

The ramp started at 3 C with a floor of 0.15, which was wrong in a way worth recording: conifer went
from 28% of the land to 0.4% in fifty years and then to nothing at all. The forcing is not that
sudden - it is the competition feedback, because hardwood harms conifer, so every cell crossing the
threshold at the same moment runs away. The wider, shallower ramp turns that into a steady retreat
from 49% to 2% over two centuries, with a remnant still standing at the end, and Small and Large
agree on it (1.7% against 1.4% at 2326). The `heat` each cell feels is also lowered a little on steep
north-facing ground and damp ground, which is the right idea - spruce and fir hold on in ravines -
but on these 50 km maps the slopes are too gentle for it to do much; it will matter more on a picked
mountain area. There is still no lapse rate (see the gaps above).

The `warming` demo is there because 300 projected years is 2% of a 15,500-year axis and invisible on
it: it starts from the `settlement` demo's standing forest, farms and town, runs at half a year to
the step, and covers 300 years back and 300 forward.

The graph carries fires and storms per 1,000 years on a right-hand axis, which is what the sliders
come to once the step length is in (`env.events[kind] / env.events.years`). Two scales on one chart
is the thing every guide tells you not to do; it is here because it was asked for. If it ever reads
badly, the fix is a second panel under the first sharing the x-axis.

Two scripts came out of this: `node tools/warming.mjs high 160` prints year, degrees and the cover
shares every 50 steps so one pathway can be set against another (`mid`, `low`, `off`), and
`node tools/two.mjs a.html b.html [demo ...]` compares any two pages rather than the baseline.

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
- Elevation in Canada: Government of Canada HRDEM lidar mosaic (2 m) and MRDEM-30, from `https://canelevation-dem.s3.ca-central-1.amazonaws.com/`, under the Open Government Licence – Canada. Lakes and rivers: CanVec 1:250,000.
- Elevation in the United States: USGS 3DEP seamless 1/3 arc-second (about 10 m), one file per degree square at `https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/<quad>/USGS_13_<quad>.tif`; public domain. It is lidar-derived over nearly all of the country, but radar (IFSAR) in Alaska, which is why the page names it by its size rather than calling it lidar there.
- Nova Scotian farmland, all read as search summaries: improved land and farm numbers 1851-1941, UBC thesis https://doi.library.ubc.ca/10.14288/1.0100608 ; mid-century improved acreage, Acadiensis https://erudit.org/fr/revues/acadiensis/1990-v20-n1-acadiensis_20_1/acad20_1art01.pdf ; abandonment https://www.publications.gc.ca/collections/collection_2025/eccc/En70-9-1983-eng.pdf ; farms and acres 1921 and 1971 https://novascotia.ca/finance/statistics/archive_news.asp?id=17790
- Île Notre-Dame outline: OpenStreetMap relation 15956767, read through Nominatim. Its history: https://en.wikipedia.org/wiki/Notre_Dame_Island

The sources for Halifax's climate curve and timeline are in the original conversation, not listed here.

## The original conversation
`C:\Users\lberrigan\.claude\projects\C--Users-lberrigan-Claude-Code-Lightweight-Bluetooth-data\52f0a3e6-a409-4e86-a6e3-6d595cc7019c.jsonl`
It is very long: search it, don't read it whole. It started in the "Lightweight Bluetooth data" folder, which is otherwise a separate project.
