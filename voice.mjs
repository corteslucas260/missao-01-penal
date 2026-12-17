import fonemas from './dicas-cadu.mjs?v=7';
import secondsByTrack from './audio/tempos.mjs?v=6';
import segments from './audio/trechos.mjs?v=6';
import { icon } from './icons.mjs?v=2';

import { greeting } from './perfil.mjs';
import { greetingPhones } from './leitor/saudacao.mjs?v=6';

export const readerName='Cadu';
export function useCadu(prefs){
  prefs.voice='cadu';
  delete prefs.voiceMode;
  delete prefs.deviceVoice;
}
const speeds = [1, 1.1, 1.25, 1.5, 1.75, 2, .75, .9];
const portrait = new URL('./cabo-l-silva.svg',import.meta.url).href;
const format = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export const labelRate = n => n.toLocaleString('pt-BR',{minimumFractionDigits:n===1 || n===2 ? 1:0})+'×';
function waveform() {
  const heights=Array.from({length:100},(_,i)=>{
    const h=Math.floor(4+(.5+.5*Math.sin(i*12.9898+14*Math.sin(i*23.3)))*(12+20*Math.pow(Math.sin(.167*i),2)));
    return '<i style="height:'+h+'px"></i>';
  }).join('');
  return '<div class="signal">'+heights+'</div><div class="signal fill">'+heights+'</div>';
}
function clip(key){
  return {file:'cadu/'+key,length:secondsByTrack.cadu[key]};
}
export function intro(prefs,accountName,good=true){
  if(!good)return clip('revisar');
  const g=greeting(prefs,accountName);
  const phones=greetingPhones(g.term);
  const backup=clip('acerto');
  if(!phones)return backup;
  return {text:g.phrase+' É isso aí!',phones,ai:'cadu',backup,length:2.6};
}
const normalize=text=>text
  .replace(/Lei 9\.099\/1995/g,'Lei nove mil e noventa e nove de mil novecentos e noventa e cinco')
  .replace(/\barts?\.\s*(\d+)-([A-Z])\b/gi,'artigo $1, letra $2')
  .replace(/\bart\.\s*/gi,'artigo ').replace(/\barts\.\s*/gi,'artigos ')
  .replace(/§\s*/g,'parágrafo ').replace(/(\d+)º/g,'$1º')
  .replace(/(^|[\n ])II\. /g,'$1Item dois. ').replace(/(^|[\n ])I\. /g,'$1Item um. ')
  .replace(/1\/2\b/g,'metade').replace(/1\/3\b/g,'um terço').replace(/2\/3\b/g,'dois terços')
  .replace(/1\/4\b/g,'um quarto').replace(/1\/5\b/g,'um quinto').replace(/1\/6\b/g,'um sexto')
  .replace(/R\$ ([\d.]+)/g,(_,value)=>value.replaceAll('.','')+' reais');
function localRow(value){
 const text=normalize(value);
 return {text,ai:'cadu',length:Math.max(1.4,text.length/13)};
}
function localQueue(q,choice,prefs,name){
 const binary=q.choices.length===2;
 if(choice!==undefined){
   const correct=binary?'O item está '+q.choices[q.key].toLowerCase()+'. ':'A alternativa correta é a letra '+'ABCDE'[q.key]+'. ';
   const queue=[localRow(correct+q.why)];
   if(prefs.calls!==false)queue.unshift(intro(prefs,name,choice===q.key));
   return queue;
 }
 const queue=[localRow((binary?'Julgue o item. ':'')+q.prompt)];
 if(prefs.options){
  q.choices.forEach((txt,i)=>{
   const row=localRow(binary?(i===0?'Certo,':'ou errado?'):'Alternativa '+'ABCDE'[i]+'. '+txt);
   row.marks=[];row.marks[i]=0;queue.push(row);
  });
 }
 return queue;
}

export function buildQueue(q,choice,prefs,name) {
  if(q.generated)return localQueue(q,choice,prefs,name);
  const cut=suffix=>clip(q.id+suffix);
  if(choice!==undefined) {
    const list=[cut('c')];
    if(prefs.calls!==false)list.unshift(intro(prefs,name,choice===q.key));
    return list;
  }
  const text='Julgue o item. '+q.prompt;
  const list=[q.id===112?{ai:'cadu',text,phones:fonemas[text].map(v=>Array.from(atob(v),c=>c.charCodeAt(0))),length:text.length/13}:cut('q')];
  if(prefs.options)list.push({...cut('a'),marks:secondsByTrack.cadu[q.id+'m']});
  return list;
}
let worker,serial=0;
const requests=new Map(),recent=new Map(),inFlight=new Map();
function stopWorker(){
 worker?.terminate();worker=null;
 for(const job of requests.values())job.reject(new Error('Leitor reiniciado'));
 requests.clear();
}
function narrate(row){
 const key=row.text;
 if(recent.has(key))return Promise.resolve(recent.get(key));
 if(inFlight.has(key))return inFlight.get(key);
 if(!worker){
  worker=new Worker(new URL('./leitor/narrar.js?v=6',import.meta.url));
  worker.onmessage=({data})=>{
   const item=requests.get(data.id);if(!item)return;
   requests.delete(data.id);
   if(data.error){item.reject(new Error(data.error));return;}
   const blob=new Blob([data.data],{type:'audio/wav'});
   recent.set(item.key,blob);
   if(recent.size>20)recent.delete(recent.keys().next().value);
   item.resolve(blob);
  };
  worker.onerror=stopWorker;
 }
 const id=++serial;
 const job=new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{if(requests.has(id))stopWorker();},95000);
  requests.set(id,{key,resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
  // O nome é convertido em fonemas na página. Nada é enviado a um serviço de voz.
  worker.postMessage(row.phones?{id,phones:row.phones}:{id,text:row.text});
 }).finally(()=>inFlight.delete(key));
 inFlight.set(key,job);
 return job;
}

// O servidor pode atender ao intervalo solicitado (206) ou entregar o bloco inteiro (200).
async function segmentURL(key,signal){
 const [path,offset,size]=segments[key];
 const res=await fetch(new URL('./audio/'+path,import.meta.url),{
   headers:{Range:'bytes='+offset+'-'+(offset+size-1)},signal
 });
 if(!res.ok)throw new Error('Áudio indisponível');
 const payload=await res.arrayBuffer();
 const data=res.status===206?payload:payload.slice(offset,offset+size);
 if(data.byteLength!==size)throw new Error('Faixa incompleta');
 return URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));
}
function transport(update,failed,busy=()=>{}){
  let segmentRequest;
  function releaseSegments(){
    segmentRequest?.abort();segmentRequest=null;
    for(const row of queue)if(row.url){URL.revokeObjectURL(row.url);delete row.url;}
  }
  const audio=new Audio();
  audio.preload='none';
  let queue=[],speed=1,total=0,offset=0,base=0,epoch=0,interval;
  let pending=false,running=false,done=false,limit=0;
  function pos(){
    if(!running)return offset;
    if(pending)return base;
    return Math.min(base+audio.currentTime,limit,total);
  }
  function paint(){
    const time=pos();
    let elapsed=time, heard=-1;
    if(running)for(const track of queue){
       if(elapsed<track.length){
         if(track.marks)track.marks.forEach((at,i)=>{if(elapsed>=at)heard=i;});
         break;
       }
       elapsed-=track.length;
    }
    update({running,done,time,total,speed,heard});
  }
  function stop(reset=false){
    if(running)offset=pos();
    segmentRequest?.abort();segmentRequest=null;
    pending=false;busy(false);running=false;epoch++;clearInterval(interval);
    audio.onended=audio.onloadedmetadata=audio.onerror=null;
    audio.pause();
    if(reset){offset=0;done=false;}
  }
  function play(position=offset){
    stop();
    if(!queue.length)return;
    const id=epoch;
    let skip=position>=total-.005?0:Math.max(0,position),i=0;
    base=0;
    while(i<queue.length-1 && skip>=queue[i].length){
      base+=queue[i].length;skip-=queue[i].length;i++;
    }
    running=true;done=false;
    function fail(){
      if(id!==epoch)return;
      stop(true);paint();failed();
    }
    function next(){
      if(id!==epoch)return;
      if(i>=queue.length){
        stop();done=true;offset=total;paint();return;
      }
      const row=queue[i];
      limit=base+row.length;
      const advance=()=>{if(id!==epoch)return;base=limit;i++;skip=0;next();};
      if(row.file&&segments[row.file]&&!row.url){
        pending=true;paint();
        segmentRequest=new AbortController();
        segmentURL(row.file,segmentRequest.signal).then(url=>{
          if(id!==epoch){URL.revokeObjectURL(url);return;}
          pending=false;segmentRequest=null;row.url=url;next();
        }).catch(()=>{if(id===epoch)fail();});
        return;
      }
      if(row.ai&&!row.url){
        pending=true;busy(true);paint();
        Promise.resolve().then(()=>narrate(row)).then(blob=>{
          if(id!==epoch)return;
          pending=false;busy(false);row.url=URL.createObjectURL(blob);next();
        }).catch(()=>{
          if(id!==epoch)return;
          pending=false;busy(false);
          // Se a chamada personalizada falhar, a chamada gravada também é do Cadu.
          if(!row.backup)return fail();
          total+=row.backup.length-row.length;
          queue[i]=row.backup;next();
        });
        return;
      }
      if(!row.url&&!row.file)return fail();
      audio.onended=advance;
      audio.onerror=fail;
      audio.onloadedmetadata=()=>{
        if(id!==epoch)return;
        if(Number.isFinite(audio.duration)){
          total+=audio.duration-row.length;row.length=audio.duration;limit=base+row.length;
          if(skip>0)audio.currentTime=Math.min(skip,Math.max(0,audio.duration-.04));
        }
        const ahead=queue[i+1];
        if(ahead?.ai&&!ahead.url)Promise.resolve().then(()=>narrate(ahead)).catch(()=>{});
      };
      audio.src=row.url||new URL('./audio/'+row.file+'.mp3',import.meta.url).href;
      audio.playbackRate=speed;
      audio.play().catch(fail);
      paint();
    }
    interval=setInterval(paint,130);next();
  }
  return {
    set(tracks,rate=1){
      stop(true);releaseSegments();queue=tracks;speed=rate;
      total=tracks.reduce((n,t)=>n+t.length,0);
      return total;
    },
    play,paint,
    pause(){stop();paint();},
    end(){stop(true);},
    get playing(){return running;},
    seek(value){stop();offset=Number(value);done=false;paint();},
    rate(value){
      speed=value;audio.playbackRate=speed;paint();
    }
  };
}
export function makePlayer(el,prefs,save,accountName) {
  let active=false,rate=prefs.rate||1,rootText='';
  const main=transport(({running,done,time,total,speed,heard})=>{
    document.querySelectorAll('#answers .option').forEach((row,i)=>row.classList.toggle('reading',heard===i));
    const play=el.querySelector('.play');if(!play)return;
    const label=running?'Pausar':done?'Ouvir novamente':'Ouvir '+rootText;
    if(play.title!==label){
      play.innerHTML=icon(running?'Pause':'Play',20,true);
      play.setAttribute('aria-label',label);play.title=label;
    }
    el.classList.toggle('live',running);
    el.querySelector('.speed').textContent=labelRate(speed);
    el.style.setProperty('--heard',(time/total*100)+'%');
    const range=el.querySelector('input');
    range.max=total;range.value=time;
    const now=done?Math.round(total/speed):Math.floor(time/speed);
    const duration=format(Math.round(total/speed));
    range.setAttribute('aria-valuetext',format(now)+' de '+duration);
    el.querySelector('.times').textContent=format(now)+' / '+duration;
  },()=>{
    active=false;
    const hint=el.querySelector('.voiceHelp');
    hint.textContent='Não foi possível reproduzir a voz do Cadu. Verifique a conexão e toque em reproduzir para tentar de novo.';
    hint.hidden=false;
  },pending=>{
    const box=el.querySelector('.loadingAudio');
    if(box)box.hidden=!pending;
    if(pending&&el.querySelector('.voiceSize'))el.querySelector('.voiceSize').hidden=true;
  });
  function play(from){
    el.querySelector('.voiceHelp').hidden=true;active=true;main.play(from);
  }
  function load(q,choice,autoplay=false){
    const graded=choice!==undefined,right=choice===q.key;
    const tracks=buildQueue(q,choice,prefs,accountName);
    const duration=main.set(tracks,rate);
    rootText=graded?'a correção':'o enunciado';
    el.innerHTML=`<section class="player${graded&&!right?' wrong':''}" aria-label="Narração da questão">
      <img class="instrutor" src="${portrait}" alt="">
      <div class="deck"><div class="audioTop"><div class="presenter"><button class="voiceProfile" data-act="profile" aria-label="Perfil e voz do Cabo L Silva">Cabo L Silva</button><span>${graded?'Correção':(prefs.options?'Questão':'Enunciado')}</span></div><span class="times" title="Tempo estimado"></span></div>
      <div class="transport"><button class="play" type="button"></button>
       <div class="wave">${waveform()}<input type="range" min="0" step="0.05" value="0" max="${duration}" aria-label="Posição da narração"></div>
       <button class="speed" title="Mudar velocidade" aria-label="Alterar velocidade da narração"></button>
       <button class="replay" aria-label="Ouvir desde o início" title="Ouvir desde o início">${icon('RotateCcw',20)}</button>
      </div></div>
    </section>
    <div class="readerline">
      <button data-act="readers" aria-label="Configurar narração do Cadu">${icon('Headphones',17)}Voz do Cadu ${icon('ChevronRight',14)}</button>
      ${graded?'<button data-act="questionAudio">'+icon('BookOpen',16)+'Ouvir questão</button>':`<button data-act="toggleOptions" aria-pressed="${!!prefs.options}"><i class="optSwitch"></i>Ler alternativas</button>`}
    </div>
    ${tracks.some(t=>t.ai)&&!worker?'<p class="voiceSize">A primeira leitura com o Cadu pode baixar até 48 MB.</p>':''}
    <p class="loadingAudio" role="status" hidden>Preparando a voz do Cadu… A primeira leitura pode demorar um pouco.</p>
    <p class="voiceHelp" role="status" hidden></p>`;

    el.querySelector('.play').onclick=()=>main.playing?main.pause():play();
    el.querySelector('.replay').onclick=()=>play(0);
    el.querySelector('.speed').onclick=()=>{
      rate=speeds[(speeds.indexOf(rate)+1)%speeds.length];prefs.rate=rate;save();main.rate(rate);
    };
    const slider=el.querySelector('input');let resume=false;
    slider.oninput=()=>{if(main.playing)resume=true;main.seek(slider.value);};
    slider.onchange=()=>{if(resume){resume=false;play();}};
    main.paint();
    if(autoplay&&active&&prefs.auto)play(0);
  }
  window.addEventListener('pagehide',()=>main.pause());
  return {load,pause:()=>main.pause(),replay:()=>play(0),get playing(){return main.playing;}};
}
export function makePreview(notify){
  let btn=null;
  const preview=transport(({running})=>{
    if(!btn)return;
    if(running!==btn.classList.contains('playing')){
      btn.classList.toggle('playing',running);
      btn.querySelector('.sound').innerHTML=icon(running?'Square':'Play',16,true);
      btn.setAttribute('aria-pressed',String(running));
    }
  },()=>notify('Não foi possível reproduzir a voz do Cadu. Tente novamente.'),pending=>{
    if(!btn)return;
    btn.setAttribute('aria-busy',String(pending));
    const label=btn.querySelector('.demoType');
    if(label){
      label.dataset.caption??=label.textContent;
      label.textContent=pending?'Preparando a voz do Cadu…':label.dataset.caption;
    }
  });
  function stop(){preview.pause();btn=null;}
  function start(b,prefs,accountName,kind){
    const endOnly=btn===b&&preview.playing;
    stop();
    if(endOnly)return;
    btn=b;
    const row=kind==='amostra'?clip('amostra'):intro(prefs,accountName,kind==='acerto');
    preview.set([row]);preview.play(0);
  }
  function playRows(b,rows,rate=1){
    const ending=btn===b&&preview.playing;
    stop();
    if(ending)return;
    btn=b;preview.set(rows,rate);preview.play(0);
  }
  window.addEventListener('pagehide',stop);
  return {start,stop,playRows};
}
