# Ecological succession simulator

`environment_simulator.html` is the product: one self-contained page (vanilla JS, no build, no dependencies) that shows land going from melting ice to forest on real Canadian elevation. Open it in a browser to use it. **Read [NOTES.md](NOTES.md) before changing it**: it holds the code map, the reasons behind settings, the sources and the known gaps.

## Folder
- `environment_simulator.html`: the simulator. Edit this file directly.
- `tools/`: Node test scripts (no installs needed). `tools/baseline.html` is the last accepted version, for comparison. `tools/test-files/` has two of the user's saved environments.
- `tools/city-data/`: source elevation and water maps for the six city demos, and the scripts that made them.
- `earlier-tools/`: two older pages (Gray-Scott, reaction-diffusion modes) that led to this one, and a short R version of the user's original script, used to check the numbers.

## Always true
- The page must work offline as a single file, so data is embedded. Only the map picker uses the network: it reads government elevation for anywhere in Canada or the United States.
- Older demos and saved files must load and behave as before, unless the user asked for the change.
- Small, Medium and Large must show much the same result.
- The page opens on the Halifax demo.
- The user cares most about succession, and dislikes things popping in and out.

## Checking a change (run from this folder)
```
node tools/same.mjs 0      # also 1, 2, 3, all at the same time; every line should say "same"
node tools/run.mjs toronto 160 11500 9000 4000 0
node tools/flick.mjs toronto
node tools/save.mjs
node tools/link.mjs       # permalinks
node tools/serve.mjs       # http://127.0.0.1:8791/ to look at it; stop it afterwards
```
A full run (about 7,750 steps) takes about 3 minutes at Small and 7 at Large with several going at once, so run in the background. When the user is happy with a change, copy the page over `tools/baseline.html`.

Python was not installed on this computer when this was written; use Node.
The very long lines (`NS_HEIGHTS`, `HALIFAX`, `INGONISH`, `CITY_LAND`) are packed data: never print them whole (`cut -c1-200`).
