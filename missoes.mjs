// Algoritmos locais. Nenhuma resposta ou identificação é enviada ao servidor.
import {DAY} from './revisao.mjs?v=7';
export function dia(now=Date.now()){
 const d=new Date(now);
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
}
function stable(s){
 let h=2166136261;
 for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);
 return h>>>0;
}
const numeros=new Set(['Comparação de penas','Pena em abstrato','Sanções','Prescrição','Limite legal','Contagem de prazo','Prazo prescricional','Causa de diminuição','Concurso formal','Livramento condicional','Dias-multa','Substituição da pena']);
export function diagnostico(qs,reviews){
 const map=new Map();
 for(const q of qs){
  const r=reviews[q.id];if(!r)continue;
  if(!map.has(q.topic))map.set(q.topic,{topic:q.topic,n:0,miss:0,risk:0,first:0});
  const z=map.get(q.topic);z.n++;z.first+=Number(!r.first);
  z.miss+=Number(r.hit===false||(r.hit===undefined&&r.group==='error'&&!r.step));
  z.risk+=r.group==='error'?3:r.reinforce?2:r.misses?0.6:0;
 }
 return [...map.values()].sort((a,b)=>((b.risk+b.first*.25)/(b.n+3))-((a.risk+a.first*.25)/(a.n+3)));
}
function varied(list,count,prefix=[]){
 const seen=new Set(prefix.map(x=>x.concept).filter(Boolean)),chosen=[],topics={};
 for(const q of prefix)topics[q.topic]=(topics[q.topic]||0)+1;
 for(const limit of [1,2,Infinity]){
  for(const q of list){
   if(chosen.length>=count)return chosen;
   if(chosen.includes(q)||prefix.includes(q)||q.concept&&seen.has(q.concept)||topics[q.topic]>=limit)continue;
   if(q.concept)seen.add(q.concept);
   topics[q.topic]=(topics[q.topic]||0)+1;
   chosen.push(q);
  }
 }
 return chosen;
}
export function planoDiario(qs,reviews,track,exams,now=Date.now(),limit=10){
 const weak=diagnostico(qs,reviews).filter(z=>z.risk>0).slice(0,3).map(z=>z.topic);
 const due=qs.filter(q=>reviews[q.id]?.due>0&&reviews[q.id].due<=now);
 const urgency=q=>{const r=reviews[q.id];return (r.group==='error'?100:r.reinforce?50:0)+Math.min(30,(now-r.due)/DAY)+Math.min(10,r.misses||0)};
 due.sort((a,b)=>urgency(b)-urgency(a)||reviews[a.id].due-reviews[b.id].due);
 const pending=due.slice(0,limit);
 const fresh=qs.filter(q=>!reviews[q.id]);
 const seed=dia(now)+track.id;
 const score=q=>{
  const affinity=q.exam?(track.exam===q.exam.tag?17:exams[q.exam.tag]?.board===track.board?12:6):q.generated?0:2;
  return affinity+(weak.includes(q.topic)?10:0)+stable(q.id+'/'+seed)%1000/100;
 };
 const ordered=fresh.map(q=>[q,score(q)]).sort((a,b)=>b[1]-a[1]).map(z=>z[0]);
 const add=group=>pending.push(...varied(group,limit-pending.length,pending));
 const primary=ordered.filter(q=>q.stage!==1&&!numeros.has(q.kind));
 if(!pending.length&&!weak.length&&fresh.length===qs.length){
  const intro=ordered.find(q=>q.stage===1);
  if(intro)pending.push(intro);
 }
 if(weak.length&&pending.length<limit){
  const drill=primary.find(q=>weak[0]===q.topic&&!pending.some(p=>p.concept&&p.concept===q.concept));
  if(drill)pending.push(drill);
 }
 add(primary);add(ordered);
 return {date:dia(now),ids:pending.map(q=>q.id),attempts:{},due:Math.min(limit,due.length),focus:weak[0]||''};
}
export const boards={
 ceb:{name:'CESPE / Cebraspe',ce:true,penalty:1,seconds:90},
 fgv:{name:'FGV',ce:false,penalty:0,seconds:180},
 fcc:{name:'FCC',ce:false,penalty:0,seconds:150},
 aocp:{name:'Instituto AOCP · Penal DF',ce:true,penalty:0,seconds:100}
};
export function boardFor(track){return ({FGV:'fgv',FCC:'fcc','Instituto AOCP':'aocp'})[track.board]||'ceb';}
export function simulado(qs,board,exams,reviews,n,seed=Date.now()){
 const cfg=boards[board];if(!cfg)return [];
 const score=q=>{
  const orig=q.exam?exams[q.exam.tag].board:null;
  const value=reviews[q.id]?reviews[q.id].group==='error'?4:-9:3;
  return value+(orig?20:0)-(numeros.has(q.kind)?11:0)+stable(q.id+'-'+seed)%1000/100;
 };
 // Múltipla escolha utiliza somente adaptações de cinco alternativas da banca indicada.
 const pool=qs.filter(q=>cfg.ce?q.choices.length===2&&q.stage!==1&&(!q.exam||board==='ceb'&&exams[q.exam.tag].board==='Cebraspe'):
 q.choices.length===5&&q.exam&&exams[q.exam.tag].board===cfg.name);
 const list=pool.map(q=>[q,score(q)]).sort((a,b)=>b[1]-a[1]).map(z=>z[0]);
 return varied(list,n).map(q=>q.id);
}
export function resultado(mock,lookup){
 const hit=[],miss=[],blank=[];
 for(const id of mock.ids){
  const val=mock.picks[id];
  (val===undefined?blank:lookup.get(id).key===val?hit:miss).push(id);
 }
 return {hit,miss,blank,score:hit.length-miss.length*boards[mock.board].penalty};
}
