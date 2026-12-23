// Checks permalinks: a demo gives a short link, an edited demo a packed one, and both come back the same.
import { ready, SIM } from './h.mjs';
const e = await ready(SIM);
const out = [];

// untouched demo -> short link
e('loadDemo("toronto")');
out.push(['toronto short link', await e('linkHere()'), '#demo=toronto']);

// edited demo -> packed link that borrows the demo's land
e('env.speed = 12; env.events.fire = 2.5');
const packed = await e('linkHere()');
out.push(['edited link is packed', packed.slice(0, 5), '#env=']);
out.push(['edited link stays short', packed.length < 16000, true]);
const before = e('sceneText()');
e('loadDemo("succession")');                       // go away, then come back through the link
const ok = await e(`openLink({ env: ${JSON.stringify(packed.slice(5))} })`);
out.push(['packed link opens', ok, true]);
out.push(['packed link restores the scene', e('sceneText()') === before, true]);
out.push(['land came back with it', e('!!env.terrain && env.terrain.data === DEMOS.toronto.terrain.data'), true]);
out.push(['speed came back', e('env.speed'), 12]);
out.push(['fire came back', e('env.events.fire'), 2.5]);

// a demo id in the address
out.push(['demo link opens', await e('openLink({demo: "vancouver"})'), true]);
out.push(['demo link picks the demo', e('env.compounds.find(c => c.id === "conifer").p.arr'), 120]);
out.push(['rubbish link refused', await e('openLink({env: "not-base64!!"})'), false]);
out.push(['unknown demo refused', await e('openLink({demo: "atlantis"})'), false]);

let bad = 0;
for (const [name, got, want] of out) { const same = JSON.stringify(got) === JSON.stringify(want); if (!same) bad++; console.log((same ? 'ok   ' : 'FAIL ') + name + (same ? '' : ` got ${JSON.stringify(got)} want ${JSON.stringify(want)}`)); }
console.log(bad ? bad + ' failed' : 'all ' + out.length + ' checks passed');
process.exit(bad ? 1 : 0);
