// Does a saved city reload and carry on identically? node tools/save.mjs
import {ready,SIM} from './h.mjs';const e=await ready(SIM);
for(const id of ['toronto','ottawa']){e(`load({...DEMOS.${id},size:'160'})`);
const run=`for(let k=0;k<700;k++)advance();draw();image.data.reduce((a,v)=>(a*31+v)%1e9,0)+clockText()+eventText()`;
e.G.s=e('JSON.stringify(exported())');const a=e(run);e(`loadDemo("icehills")`);e('load(JSON.parse(G.s))');const b=e(run);
console.log(id,'saved',e.G.s.length,'reload same',a===b,e('env.history+" "+!!lakes+" flood "+flood'),a);
e(`loadDemo('succession')`);console.log(' halifax after:',e('env.history+" "+!!lakes+" flood "+flood'))}
console.log('bad water rejected',e(`!cleanTerrain({...DEMOS.toronto.terrain,water:[1,2]})?.water`));
