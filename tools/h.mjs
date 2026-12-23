// Runs a simulator page in Node without a browser: const e = await ready(SIM); e('advance(); step')
import {fileURLToPath} from 'url';import fs from 'fs';import vm from 'vm';
const here=f=>fileURLToPath(new URL(f,import.meta.url));
export const SIM=here('../environment_simulator.html'),BASE=here('./baseline.html'),FILES=here('./test-files/');
// wait until the page has unpacked its built-in land and loaded the Halifax demo
export async function ready(file){const e=page(file);for(let k=0;k<400&&!e(`typeof DEMOS!=='undefined'&&!!DEMOS.vancouver.terrain&&!!env`);k++)await new Promise(r=>setTimeout(r,50));return e}
export function page(file){
  const html=fs.readFileSync(file,'utf8');const src=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
  const stub=()=>{const store={value:'5',clientWidth:600,clientHeight:400,offsetWidth:10,offsetHeight:10,width:0,height:0,style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[]};
    const p=new Proxy(function(){},{get(_,k){if(k in store)return store[k];if(k===Symbol.toPrimitive)return()=>'';if(k==='then')return undefined;if(k==='createImageData')return(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});if(k===Symbol.iterator)return function*(){};if(k==='getBoundingClientRect')return()=>({left:0,top:0,width:600,height:400});return store[k]=stub()},set(_,k,v){store[k]=v;return true},apply(){return stub()},construct(){return stub()}});return p};
  const els={};const document=new Proxy({},{get(_,k){if(k==='getElementById')return id=>els[id]??=stub();if(k==='createElement'||k==='createElementNS'||k==='querySelector')return()=>stub();if(k==='querySelectorAll')return()=>[];return stub()}});
  const g={document,window:stub(),addEventListener(){},requestAnimationFrame(){},ResizeObserver:function(){return stub()},Option:function(){return stub()},Image:function(){return stub()},performance,console,AbortSignal,AbortController,fetch,URL,URLSearchParams,Blob,Response,DecompressionStream,CompressionStream,atob,btoa,setTimeout,clearTimeout,TextDecoder,TextEncoder,matchMedia:()=>stub(),location:{search:'',hash:''},navigator:{},devicePixelRatio:1};
  for(const k of ['Float32Array','Float64Array','Uint8Array','Uint8ClampedArray','Uint16Array','Uint32Array','Int16Array','Int32Array','ArrayBuffer','DataView','BigInt64Array'])g[k]=globalThis[k];
  g.G={};const c=vm.createContext(g);vm.runInContext(src,c,{filename:file});const ev=s=>vm.runInContext(s,c);ev.G=g.G;return ev;
}
