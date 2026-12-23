// Compare any two pages, not just the baseline: node tools/two.mjs a.html b.html [demo ...]
import {ready} from './h.mjs';
import path from 'path';
const [fa, fb, ...only] = process.argv.slice(2);
const A = await ready(path.resolve(fa)), B = await ready(path.resolve(fb));
const ids = only.length ? only : B('Object.keys(DEMOS)');
for (const n of ids) {
  const out = [A, B].map(e => { e(`load(DEMOS.${n})`);
    return e(`for(let k=0;k<300;k++)advance();draw();env.compounds.map(c=>c.M.reduce((a,v,i)=>(a*31+v*1e6*(i%97+1))%1e12,0)).join()+'|'+image.data.reduce((a,v,i)=>(a*31+v)%1e9,0)`); });
  console.log(n, out[0] === out[1] ? 'same' : 'DIFFERENT');
}
