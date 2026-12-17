import penal,{chapters,exams,sources} from './curso.mjs?v=7';
import sheets from './cadernos.mjs?v=7';
import {expand} from './treinos.mjs?v=5';
import {tracks,forTrack,roteiro,editais} from './carreiras.mjs?v=7';
import {respostas,anterior,externos,via,letra} from './conferencia.mjs?v=7';
import {bizu} from './bizus.mjs?v=7';
const $=id=>document.getElementById(id);
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,label)=>`<a href="${html(url)}" target="_blank" rel="noopener noreferrer">${html(label)} ↗</a>`;
const normalize=s=>s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'').trim();
const questions=expand(penal.questions,chapters);
const idx=Object.keys(tracks).map(k=>[k,forTrack(k,questions,chapters)]);
const pools=Object.fromEntries(idx);
const invalid=q=>letra(q)!==respostas[q.id-1]||!q.why||!q.choices[q.key]||!sources[q.law||'cp']||new Set(q.choices).size!==q.choices.length;
const bad=questions.filter(invalid);
const keys=Object.entries(sheets).flatMap(([k,v])=>v.rows.map(([n,p,a])=>[k,n,p,a]));
const diverge=keys.filter(([k,n,p,a])=>p<1||externos[k]?.[n]!==a);
const valid=questions.length===2639&&respostas.length===2639&&new Set(questions.map(q=>q.id)).size===2639&&new Set(questions.map(q=>q.prompt)).size===2639&&!bad.length&&!diverge.length&&keys.length===597&&new Set(keys.map(([k,n])=>k+'-'+n)).size===597;
$('status').className=valid?'check':'call';
$('status').textContent=valid?'2.639 gabaritos e 597 referências conferem com o registro da auditoria.':'O banco mudou desde a conferência. Verifique as divergências antes de usar os resultados.';
$('programas').innerHTML=Object.entries(roteiro).map(([k,[where,focus,more]])=>{
 const t=tracks[k];
 return `<div class="tile"><b>${html(t.name)} · ${html(t.role)}</b><small>${t.board} · ${html(where)} · ${pools[k].length} questões de treino</small><p>${html(focus)}</p><p><strong>Complemento</strong> · ${html(more)}</p>${link(t.link,'Documento de referência')} ${k==='pr'?link(editais.prOriginal,'Abertura'):''}</div>`;
}).join('');
$('pdfs').innerHTML=Object.entries(sheets).map(([k,v])=>`<details class="tile"><summary>${html(v.org)} · ${v.year} · ${v.board} (${v.rows.length})<small>${html(v.role)}</small></summary>${link(v.pdf,'Prova')} · ${link(v.gabarito,'Gabarito')}<p class="tags">${v.rows.map(([n,p,a])=>`<span style="display:inline-block">${n} · p. ${p} · <b>${a}</b>${externos[k]?.[n]!==a?' ⚠':''}</span>`).join(' &nbsp; ')}</p></details>`).join('');
const add=(id,k,v)=>$(id).add(new Option(v,k));
add('cargo','all','Todos os concursos');
for(const [k,t] of Object.entries(tracks))if(k!=='all')add('cargo',k,t.name);
add('tema','','Todos os assuntos');for(const chapter of chapters)add('tema',chapter,chapter);
add('tipo','','Todas as verificações');for(const v of new Set(questions.map(via)))add('tipo',v,v);
add('tipo','cd','Câmara · 15 referências revisadas');
add('tipo','bad','Divergências com o registro');
const initial=new URLSearchParams(location.search);
if(Object.hasOwn(pools,initial.get('plano')))$('cargo').value=initial.get('plano');
if(initial.has('id'))$('busca').value='ID '+initial.get('id');
const size=20;
let page=0;
function item([q,num]){
 const meta=exams[q.exam?.tag],law=sources[q.law||'cp'],a=q.choices.length===2?q.choices[q.key]:letra(q);
 const source=meta?`${meta.org} · ${meta.board} ${meta.year} · ${meta.book}`:(q.kind||'Autoral');
 const keyUrl=q.exam?.tag==='cl'&&q.exam.number>60?meta.gabarito.replace('#page=11','#page=12'):meta?.gabarito;
 return `<details class="box item"><summary><b>${invalid(q)?'Conferir · ':''}Gabarito · ${a}</b> Nº ${num} · ID ${q.id} · ${html(q.topic)}<small>${via(q)} · ${html(source)}</small></summary>
 <p class="prompt">${html(q.prompt)}</p>
 ${q.choices.length>2?q.choices.map((v,i)=>`<p class="${q.key===i?'check':''}">${'ABCDE'[i]} · ${html(v)}</p>`).join(''):''}
 <p><strong>Comentário</strong> · ${html(q.why)}</p><p class="reportBox">${html(bizu(q,chapters))}</p>
 <div class="tags">${link(law[1],law[0]+' · '+q.cite)} ${q.extraLaw?link(sources[q.extraLaw][1],q.extraArt):''}</div>
 ${meta?`<p>${link(meta.pdf+'#page='+q.exam.page,'Caderno · questão '+q.exam.number)} · ${link(keyUrl,q.exam.tag==='cl'?'Justificativa da FCC':'Gabarito da banca')}</p>`:''}
 ${anterior[q.id]?`<p class="call">A referência mudou de ${anterior[q.id]} no caderno 03 para ${q.exam.number} no caderno 01.</p>`:''}
 ${q.id===112?'<p>Enunciado reescrito como caso prático. O gabarito foi mantido.</p>':''}
 </details>`;
}
function render(){
 const query=normalize($('busca').value),mode=$('tipo').value,topic=$('tema').value;
 const id=query.match(/^id\s*#?\s*(\d+)$/),num=query.match(/^#?(\d+)$/);
 const list=pools[$('cargo').value].map((q,i)=>[q,i+1]).filter(([q,n])=>
 (!topic||topic===q.topic)&&(!mode||(mode==='cd'?q.exam?.tag==='cd':mode==='bad'?invalid(q):via(q)===mode))&&
 (!query||(id?q.id===+id[1]:num?n===+num[1]:normalize([q.topic,q.prompt,q.cite,q.why,q.kind,...q.choices].join(' ')).includes(query))));
 const last=Math.max(0,Math.ceil(list.length/size)-1);
 page=Math.max(0,Math.min(page,last));
 $('consulta').innerHTML=`<strong>${list.length.toLocaleString('pt-BR')} ${list.length===1?'resultado':'resultados'}</strong>`+list.slice(page*size,page*size+size).map(item).join('');
 $('num').textContent=list.length?'Página '+(page+1)+' de '+(last+1):'';
 $('prev').disabled=page===0;$('next').disabled=page>=last;
}
for(const key of ['busca','cargo','tema','tipo'])$(key).oninput=()=>{page=0;render();};
for(const [btn,delta] of [['prev',-1],['next',1]])$(btn).onclick=()=>{page+=delta;render();$('consulta').scrollIntoView();};
render();
