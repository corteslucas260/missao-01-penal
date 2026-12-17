import {dia,planoDiario,diagnostico,simulado,boardFor,boards,resultado} from './missoes.mjs?v=7';
import {bizu,explique} from './bizus.mjs?v=7';
import {buildQueue} from './voice.mjs?v=7';
import {afterAnswer} from './revisao.mjs?v=7';
import {greeting} from './perfil.mjs';
import audio from './dicas-cadu.mjs?v=7';
import {icon as I} from './icons.mjs?v=2';
export function estudo(ctx){
 const {get,byId,chapters,exams,show,preview,player,save,esc,modal,accountName,render,go,reference,enterMode}=ctx;
 const st=()=>get().state, qs=()=>get().questions, track=()=>get().track;
 const countLabel=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
 const nDone=d=>Object.keys(d.attempts).length;
 const credits=['auto','guess','doubt','sure'];
 const ratings={};
 const $=s=>document.querySelector(s);
 const term=()=>esc(greeting(st().prefs,accountName).term);
 const short=(act,title,attr='',primary=false)=>`<button class="btn wide ${primary?'primary':'plain'}" data-act="${act}" ${attr}>${title}</button>`;
 const iconSound=(act,label,id='')=>`<button class="listen" data-act="${act}" data-id="${id}" aria-pressed="false"><span class="sound">${I('Play',15,true)}</span><span class="demoType">${label}</span></button>`;
 function daily(){
  const s=st();s.days??={};const prev=s.days[s.track];
  if(prev?.date===dia()&&prev.ids.every(id=>byId.has(id)))return prev;
  const d=planoDiario(qs(),s.reviews,track(),exams);
  if(s.mode?.daily===d.date&&s.mode.ids.join()===d.ids.join())d.attempts={...s.mode.attempts};
  s.days[s.track]=d;save();return d;
 }
 function header(){
  const d=daily(),done=nDone(d),n=d.ids.length,active=st().mode?.daily===d.date;
  const running=mock()&&!mock().end;
  return `<div class="coachNav" data-day="${d.date}">
    <button data-act="daily" class="launch">${I(done===n?'CircleCheck':'Target',18)}<span>${done===n&&n?'Missão cumprida':active?'Missão em curso':'Missão diária'}</span><b>${n?done+'/'+n:'✓'}</b></button>
    <button data-act="mocks">${I('Clock3',17)}${running?'Retomar simulado':'Simulado'}</button>
   </div>`;
 }
 function mission(){
  const d=daily(),n=d.ids.length,count=nDone(d),completed=n===count;
  const weak=diagnostico(qs(),st().reviews).find(z=>z.risk>0);
  const topic=weak?.topic||d.focus||(n?byId.get(d.ids[0]).topic:'');
  const next=d.ids.find(id=>d.attempts[id]===undefined);
  const hits=d.ids.filter(id=>d.attempts[id]===byId.get(id).key).length;
  const reco=weak?`Seu ponto de atenção é <strong>${esc(weak.topic)}</strong>. Em ${countLabel(weak.n,'questão estudada','questões estudadas')}, você errou ${weak.first} na primeira tentativa. ${weak.miss?'Ainda há '+weak.miss+' com erro na última resposta.':'Consolide esse assunto na próxima revisão.'}`:
  n?'Vamos trabalhar diferentes formas de cobrança. Antes de confirmar, identifique o comando e tente justificar sua escolha.':'Todas as questões deste plano já foram vistas. Confira a agenda ou faça um simulado.';
  show('Missão diária',`<div class="coach"><div class="instructor"><img src="./cabo-l-silva.svg" alt=""><div><small>CABO L SILVA · ${esc(track().name)}</small><h3>Boa, ${term()}!</h3></div></div><p>${reco}</p></div>
   ${n?`<div class="dayTotal"><b>${completed?'Missão cumprida':'Treino de hoje'}</b><span>${count} de ${n}</span></div>
    <progress value="${count}" max="${n}" aria-label="Questões da missão"></progress>
    <p class="guide">${d.due} para revisar · ${n-d.due} novas · ${countLabel(hits,'acerto')}</p>
    ${next?`<p class="nextItem">A seguir · ${esc(byId.get(next).topic)}</p>`:''}
    ${short('startDaily',completed?'Ver meu resultado':count?'Continuar missão':'Começar missão','',true)}`:''}
   ${weak?short('coachDrill','Reforçar o ponto de atenção'):''}
   ${topic?short('lesson','Ler resumo do assunto','data-index="'+chapters.indexOf(topic)+'"'):''}
   ${short('agenda','Minhas revisões')}${short('mocks','Simulado por banca')}
   <p class="note">O professor usa as respostas, os erros e o grau de confiança salvos neste navegador. A missão combina até dez questões do seu plano. O roteiro do dia é preservado até a meia-noite local. As revisões de PDFs ficam na agenda.</p>`);
 }
 function startDaily(){
  const d=daily();if(!d.ids.length)return;
  st().mode={title:'Missão diária',daily:d.date,ids:[...d.ids],attempts:{...d.attempts}};
  go(d.ids.find(id=>d.attempts[id]===undefined)??d.ids[0],false);
  if(nDone(d)===d.ids.length)ctx.result();
 }
 function coachDrill(){
  const topic=diagnostico(qs(),st().reviews).find(z=>z.risk>0)?.topic;
  const s=st(),rank=q=>s.reviews[q.id]?.group==='error'?0:s.reviews[q.id]?.reinforce?1:s.reviews[q.id]?4:q.exam?2:3;
  const ids=qs().filter(q=>q.topic===topic).sort((a,b)=>rank(a)-rank(b)).slice(0,5).map(q=>q.id);
  if(ids.length)enterMode('Reforço · '+topic,ids,true);
 }
 function record(q,pick,elapsed,now){
  const s=st(),id=q.id;
  s.reviews[id]=afterAnswer(s.reviews[id],q.key===pick,now,elapsed,ratings[id],q.level);
  delete ratings[id];
  const d=s.days?.[s.track];
  if(d?.date===dia(now)&&s.mode?.daily===d.date&&d.ids.includes(id))d.attempts[id]=pick;
 }
 function confidence(q){
  return `<div class="confidence" role="group" aria-label="Confiança na resposta"><small>Confiança <span>· opcional</span></small>${['Chute','Dúvida','Certeza'].map((s,i)=>`<button data-act="confidence" data-id="${q.id}" data-choice="${credits[i+1]}" aria-pressed="${ratings[q.id]===credits[i+1]}">${s}</button>`).join('')}</div>`;
 }
 function chooseLevel(b){
  const {id,choice}=b.dataset;
  if(!credits.includes(choice))return;
  ratings[id]=ratings[id]===choice?'auto':choice;
  for(const item of b.parentElement.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item.dataset.choice===ratings[id]));
 }
 function detail(q,pick){
  const emphasis=explique(q,pick);
  return `${emphasis?`<p class="clue">${esc(emphasis)}</p>`:''}<div class="bizu"><strong>Bizu do Cabo L Silva</strong><p>${esc(bizu(q,chapters))}</p>${iconSound('hearTip','Ouvir bizu',q.id)}</div>`;
 }
 function hearTip(b){
  player.pause();
  const text=b.dataset.id==='pdf'?b.closest('.paperGrade').querySelector('.pdfNote').textContent:bizu(byId.get(+b.dataset.id),chapters),phones=audio[text].map(v=>Array.from(atob(v),c=>c.charCodeAt(0)));
  preview.playRows(b,[{ai:'cadu',text,phones,length:text.length/13}],st().prefs.rate);
 }
 function mock(){return st().mocks?.[st().track];}
 const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const left=m=>Math.max(0,Math.ceil((m.until-Date.now())/1000));
 const pickLabel=(q,i)=>i===undefined?'Em branco':q.choices.length===2?q.choices[i]:'ABCDE'[i];
 function mocks(board=boardFor(track())){
  if(!boards[board])board=boardFor(track());
  const m=mock();if(m&&!m.end)return openMock();
  const cfg=boards[board],available=simulado(qs(),board,exams,st().reviews,20,1).length;
  const sizes=[...new Set([5,10,20].map(x=>Math.min(x,available)).filter(Boolean))];
  const last=m?.end?resultado(m,byId):null;
  show('Simulado por banca',`
   <p class="guide">${esc(track().name)} · ${esc(track().role)}</p>
   ${last?short('mockResult','Último resultado · '+boards[m.board].name+' · '+last.score+'/'+m.ids.length):''}
   <div class="boardGrid">${Object.entries(boards).map(([k,v])=>`<button data-act="switchBoard" data-board="${k}" aria-pressed="${board===k}">${esc(v.name)}</button>`).join('')}</div>
   <div class="rules"><h3>${cfg.ce?'Certo ou errado':'Cinco alternativas'}</h3><p>${board==='ceb'?'Adaptações do Cebraspe e itens autorais de julgamento.':board==='aocp'?'Itens autorais de julgamento no formato do concurso da Polícia Penal do DF de 2022.':'Somente questões adaptadas de provas da '+cfg.name+'.'}</p>
   <p><strong>+1 por acerto · ${cfg.penalty?'−1':'0'} por erro · 0 em branco</strong></p>
   <small>Tempo e pontuação de treino. A regra oficial varia por edital. O relógio continua se fechar a janela. A correção só aparece na entrega.</small></div>
   ${available?`<h3>Escolha a duração</h3>${sizes.map((n,i)=>short('beginMock',n+(n===1?' questão':' questões')+' · '+clock(n*cfg.seconds)+' min','data-board="'+board+'" data-size="'+n+'"',i===0)).join('')}`:'<p class="guide">Não há itens suficientes desta banca no plano. Escolha outra banca ou abra Todos os concursos.</p>'}
   ${short('sheets','Resolver pelos PDFs das bancas')}
   <p class="note">O simulado usa o banco comentado e prioriza assuntos variados. A quantidade depende da banca e do seu plano. O resultado mais recente é guardado por cargo.</p>`);
 }
 function beginMock(b){
  const board=b.dataset.board,n=+b.dataset.size;
  if(!Object.hasOwn(boards,board)||!Number.isInteger(n)||n<1||n>20)return;
  if(mock()&&!mock().end)return openMock();
  const ids=simulado(qs(),board,exams,st().reviews,n);
  if(!ids.length)return mocks(board);
  const now=Date.now(),s=st();s.mocks??={};
  s.mocks[s.track]={board,ids,picks:{},at:0,start:now,until:now+ids.length*boards[board].seconds*1000};
  save();render();openMock();
 }
 function openMock(){
  const m=mock();if(!m||m.end)return;
  if(!left(m))return finishMock();
  const q=byId.get(m.ids[m.at]),chosen=m.picks[q.id],a=m.at,done=Object.keys(m.picks).length;
  show('Simulado · '+boards[m.board].name,`<div class="examTop"><b>Questão ${a+1} de ${m.ids.length}</b><span role="timer" id="mockClock">${clock(left(m))}</span></div>
   <p class="examPrompt">${q.choices.length===2?'<strong>Julgue o item. </strong>':''}${esc(q.prompt)}</p>
   ${iconSound('readMock','Ouvir questão',q.id)}
   <div class="examOptions ${q.choices.length===2?'duo':''}">${q.choices.map((v,i)=>`<button data-act="mockPick" data-value="${i}" aria-pressed="${chosen===i}">${q.choices.length===2?'':'<b>'+'ABCDE'[i]+'</b>'}${esc(v)}</button>`).join('')}</div>
   <button class="clearMock" data-act="mockPick" data-value="-1">Deixar em branco</button>
   <div class="mockNav"><button class="btn plain" data-act="mockMove" data-index="${a-1}" ${a===0?'disabled':''}>Anterior</button>
   ${a+1===m.ids.length?short('mockSubmit','Entregar','',true):short('mockMove','Próxima','data-index="'+(a+1)+'"',true)}</div>
   <div class="numbers examGrid">${m.ids.map((id,i)=>`<button class="number ${i===a?'current':''} ${m.picks[id]===undefined?'empty':'filled'}" data-act="mockMove" data-index="${i}" aria-label="Questão ${i+1}">${i+1}</button>`).join('')}</div>
   <p id="mockCount" class="note" aria-live="polite">${countLabel(done,'marcada')} · ${m.ids.length-done} em branco</p>
   ${a+1===m.ids.length?'':short('mockSubmit','Finalizar simulado')}`);
 }
 function readMock(b){
  const m=mock();if(!m||m.end)return;
  if(!left(m))return finishMock();
  const prefs=st().prefs;
  preview.playRows(b,buildQueue(byId.get(m.ids[m.at]),undefined,prefs,accountName),prefs.rate);
 }
 function mockPick(b){
  const m=mock();if(!m||m.end)return;
  if(!left(m))return finishMock();
  const id=m.ids[m.at],val=+b.dataset.value;
  if(val<0)delete m.picks[id];else m.picks[id]=val;
  save();
  modal.querySelectorAll('.examOptions button').forEach((el,i)=>el.setAttribute('aria-pressed',String(val===i)));
  modal.querySelector('.examGrid .current')?.classList.toggle('filled',val>=0);
  const done=Object.keys(m.picks).length;
  $('#mockCount').textContent=countLabel(done,'marcada')+' · '+(m.ids.length-done)+' em branco';
 }
 function mockMove(b){
  const m=mock();if(!m||m.end)return;
  const idx=+b.dataset.index;if(!m.ids[idx])return;
  m.at=idx;save();openMock();
 }
 function submit(){
  const m=mock();if(!m||m.end)return;
  if(!left(m))return finishMock();
  const blanks=m.ids.length-Object.keys(m.picks).length;
  show('Entregar simulado?',`<div class="examTop"><b>${blanks} em branco</b><span role="timer" id="mockClock">${clock(left(m))}</span></div>
   <p class="guide">As respostas marcadas entrarão na agenda de revisão. Itens em branco ficam disponíveis para treinar depois.</p>
   ${short('finishMock','Entregar e corrigir','',true)}${short('openMock','Conferir respostas')}`);
 }
 function finishMock(){
  const s=st(),m=mock();if(!m||m.end)return;
  m.end=Math.min(Date.now(),m.until);
  for(const id of m.ids){
   const pick=m.picks[id];if(pick===undefined)continue;
   const q=byId.get(id);
   s.reviews[id]=afterAnswer(s.reviews[id],q.key===pick,Date.now(),0,'auto',q.level);
   s.answers[id]=pick;ctx.clearDraft(id);
  }
  save();render();mockResult();
 }
 function mockResult(){
  const m=mock();if(!m?.end)return;
  const {miss,hit,blank,score}=resultado(m,byId);
  const byTopic=new Map();
  for(const id of miss){const t=byId.get(id).topic;byTopic.set(t,(byTopic.get(t)||0)+1);}
  const focus=[...byTopic].sort((a,b)=>b[1]-a[1])[0]?.[0];
  show('Resultado · '+boards[m.board].name,`<div class="scoreBox"><b>${score} / ${m.ids.length} pontos</b><p>${countLabel(hit.length,'acerto')} · ${countLabel(miss.length,'erro')} · ${blank.length} em branco</p><small>${m.end===m.until?'Tempo esgotado':'Entregue'} · ${clock(Math.floor((m.end-m.start)/1000))} min</small></div>
   ${focus?`<p class="guide">Comece a revisão por <b>${esc(focus)}</b>. Seus erros voltam em 24 horas.</p>`:''}
   ${miss.length?short('mockRetry','Refazer erros ('+miss.length+')','data-kind="miss"',true):''}
   ${blank.length?short('mockRetry','Treinar as que deixou em branco','data-kind="blank"'):''}
   <h3 class="groupName">Gabarito comentado</h3>
   ${m.ids.map((id,i)=>{
     const q=byId.get(id),pick=m.picks[id];
     return `<details class="examReview"><summary>${i+1}. ${esc(q.topic)}<small>${pick===undefined?'Em branco':pick===q.key?'Acerto':'Erro'} · Gabarito ${pickLabel(q,q.key)}</small></summary>
     <p class="examPrompt">${esc(q.prompt)}</p>${q.choices.length===2?'':q.choices.map((text,j)=>`<p><b>${'ABCDE'[j]}</b> · ${esc(text)}</p>`).join('')}
     <p>Sua resposta · ${pickLabel(q,pick)}</p><p><strong>${esc(q.why)}</strong></p>${iconSound('readKey','Ouvir correção',q.id)}${detail(q,pick===undefined?q.key:pick)}
     <div class="refs">${reference(q)}</div></details>`;
   }).join('')}
   ${short('mocks','Preparar novo simulado')}${short('agenda','Ver revisões')}`);
 }
 function clockTick(){
  const m=mock(),el=$('#mockClock');
  if(m&&!m.end&&el){
   if(left(m)===0)return finishMock();
   el.textContent=clock(left(m));
  }
  const nav=$('.coachNav');
  if(!document.hidden&&nav&&nav.dataset.day!==dia())nav.outerHTML=header();
 }
 setInterval(clockTick,1000);
 function readKey(b){
  const m=mock(),id=+b.dataset.id;if(!m?.end||!m.ids.includes(id))return;
  const prefs={...st().prefs,calls:false},q=byId.get(id);
  preview.playRows(b,buildQueue(q,q.key,prefs,accountName),prefs.rate);
 }
 return {header,detail,pdfVoice:()=>iconSound('hearTip','Ouvir dica','pdf'),record,confidence,reset:()=>Object.keys(ratings).forEach(k=>delete ratings[k]),actions:{
  daily:mission,startDaily,coachDrill,confidence:chooseLevel,hearTip,readMock,readKey,
  mocks:()=>mocks(),switchBoard:b=>mocks(b.dataset.board),beginMock,mockMove,mockPick,openMock,
  mockSubmit:submit,finishMock,mockResult,mockRetry:b=>{const m=mock();if(m?.end)enterMode('Retomada do simulado',resultado(m,byId)[b.dataset.kind],true);}
 }};
}
