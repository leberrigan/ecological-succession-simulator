// Plant cover at given dates, and a picture of the map at each (tools/out). node tools/run.mjs toronto 160 11500 9000 4000 0
import fs from 'fs';import {fileURLToPath} from 'url';const here=f=>fileURLToPath(new URL(f,import.meta.url));
import {ready,SIM} from './h.mjs';import {png} from './png.mjs';
const [id,size='240',...at]=process.argv.slice(2),ev=await ready(SIM);
ev(`load({...DEMOS.${id},size:'${size}'})`);
const start=ev('past?.().climate[0][0]'),dates=(at.length?at.map(Number):[13600,12600,11500,10500,9000,7000,4000,2000,0]).filter(d=>d<start);
const [w,h]=ev('[W,Hh]'),pics=[];const t0=Date.now();
for(const d of dates){const need=Math.round((start-d)/2);ev(`while(step<${need})advance();draw()`);
 const c=ev(`(()=>{const o={},land=[];for(let i=0;i<N;i++)if(!coast().sea[i])land.push(i);for(const c of env.compounds)if(c.mode!=='fixed'&&c.mode!=='soil')o[c.id]=0;o.bare=0;for(const i of land){const c=env.compounds[shown[i]];if(c&&c.id!=='soil'&&c.id in o)o[c.id]++;else o.bare++}return Object.entries(o).map(([k,v])=>k.slice(0,5)+' '+Math.round(100*v/land.length)).join(', ')+' | '+eventText()+clockText()})()`);
 console.log(id,size,d,c);pics.push(ev('Uint8ClampedArray.from(image.data)'))}
const cols=3,rows=Math.ceil(pics.length/3),big=new Uint8Array(3*w*cols*h*rows);pics.forEach((p,k)=>{for(let i=0;i<w*h;i++)big.set(p.subarray(4*i,4*i+3),3*((k%cols)*w+i%w+w*cols*(Math.floor(k/cols)*h+Math.floor(i/w))))});
fs.mkdirSync(here('out'),{recursive:true});png(here('out')+`/${id}_${size}.png`,w*cols,h*rows,big);console.log(id,'s',((Date.now()-t0)/1000).toFixed(0));
