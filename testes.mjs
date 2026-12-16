import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {afterAnswer,migrateReviews,schedule,DAY} from './revisao.mjs';
import {expand} from './treinos.mjs';
import {buildQueue,intro,useCadu,readerName} from './voice.mjs';
import penal,{chapters,sources} from './curso.mjs';
import {tracks,forTrack,category} from './carreiras.mjs';
import sheets from './cadernos.mjs';
import segments from './audio/trechos.mjs';
const lex=JSON.parse(readFileSync('./leitor/pt.json','utf8'));
const files=new Map();
assert.equal(Object.keys(segments).length,1200);
for(const [key,[path,offset,length]] of Object.entries(segments)){
 assert(key.startsWith("cadu/")&&path.startsWith("cadu/"));
 if(!files.has(path))files.set(path,readFileSync('./audio/'+path));
 const data=files.get(path).subarray(offset,offset+length);
 assert(data.length===length&&length>0);
 assert(data.subarray(0,3).toString()==='ID3'||(data[0]===255&&(data[1]&224)===224));
}
files.clear();
assert.equal(readerName,'Cadu');
const legacy={voice:'faber',voiceMode:'device',deviceVoice:'auto',nickname:'Lucas',rate:1.25,calls:true,options:true};
const migrated={...legacy};useCadu(migrated);
assert.deepEqual(migrated,{voice:'cadu',nickname:'Lucas',rate:1.25,calls:true,options:true});
assert(!/speechSynthesis|SpeechSynthesisUtterance|faber/i.test(readFileSync('voice.mjs','utf8')+readFileSync('leitor/narrar.js','utf8')));
for(const key of ['amostra','acerto','revisar'])assert(existsSync('./audio/cadu/'+key+'.mp3'));
for(const callAs of ['guerreiro','guerreira','nome'])for(const nickname of ['Lucas','Priscila','Luiza','Matheus','Maria','Cauê','Nathália','Ana-Clara']){
 const good=intro({...legacy,callAs,nickname},'',true);
 assert.equal(good.ai,'cadu');
 assert.equal(good.text,'Boa, '+(callAs==='nome'?nickname:callAs)+'! É isso aí!');
 assert(good.phones.length===2&&good.phones.every(row=>row[0]===1&&row.at(-1)===2&&row.every(Number.isInteger)));
 assert.equal(good.backup.file,'cadu/acerto');
 assert.equal(intro({...legacy,callAs,nickname},'',false).file,'cadu/revisar');
}
assert.equal(intro({callAs:'nome',nickname:'王'},'',true).file,'cadu/acerto');
assert.deepEqual(intro(legacy,'').phones[0],[1,0,15,0,120,0,27,0,50,0,8,0,3,0,24,0,120,0,33,0,23,0,50,0,31,0,4,0,2]);
assert.equal(Object.keys(sheets).length,37);
assert.equal(Object.values(sheets).flatMap(x=>x.rows).length,536);
const b=expand(penal.questions,chapters),map=new Map(b.map(q=>[q.id,q]));
assert.equal(b.length,2639);assert.equal(map.size,2639);
assert.equal(new Set(b.map(q=>q.prompt)).size,2639);
for (const q of penal.questions)for(const k of ['id','topic','prompt','choices','key','why'])assert.deepEqual(q[k],map.get(q.id)[k]);
for(const q of b){
 assert(q.choices[q.key]&&q.why&&q.topic&&sources[q.law||'cp']);
 assert(!q.focus||q.prompt.includes(q.focus));
 assert.equal(q.choices.length,new Set(q.choices).size);
 assert(!/undefined|NaN|\[|\]/.test(q.prompt+q.why+q.choices.join('')));
 for(const prefs of [legacy,migrated])for(const choice of [undefined,q.key,(q.key+1)%q.choices.length]){
  const list=buildQueue(q,choice,prefs,'Estudante');
  assert.equal(list.length,choice===undefined?(q.generated?1+q.choices.length:2):2);
  assert.equal(buildQueue(q,choice,{...prefs,calls:false,options:false},'').length,1);
  for(const e of list){
   assert(e.length>0&&Number.isFinite(e.length));
   if(e.file)assert(e.file.startsWith('cadu/')&&(segments[e.file]||existsSync('./audio/'+e.file+'.mp3')),e.file);
   else {
     assert.equal(e.ai,'cadu');
     if(e.phones)assert.equal(e.backup.file,'cadu/acerto');
     else assert(e.text?.trim()&&lex[e.text]?.length>0);
   }
  }
 }
}
const t=100*DAY,first=afterAnswer(null,true,t,4);
let a=first;
for(const d of [1,7,15,30]){
 assert.equal(a.due,t+d*DAY);assert.equal(schedule({a},['a'],a.due-1).due.length,0);assert.deepEqual(schedule({a},['a'],a.due).readyNormal,['a']);
 assert.equal(afterAnswer(a,true,a.due-1).due,a.due);
 a=afterAnswer(a,true,a.due,3);
}
assert.equal(a.group,'done');assert.equal(a.due,null);assert.equal(a.total,16);
a=afterAnswer(a,false,t,10);assert.equal(a.group,'error');assert.equal(a.due,t+DAY);
a=afterAnswer(a,true,a.due);assert.equal(a.due,t+3*DAY);assert.equal(a.group,'error');
assert.equal(afterAnswer(a,true,a.due-1).due,a.due);assert.equal(afterAnswer(a,false,a.due).step,0);
a=afterAnswer(a,true,a.due);assert.equal(a.step,1);assert.equal(a.group,'normal');assert.equal(a.due,t+10*DAY);
const old=migrateReviews({}, {1:map.get(1).key,2:(map.get(2).key+1)%2},map,t);
assert.deepEqual(schedule(old,[1,2],t).readyError,[2]);assert.equal(old[1].due,t+DAY);
assert.deepEqual(migrateReviews(old,{1:0,2:1},map,t+20),old);
for (const [tag,v] of Object.entries(sheets)){
 assert(v.pdf.startsWith('https://')&&v.gabarito.startsWith('https://'),tag);
 assert.equal(v.rows.length,new Set(v.rows.map(x=>x[0])).size);
 assert(v.rows.every(([k,p,l])=>k>0&&p>0&&v.abc.includes(l)));
}
assert.equal(b.filter(q=>q.choices.length===2).length,2098);
assert.equal(b.filter(q=>['Parte geral','Crimes em espécie'].includes(category(chapters.indexOf(q.topic)+1))).length,2492);
for(const t of Object.keys(tracks))assert(forTrack(t,b,chapters).length>0);
console.log('Testes concluídos. Foram verificados o banco, as opções de leitura, o agendamento, os planos e os cadernos de prova.');
