// Does the forest shift under the projection? node tools/warming.mjs high 160 (also mid, low, off; 160/240/320)
import {ready,SIM} from './h.mjs';
const [way = 'high', size = '160'] = process.argv.slice(2);
const e = await ready(SIM);
e(`load({...DEMOS.warming, size: '${size}'})`);
if (way === 'off') e('env.future = false'); else e(`env.pathway = ${JSON.stringify(way)}`);
e('graphKey = ""; soonKey = ""');
const rows = [];
for (let at = 600; at <= 1200; at += 50) {
  e(`while(step<${at})advance();draw()`);
  rows.push([way, size, e('yearOf(yearsAgo())'), e('warmthAt(yearsAgo()).toFixed(1)'),
    e(`(()=>{const o={};let land=0;for(const c of env.compounds)o[c.id]=0;
      for(let i=0;i<N;i++)if(!coast().sea[i]){land++;const c=env.compounds[shown[i]];if(c)o[c.id]++}
      return ['conifer','hardwood','shrub','bog','grass'].map(k=>k[0]+(100*o[k]/land).toFixed(1)).join(' ')})()`)].join('  '));
}
console.log(rows.join('\n'));
