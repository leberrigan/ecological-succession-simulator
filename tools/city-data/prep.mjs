import fs from 'fs';import zlib from 'zlib';import {png} from '../png.mjs';import {PLACES} from './wms.mjs';
const w=320,h=200,n=w*h,ids=['fredericton','quebec','montreal','toronto','ottawa','vancouver'],out={},rd=f=>new Float32Array(new Uint8Array(fs.readFileSync(f)).buffer),big=new Uint8Array(3*w*2*h*3);
const test={fredericton:[30,12],quebec:[190,70],montreal:[171,65],toronto:[124,115],ottawa:[200,70],vancouver:[180,45]};
// Île Notre-Dame is landfill: the Seaway dike of 1959 and then, in 1965, fifteen million
// tonnes of rock from the Montreal metro, tipped into the St Lawrence for Expo 67. The
// simulation runs from the ice age to today, so none of it should be there. Outline from
// OpenStreetMap relation 15956767 (place=island, "Île Notre-Dame"), thinned to 22 m; it
// stops short of Île Sainte-Hélène, which is real land, and of the south shore.
const NOTRE_DAME=[[45.50529,-73.53021],[45.50185,-73.52934],[45.49926,-73.52725],[45.49709,-73.52422],[45.49566,-73.51944],[45.49651,-73.51983],[45.49696,-73.51852],[45.50395,-73.52108],[45.52160,-73.52624],[45.52562,-73.52795],[45.52211,-73.52708],[45.52177,-73.52800],[45.52186,-73.52888],[45.52138,-73.52908],[45.51194,-73.52816]];
// Put made land back under water: every cell the outline touches becomes river, as deep as
// the water around it. Heights are read before anything changes, so one cell cannot feed another.
function drown(z,m,ring,[lat,lon],km=50){
 const dLat=km*h/w/111.2,dLon=km/(111.3*Math.cos(lat*Math.PI/180));
 const inside=(X,Y)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [yi,xi]=ring[i],[yj,xj]=ring[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)c=!c}return c};
 const hit=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let on=false;
  for(let a=0;a<9&&!on;a++)for(let b=0;b<9&&!on;b++)on=inside(lon+dLon*((x+(b+.5)/9)/w-.5),lat+dLat*(.5-(y+(a+.5)/9)/h));
  if(on&&!m[x+w*y])hit.push([x,y])}
 const deep=hit.map(([x,y])=>{let s=0,q=0;
  for(let b=y-4;b<=y+4;b++)for(let a=x-4;a<=x+4;a++){if(a<0||b<0||a>=w||b>=h||!m[a+w*b])continue;const d=Math.hypot(a-x,b-y);if(d>4)continue;const k=1/(d*d);s+=k*z[a+w*b];q+=k}
  return q?s/q:z[x+w*y]});
 hit.forEach(([x,y],i)=>{z[x+w*y]=deep[i];m[x+w*y]=1});
 return hit.length}

ids.forEach((id,k)=>{const z=rd(id+'.f32'),s=rd(id+'.waterbody_250k.w'),m=s.map(v=>v>=.5?1:0);
 if(id=='montreal')console.log('montreal: Ile Notre-Dame removed,',drown(z,m,NOTRE_DAME,PLACES.montreal),'cells');
 // fill deep closed pits that are not lakes (quarries)
 const lev=new Float64Array(n).fill(Infinity);let q=[];const at=(x,y)=>x+w*y;for(let i=0;i<n;i++){const x=i%w,y=(i-x)/w;if(!x||!y||x==w-1||y==h-1||m[i]){lev[i]=z[i];q.push(i)}}
 for(let ch=true,r=0;ch&&r<400;r++){ch=false;const go=i=>{const x=i%w,y=(i-x)/w;for(const j of [x?i-1:i,x<w-1?i+1:i,y?i-w:i,y<h-1?i+w:i]){const v=Math.max(z[i],lev[j]);if(v<lev[i]){lev[i]=v;ch=true}}};for(let i=0;i<n;i++)go(i);for(let i=n-1;i>=0;i--)go(i)}
 let deep=0,most=0;for(let i=0;i<n;i++){const d=lev[i]-z[i];if(d>8){deep++;most=Math.max(most,d);if(id=='montreal')z[i]=lev[i]}}
 const runs=[];let c=0,v=0;for(const b of m){if(b!==v){runs.push(c);c=0;v=b}c++}runs.push(c);
 const steps=new Int16Array(n);let p=0;for(let i=0;i<n;i++){const t=Math.round(z[i]*10);steps[i]=t-p;p=t}
 const g=Math.hypot,sl=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=at(x,y);if(!m[i])sl.push(Math.atan(g(z[i+1]-z[i-1],z[i+w]-z[i-w])/312.5)*57.3)}sl.sort((a,b)=>a-b);
 out[id]={z:zlib.deflateRawSync(Buffer.from(steps.buffer),{level:9}).toString('base64'),water:runs.join(' ')};
 let lo=1e9;for(const q of z)lo=Math.min(lo,q);
 console.log(id,'min',lo.toFixed(1),'water',(m.reduce((a,b)=>a+b)/640).toFixed(1),'runs',runs.length,out[id].water.length,'kB',(out[id].z.length/1e3).toFixed(0),'pits',deep,most.toFixed(0),'slope 50/90/99',[.5,.9,.99].map(f=>sl[Math.floor(f*sl.length)].toFixed(1)).join('/'),'under',test[id].map(L=>L+'m:'+(z.reduce((a,q,i)=>a+(q<L||m[i]?1:0),0)/640).toFixed(0)+'%').join(' '));
 for(let i=0;i<n;i++){const v=100+Math.min(120,Math.sqrt(Math.max(0,z[i]))*5);big.set(m[i]?[30,80,230]:z[i]<test[id][1]?[60,170,200]:z[i]<test[id][0]?[150,210,220]:[v,v,v*.8],3*((k%2)*w+i%w+2*w*(Math.floor(k/2)*h+Math.floor(i/w))))}});
fs.writeFileSync('cities.json',JSON.stringify(out));png('lev.png',2*w,3*h,big);
