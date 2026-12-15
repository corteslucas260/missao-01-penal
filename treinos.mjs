import base from './base.mjs?v=5';
import tipos from './tipos.mjs?v=5';
const re=/\[([^/\]]+)\/([^\]]+)\]/;
const read=(s,ok=true)=>s.replace(re,(_,r,w)=>ok?r:w);
const word=(s,ok)=>s.match(re)[ok?1:2];
const lower=s=>s[0].toLowerCase()+s.slice(1);
const period=x=>x%365===0?(x===365?'1 ano':x/365+' anos'):x%30===0?(x===30?'1 mês':x/30+' meses'):x+' dias';
const prazo=y=>y>12?20:y>8?16:y>4?12:y>2?8:y>=1?4:3;
const presc=y=>['inferior a 1 ano','de 1 até 2 anos','superior a 2 e até 4 anos','superior a 4 e até 8 anos','superior a 8 e até 12 anos','superior a 12 anos'][[3,4,8,12,16,20].indexOf(prazo(y))];
const exclusive=new Set('121-A 147-A 213 215 215-A 216-A 216-B 218-C 230 233 250 254 256 268 269 280 282 283 359-I 359-J 359-K 359-L 359-M'.split(' '));
export function expand(original,chapters){
 let seq=400,seed=791971;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const yes=()=>rng()<.5,one=list=>list[Math.floor(rng()*list.length)];
 const shuffle=list=>{const arr=[...list];for(let i=arr.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
 const bank=original.map(q=>({...q,level:q.exam?null:q.stage===1?1:q.stage===2?2:3}));
 const byTopic={};
 const group=(n,data)=>{(byTopic[n]??=[]).push(data)};
 const add=(info,kind,level,prompt,key,why,focus='',choices=null,extra={})=>{
  bank.push({id:++seq,topic:chapters[info.n-1],stage:2,generated:true,kind,level,prompt,why,focus,choices:choices||['Certo','Errado'],key:choices?key:+!key,concept:info.concept,article:info.article,cite:'Art. '+info.ref,...extra});
 };
 base.forEach(([n,ref,rule,story],i)=>{
  const info={n,ref,concept:'g'+i,rule,story};group(n,info);
  const a=yes(),b=yes();
  add(info,'Regra de prova',1,read(rule,a),a,read(rule)+' Exemplo. '+read(story),word(rule,a));
  add(info,'Caso prático',2,read(story,b),b,read(rule)+' No caso, '+lower(read(story)),word(story,b));
 });
 const crimes=new Map(tipos.map(row=>[row[1],row]));
 for(const [n,ref,name,cas,rule,foil,species,lo,hi,fine] of tipos){
  const [,other,otherName,example,otherRule,,,,otherMax]=crimes.get(foil);
  const info={n,ref,article:ref,concept:'t'+ref,rule,story:cas+' A classificação específica é ['+lower(name)+'/'+lower(otherName)+'].'};group(n,info);
  const correct=read(rule), penalty=species+' de '+period(lo)+' a '+period(hi)+(fine?', '+fine+' multa':'')+'.';
  const a=yes(),b=yes();
  add(info,'Tipificação',2,read(info.story,a),a,name+' é a figura aplicável. '+correct+' Compare com '+lower(otherName)+'. '+read(otherRule),word(info.story,a));
  add(info,'Elemento do tipo',1,read(rule,b),b,correct+' Exemplo. '+cas,word(rule,b));
  const options=shuffle([cas,example,...shuffle(tipos.filter(t=>t[0]===n&&![ref,foil].includes(t[1]))).slice(0,3).map(t=>t[3])]);
  add(info,'Identificação do delito',2,'Qual situação exemplifica especificamente o crime de '+lower(name)+'?',options.indexOf(cas),correct+' '+cas+' As demais situações descrevem, na ordem, '+options.filter(c=>c!==cas).map(c=>lower(tipos.find(t=>t[3]===c)[2])).join(', ')+'.','',options);
  const relation=hi>otherMax?'maior que':hi<otherMax?'menor que':'igual a',test=yes()?relation:one(['maior que','menor que','igual a'].filter(s=>s!==relation));
  add(info,'Comparação de penas',3,`Considere as figuras básicas de ${lower(name)} e ${lower(otherName)}. A pena privativa de liberdade máxima da primeira é ${test} a da segunda.`,relation===test,`${name} (art. ${ref}) tem máximo de ${period(hi)}. ${otherName} (art. ${other}) tem máximo de ${period(otherMax)}. Compare os limites superiores, sem causas de aumento.`,test,null,{cite:'Arts. '+ref+' e '+other});
  const point=one(['mínimo','máximo','espécie']),good=yes(),limit=point==='mínimo'?lo:hi;
  const guess=point==='espécie'?(good?species:species==='reclusão'?'detenção':'reclusão'):period(good?limit:one([90,180,365,730,1095,1460,1825,2190,2920,3650,4380,5475,7300,10950].filter(x=>x!==limit&&(point==='mínimo'?x<hi:x>lo)).concat(point==='mínimo'?[10,15,20,30].filter(x=>x!==limit&&x<hi):[14600].filter(x=>x!==limit&&x>lo))));
  add(info,'Pena em abstrato',2,`No art. ${ref} do Código Penal, para a figura básica de ${lower(name)}, ${point==='espécie'?'a espécie de pena privativa de liberdade prevista é '+guess:'o limite '+point+' da pena privativa de liberdade é de '+guess}.`,good,'O dispositivo prevê '+penalty+' Confira a espécie da pena e as duas extremidades da faixa legal.',guess);
  const multas={e:'a multa é cumulativa com a pena privativa de liberdade',ou:'a multa está prevista como alternativa à pena privativa de liberdade','':'o preceito secundário não menciona multa'};
  const part=yes()?fine:one(Object.keys(multas).filter(x=>x!==fine));
  add(info,'Sanções',2,`Na pena prevista no caput do art. ${ref} para ${lower(name)}, ${multas[part]}. Considere apenas a cominação legal da figura indicada.`,fine===part,'A pena prevista é '+penalty+' Assim, '+multas[fine]+'. Uma eventual substituição da pena é outra etapa.',multas[part]);
  const y=hi/365,actual=prazo(y),guessYears=yes()?actual:one([3,4,8,12,16,20].filter(x=>x!==actual));
  add(info,'Prescrição',3,`Para o crime consumado de ${lower(name)} (art. ${ref}), considere a figura básica, sem modificadores ou redução por idade. O prazo prescricional em abstrato é de ${guessYears} anos.`,actual===guessYears,`Use a pena máxima de ${period(hi)}. Na tabela do art. 109, máximo ${presc(y)} corresponde a ${actual} anos de prescrição.`,guessYears+' anos',null,{cite:'Arts. '+ref+' e 109'});
  if(!exclusive.has(ref)){
   const j=hi<=730?true:yes(),threshold=j?730:365,v=j?hi:lo,op=yes()?'não ultrapassa':'ultrapassa',pass=v<=threshold;
   const why=`A pena é de ${period(lo)} a ${period(hi)}. Aqui importa o ${j?'máximo de 2 anos':'mínimo de até 1 ano'}. A igualdade atende ao limite. A análise completa exige verificar os demais requisitos e eventuais vedações.`;
   add(info,'Limite legal',3,`Considere apenas o critério numérico do art. ${j?'61':'89'} da Lei 9.099/1995 para ${j?'infração de menor potencial ofensivo':'suspensão condicional do processo'}. Na figura básica de ${lower(name)}, a pena privativa de liberdade ${j?'máxima':'mínima'} ${op} ${period(threshold)}.`,pass===(op==='não ultrapassa'),why,op,null,{extraLaw:'je',extraArt:j?'Art. 61':'Art. 89'});
  }
 }
 for(const list of Object.values(byTopic))list.forEach((item,i)=>{
  for(const [attr,offset] of [['rule',1],['story',2]]){
   const next=list[(i+offset)%list.length],p=item[attr],q=next[attr],a=yes(),b=yes();
   const conclusions=['Os dois itens estão errados.','Apenas o item I está certo.','Apenas o item II está certo.','Os dois itens estão certos.'];
   const trueKey=Number(a)+2*Number(b),proposed=yes()?trueKey:one([0,1,2,3].filter(x=>x!==trueKey));
   const mc=attr==='rule'&&i%3===0;
   const lead=attr==='story'?'Considere os casos de forma independente.':'Examine as afirmações.';
   const prompt=lead+'\nI. '+read(p,a)+'\nII. '+read(q,b)+'\n'+(mc?'Assinale a alternativa correta.':'Conclusão proposta. '+conclusions[proposed]);
   const why=`I — ${a?'certo':'errado'}. ${read(p)} II — ${b?'certo':'errado'}. ${read(q)}`;
   add(item,attr==='story'?'Casos combinados':'Análise conjunta',3,prompt,mc?trueKey:proposed===trueKey,why,mc?'':conclusions[proposed],mc?conclusions:null,{cite:item.ref===next.ref?'Art. '+item.ref:'Arts. '+item.ref+' e '+next.ref,second:next.article});
  }
 });

 const calc=(n,ref,kind,prompt,ok,why,focus,level=2)=>add({n,ref,concept:'c'+ref},kind,level,prompt,ok,why,focus);
 for(let i=0;i<10;i++){
  const start=[2,5,7,12,14,18,8,3,4,6][i],days=3+i,stop=start+days-1,s=stop+(yes()?0:1);
  calc(1,'10','Contagem de prazo',`Um prazo penal material de ${days} dias começa em ${start} de abril. Sem suspensão ou interrupção, o último dia é ${s} de abril.`,s===stop,`Inclua o dia ${start} como primeiro dia. Some apenas ${days-1} dias para chegar a ${stop} de abril.`,s+' de abril');
 }
 for(let i=0;i<30;i++){
  const m=[6,11,12,18,24,25,36,48,49,72,96,97,120,144,145][i%15],age=i<15?25:19,y=prazo(m/12),actual=y*(age===19?6:12);
  const guess=yes()?actual:one([18,24,36,48,72,96,120,144,192,240].filter(v=>v!==actual));
  const duration=x=>x%12===0?x/12+' anos':x+' meses';
  calc(10,age===19?'109 e 115':'109','Prazo prescricional',`Um agente tinha ${age} anos ao praticar um crime patrimonial, punido com pena máxima de ${duration(m)}. Sem outra causa modificadora, a prescrição em abstrato ocorre em ${duration(guess)}.`,actual===guess,`Máximo ${presc(m/12)} dá prazo de ${y} anos. Aos ${age} anos na data do fato, ${age===19?'aplica-se a redução à metade':'não incide a redução por idade na data da conduta'}. Resultado de ${duration(actual)}.`,duration(guess),3);
 }
 for(let i=0;i<40;i++){
  const rule=i<22?[
    [3,'14, parágrafo único','tentativa'],[3,'16','arrependimento posterior'],[5,'26, parágrafo único','semi-imputabilidade'],[4,'24, § 2º','exigibilidade do sacrifício do direito ameaçado']
   ][i%4]:[[5,'29, § 1º','participação de menor importância'],[4,'21','erro de proibição evitável']][i%2];
  const [n,ref,motive]=rule,m=(4+Math.floor(i/(i<22?4:2)))*6,f=i<22?(yes()?1:2):(yes()?1:2),d=i<22?3:6;
  const fraction=f===2&&d===6?'1/3':f+'/'+d,minus=m*f/d,answer=m-minus,guess=yes()?answer:answer+one([-2,2,3]);
  calc(n,ref,'Causa de diminuição',`Na dosimetria, o juiz reconheceu a redução por ${motive}. Ao aplicar a fração de ${fraction} sobre ${m} meses, sem outras alterações, a pena fica em ${guess} meses.`,guess===answer,`A redução é de ${minus} meses (${fraction} de ${m}). Subtraia esse valor da pena de partida. Restam ${answer} meses.`,guess+' meses');
 }
 for(let i=0;i<16;i++){
  const m=60+60*Math.floor(i/4),d=3+i%4,small=(i%3+1)*6,answer=Math.min(m+small,m+m/d),guess=yes()?answer:answer===m+small&&small!==m/d?m+m/d:m+small+(small===m/d?2:0);
  calc(7,'70, parágrafo único','Concurso formal',`Em concurso formal próprio, a pena mais grave é de ${m} meses. As penas dos outros crimes totalizam ${small} meses. Com aumento de 1/${d} e observado o limite do cúmulo material, a pena final é de ${guess} meses.`,guess===answer,`O aumento resulta em ${m+m/d} meses. A soma das penas seria de ${m+small} meses e funciona como teto. Prevalece o menor resultado, ${answer} meses.`,guess+' meses',3);
 }
 for(let i=0;i<18;i++){
  const m=24+6*Math.floor(i/2),r=i%2,d=r?2:3,done=m/d+(yes()?1:0);
  calc(8,'83, I e II','Livramento condicional',`Um condenado ${r?'reincidente em crime doloso':'primário e com bons antecedentes'} cumpriu ${done} dos ${m} meses de pena por crime comum, sem regra especial. Já atingiu o requisito temporal do livramento condicional.`,done>m/d,`Exige-se mais de ${r?'metade':'um terço'} da pena. A fração exata seria de ${m/d} meses. É preciso ultrapassá-la, além de cumprir os demais requisitos legais.`,done+' dos '+m+' meses');
 }
 for(let i=0;i<18;i++){
  const d=15+i*5,v=one([60,80,100,120]),value=v*d,guess=value+(yes()?v:0),money=x=>x.toLocaleString('pt-BR');
  calc(6,'49','Dias-multa',`Foram fixados ${d} dias-multa a R$ ${v} cada. Antes de atualização monetária, a multa total é de R$ ${money(guess)}.`,guess===value,`Multiplique o número de dias-multa pelo valor unitário. ${d} vezes R$ ${v} resultam em R$ ${money(value)}.`,'R$ '+money(guess),1);
 }
 for(let i=0;i<22;i++){
  const m=[12,24,30,36,42,47,48,49,51,54,60][Math.floor(i/2)],culpa=i%2,claim=yes();
  calc(6,'44, I','Substituição da pena',`Foi aplicada pena de ${m} meses por crime ${culpa?'culposo':'doloso sem violência ou grave ameaça à pessoa'}. Pelo art. 44, I, do Código Penal, a duração da pena, por si só, ${claim?'impede':'não impede'} a substituição por restritivas de direitos.`,claim===(!culpa&&m>48),`${culpa?'Para crime culposo, o inciso admite qualquer duração da pena.':'Para crime doloso sem violência ou grave ameaça à pessoa, o teto é de quatro anos, inclusive. São 48 meses.'} Os outros requisitos da substituição continuam exigíveis.`,claim?'impede':'não impede');
 }
 const initial=new Set(chapters.flatMap(t=>bank.filter(q=>q.stage===1&&q.topic===t).slice(0,3).map(q=>q.id)));
 const rank=q=>initial.has(q.id)?0:q.exam?1:q.generated?2+q.level:2;
 bank.sort((a,b)=>chapters.indexOf(a.topic)-chapters.indexOf(b.topic)||rank(a)-rank(b)||a.number-b.number||((a.id*137)%211)-((b.id*137)%211));
 bank.forEach((q,i)=>q.number=i+1);
 return bank;
}

