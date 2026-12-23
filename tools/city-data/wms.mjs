import fs from 'fs';import zlib from 'zlib';
export const PLACES={fredericton:[45.96,-66.64],quebec:[46.85,-71.25],montreal:[45.52,-73.65],toronto:[43.70,-79.40],ottawa:[45.40,-75.72],vancouver:[49.29,-123.05]};
function decode(b){let p=8,id=[],w,h,bd,ct,trns,pal;while(p<b.length){const l=b.readUInt32BE(p),t=b.toString('latin1',p+4,p+8),d=b.subarray(p+8,p+8+l);if(t=='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bd=d[8];ct=d[9];if(d[12])throw Error('interlaced')}if(t=='IDAT')id.push(d);if(t=='tRNS')trns=d;if(t=='PLTE')pal=d;p+=12+l}
 const bpp=Math.max(1,bd*{0:1,2:3,3:1,4:2,6:4}[ct]/8),row=Math.ceil(w*bd*{0:1,2:3,3:1,4:2,6:4}[ct]/8),r=zlib.inflateSync(Buffer.concat(id)),o=Buffer.alloc(row*h);
 for(let y=0;y<h;y++){const f=r[y*(row+1)];for(let x=0;x<row;x++){const v=r[y*(row+1)+1+x],a=x>=bpp?o[y*row+x-bpp]:0,u=y?o[(y-1)*row+x]:0,c=y&&x>=bpp?o[(y-1)*row+x-bpp]:0;let q=0;if(f==1)q=a;if(f==2)q=u;if(f==3)q=(a+u)>>1;if(f==4){const e=a+u-c,A=Math.abs(e-a),B=Math.abs(e-u),C=Math.abs(e-c);q=A<=B&&A<=C?a:B<=C?u:c}o[y*row+x]=v+q}}
 return{w,h,bd,ct,o,row,alpha:(x,y)=>ct==6?o[y*row+4*x+3]:ct==3?(i=>trns&&i<trns.length?trns[i]:255)(bd==8?o[y*row+x]:(o[y*row+(x*bd>>3)]>>(8-bd-(x*bd&7)))&((1<<bd)-1)):255}}
if(process.argv[2]){const id=process.argv[2],[lat,lon]=PLACES[id],km=50,dLat=km*200/320/111.2,dLon=km/(111.3*Math.cos(lat*Math.PI/180));
for(const [layer,W,H] of [['waterbody_50k',2560,1600],['waterbody_250k',1280,800]]){
 const u=`https://maps.geogratis.gc.ca/wms/canvec_en?service=WMS&version=1.3.0&request=GetMap&layers=${layer}&styles=&crs=EPSG:4326&bbox=${lat-dLat/2},${lon-dLon/2},${lat+dLat/2},${lon+dLon/2}&width=${W}&height=${H}&format=image/png&transparent=true`;
 const r=await fetch(u,{signal:AbortSignal.timeout(80000)}),b=Buffer.from(await r.arrayBuffer());if(!r.headers.get('content-type').includes('png')){console.log(id,layer,b.toString().slice(0,300));continue}
 const d=decode(b),k=W/320,share=new Float32Array(64000);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d.alpha(x,y)>100)share[Math.floor(x/k)+320*Math.floor(y/k)]+=1/k/k;
 fs.writeFileSync(`${id}.${layer}.w`,Buffer.from(share.buffer));console.log(id,layer,'ct',d.ct,'bd',d.bd,(share.reduce((a,b)=>a+b)/640).toFixed(1)+'%')}}
