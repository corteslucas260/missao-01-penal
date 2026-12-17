import {pistas} from './provas.mjs?v=7';
import {estudo} from './estudo.mjs?v=7';
import {roteiro} from './carreiras.mjs?v=7';
import {expand} from './treinos.mjs?v=5';
import {afterAnswer,migrateReviews,schedule,stageLabel} from './revisao.mjs?v=7';
import sheets from './cadernos.mjs?v=7';
const fmt=n=>n.toLocaleString('pt-BR');
const difficulty=['','Fácil','Média','Difícil'];
import lessons from './resumos.mjs?v=5';
import penal, {exams, sources, chapters} from './curso.mjs?v=7';
import {tracks,groups,editais,category,forTrack} from './carreiras.mjs?v=7';
import { icon as I } from './icons.mjs?v=2';
import { makePlayer, makePreview, readerName, useCadu } from './voice.mjs?v=7';
import { profileEditor } from './tratamento.mjs?v=7';
import { resolveProfile, greeting } from './perfil.mjs';

// Os cadernos são módulos de dados independentes. O progresso é separado por matéria.
const subjects=[penal];
const subject=subjects[0];
const {name,source,url}=subject;
const bank=expand(subject.questions,chapters);
const byId=new Map(bank.map(q=>[q.id,q]));
const pool=Object.fromEntries(Object.keys(tracks).map(key=>[key,forTrack(key,bank,chapters)]));
let questions=bank,all=bank.map(q=>q.id),topics=chapters;
const activeTrack=()=>tracks[state.track];
const savedHere=()=>all.filter(id=>state.saved.includes(id));
function scopeTrack(key){
 state.track=Object.hasOwn(tracks,key)?key:'pr';
 questions=pool[state.track];all=questions.map(q=>q.id);
 topics=[...new Set(questions.map(q=>q.topic))];
}
const topicIds=t=>questions.filter(q=>q.topic===t).map(q=>q.id);
const examIds=tag=>questions.filter(q=>q.exam&&(!tag||tag===q.exam.tag)).map(q=>q.id);
const levels=['Fixação','Treino','Provas'];
const $=s=>document.querySelector(s);
const abc='ABCDE', pad=n=>String(n).padStart(2,'0');
const modal=$('#modal');
const {accountName,scope}=resolveProfile();

const storageKey='missao01.github.v1.'+subject.id+'.'+scope;
const defaults=()=>({edition:4,track:'pr',places:{},outside:{},reviews:{},id:all[0],answers:{},saved:[],mode:null,prefs:{auto:true,options:true,rate:1,voice:'cadu',calls:true,large:false,callAs:"nome",nickname:""}});
let state=defaults(),persist=true;
try {
  const raw=localStorage.getItem(storageKey);
  const data=JSON.parse(raw);
  if(data&&byId.has(data.id)&&data.answers&&data.prefs&&Array.isArray(data.saved)){
    state={...state,...data,prefs:{...state.prefs,...data.prefs}};
    state.saved=state.saved.filter(id=>byId.has(id));
    if(data.edition!==4){
       state.edition=4;state.mode=null;
       state.track='pr';state.places={};
       state.id=all.find(id=>state.answers[id]===undefined)??all[0];
       if(data.edition!==3)Object.assign(state.prefs,{voice:'cadu',options:true,rate:1,calls:true});
    }
    if(state.mode && (!state.mode.ids?.includes(state.id)||!state.mode.ids.every(id=>byId.has(id))))state.mode=null;
  }
} catch{persist=false;}
useCadu(state.prefs);
scopeTrack(state.track);
if(!all.includes(state.id))state.id=all.find(id=>state.answers[id]===undefined)??all[0];
if(state.mode&&!state.mode.ids.every(id=>all.includes(id)))state.mode=null;
state.places??={};
state.outside??={};
state.reviews=migrateReviews(state.reviews,state.answers,byId);
const externalKeys=()=>Object.keys(state.outside);
const activeReviews=()=>schedule(state.reviews,[...all,...externalKeys()]);
const numberDue=()=>activeReviews().due.length;
function save() {
  if(!state.mode)state.places[state.track]=state.id;
  try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{if(persist)notice('Seu navegador bloqueou o salvamento do progresso.');persist=false;}
}
let noticeTimeout;
function notice(msg){
  clearTimeout(noticeTimeout);const n=$('#notice');n.textContent=msg;n.hidden=false;
  noticeTimeout=setTimeout(()=>n.hidden=true,2600);
}
function esc(txt){
  const p=document.createElement('span');p.textContent=txt;return p.innerHTML;
}
const player=makePlayer($('#audio'),state.prefs,save,accountName);
const preview=makePreview(notice);
const profile=profileEditor({accountName,preferences:state.prefs,show,close:closeModal,commit(){
  save();render();notice('Perfil salvo neste navegador.');
}});
profile.paintBadge();
const ids=()=>state.mode?.ids??all;
const answers=()=>state.mode?.attempts??state.answers;
const current=()=>byId.get(state.id);
const marked=id=>answers()[id]!==undefined;
const correct=(id,answers)=>answers[id]===byId.get(id).key;
const grade=(id,ans=answers())=>ans[id]===undefined?'empty':correct(id,ans)?'right':'wrong';
const mistakes=()=>all.filter(id=>grade(id,state.answers)==='wrong');
const index=()=>ids().indexOf(state.id);
let startTime=0,seconds=0,watchId;
const timerText=sec=>pad(Math.floor(sec/60))+':'+pad(Math.floor(sec%60));
const elapsed=()=>Math.max(0,Math.floor(seconds+(startTime?(performance.now()-startTime)/1000:0)));
function pauseTime(){if(startTime){seconds+=(performance.now()-startTime)/1000;startTime=0;}}
function runTime(){if(!startTime&&!marked(state.id)&&!document.hidden&&!modal.open)startTime=performance.now();}
function newTime(){pauseTime();watchId=state.id;seconds=0;runTime();}
function badges(){
 const c=numberDue(),el=$('#dueBadge');
 el.textContent=c>99?'99+':String(c);el.hidden=!c;
 document.querySelectorAll('.dueCount').forEach(e=>e.textContent=c);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTime();else{runTime();badges();refreshDue();}});
setInterval(()=>{const el=$('#clock');if(el&&startTime)el.textContent=timerText(elapsed())},500);
setInterval(()=>{if(!document.hidden){badges();refreshDue();}},30000);

const numPage=20;
const pageOf=()=>Math.floor(index()/numPage);
let page=pageOf(),selected,focusBefore;
const drafts={};
const professor=estudo({get:()=>({state,questions,track:activeTrack()}),byId,chapters,exams,show,preview,player,save,esc,modal,accountName,render,go,reference:(q)=>reference(q),enterMode,result:showResult,clearDraft:id=>delete drafts[id]});
$('#audio').addEventListener('click',()=>preview.stop(),true);
const stats=(set=ids(),a=answers())=>{
 const done=set.filter(id=>a[id]!==undefined),hits=done.filter(id=>correct(id,a)).length;
 return {count:done.length,correct:hits,wrong:done.length-hits,left:set.length-done.length,pct:Math.round(100*done.length/set.length),rate:done.length?Math.round(100*hits/done.length):0};
};
const iconBtn=(act,icon,label,cl='',extra='')=>`<button type="button" class="square ${cl}" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${I(icon,21)}</button>`;
const disabled=test=>test?'disabled':'';
const no=id=>pad(all.indexOf(id)+1);
const getQuestionLabel=id=>'Questão '+no(id);
const finished=()=>{
 if(ids().every(marked))return ids();
 if(!state.mode){
   const set=topicIds(current().topic);
   if(set.every(marked))return set;
 }
 return null;
};
const outside=(url,caption)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${I('BookOpen',16)}${esc(caption)}</a>`;
const reference=q=>{
 const [name,url]=sources[q.law||'cp'];
 return outside(url,name+' · '+q.cite)+(q.extraLaw?outside(sources[q.extraLaw][1],sources[q.extraLaw][0]+' · '+q.extraArt):'');
};
function official(q){
 if(!q.exam)return '';
 const e=exams[q.exam.tag];
 return outside(e.pdf+'#page='+q.exam.page,'Prova original · Q. '+q.exam.number)+(marked(q.id)?outside(q.exam.tag==='cl'&&q.exam.number>60?e.gabarito.replace('#page=11','#page=12'):e.gabarito,q.exam.tag==='cl'?'Justificativa da FCC':'Gabarito definitivo'):'');
}
function origin(q){
 if(q.generated)return `<span class="origin">Autoral · ${esc(q.kind)} <span class="lv lv${q.level}">${difficulty[q.level]}</span></span>`;
 if(q.stage!==3)return '';
 if(!q.exam)return '<span class="origin">Simulado autoral</span>';
 const x=exams[q.exam.tag];
 return `<button class="origin" data-act="origin">${I('BookMarked',15)}${q.exam.verbatim?'Original':'Adaptada'} · ${x.board} · ${x.org} ${x.year} · Q. ${q.exam.number} ${I('ChevronRight',15)}</button>`;
}
function showOrigin(){
 const q=current(),e=exams[q.exam.tag];
 show('Origem da questão',`<h3>${e.org} · ${e.year}</h3><p>${e.role}</p>
 <p class="note">${e.board} · ${e.book} · Questão ${q.exam.number} · Página ${q.exam.page}</p>
 <p class="note">${q.exam.verbatim?'Enunciado original.':'Questão adaptada para o treino. A prova original traz a redação completa da banca.'}</p>
 <div class="refs">${official(q)}</div>
 ${marked(q.id)?'':'<p class="note">O gabarito fica disponível ao confirmar a resposta.</p>'}
 <button class="btn primary wide" data-act="sameExam">Treinar esta prova</button>`);
}
const getMode=()=>state.mode?.title||'Todos os assuntos';
function subjectLabel(q){
 const num=chapters.indexOf(q.topic)+1,area=category(num);
 return area==='Parte geral'||area==='Crimes em espécie'?'Direito Penal':area==='Legislação especial'?'Leis especiais':area;
}
function setMeta(){
 badges();
 const fav=state.saved.includes(state.id),count=savedHere().length,track=activeTrack();
 $('#countSaved').hidden=!count;
 $('#countSaved').textContent=count;
 $('#meta').innerHTML=`
   <div class="careerLine">
    <button data-act="careers" class="careerBtn" aria-label="Escolher concurso. Atual, ${track.name}">${I('Target',18)}<span>${track.name}</span>${I('ChevronDown',15)}</button>
    <button data-act="plan" class="planBtn">${I('ListChecks',18)}Plano de estudo</button>
   </div>
   ${professor.header()}
   ${state.mode?`<div class="mode"><strong>${esc(getMode())} · ${index()+1} de ${ids().length}</strong><button data-act="exit">Sair do filtro ${I('X',16)}</button></div>`:''}
   <div class="subjectRow">
    <button class="subject" data-act="topics">${I('Scale',17)}${subjectLabel(current())}</button>
    <span class="smallDot"></span>
    <button class="topic" data-act="topics" title="Escolher assunto" aria-label="Escolher assunto. Atual, ${esc(current().topic)}"><span>${esc(current().topic)}</span>${I('ChevronDown',16)}</button>
    <button class="square mark ${fav?'on':''}" data-act="mark" aria-label="${fav?'Remover dos salvos':'Salvar questão'}" aria-pressed="${fav}" title="${fav?'Remover dos salvos':'Salvar questão'}">${I('Bookmark',23,fav)}</button>
   </div>
   ${!state.mode||topics.includes(getMode())?`<div class="steps" role="group" aria-label="Etapas do assunto">${levels.map((label,i)=>{
     const stage=i+1,active=current().stage===stage;
     const available=questions.filter(q=>q.topic===current().topic&&q.stage===stage);
     if(stage===1&&!available.length)return '';
     const done=stage!==3&&available.length&&available.every(q=>marked(q.id));
     return `<button data-act="${['level','builder','sheets'][i]}" data-level="${stage}" aria-pressed="${active}"><i>${done?I('Check',13):stage}</i>${label}</button>`;
   }).join('')}</div>`:''}`;
}
function setTask(){
 const q=current(),s=stats();
 $('#task').innerHTML=`<div class="questionRow"><h1 id="title" tabindex="-1">Questão ${no(q.id)} <span>de ${fmt(all.length)}</span></h1>
 <div class="taskHead"><span class="qTime" aria-label="Tempo nesta questão">${I('Clock3',15)}<span id="clock">${timerText(marked(q.id)?state.reviews[q.id]?.elapsed||0:elapsed())}</span></span><button class="miniMap" data-act="map" aria-label="Abrir mapa de questões">${I('LayoutGrid',17)} Mapa</button></div></div>
 <div class="track smalltrack" aria-label="${s.pct}% respondidas"><div style="width:${s.pct}%"></div></div>
 ${origin(q)}
 <p id="prompt">${q.choices.length===2?'<strong>Julgue o item. </strong>':''}${esc(q.prompt).replace(/\b(INCORRETA|CORRETA|EXCETO|NÃO)\b/gu,'<strong>$1</strong>')}</p>`;
}
function setOptions(){
 const q=current(),graded=marked(q.id),picks=answers()[q.id];
 $('#answers').innerHTML=`<div class="choices ${q.choices.length===2?'binary':''}" role="group" aria-label="Alternativas">${q.choices.map((choice,i)=>{
   const picked=graded?picks===i:selected===i;
   const ok=graded&&q.key===i, bad=graded&&picked&&!ok;
   return `<button type="button" class="option ${ok?'right':bad?'wrong':picked?'chosen':''}" aria-pressed="${picked}" data-key="${i}" data-act="pick" ${disabled(graded)}>
   ${q.choices.length===2?'':`<span class="letter">${abc[i]}</span>`}<span>${esc(choice)}</span>
   ${ok||bad?`<span class="verdict" role="img" aria-label="${ok?'Correta':'Incorreta'}">${I(ok?'Check':'X',22)}</span>`:'<span class="radio"></span>'}</button>`;
 }).join('')}</div>`;
 if(!graded)$('#answers').insertAdjacentHTML('beforeend',professor.confidence(q));
 const right=picks===q.key;
 $('#correction').innerHTML=graded?`<section class="feedback ${right?'right':'wrong'}">
   <h2>${I(right?'CircleCheck':'CircleX',23)}${right?esc(greeting(state.prefs,accountName).phrase)+' Resposta correta.':'Atenção, recruta! '+(q.choices.length===2?'O item está '+q.choices[q.key].toLowerCase():'A correta é a letra '+abc[q.key])+'.'}</h2>
   <p>${esc(q.why)}</p>
   ${professor.detail(q,picks)}
   ${scheduleNote(q.id)}
   <button class="hearComment" data-act="hear">${I('Volume2',18)}Ouvir correção</button>
   <div class="refs">${reference(q)}${official(q)}${q.concept?'<button class="reviewLink" data-act="similar">Outra do mesmo tema</button>':''}<button class="reviewLink" data-act="lesson" data-index="${chapters.indexOf(q.topic)}">Resumo do assunto</button></div>
 </section>`:'';
 const last=index()===ids().length-1;
 const completed=graded&&finished();
 if(completed){
   const s=stats(completed);
   $('#correction').insertAdjacentHTML('beforeend',`<button class="endBanner" data-act="result">${I('Trophy',21)}<span>${s.correct} de ${completed.length} acertos · ${s.wrong?'Revisar erros ('+s.wrong+')':'Tudo certo!'}</span>${I('ChevronRight',17)}</button>`);
 }
 const atEndOfTopic=!state.mode&&!last&&byId.get(ids()[index()+1]).topic!==q.topic;
 const btn=graded?(completed?'Ver resultado':last?'Ir à pendente':atEndOfTopic&&topicIds(q.topic).some(id=>!marked(id))?'Concluir assunto':'Próxima questão'):'Confirmar resposta';
 $('#actions').innerHTML=`<button class="back btn" data-act="back" ${disabled(!index())}>Anterior</button>
  <button class="btn primary" data-act="${graded?(completed?'result':'forward'):'confirm'}" ${disabled(!graded&&selected===undefined)}>${graded?'':I('CircleCheck',20)}${btn}</button>`;
}
function render(read=false){
 preview.stop();
 document.documentElement.classList.toggle('large',state.prefs.large);
 if(watchId!==state.id)newTime();else runTime();
 selected=drafts[state.id];setMeta();setTask();setHighlight();
 player.load(current(),answers()[state.id],read);
 setOptions();setSide();
}
function progressPanel(counts=stats(),total=ids().length){
 return `<div class="row ptitle"><h2>${I('Target',22)}Seu progresso</h2><b class="pct">${counts.pct}%</b></div>
 <div class="track" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuenow="${counts.pct}" aria-valuemax="100"><div style="width:${counts.pct}%"></div></div>
 <p class="sub"><strong>${counts.count}</strong> de ${total} ${total===1?'respondida':'respondidas'}</p>
 <div class="metrics">${[['CircleCheck',counts.correct,'Acertos','hit'],['CircleX',counts.wrong,'Erros','miss'],['CircleDashed',counts.left,'Restantes','']].map(([ic,n,label,cl])=>`<div class="${cl}"><b>${I(ic,17)}${n}</b><span>${n===1?label.slice(0,-1):label}</span></div>`).join('')}</div>`;
}
function numbered(set,act='jump',ans=answers()){
 return set.map(id=>{
  const g=grade(id,ans),now=state.id===id;
  const tag=g==='empty'?'pendente':g==='right'?'acerto':'erro';
  return `<button class="number ${g} ${now?'current':''}" data-act="${act}" data-id="${id}" ${now?'aria-current="step"':''} aria-label="Questão ${no(id)}, ${tag}">${no(id)}</button>`;
 }).join('');
}
function mapPanel(dialog=false){
 const links=`<div class="mapLinks">
     <button data-act="plan">${I('ListChecks',17)}Plano de estudo <b>${topics.length}</b></button>
     <button data-act="errors">${I('RotateCcw',17)}Caderno de erros <b>${mistakes().length}</b></button>
     <button data-act="agenda">${I('Clock3',17)}Revisões de hoje <b class="dueCount">${numberDue()}</b></button>
     <button data-act="builder" data-scope="all">${I('ListFilter',17)}Montar treino ${I('ChevronRight',17)}</button>
     <button data-act="sheets">${I('BookMarked',17)}Provas originais ${I('ChevronRight',17)}</button>
   </div>`;
 const set=ids(),start=page*numPage, end=Math.min(start+numPage,set.length);
 return `${dialog?'':`<div class="row mapTitle"><h2>${I('LayoutGrid',20)}Mapa de questões</h2>${iconBtn('topics','SlidersHorizontal','Filtrar por assunto','filter')}</div>`}
   ${dialog?`<button class="selectTopic" data-act="topics">${I('ListFilter',18)}<span>${esc(getMode())}</span>${I('ChevronDown',17)}</button>`:''}
   ${dialog?links:''}
   <div class="numbers">${numbered(set.slice(start,end))}</div>
   ${set.length>numPage?`<div class="pager">
    ${iconBtn('previousPage','ChevronLeft','Página anterior','',disabled(page===0))}
    <span>${pad(start+1)} – ${pad(end)} de ${set.length}</span>
    ${iconBtn('nextPage','ChevronRight','Próxima página','',disabled(end>=set.length))}
   </div>`:''}
   <div class="legend"><span><i></i>Atual</span><span><i></i>Acerto</span><span><i></i>Erro</span></div>
   ${dialog?'':links}`;
}
function setSide(){
 $('#progress').innerHTML=progressPanel();
 $('#map').innerHTML=mapPanel();
 if($('#mobileMap'))$('#mobileMap').innerHTML=mapPanel(true);
}
function go(id,read=true){
 if(!ids().includes(id))return;
 if(modal.open)closeModal();
 state.id=id;newTime();page=pageOf();save();render(read);
 window.scrollTo({top:0,behavior:'instant'});
 $('#title').focus({preventScroll:true});
}
function choose(i){
 if(marked(state.id)||i<0||i>=current().choices.length)return;
 drafts[state.id]=selected=i;
 document.querySelectorAll('.option').forEach((el,k)=>{
   el.classList.toggle('chosen',i===k);el.setAttribute('aria-pressed',i===k?'true':'false');
 });
 $('#actions .primary').disabled=false;
}
function confirmChoice(){
 if(marked(state.id)||selected===undefined)return;
 const id=state.id;
 pauseTime();professor.record(current(),selected,elapsed(),Date.now());
 answers()[id]=selected;state.answers[id]=selected;delete drafts[id];setTask();setHighlight();
 save();player.load(current(),selected,true);setMeta();setOptions();setSide();
 requestAnimationFrame(()=>{
   const a=$('#actions'),c=$('#correction');
   const bottom=a.getBoundingClientRect().top;
   const need=c.getBoundingClientRect().bottom-Math.min(bottom,innerHeight-a.offsetHeight)+14;
   if(need>0)window.scrollBy({top:Math.min(Math.max(0,c.getBoundingClientRect().top-16),need),behavior:reduced()?'instant':'smooth'});
 });
}
function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
function forward(){
 if(!state.mode&&byId.get(ids()[index()+1])?.topic!==current().topic){
   const pending=topicIds(current().topic).find(id=>!marked(id));
   if(pending!==undefined)return go(pending);
 }
 if(index()+1<ids().length)go(ids()[index()+1]);
 else if(ids().some(id=>!marked(id)))go(ids().find(id=>!marked(id)));
 else showResult();
}
function toggleSaved(){
 const list=state.saved,idx=list.indexOf(state.id);
 if(idx>=0)list.splice(idx,1);else list.push(state.id);
 list.sort((a,b)=>byId.get(a).number-byId.get(b).number);save();setMeta();
 notice(idx>=0?'Questão removida das salvas.':'Questão salva para revisão.');
}
function enterMode(title,set,retry=false){
 if(!set.length)return;
 for(const id of Object.keys(drafts))delete drafts[id];
 state.mode={title,ids:[...set],...(retry?{attempts:{}}:{})};
 go(set.find(id=>!marked(id))??set[0],false);
}
function exitMode(id=state.id){state.mode=null;go(id,false);}
function show(title,content){
 pauseTime();player.pause();preview.stop();
 if(!modal.open)focusBefore=document.activeElement;
 modal.innerHTML=`<div class="modalHead"><h2 id="modTitle">${esc(title)}</h2>${iconBtn('close','X','Fechar')}</div><div class="modalBody">${content}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 document.body.classList.add('locked');
 modal.querySelector('button').focus({preventScroll:true});
}
function closeModal(){
 profile.stop();preview.stop();
 modal.close();modal.innerHTML='';runTime();
 document.body.classList.remove('locked');
 if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 page=pageOf();setSide();
}
function selectLevel(stage){
 const set=ids().filter(id=>byId.get(id).topic===current().topic&&byId.get(id).stage===stage);
 go(set.find(id=>!marked(id))??set[0],false);
}
function showCareers(){
 const card=k=>{
  const x=tracks[k],list=pool[k],done=list.filter(q=>state.answers[q.id]!==undefined).length;
  return `<button class="careerCard" data-act="switch" data-career="${k}" aria-pressed="${state.track===k}"><span><strong>${x.name}</strong><small>${x.role}</small><small>${x.board}${x.year?' · Edital '+x.year:''}</small></span><span class="careerCount">${state.track===k?I('CircleCheck',19):''}${done}/${list.length}</span></button>`;
 };
 show('Escolher concurso',`<p class="muted guide">Cada plano reúne questões pelos assuntos do edital. Seu progresso nas questões comuns vale em todos os planos.</p>
 <button class="compare" data-act="salaries">${I('ChartNoAxesColumn',18)}Remunerações do Legislativo</button>
 ${groups.map(([title,group])=>`<h3 class="groupName">${title}</h3><div class="careerGroup">${group.map(card).join('')}</div>`).join('')}
 <h3 class="groupName">Banco de questões</h3>${card('all')}`);
}
function selectCareer(key){
 if(!Object.hasOwn(tracks,key))return;
 if(state.track===key&&!state.mode){closeModal();return;}
 if(!state.mode)state.places[state.track]=state.id;
 closeModal();state.mode=null;
 Object.keys(drafts).forEach(k=>delete drafts[k]);
 scopeTrack(key);
 const last=state.places[key];
 go(all.includes(last)&&!marked(last)?last:all.find(id=>!marked(id))??all[0],false);
 notice(activeTrack().name+' · '+all.length+' questões');
}
function showSalaries(){
 show('Polícias legislativas',`<p class="muted guide">Valores brutos de ingresso publicados nos editais, em anos diferentes. Não representam o salário líquido ou a remuneração atual.</p>
 ${['cd','sf','insp','cl'].map(key=>{
   const t=tracks[key];
   return `<div class="salaryRow"><div><strong>${t.name}</strong><b>R$ ${t.salary}</b></div>
   <p>${t.role}${key==='cd'?' · Inclui periculosidade':''}</p>
   <div>${outside(t.link,'Edital de '+t.year)}<button data-act="switch" data-career="${key}">Estudar</button></div></div>`;
 }).join('')}<button class="btn plain wide" data-act="careers">Ver todos os concursos</button>`);
}
function showPlan(){
 const t=activeTrack(),s=stats(all,state.answers);
 const exam=t.exam?examIds(t.exam):[];
 const groupNames=Array.from(new Set(topics.map(x=>category(chapters.indexOf(x)+1))));
 const count=set=>set.filter(id=>state.answers[id]!==undefined).length;
 show('Plano de estudo',`<div class="planHead"><div><b>${t.name}</b><p>${t.role}</p><small>${t.board}${t.year?' · Edital '+t.year:''}</small></div><button data-act="careers">Trocar</button></div>
 <p class="guide">${t.about}</p>
 ${roteiro[t.id]?`<details class="alignment"><summary>Conferência do edital · ${t.year}</summary><small>${esc(roteiro[t.id][0])}</small><p><b>Prioridades</b> · ${esc(roteiro[t.id][1])}</p><p><b>Estudo complementar</b> · ${esc(roteiro[t.id][2])}</p><p>As questões seguem um recorte por tema do edital indicado. Os conteúdos auxiliares e as provas antigas servem para treino. Confira as retificações antes de uma nova prova.</p></details>`:''}
 <a class="reportLink" href="./auditoria.html?plano=${t.id}" target="_blank" rel="noopener">Consultar auditoria das 2.639 questões ↗</a>
 <div class="refs">${t.link?outside(t.link,t.id==='pr'?'Retificação de Penal':'Consultar edital'):''}${t.id==='pr'?outside(editais.prOriginal,'Edital de abertura'):''}</div>
 ${t.salary?`<button class="compare" data-act="salaries">${I('ChartNoAxesColumn',17)}Remunerações do Legislativo</button>`:''}
 <div class="planActions">
 <button class="plain btn wide" data-act="daily">Cabo L Silva · Missão diária</button><button class="plain btn wide" data-act="mocks">Simulado por banca</button>
 <button class="primary btn wide" data-act="builder" data-scope="all">${I('ListFilter',17)}Montar treino</button>
 <button class="plain btn wide" data-act="sheets">${I('BookMarked',17)}Provas originais e Qconcursos</button>
 ${agendaLink()}
 ${exam.length?`<button class="plain btn wide" data-act="exam" data-tag="${t.exam}">${I('BookMarked',17)}Treino adaptado · ${exams[t.exam].year} (${exam.length})</button>`:''}
 <button class="plain btn wide" data-act="practice">${I('ListChecks',17)}Treino de 10 questões</button>
 <button class="plain btn wide" data-act="errors">${I('RotateCcw',17)}Caderno de erros (${mistakes().length})</button>
 </div>
 <div class="planTotals"><strong>${topics.length} assuntos</strong><span>${s.count} de ${all.length} respondidas</span></div>
 <p class="muted guide">Toque no assunto para ver o resumo, as fontes e o treino. A seleção inclui questões de outras bancas sobre os mesmos temas.</p>
 ${groupNames.map(title=>{
   const rows=topics.filter(x=>category(chapters.indexOf(x)+1)===title);
   const total=rows.flatMap(topicIds);
   return `<details class="planGroup"><summary>${title}<small>${count(total)}/${total.length}</small>${I('ChevronDown',16)}</summary>${rows.map(x=>{
     const set=topicIds(x);
     return `<button class="topicChoice" data-act="lesson" data-index="${chapters.indexOf(x)}"><span>${esc(x)}</span><span>${count(set)}/${set.length}</span></button>`;
   }).join('')}</details>`;
 }).join('')}
 <p class="note">Recorte de Direito Penal, Processo Penal, execução e leis relacionadas. O edital completo inclui outras disciplinas. Os números indicam questões respondidas, não porcentagem do edital coberta.</p>`);
}
function lesson(n){
 const t=chapters[n],set=topicIds(t);
 if(!set.length)return;
 const laws=[...new Set(set.map(id=>byId.get(id).law||'cp'))];
 const q=set.map(id=>byId.get(id)).find(q=>q.stage===1)||byId.get(set[0]);
 const done=set.every(id=>state.answers[id]!==undefined);
 show('Resumo do assunto',`<h3 class="lessonTitle">${esc(t)}</h3><p class="guide">${lessons[n]}</p>
 <div class="example"><b>Para fixar</b><p>${esc(q.prompt)}</p><details><summary>Conferir explicação</summary><p><strong>${esc(q.choices[q.key])}</strong> ${esc(q.why)}</p></details></div>
 <div class="refs">${laws.map(l=>outside(sources[l][1],sources[l][0]+(l.startsWith('s')&&/^s\d/.test(l)?' · Súmula '+l.slice(1):''))).join('')}</div>
 <button class="btn primary wide" data-act="filter" data-topic="${topics.indexOf(t)+1}">${done?'Refazer':'Treinar'} ${set.length} ${set.length>1?'questões':'questão'}</button>
 <button class="btn plain wide" data-act="builder" data-scope="${n}">Filtrar nível e formato</button>
 <button class="btn plain wide" data-act="plan">Plano de estudo</button>`);
}
function practice(){
 const t=activeTrack(),format=['sf','am','cl','insp','ppdf'].includes(t.id)?5:2;
 const random=questions.map(q=>({q,n:Math.random()}));
 const score=q=>(q.choices.length===format?4:0)+(q.exam&&q.exam.tag===t.exam?1:0)+(state.answers[q.id]===undefined?2:0);
 random.sort((a,b)=>score(b.q)-score(a.q)||a.n-b.n);
 const set=random.slice(0,10).map(x=>x.q.id);
 enterMode('Treino · '+t.name,set,true);
}
function showTopics(){
 let prev='';const groups={};
 topics.forEach((t,i)=>{const group=category(chapters.indexOf(t)+1);if(group!==prev)groups[i+1]=group;prev=group;});
 show('Assuntos · '+activeTrack().name,`<p class="muted guide">Escolha um assunto para treinar. Os números indicam quantas questões você já respondeu.</p>
 <button class="collection" data-act="builder" data-scope="all">${I('ListFilter',20)}Montar treino <span>${fmt(questions.length)} questões</span>${I('ChevronRight',17)}</button>
 <button class="collection" data-act="sheets">${I('BookMarked',20)}Provas originais <span>${sheetTotal} itens</span>${I('ChevronRight',17)}</button>
 <div class="topicList">${['Todos os assuntos',...topics].map((title,i)=>{
   const set=i?topicIds(title):all;
   const s=stats(set,state.answers);
   return `${groups[i]?`<h3 class="sectionName">${groups[i]}</h3>`:''}<button class="topicChoice ${getMode()===title?'active':''}" data-act="filter" data-topic="${i}"><span>${esc(title)}</span><span>${s.count}/${set.length}</span>${I('ChevronRight',18)}</button>`;
 }).join('')}</div>`);
}
function showExams(){
 const main=activeTrack().exam;
 const tags=Object.keys(exams).filter(tag=>examIds(tag).length).sort((a,b)=>Number(b===main)-Number(a===main)||exams[b].year-exams[a].year);
 const original=questions.filter(q=>q.exam?.verbatim).length;
 const total=examIds().length;
 show('Provas de concurso',`<p class="muted guide">${total-original} questões adaptadas${original?' e uma original':''} nos assuntos deste plano. Os demais concursos servem como treino complementar.</p>
 <button class="collection" data-act="exam" data-tag="">Todas as provas do plano<span>${examIds().length} questões</span>${I('ChevronRight',17)}</button>
 <div class="topicList">${tags.map(tag=>{
   const x=exams[tag],set=examIds(tag);
   return `<button class="topicChoice" data-act="exam" data-tag="${tag}"><span>${tag===main?'<em class="ownExam">Seu concurso</em>':''}${x.org} · ${x.year} · ${x.board}<small>${x.role}</small></span><span>${stats(set,state.answers).count}/${set.length}</span>${I('ChevronRight',17)}</button>`;
 }).join('')}</div>`);
}
function selectExam(tag){
 const x=exams[tag], set=examIds(tag);
 const title=x?x.org+' · '+x.year:'Provas do plano';
 enterMode(title,set,set.every(id=>state.answers[id]!==undefined));
}
function showSaved(){
 const set=savedHere();
 show('Questões salvas',set.length?`<p class="muted">Selecione uma questão para consultar ou refaça as salvas em sequência.</p>
 <div class="numbers savedSet">${numbered(set,'openItem',state.answers)}</div>
 <button class="btn primary wide" data-act="repeatSaved">Refazer salvas (${set.length})</button>`:`<div class="blank">${I('Bookmark',40)}<h3>Salve questões desta carreira</h3><p>Toque no marcador no canto da questão. Para ver todas as salvas, escolha Todos os concursos.</p></div><button data-act="close" class="btn primary wide">Voltar ao treino</button>`);
}
function showStats(){
 const s=stats(all,state.answers);
 show('Desempenho · '+activeTrack().name,`<div class="summary"><b>${s.count?s.rate+'%':'—'}</b><div><strong>Aproveitamento</strong><p>${s.correct} de ${s.count} respostas corretas</p></div></div>
 ${s.wrong?`<button class="btn primary wide" data-act="retry">${I('RotateCcw')}Refazer erros (${s.wrong})</button>`:''}
 <button class="btn plain wide" data-act="errors">Caderno de erros (${s.wrong})</button>
 ${timeStats()}
 <h3>Resultados por assunto</h3>
 <div class="bytopic">${topics.map((t,i)=>{
   const set=all.filter(id=>byId.get(id).topic===t),r=stats(set,state.answers);
   return `<button data-act="filter" data-topic="${i+1}"><span>${esc(t)}</span><em>${r.count?r.correct+' de '+r.count+' '+(r.correct===1?'certa':'certas'):'Sem respostas'}</em></button>`;
 }).join('')}</div>
 <p class="note">Vale a última resposta confirmada. Questões comuns contam nos planos que as incluem. ${persist?'O progresso fica salvo neste navegador.':'O armazenamento local está indisponível.'}</p>
 <button data-act="reset" class="btn plain wide" ${disabled(!Object.keys(state.reviews).length)}>Zerar progresso</button>`);
}
function wrongReview(set,a){
 return `<div class="reviewList">${set.map(id=>{
   const q=byId.get(id);
   const choice=i=>(q.choices.length===2?'':abc[i]+'. ')+esc(q.choices[i]);
   return `<details>
   <summary><span><b>${getQuestionLabel(id)}</b> · ${esc(q.topic)}</span>${I('ChevronDown',16)}</summary>
   <div><p>${esc(q.prompt)}</p>
    <p class="mistake"><b>Você marcou</b> ${choice(a[id])}</p>
    <p class="solution"><b>Resposta certa</b> ${choice(q.key)}</p>
    <p>${esc(q.why)}</p><div class="refs">${reference(q)}</div>
    <button class="btn plain wide" data-act="oneRetry" data-id="${id}">Refazer esta questão</button></div>
   </details>`;
 }).join('')}</div>`;
}
function showErrors(){
 const list=mistakes();
 show('Caderno de erros',list.length?`<p class="muted guide">Toque na questão para comparar as respostas. Ao acertar em uma nova tentativa, ela sai deste caderno.</p>
 <button class="btn primary wide" data-act="retry">${I('RotateCcw',18)}Refazer erros (${list.length})</button>
 ${wrongReview(list,state.answers)}`:`<div class="blank">${I('CircleCheck',42)}<h3>Nenhum erro pendente</h3><p>As questões que você errar ficarão aqui para revisar.</p></div><button data-act="close" class="btn primary wide">Voltar ao treino</button>`);
}
function showResult(){
 const set=finished()||ids(),s=stats(set),wrong=set.filter(id=>grade(id)==='wrong');
 const pending=all.some(id=>state.answers[id]===undefined);
 show('Treino concluído',`<div class="summary"><b>${s.rate}%</b><div><strong>${s.correct} de ${s.count} ${s.count===1?'questão':'questões'}</strong><p>${!state.mode&&set!==all?esc(current().topic):esc(getMode())}</p></div></div>
 ${agendaLink()}
 ${wrong.length?`<button class="btn primary wide" data-act="retryMode">${I('RotateCcw',18)}Refazer erros (${wrong.length})</button>
 <h3>Revise suas respostas</h3><p class="note">Abra cada questão para ver a resposta marcada, o gabarito e a explicação.</p>${wrongReview(wrong,answers())}`:`<div class="blank">${I('Trophy',40)}<h3>Boa, ${esc(greeting(state.prefs,accountName).term)}!</h3><p>Você acertou todas as questões deste treino.</p></div>`}
 ${mistakes().length>wrong.length?`<button class="btn plain wide" data-act="errors">Caderno de erros (${mistakes().length})</button>`:''}
 <button class="btn ${wrong.length?'plain':'primary'} wide" data-act="resume">${pending?'Continuar estudando':'Voltar ao caderno'}</button>
 <button class="btn plain wide" data-act="redo">Refazer este treino</button><button class="btn plain wide" data-act="topics">Escolher assunto</button>`);
}
const toggle=(k,t,sub)=>`<label class="toggle"><span><strong>${t}</strong><small>${sub}</small></span><input type="checkbox" role="switch" name="${k}" ${state.prefs[k]?'checked':''}></label>`;
function showReaders(){
 show('Narração do Cadu',`
  <div class="soundDemos"><button class="demo" id="sampleCadu" aria-pressed="false">
   <span class="sound">${I('Play',16,true)}</span>
   <span><span class="demoType">Cadu · Português do Brasil</span><strong>Ouvir uma amostra</strong></span>
   <span class="bars">${I('AudioLines',21)}</span>
  </button></div>
  ${toggle('auto','Narração automática','Após o primeiro play, ouvir a correção e as próximas questões.')}
  ${toggle('options','Ler as alternativas','Ouvir cada opção depois do enunciado.')}
  ${toggle('calls','Chamadas do Cabo L Silva','Ouvir a saudação ou o aviso antes da correção.')}
  <p class="note">O Cadu lê enunciados, alternativas, saudações e correções. Para gerar o áudio neste aparelho, o primeiro uso pode baixar até 48 MB.</p>
  <button class="btn primary wide" data-act="saveReaders">Salvar preferências</button>`);
 $('#sampleCadu').onclick=e=>preview.start(e.currentTarget,state.prefs,accountName,'amostra');
}
function saveReaders(){
 for(const key of ['auto','options','calls'])state.prefs[key]=modal.querySelector('[name='+key+']').checked;
 save();closeModal();render();notice('Preferências de narração salvas.');
}
function toggleOptions(){
 const live=player.playing;
 state.prefs.options=!state.prefs.options;save();
 player.load(current(),undefined,false);
 if(live)player.replay();
 notice(state.prefs.options?'Leitura com alternativas.':'Leitura só do enunciado.');
}
function showSettings(){
 const p=state.prefs;
 show('Configurações',`
 <button class="profileShortcut" data-act="profile"><img src="./cabo-l-silva.svg" alt=""><span><strong>Meu perfil e voz</strong><small>${esc(greeting(p,accountName).phrase)}</small></span>${I('ChevronRight',20)}</button>
 <button class="selectTopic" data-act="readers">${I('Headphones',18)}<span>Leitor · ${readerName}</span>${I('ChevronRight',18)}</button>
 ${toggle('auto','Narração automática','Depois do primeiro play, ouvir as correções e as próximas questões.')}
 ${toggle('options','Ler as alternativas','Ouvir cada opção após o enunciado, com uma pausa entre elas.')}
 ${toggle('calls','Chamadas do Cabo L Silva','Ouvir a saudação ou o aviso antes da correção.')}
 ${toggle('large','Texto maior','Ampliar enunciados, alternativas e comentários.')}
 <button data-act="saveSettings" class="btn primary wide">Salvar configurações</button>
 <p class="note">Material de estudo com questões autorais, adaptadas e de prova. Confira o conteúdo do seu edital. <a target="_blank" rel="noopener noreferrer" href="${url}">Consultar o ${source}</a></p>`);
}
function saveSettings(){
 const p=state.prefs;
 ['auto','options','large','calls'].forEach(k=>p[k]=modal.querySelector('[name='+k+']').checked);
 save();closeModal();render();notice('Configurações salvas.');
}
function reset(){
 show('Zerar progresso?',`<p>As respostas, as revisões, os links do Qconcursos e os resultados de todos os concursos serão apagados neste navegador. Suas questões salvas e preferências serão mantidas.</p><button class="btn primary wide" data-act="close">Manter meu progresso</button><button class="btn plain danger wide" data-act="doReset">Zerar progresso</button>`);
}
const sheetTotal=Object.values(sheets).reduce((n,v)=>n+v.rows.length,0);
const isCE=q=>q.choices.length===2;
const dt=value=>new Date(value).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).replace(',',' às');
const dueText=r=>r?.group==='done'?'Ciclo concluído':r?.due<=Date.now()?'Disponível agora':dt(r.due);
function setHighlight(){
 const el=$('#prompt'),f=current().focus;
 if(!marked(state.id)||!f)return;
 const t=current().prompt,p=t.lastIndexOf(f);
 if(p<0)return;
 el.innerHTML=(isCE(current())?'<strong>Julgue o item. </strong>':'')+esc(t.slice(0,p))+'<mark>'+esc(f)+'</mark>'+esc(t.slice(p+f.length));
}
function scheduleNote(id){
 const r=state.reviews[id];if(!r)return '';
 const label=r.reinforce?stageLabel(r):r.group==='done'?'Ciclo de 30 dias concluído':r.group==='normal'?'Revisão · '+stageLabel(r):r.step===0?'Erro · 24 h':'Confirmação · 48 h';
 return `<button class="dueLine" data-act="agenda">${I('Clock3',17)}<span>${label}</span><strong>${r.group==='done'?I('CircleCheck',17):dueText(r)}</strong></button>`;
}
function agendaLink(){const s=activeReviews();return `<button class="agendaLink" data-act="agenda">${I('Clock3',18)}<span>Revisões</span><b>${s.due.length?fmt(s.due.length)+' disponíveis':fmt(s.normal.length+s.error.length)+' agendadas'}</b></button>`;}
function timeStats(){
 const data=all.map(id=>state.reviews[id]).filter(Boolean), fresh=data.filter(x=>!x.legacy);
 const tries=data.reduce((s,x)=>s+x.tries-(x.legacy?1:0),0);
 const avg=tries?timerText(Math.round(data.reduce((s,x)=>s+x.total,0)/tries)):'—';
 return agendaLink()+`<div class="statGrid"><div><b>${fresh.length?Math.round(100*fresh.filter(x=>x.first).length/fresh.length)+'%':'—'}</b>De primeira</div><div><b>${avg}</b>Tempo médio</div><div><b>${data.filter(x=>x.group==='done').length}</b>Ciclos feitos</div></div><p class="note">O tempo e a primeira tentativa são medidos a partir desta atualização. Pausamos o relógio quando você abre um menu ou sai da tela.</p>`;
}
let agendaSignature='';
function refreshDue(){
 if(modal.open&&$('#schedulePage')&&agendaSignature!==activeReviews().due.join('|')){
   const y=modal.scrollTop;showAgenda();modal.scrollTop=y;
 }
}
const extLabel=id=>{
 const info=state.outside[id];if(!info)return 'Questão';
 if(info.site==='qc')return info.label;
 const b=sheets[info.tag];return b.org+' '+b.year+' · Q. '+info.n+' · '+b.role;
};
const reviewName=id=>byId.has(id)?getQuestionLabel(id)+' · '+byId.get(id).topic:extLabel(id);
function showAgenda(){
 const s=activeReviews();agendaSignature=s.due.join('|');
 const total=s.normal.length+s.error.length;
 const agenda=[...s.normal,...s.error].sort((x,y)=>state.reviews[x].due-state.reviews[y].due);
 const next=agenda.find(id=>state.reviews[id].due>Date.now());
 const list=(keys,ready,group,title,tip)=>`<section class="revCard ${group}">
   <div class="revTop"><h3>${I(group==='normal'?'Clock3':'RotateCcw',18)}${title}</h3><strong>${keys.length}</strong></div>
   <p>${tip}</p>
   <div class="milestones">${(group==='normal'?['24–48 h','7 dias','15 dias','30 dias']:['24 h · refazer','48 h · confirmar']).map((label,i)=>`<span>${label}<b>${keys.filter(id=>state.reviews[id].step===i).length}</b></span>`).join('')}</div>
   ${ready.length?`<button class="btn primary wide" data-act="due" data-group="${group}">Revisar agora (${ready.length})</button>`:keys.length?`<p class="onDate">Próxima · ${dueText(state.reviews[keys[0]])}</p>`:''}
  </section>`;
 show('Revisões',`<div id="schedulePage">
 <div class="revHero"><div><b>${s.due.length}</b><strong>para revisar agora</strong></div>
 <p>${next?'Próxima liberação em '+dt(state.reviews[next].due):total?'As questões vencidas ficam disponíveis até você responder.':'O calendário começa quando você confirma uma resposta.'}</p></div>
 ${list(s.error,s.readyError,'error','Recuperação de erros','Errou? Volte em 24 h. Ao acertar a revisão com segurança, confirme 48 h depois. Refazer antes da hora mantém a data. Nova falha reinicia o ciclo.')}
 ${list(s.normal,s.readyNormal,'normal','Acertos','O ciclo padrão passa por 24 h, 7, 15 e 30 dias. Acerto no chute volta em 24 h. Dúvida ou questão difícil com 90 s ou mais, sem confiança indicada, pede reforço em 48 h. Uma revisão mais próxima é preservada.')}
 <button class="btn plain wide" data-act="difficult">Reforçar dúvidas e chutes (${all.filter(id=>state.reviews[id]?.reinforce).length})</button>
 <button class="btn plain wide" data-act="errors">Caderno de erros do plano (${mistakes().length})</button>
 ${total?`<h3 class="groupName">Agenda por questão</h3><div id="reviewRows"></div><button data-act="moreDates" class="btn plain wide" id="moreDates">Ver mais</button>`:''}
 <p class="note">Plano ${activeTrack().name} e registros de provas externas. Ciclos concluídos aqui · ${s.done.length}. Se uma revisão atrasar, o intervalo seguinte começa na resposta. A agenda aparece ao abrir o site, sem notificações externas. O progresso fica neste navegador.</p>
 ${state.track!=='all'?`<button class="btn plain wide" data-act="fullAgenda">Ver revisões de todos os concursos</button>`:''}
 <button class="btn plain wide" data-act="qc">Meus links do Qconcursos</button></div>`);
 if(total){
  let page=0;
  const more=()=>{
   const list=agenda.slice(page,page+10);page+=10;
   $('#reviewRows').insertAdjacentHTML('beforeend',list.map(k=>{
    const r=state.reviews[k],due=r.due<=Date.now();
    return `<button class="dateRow" data-act="dueOne" data-id="${k}" ${disabled(!due)}><span>${esc(reviewName(k))}<small>${r.group==='error'?(r.step?'Confirmar acerto':'Rever erro'):'Revisão de '+stageLabel(r)}</small></span><strong>${dueText(r)}</strong></button>`;
   }).join(''));
   $('#moreDates').hidden=page>=agenda.length;
  };
  $('#moreDates').onclick=more;more();
 }
}
function dueStart(group){
 const s=activeReviews(),keys=group==='normal'?s.readyNormal:s.readyError;
 if(!keys.length)return showAgenda();
 const list=keys.filter(k=>byId.has(k));
 if(byId.has(keys[0]))return enterMode(group==='normal'?'Revisão de acertos':'Recuperação de erros',list,true);
 dueOne(keys[0]);
}
function dueOne(k){
 const id=byId.has(+k)?+k:k;
 if(!activeReviews().due.includes(id))return showAgenda();
 if(byId.has(id))return enterMode('Revisão programada',[id],true);
 const info=state.outside[id];if(!info)return;
 if(info.site==='qc')return openQC(id);
 showPaper(info.tag,info.n,true);
}
function balanced(input,n){
 const seen=new Set(),picks=[],spare=[];
 const random=input.map(q=>({q,r:Math.random()})).sort((a,b)=>
    Number(state.answers[a.q.id]!==undefined)-Number(state.answers[b.q.id]!==undefined)||a.r-b.r);
 for(const {q} of random){
   const token=q.concept||q.id;
   if(seen.has(token))spare.push(q.id);
   else {picks.push(q.id);seen.add(token);}
   if(picks.length>=n)break;
 }
 return [...picks,...spare].slice(0,n);
}
function similar(){
 const q=current(),list=questions.filter(x=>x.id!==q.id&&x.concept===q.concept);
 const set=balanced(list.length?list:questions.filter(p=>p.topic===q.topic&&p.id!==q.id),1);
 if(set.length)enterMode('Mesmo tema · outra abordagem',set,true);
}
function showBuilder(b){
 const scope=b?.dataset?.scope??String(chapters.indexOf(current().topic));
 const opts=(arr,v)=>arr.map(([k,t])=>`<option value="${k}" ${String(v)===String(k)?'selected':''}>${esc(t)}</option>`).join('');
 show('Montar treino',`<p class="muted guide">Plano ${activeTrack().name} · ${fmt(all.length)} questões no aplicativo. A seleção prioriza inéditas e alterna os pontos cobrados.</p>
 <div class="builder" id="buildForm">
 <label>Assunto<select id="part">${opts([['all','Todos os assuntos do plano'],['penal','Só Direito Penal'],...topics.map(t=>[chapters.indexOf(t),t])],scope)}</select></label>
 <label>Formato<select id="format">${opts([['ce','Certo ou errado · estilo Cebraspe'],['alternatives','Múltipla escolha'],['any','Todos os formatos'],['past','Provas comentadas · inclui adaptações'],['start','Fixação inicial']],'ce')}</select></label>
 <div><label>Nível<select id="rank">${opts([['all','Todos'],[1,'Fácil'],[2,'Médio'],[3,'Difícil']],'all')}</select></label>
 <label>Quantidade<select id="howMany">${opts([5,10,20,30,50,100].map(v=>[v,''+v]),10)}</select></label></div>
 <label class="checkRow"><input type="checkbox" id="untried"> Somente questões que ainda não respondi</label></div>
 <p class="matchText" id="matches" aria-live="polite"></p><button class="btn primary wide" id="beginSet"></button>
 <button class="btn plain wide" data-act="sheets">Provas originais por banca</button>
 <p class="note">A dificuldade das questões autorais é uma estimativa didática. Para ler enunciados de provas na íntegra, use os cadernos das bancas.</p>`);
 let found=[];
 function update(){
  const part=$('#part').value,format=$('#format').value,rank=$('#rank').value,untried=$('#untried').checked;
  found=questions.filter(q=>(part==='all'||(part==='penal'?subjectLabel(q)==='Direito Penal':q.topic===chapters[+part]))
   &&(format==='any'||(format==='past'?!!q.exam:format==='start'?q.stage===1:format==='ce'?isCE(q):!isCE(q)))
   &&(rank==='all'||q.level===+rank)&&(!untried||state.answers[q.id]===undefined));
  const size=Math.min(+$('[id=howMany]').value,found.length);
  $('#matches').textContent=found.length?fmt(found.length)+' disponíveis · '+fmt(found.filter(q=>state.answers[q.id]===undefined).length)+' inéditas':'Nenhuma questão com esses filtros. Tente outro assunto ou nível.';
  $('#beginSet').textContent=size?'Começar · '+size+(size===1?' questão':' questões'):'Ajuste os filtros';
  $('#beginSet').disabled=!size;
 }
 $('#buildForm').onchange=e=>{
  if(e.target.id==='format'&&['past','start'].includes(e.target.value))$('#rank').value='all';update();
 };
 $('#beginSet').onclick=()=>enterMode('Treino personalizado',balanced(found,+$('#howMany').value),true);
 update();
}

const sheetID=(tag,n)=>'pdf-'+tag+'-'+n;
let lastBoard='all';
function showSheets(filter=lastBoard){
 if(typeof filter!=='string')filter=lastBoard;
 lastBoard=filter;
 const allSheets=Object.entries(sheets);
 const sel=activeTrack().id;
 const org={pr:'PRF',pf:'PF',am:'PC-AM',pp:'DEPEN',pc:'PC-DF',sf:'Senado Federal',cd:'Câmara dos Deputados'}[sel];
 const main=activeTrack().exam;
 const priority=([tag,x])=>Number(x.org===org)*10000+Number(main===tag)*1000+Number(x.board!=='FGV')*100+x.year;
 const filtered=allSheets.filter(([,v])=>filter==='all'||(filter==='fgv'?v.board==='FGV':v.board!=='FGV')).sort((a,b)=>priority(b)-priority(a));
 const total=filtered.reduce((n,[,v])=>n+v.rows.length,0);
 const countC=allSheets.filter(([,v])=>v.board!=='FGV').reduce((n,[,v])=>n+v.rows.length,0);
 show('Provas originais',`<div class="revHero sheetCover">
 <div><b>${fmt(sheetTotal)}</b><strong>itens em ${allSheets.length} cadernos</strong></div>
 <p>${countC} do CESPE/Cebraspe e ${sheetTotal-countC} da FGV. Leia no PDF da banca e marque aqui. A correção usa o gabarito definitivo da época, sem itens anulados. O enunciado é consultado na fonte externa.</p></div>
 <button class="agendaLink" data-act="qc">${I('BookMarked',18)}<span>Abrir Qconcursos</span><b>5 bancas</b></button>
 <button class="btn plain wide" data-act="exams">Treino comentado · inclui adaptações</button>
 <div class="sheetTabs">${[['all','Todas'],['cespe','CESPE / Cebraspe'],['fgv','FGV']].map(([v,txt])=>`<button data-act="byBoard" data-board="${v}" aria-pressed="${v===filter}">${txt}</button>`).join('')}</div>
 <p class="muted guide">${total} itens de Penal e temas relacionados, de vários concursos. As leis podem ter mudado desde a prova. Há itens que também têm versões adaptadas, contados separadamente.</p>
 <div class="topicList">${filtered.map(([tag,x])=>{
  const done=x.rows.filter(([n])=>state.outside[sheetID(tag,n)]).length;
  return `<button class="topicChoice" data-act="paper" data-tag="${tag}"><span>${tag===main?'<em class="ownExam">Seu concurso</em>':''}${x.org} · ${x.year} · ${x.board}<small>${x.role}</small></span><span>${done}/${x.rows.length}</span>${I('ChevronRight',16)}</button>`;
 }).join('')}</div>`);
}
function markExternal(id,source,ok){
 state.outside[id]=source;
 state.reviews[id]=afterAnswer(state.reviews[id],ok);
 save();badges();setSide();
}
function showPaper(tag,idx,retry=false){
 const x=sheets[tag];if(!x)return;
 const row=x.rows.find(r=>r[0]===idx)??x.rows.find(([n])=>!state.outside[sheetID(tag,n)])??x.rows[0];
 const at=x.rows.indexOf(row),[number,page,key]=row,id=sheetID(tag,number);
 const last=state.outside[id],done=!!last&&!retry;
 const apoio=pistas[tag]?.[number],related=bank.find(q=>q.exam?.tag===tag&&q.exam.number===number);
 const selected=done?last.pick:null;
 const ok=selected===key;
 const pdf=x.pdf+'#page='+page;
 const cell=k=>x.abc==='CE'?(k==='C'?'Certo':'Errado'):k;
 const next=x.rows[at+1]||x.rows.find(([n])=>!state.outside[sheetID(tag,n)]);
 const prev=x.rows[at-1];
 const total=x.rows.reduce((v,[n,,k])=>v+Number(state.outside[sheetID(tag,n)]?.pick===k),0);
 const answered=x.rows.filter(([n])=>state.outside[sheetID(tag,n)]).length;
 const nav=(item,label)=>`<button data-act="paper" class="btn plain" data-tag="${tag}" data-num="${item?.[0]}" ${disabled(!item)}>${label}</button>`;
 show(x.org+' · '+x.year,`<p class="muted guide">${x.board} · ${x.role}</p>
 <h3>Questão ${number} <span class="lv lv1">Página ${page}</span></h3>
 <p class="guide">Abra o caderno original na página indicada. Leia o comando comum aos itens e volte para marcar a resposta.</p>
 <a class="btn primary wide paperLink" href="${pdf}" target="_blank" rel="noopener noreferrer">${I('BookOpen',18)}Abrir prova · página ${page}</a>
 <div class="sheetChoices" id="paperAnswers">${[...x.abc].map(k=>`<button data-letter="${k}" aria-pressed="${selected===k}" class="${done?(k===key?'hit':k===selected?'miss':''):''}" ${disabled(done)}>${cell(k)}</button>`).join('')}</div>
 ${done?`<div class="paperGrade ${ok?'good':'bad'}"><strong>${ok?'Acertou!':'Você marcou '+cell(selected)+'.'} Gabarito · ${cell(key)}</strong><div class="refs">${outside(x.gabarito,'Gabarito definitivo')}</div>${apoio?`<p class="guide"><b>Para revisar</b> · <span class="pdfNote">${esc(apoio)}</span></p>${professor.pdfVoice()}`:''}
 ${related?`<div class="refs">${outside('./auditoria.html?id='+related.id,'Ver adaptação comentada')}</div>`:''}
 ${scheduleNote(id)}</div>
 <div class="sheetNav"><button class="btn plain" data-act="paperRetry" data-tag="${tag}" data-num="${number}">Refazer</button>${next?nav(next,'Próxima'):'<button data-act="agenda" class="btn primary">Revisões</button>'}</div>`:
 `<button class="btn primary wide" id="submitPaper" disabled>Confirmar resposta</button>
 <div class="sheetNav">${nav(prev,'Anterior')}${nav(next,'Pular')}</div>`}
 <h3 class="groupName">${answered} de ${x.rows.length} respondidas · ${total} ${total===1?'acerto':'acertos'}</h3>
 <div class="numbers paperNums">${x.rows.map(([n,,k])=>{
   const pick=state.outside[sheetID(tag,n)]?.pick;
   return `<button data-act="paper" data-tag="${tag}" data-num="${n}" class="number ${n===number?'current':''} ${pick?pick===k?'right':'wrong':'empty'}" aria-label="Item ${n}">${n}</button>`;
 }).join('')}</div>
 <button class="btn plain wide" data-act="sheets">Escolher outra prova</button>
 <p class="note">Correção histórica por gabarito. As questões comentadas ficam no treino do aplicativo.</p>`);
 if(done)return;
 let choice;
 $('#paperAnswers').onclick=e=>{
   const k=e.target.closest('[data-letter]')?.dataset.letter;if(!k)return;
   choice=k;
   modal.querySelectorAll('[data-letter]').forEach(b=>b.setAttribute('aria-pressed',String(k===b.dataset.letter)));
   $('#submitPaper').disabled=false;
 };
 $('#submitPaper').onclick=()=>{
  if(!choice)return;
  markExternal(id,{site:'pdf',tag,n:number,pick:choice},key===choice);
  showPaper(tag,number);
 };
}
const boards=[['CESPE / Cebraspe',2],['FGV',63],['Vunesp',152],['IDECAN',207],['FCC',1]];
const qBase='https://www.qconcursos.com/questoes-de-concursos/questoes';
function normalizeQC(url){
 try{
  const u=new URL(url.trim());
  if(!['www.qconcursos.com','qconcursos.com'].includes(u.hostname)||u.protocol!=='https:'||u.username||u.password||u.port)return '';
  const m=u.pathname.match(/^\/questoes-de-concursos\/questoes\/([a-zA-Z0-9_-]{4,90})\/?$/);
  return m?m[1]:'';
 }catch{return '';}
}
function showQC(){
 const saved=externalKeys().filter(id=>state.outside[id].site==='qc').sort((a,b)=>state.reviews[b].last-state.reviews[a].last);
 show('Qconcursos',`<p class="guide">Abra Direito Penal na sua conta, com a banca selecionada. Se houver pedido de login, faça-o no próprio Qconcursos.</p>
 <div class="qLinks">${boards.map(([name,id])=>outside(qBase+'?discipline_ids%5B%5D=9&examining_board_ids%5B%5D='+id+'&exclude_nullified=true&exclude_outdated=true',name)).join('')}</div>
 <h3 class="groupName">Levar uma questão para a revisão</h3>
 <p class="note">Depois de responder lá, cole o link individual e registre o resultado. Guardamos apenas o endereço, o título e o seu desempenho neste navegador.</p>
 <form id="addQC" class="builder">
 <label>Link da questão<input type="url" id="qURL" inputmode="url" required autocomplete="off" placeholder="https://www.qconcursos.com/…"></label>
 <label>Identificação opcional<input type="text" id="qLabel" maxlength="64" placeholder="Ex. PRF · Lei penal no tempo"></label>
 <p id="errorQC" class="errorMsg" role="alert" hidden></p>
 <div class="sheetNav"><button class="btn plain" type="submit" value="miss">Errei · 24 h</button><button class="btn primary" type="submit" value="hit">Acertei</button></div>
 </form>
 ${saved.length?`<h3 class="groupName">Links salvos · ${saved.length}</h3>${saved.map(id=>`<button data-act="openQC" data-id="${id}" class="dateRow"><span>${esc(extLabel(id))}</span><strong>${dueText(state.reviews[id])}</strong></button>`).join('')}`:''}
 <button class="btn plain wide" data-act="sheets">Ver cadernos originais</button>`);
 $('#addQC').onsubmit=e=>{
  e.preventDefault();
  const slug=normalizeQC($('#qURL').value);
  if(!slug){$('#errorQC').hidden=false;$('#errorQC').textContent='Use o link de uma questão individual em www.qconcursos.com/questoes-de-concursos/questoes/…';return;}
  const id='qc-'+slug;
  if(state.outside[id]){openQC(id);notice('Este link já está na agenda.');return;}
  const label=$('#qLabel').value.trim()||'Qconcursos · '+slug;
  markExternal(id,{site:'qc',label},e.submitter?.value==='hit');
  openQC(id,true);
 };
}
function openQC(id,recorded=false){
 if(!/^qc-[a-zA-Z0-9_-]{4,90}$/.test(id)||!state.outside[id])return;
 show('Questão do Qconcursos',`<h3>${esc(extLabel(id))}</h3>
 <a class="btn primary wide paperLink" target="_blank" rel="noopener noreferrer" href="${qBase}/${id.slice(3)}">Abrir questão</a>
 ${scheduleNote(id)}
 ${recorded?'<p class="note">Resultado salvo. A revisão foi agendada.</p>':`<p class="guide">Depois de resolver a questão no Qconcursos, registre aqui como foi.</p><div class="sheetNav"><button class="btn plain" data-act="qMark" data-id="${id}" data-result="0">Errei</button><button class="btn primary" data-act="qMark" data-id="${id}" data-result="1">Acertei</button></div>`}
 <button class="btn plain wide" data-act="agenda">Ver agenda</button><button class="btn plain wide" data-act="qc">Todos os links</button>
 <details class="forget"><summary>Remover este link</summary><p>O link e o histórico de revisão dele serão removidos.</p><button class="btn plain wide danger" data-act="dropQC" data-id="${id}">Confirmar remoção</button></details>`);
}
const studyActions={
 difficult:()=>{const set=all.filter(id=>state.reviews[id]?.reinforce).sort((a,b)=>state.reviews[a].due-state.reviews[b].due);if(set.length)enterMode('Reforço de dúvidas',set,true);else show('Dúvidas e chutes','<p class="guide">Aqui aparecem os acertos com dúvida, os chutes e as questões difíceis que pedem mais tempo.</p><button class="btn wide plain" data-act="agenda">Voltar à agenda</button>');},
 agenda:showAgenda,fullAgenda:()=>{selectCareer('all');showAgenda();},
 due:b=>dueStart(b.dataset.group),dueOne:b=>dueOne(b.dataset.id),builder:showBuilder,similar,
 sheets:()=>showSheets(),byBoard:b=>showSheets(b.dataset.board),
 paper:b=>showPaper(b.dataset.tag,+b.dataset.num),paperRetry:b=>showPaper(b.dataset.tag,+b.dataset.num,true),
 qc:showQC,openQC:b=>openQC(b.dataset.id),qMark:b=>{const id=b.dataset.id;markExternal(id,state.outside[id],b.dataset.result==='1');openQC(id,true);},
 dropQC:b=>{delete state.outside[b.dataset.id];delete state.reviews[b.dataset.id];save();badges();setSide();showQC();}
};

const handlers={
  ...studyActions,...professor.actions,
  careers:showCareers,switch:b=>selectCareer(b.dataset.career),plan:showPlan,salaries:showSalaries,practice,lesson:b=>lesson(Number(b.dataset.index)),
  level:b=>selectLevel(+b.dataset.level),errors:showErrors,exams:showExams,exam:b=>selectExam(b.dataset.tag),
  origin:showOrigin,sameExam:()=>selectExam(current().exam.tag),readers:showReaders,saveReaders,toggleOptions,
  oneRetry:b=>enterMode('Revisão de erros',[Number(b.dataset.id)],true),
  questionAudio:()=>{preview.stop();player.load(current(),undefined,false);player.replay();},
  pick:b=>choose(+b.dataset.key), confirm:confirmChoice, back:()=>go(ids()[index()-1]), forward,
  topics:showTopics, filter:b=>{const n=Number(b.dataset.topic);if(!n)return exitMode();const t=topics[n-1], set=topicIds(t);enterMode(t,set,set.every(id=>state.answers[id]!==undefined));},
  mark:toggleSaved, map:()=>{page=pageOf();show('Mapa de questões',`<div class="mobileProgress">${progressPanel()}</div><div id="mobileMap">${mapPanel(true)}</div>`);},
  previousPage:()=>{page=Math.max(0,page-1);setSide();},nextPage:()=>{page=Math.min(Math.ceil(ids().length/numPage)-1,page+1);setSide();},
  jump:b=>go(Number(b.dataset.id),false),openItem:b=>exitMode(Number(b.dataset.id)),
  profile:()=>profile.open(),hear:()=>{preview.stop();player.load(current(),answers()[state.id],false);player.replay();},performance:showStats,settings:showSettings,saveSettings,saved:showSaved,result:showResult,close:closeModal,
  home:()=>{if(state.mode)exitMode();else window.scrollTo({top:0,behavior:'instant'});},
  exit:()=>exitMode(),resume:()=>exitMode(all.find(id=>state.answers[id]===undefined)??state.id),
  repeatSaved:()=>enterMode('Questões salvas',savedHere(),true),
  retry:()=>enterMode('Revisão de erros',mistakes(),true),
  retryMode:()=>enterMode('Revisão de erros',(finished()||ids()).filter(id=>grade(id)==='wrong'),true),
  redo:()=>enterMode('Novo treino',finished()||ids(),true),reset,doReset:()=>{
    professor.reset();state={...defaults(),track:state.track,saved:state.saved,prefs:state.prefs};
    Object.keys(drafts).forEach(k=>delete drafts[k]);go(all[0],false);notice('Progresso zerado.');
  }
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(b&&!b.disabled)handlers[b.dataset.act]?.(b);
 if(e.target===modal){
   const r=modal.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
 }
});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||modal.open||e.repeat||e.target.closest('input,textarea,select'))return;
 if(/^[a-eA-E1-5]$/.test(e.key)){
    choose(/[1-5]/.test(e.key)?+e.key-1:abc.indexOf(e.key.toUpperCase()));return;
 }
 if(e.key==='Enter'&&!e.target.closest('button,a')){$('#actions .primary')?.click();e.preventDefault();}
});
document.querySelectorAll('[data-i]').forEach(item=>item.innerHTML=I(item.dataset.i,21));
save();render();
if(!persist)notice('O navegador não permite salvar seu progresso.');
