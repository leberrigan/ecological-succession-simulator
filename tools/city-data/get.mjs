import {page,SIM} from '../h.mjs';import fs from 'fs';
const [,,id,lat,lon]=process.argv;const ev=page(SIM);
const {data,fromLidar}=await ev(`readElevation(${lat},${lon},50,320,200)`);
fs.writeFileSync(id+'.f32',Buffer.from(data.buffer));
const s=[...data].filter(z=>!isNaN(z)).sort((a,b)=>a-b),q=p=>s[Math.floor(p*(s.length-1))].toFixed(1);
const near={};for(const z of s){const k=z.toFixed(0);near[k]=(near[k]||0)+1}
console.log(id,'NaN',64000-s.length,'lidar',(fromLidar.reduce((a,b)=>a+b,0)/640).toFixed(0)+'%','q',[0,.02,.05,.1,.25,.5,.75,.9,.98,1].map(q).join(' '),'commonest',Object.entries(near).sort((a,b)=>b[1]-a[1]).slice(0,6).join(' '));
