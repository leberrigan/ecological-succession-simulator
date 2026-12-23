// Same results as the baseline copy? Run 4 parts at once: node tools/same.mjs 0 (then 1, 2, 3)
import {ready,SIM,BASE,FILES as D} from './h.mjs';import fs from 'fs';const which=process.argv[2]??0;
const A=await ready(BASE),B=await ready(SIM);
const ids=A('Object.keys(DEMOS)'),jobs=[...ids.map(i=>['demo',i]),['file','environment(8).json'],['file','environment(1).json']].filter((_,k)=>k%4==which);
for(const [t,n] of jobs){const out=[A,B].map(e=>{if(t==='demo')e(`load(DEMOS.${n})`);else{e.G.t=fs.readFileSync(D+n,'utf8');e('load(JSON.parse(G.t))')}
 return e(`for(let k=0;k<300;k++)advance();draw();env.compounds.map(c=>c.M.reduce((a,v,i)=>(a*31+v*1e6*(i%97+1))%1e12,0)).join()+'|'+image.data.reduce((a,v,i)=>(a*31+v)%1e9,0)+clockText()+eventText()`)});console.log(n,out[0]===out[1]?'same':'DIFFERENT '+out.map(o=>o.slice(-150)).join(' || '))}
