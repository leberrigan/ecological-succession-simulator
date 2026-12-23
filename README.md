# Ecological succession simulator

Watch 15,500 years of land history play out in your browser: an ice sheet melts back off real
Canadian elevation, bare rock gathers soil, and lichens give way to grasses, shrubs, conifers and
finally a mixed forest — while the climate warms, old seas drain, storms and fires open gaps, and
beavers dam the streams.

One self-contained HTML file. No build step, no dependencies, no server, no tracking.

## Try it

**▶ [Open the simulator](https://leberrigan.github.io/ecological-succession-simulator/)**

It opens on Halifax. Press Pause to stop the clock, hover the picture to see what is growing at a
spot, and pick another demo from the list beside the picture. A full run takes a few minutes; pick
a smaller size if your computer is slow.

![The Halifax demo at about 7,000 years ago](docs/halifax.png) 

## What it shows

Every demo is built from **compounds** — layers of stuff that each spread, feed, compete and die by
their own rules, drawn as coloured pixels. Soil and water are compounds as much as plants are, so
the plants are not sitting on top of a landscape: they build it and are shaped by it.

In the succession demos that becomes a story with real dates:

- **15,500 years ago.** Ice covers the map, then melts back over a few hundred steps, leaving bare
  ground and meltwater.
- **Lichens** take hold on bare rock and lay down a thin skin of soil; grasses and ferns need that
  soil before they can follow.
- **Shrubs, then conifers, then hardwoods** arrive as the climate warms, each only where the soil is
  deep enough, the slope gentle enough and the summers warm enough. New plants start as a single
  pixel and grow outward.
- **A cold snap 12,900 years ago** (the Younger Dryas) pushes the forest back for a thousand years.
- **Old seas and lakes** — the Champlain Sea at Montreal and Ottawa, Lake Iroquois at Toronto, a
  higher sea at Vancouver — flood the lowlands and drain away as the land rebounds. Forest follows
  the falling shore.
- **Bogs** creep over soaked flat ground, and **storms, fires and beaver ponds** keep opening small
  gaps that shrubs fill before the trees close in again.

A graph under the map tracks summer temperature against years ago, and the status line names the
period you are in.

## The demos

**From ice to forest** — the same story on real 50 km-wide elevation, with each region's own ice,
climate, drowned shorelines and trees:

| Demo | What is different |
|---|---|
| Halifax | Where the page opens. Coast, headlands and islands; the sea at today's level. |
| Fredericton | The Saint John valley fills with a sea and then a long lake that drains after 8,000 years ago. |
| Quebec City | The Champlain Sea floods the lowland, so the Laurentian hills turn green first. |
| Montreal | The sea covers all but the top of Mount Royal, then drains over about 3,000 years. |
| Ottawa | The sea reaches this far inland; only the Gatineau Hills stay dry. |
| Toronto | Lake Iroquois stands about 50 m above Lake Ontario, up to the bluff that still crosses the city. |
| Vancouver | The sea starts 180 m higher and falls fast; Douglas fir and hemlock take over. |
| Invented hills | The same plants on generated terrain, so you can change the landscape number and watch it again. |

**Other demos** show the machinery on its own: a mountain watershed where rain finds the real
brooks, Nova Scotia habitats with wetlands and thickets, a beaver valley, a river valley that uses
every mode, tiger bush, wildfire and regrowth, a coral reef, rival lichens in a rock-paper-scissors
loop, glowing plankton, flowers and bees, and a blank landscape to build your own.

## Using it

- **Hover** anywhere on the picture to read what is there, how deep the soil is and what else is
  hiding under the top layer.
- **Drag** on the picture to paint or rub out the selected compound — dam a stream, dig a valley,
  start a patch of forest. There is a brush size and an add/remove switch under the map.
- **Compounds** lists every layer from the top down with the share of the map it covers. Select one
  to change its colour, growth, spread, where it can live (slope, aspect, soil depth, water speed,
  cold tolerance) and how it helps or harms the others.
- **Natural events** holds the sliders for ice, windfall, fire and beavers, plus buttons to blow
  trees down, start a fire or bring in beavers right now.
- **Copy a link to this** puts the whole scene in the address and copies it, so you can send
  someone exactly what you are looking at. A demo nobody has touched gives a tidy link like
  `…/#demo=toronto`; anything you have changed is packed into the address after `#env=`.
- **Save to file** writes the whole scene as JSON that you can open again later; **Save picture**
  writes a PNG.
- **Use real land from Nova Scotia** opens a map picker that downloads live federal elevation for
  any area you choose and drops your plants onto it. This is the only part that needs the internet.

Small (160 × 100), Medium (240 × 150) and Large (320 × 200) are tuned to give much the same result,
so picking a smaller map to run faster does not change the story.

A link carries the settings, not the clock: it always starts again from the ice. Land you fetched
yourself with the map picker is too bulky to fit in an address, so share those with Save to file.

## How it works

Under the succession story is a general reaction-diffusion sandbox. A compound uses one of eight
modes — spreading growth, Gray-Scott food and activator, Gierer-Meinhardt activator and suppressor,
FitzHugh-Nagumo travelling waves, a supplied resource, flowing water, soil, or fixed ground — and
any compound can be another's food, activator, suppressor or enemy.

On top of that sit the parts that make it a landscape rather than a pattern: real elevation in
metres, water that runs downhill and gathers into streams and lakes and leaves at the lowest point
of the edge, soil that plants build and rain washes off slopes, slope and aspect, a climate curve,
sea and lake levels that fall through time, and events for windfall, fire and beaver dams with head
ponds.

Elevation is embedded in the page as differences between neighbouring cells in 0.1 m steps, deflated
and base64'd, so the whole thing still works with no network.

[NOTES.md](NOTES.md) has the code map, the reasoning behind the settings, and the lessons that cost
time.

## How close to real is it?

Close enough to be worth looking at, not close enough to cite. The dates, climate curves and water
levels follow published work (listed in [NOTES.md](NOTES.md)); the plant settings were tuned until
the result looked plausible, not fitted to survey data. Some water heights are my own estimate, and
a few things are knowingly left out — Lake Ontario's later low stand, the Fraser delta being built,
the land tilting as it rebounds.

As a sanity check, the share of land under forest when each run reaches today:

| | Conifer % | Hardwood % |
|---|---|---|
| Halifax | 40 | 34 |
| Fredericton | 43 | 37 |
| Quebec City | 42 | 37 |
| Montreal | 26 | 46 |
| Ottawa | 26 | 45 |
| Toronto | 26 | 44 |
| Vancouver | 67 | 11 |

Maritime and Laurentian runs come out conifer-led, the Ontario and Montreal runs hardwood-led, and
Vancouver heavily coniferous — which is roughly how those forests actually sort out.

## Running it yourself

Download [environment_simulator.html](environment_simulator.html) and open it. That is all — it is a
single file and runs offline.

To work on it, edit that file directly; there is nothing to install or compile. The `tools/` folder
holds small Node scripts (no packages needed) that run the page headlessly to compare a change
against the last accepted version, and `tools/city-data/` holds the source elevation and water maps
for the city demos along with the scripts that made them.

## Repository layout

```
environment_simulator.html   the simulator — this is the product
index.html                   a one-line page that forwards to it, so GitHub Pages has somewhere to land
NOTES.md                     code map, decisions, sources, known gaps
tools/                       Node test scripts, baseline page, saved test environments
tools/city-data/             source elevation and water maps for the city demos
earlier-tools/               the Gray-Scott and reaction-diffusion pages this grew out of
```

## Credit

Elevation: Natural Resources Canada, HRDEM lidar mosaic and MRDEM-30. Lakes and rivers: CanVec
1:250,000. Contains information licensed under the
[Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Palaeoclimate and shoreline dates come from the published sources listed at the end of
[NOTES.md](NOTES.md).
