export const DAY=86400000, days=[1,7,15,30];
export function afterAnswer(old,hit,now=Date.now(),seconds=0){
 const record={...old,tries:(old?.tries||0)+1,misses:(old?.misses||0)+Number(!hit),first:old?.first??hit,last:now,elapsed:seconds,total:(old?.total||0)+seconds};
 if(!hit)return {...record,group:'error',step:0,due:now+DAY};
 if(old?.group==='error'){
  if(!old.step)return {...record,step:1,due:now+2*DAY};
  if(now<old.due)return record;
  return {...record,group:'normal',step:1,due:now+7*DAY};
 }
 if(!old)return {...record,group:'normal',step:0,due:now+DAY};
 if(old.group==='done'||now<old.due)return record;
 const step=old.step+1;
 if(step===4)return {...record,group:'done',step,due:null};
 return {...record,step,due:now+(days[step]-days[step-1])*DAY};
}
export function migrateReviews(reviews,answers,lookup,now=Date.now()){
 const copy={...reviews};
 for(const [key,value] of Object.entries(answers)){
  const q=lookup.get(+key);if(!q||copy[key]||!Number.isInteger(value)||value<0||value>=q.choices.length)continue;
  const hit=q.key===value;copy[key]={...afterAnswer(null,hit,now),legacy:true};
  if(!hit)copy[key].due=now;
 }
 return copy;
}
export function schedule(reviews,keys,now=Date.now()){
 const rows={normal:[],error:[],done:[],due:[],readyError:[],readyNormal:[]};
 for(const k of keys){
  const r=reviews[k];if(!r||!rows[r.group])continue;rows[r.group].push(k);
  if(r.group!=='done'&&r.due<=now){rows.due.push(k);(r.group==='error'?rows.readyError:rows.readyNormal).push(k);}
 }
 for(const a of Object.values(rows))a.sort((x,y)=>reviews[x].due-reviews[y].due);
 return rows;
}
export function stageLabel(r){return r.group==='done'?'Ciclo concluído':r.group==='error'?(r.step?'Confirmar em 48 h':'Rever o erro em 24 h'):['24 h','7 dias','15 dias','30 dias'][r.step];}
