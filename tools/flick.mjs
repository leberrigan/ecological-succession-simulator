// Do pixels flip back and forth? Should be about 0. node tools/flick.mjs toronto
import {ready,SIM} from './h.mjs';const id=process.argv[2],e=await ready(SIM);
e(`load({...DEMOS.${id},size:'160'})`);
console.log(id,'flicker per 1000 cells per step',e(`(()=>{const out=[];for(const at of [600,1500,2600]){while(step<at)advance();draw();let p=Int16Array.from(shown),q=p,back=0;for(let k=0;k<40;k++){advance();draw();const n=Int16Array.from(shown);for(let i=0;i<N;i++)if(n[i]===q[i]&&n[i]!==p[i])back++;q=p;p=n}out.push((1000*back/N/40).toFixed(2))}return out.join(' ')})()`));
