// Narração local pelo Cadu. Recebe textos do banco ou os fonemas da saudação.
importScripts('./ort.wasm.min.js');
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;
ort.env.wasm.simd=true;
ort.env.logLevel='error';
async function get(path,format){
 const res=await fetch(path,{cache:'force-cache'});
 if(!res.ok)throw Error(path);
 return res[format]();
}
// Os coeficientes da voz do Cadu são distribuídos em float16. Recomponha float32
// no worker para preservar a compatibilidade com as operações do modelo.
function unpack(meta,parts){
 const data=new Uint8Array(parts.reduce((n,p)=>n+p.byteLength,0));
 let offset=0;for(const part of parts){data.set(new Uint8Array(part),offset);offset+=part.byteLength;}
 const output=new Uint8Array(meta.size),view=new DataView(output.buffer),src=new DataView(data.buffer);
 const lut=new Float32Array(65536);
 for(let i=0;i<65536;i++){
  const exponent=(i>>10)&31,frac=i&1023;
  lut[i]=(i&32768?-1:1)*(exponent?Math.pow(2,exponent-15)*(1+frac/1024):frac/16777216);
 }
 let input=0,pos=0;
 for(const [gap,n] of meta.ranges){
  output.set(data.subarray(input,input+gap),pos);input+=gap;pos+=gap;
  for(let i=0;i<n;i++,input+=2,pos+=4)view.setFloat32(pos,lut[src.getUint16(input,true)],true);
 }
 output.set(data.subarray(input),pos);
 return output;
}
let engine,library;
async function init(){
 const [meta,parts]=await Promise.all([get('cadu.json','json'),Promise.all([1,2,3,4].map(i=>get('cadu-'+i+'.bin','arrayBuffer')))]);
 return ort.InferenceSession.create(unpack(meta,parts),{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
function wav(parts){
 const frames=parts.reduce((n,row)=>n+row.length+3700,0);
 const mem=new ArrayBuffer(44+2*frames),view=new DataView(mem);
 function ascii(p,s){for(let k=0;k<s.length;k++)view.setUint8(p+k,s.charCodeAt(k));}
 const u32=(p,n)=>view.setUint32(p,n,true),u16=(p,n)=>view.setUint16(p,n,true);
 ascii(0,'RIFF');u32(4,mem.byteLength-8);ascii(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,22050);u32(28,44100);u16(32,2);u16(34,16);ascii(36,'data');u32(40,2*frames);
 let k=0,peak=.01;const pcm=new Int16Array(mem,44);
 for(const row of parts)for(const v of row)peak=Math.max(peak,Math.abs(v));
 for(const row of parts){for(const v of row)pcm[k++]=Math.round(29500*v/peak);k+=3700;}
 return mem;
}
async function speak(text,phones){
 engine??=init().catch(e=>{engine=null;throw e;});
 if(!phones)library??=get('pt.json?v=5','json').catch(e=>{library=null;throw e;});
 const [session,lexicon]=await Promise.all([engine,phones?null:library]);
 const parts=[];
 const sentences=phones||lexicon[text]?.map(encoded=>Uint8Array.from(atob(encoded),x=>x.charCodeAt(0)));
 if(!sentences?.length)throw Error('Texto sem codificação');
 for(const sentence of sentences){
   const ids=BigInt64Array.from(sentence,BigInt);
   const output=await session.run({
    input:new ort.Tensor('int64',ids,[1,ids.length]),
    input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),
    scales:new ort.Tensor('float32',Float32Array.of(.46,1.02,.29),[3])
   });
   parts.push(output.output.data);
 }
 return wav(parts);
}
let jobs=Promise.resolve();
onmessage=event=>{
 const {id,text,phones}=event.data;
 jobs=jobs.then(async()=>{
  try{const data=await speak(text,phones);postMessage({id,data},[data]);}
  catch(e){postMessage({id,error:String(e?.message||e).slice(0,220)});}
 });
};
