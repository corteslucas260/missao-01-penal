import secondsByTrack from './audio/tempos.mjs?v=5';
import segments from './audio/trechos.mjs?v=5';
import { icon } from './icons.mjs?v=2';

const synth = globalThis.speechSynthesis;
const speeds = [1, 1.1, 1.25, 1.5, 1.75, 2, .75, .9];
const portrait = new URL('./cabo-l-silva.svg',import.meta.url).href;
const format = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export const labelRate = n => n.toLocaleString('pt-BR',{minimumFractionDigits:n===1 || n===2 ? 1:0})+'×';
export function voices() {
  if (!synth) return [];
  return synth.getVoices().filter(v=>/^pt([-_]|$)/i.test(v.lang))
    .sort((a,b)=>Number(/br/i.test(b.lang))-Number(/br/i.test(a.lang)));
}
function waveform() {
  const heights=Array.from({length:100},(_,i)=>{
    const h=Math.floor(4+(.5+.5*Math.sin(i*12.9898+14*Math.sin(i*23.3)))*(12+20*Math.pow(Math.sin(.167*i),2)));
    return '<i style="height:'+h+'px"></i>';
  }).join('');
  return '<div class="signal">'+heights+'</div><div class="signal fill">'+heights+'</div>';
}
import { greeting } from './perfil.mjs';
const reader=prefs=>prefs.voice==='faber'?'faber':'cadu';
export const readerName=prefs=>reader(prefs)==='cadu'?'Cadu':'Faber';
function clip(key,prefs={}){
  const v=reader(prefs);
  return {file:v+'/'+key,length:secondsByTrack[v][key]};
}
export function intro(prefs,accountName,good=true){
  if(!good)return clip('revisar',prefs);
  const g=greeting(prefs,accountName);
  const backup=clip('acerto',prefs),voice=voices().find(v=>v.localService&&/^pt[-_]BR$/i.test(v.lang));
  if(!voice||!globalThis.SpeechSynthesisUtterance)return backup;
  const text=g.phrase+' É isso aí!';
  return {text,voice,backup,length:2.1};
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
function localRow(value,prefs){
 const text=normalize(value);
 const available=voices();
 const voice=available.find(v=>v.voiceURI===prefs.deviceVoice)||
  available.find(v=>/br/i.test(v.lang)&&/(antonio|antônio|francisca-male|daniel|felipe|ricardo|br[aá]ulio|thiago|fabio|fábio|henrique|duarte|\bmale\b)/i.test(v.name))||
  available.find(v=>/br/i.test(v.lang));
 return {text,voice,ai:prefs.voiceMode==='device'?null:reader(prefs),length:Math.max(1.4,text.length/13)};
}
function localQueue(q,choice,prefs,name){
 const binary=q.choices.length===2;
 if(choice!==undefined){
   const correct=binary?'O item está '+q.choices[q.key].toLowerCase()+'. ':'A alternativa correta é a letra '+'ABCDE'[q.key]+'. ';
   const queue=[localRow(correct+q.why,prefs)];
   if(prefs.calls!==false)queue.unshift(intro(prefs,name,choice===q.key));
   return queue;
 }
 const queue=[localRow((binary?'Julgue o item. ':'')+q.prompt,prefs)];
 if(prefs.options){
  q.choices.forEach((txt,i)=>{
   const row=localRow(binary?(i===0?'Certo,':'ou errado?'):'Alternativa '+'ABCDE'[i]+'. '+txt,prefs);
   row.marks=[];row.marks[i]=0;queue.push(row);
  });
 }
 return queue;
}

export function buildQueue(q,choice,prefs,name) {
  if(q.generated)return localQueue(q,choice,prefs,name);
  const cut=suffix=>clip(q.id+suffix,prefs);
  if(choice!==undefined) {
    const list=[cut('c')];
    if(prefs.calls!==false)list.unshift(intro(prefs,name,choice===q.key));
    return list;
  }
  const list=[cut('q')];
  if(prefs.options)list.push({...cut('a'),marks:secondsByTrack[reader(prefs)][q.id+'m']});
  return list;
}
let worker,using,serial=0;
const requests=new Map(),recent=new Map();
function stopWorker(){
 worker?.terminate();worker=null;
 for(const job of requests.values())job.reject(new Error('Leitor reiniciado'));
 requests.clear();
}
function narrate(row){
 const key=row.ai+':'+row.text;
 if(recent.has(key))return Promise.resolve(recent.get(key));
 if(using!==row.ai)stopWorker();
 using=row.ai;
 if(!worker){
  worker=new Worker(new URL('./leitor/narrar.js?v=5',import.meta.url));
  worker.onmessage=({data})=>{
   const item=requests.get(data.id);if(!item)return;
   requests.delete(data.id);
   if(data.error){console.warn('Leitura local',data.error);item.reject(new Error(data.error));return;}
   const url=URL.createObjectURL(new Blob([data.data],{type:'audio/wav'}));
   recent.set(item.key,url);
   if(recent.size>20){const k=recent.keys().next().value;URL.revokeObjectURL(recent.get(k));recent.delete(k);}
   item.resolve(url);
  };
  worker.onerror=stopWorker;
 }
 const id=++serial;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{if(requests.has(id))stopWorker();},95000);
  requests.set(id,{key,resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
  worker.postMessage({id,name:row.ai,text:row.text});
 });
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
    for(const row of queue)if(row.file&&row.url){URL.revokeObjectURL(row.url);delete row.url;}
  }
  const audio=new Audio();
  audio.preload='none';
  let queue=[],speed=1,total=0,offset=0,base=0,epoch=0,interval,guard,utterance;
  let pending=false,running=false,done=false,reading=false,started=0,limit=0;
  function pos(){
    if(!running)return offset;
    if(pending)return base;
    const elapsed=reading?Math.max(0,(performance.now()-started)*speed/1000):audio.currentTime;
    return Math.min(base+elapsed,limit,total);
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
    pending=false;busy(false);running=false;epoch++;clearInterval(interval);clearTimeout(guard);
    audio.onended=audio.onloadedmetadata=audio.onerror=null;
    audio.pause();
    if(utterance){
      utterance.onend=utterance.onerror=utterance.onstart=null;
      synth?.cancel();utterance=null;
    }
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
      clearTimeout(guard);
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
        Promise.resolve().then(()=>narrate(row)).then(url=>{
          if(id!==epoch)return;
          pending=false;busy(false);row.url=url;next();
        }).catch(()=>{
          if(id!==epoch)return;
          pending=false;busy(false);row.ai=null;next();
        });
        return;
      }
      reading=!!row.text&&!row.url;
      if(!reading) {
        audio.onended=advance;
        audio.onerror=fail;
        audio.onloadedmetadata=()=>{
          if(row.url&&id===epoch&&Number.isFinite(audio.duration)){
            total+=audio.duration-row.length;row.length=audio.duration;limit=base+row.length;
            const ahead=queue[i+1];
            if(ahead?.ai&&!ahead.url)Promise.resolve().then(()=>narrate(ahead)).then(url=>{if(id===epoch)ahead.url=url;}).catch(()=>{});
          }
          if(id===epoch&&skip>0)audio.currentTime=Math.min(skip,Math.max(0,audio.duration-.04));
        };
        audio.src=row.url||new URL('./audio/'+row.file+'.mp3',import.meta.url).href;
        audio.playbackRate=speed;
        audio.play().catch(fail);
      } else {
        const parts=row.text.split(/\s+/);
        let start=Math.floor(parts.length*skip/row.length);
        const fallback=()=>{
          if(id!==epoch)return;
          if(!row.backup)return fail();
          queue[i]=row.backup;
          total=queue.reduce((v,e)=>v+e.length,0);
          play(base);
        };
        function part(){
          if(id!==epoch)return;
          if(start>=parts.length){utterance=null;advance();return;}
          let to=start;
          while(to<parts.length && to-start<24){
            if(/[.?!]$/.test(parts[to++])&&to-start>3)break;
          }
          if(!synth||!globalThis.SpeechSynthesisUtterance)return fallback();
          const u=utterance=new SpeechSynthesisUtterance(parts.slice(start,to).join(' '));
          u.lang=row.voice?.lang||'pt-BR';if(row.voice)u.voice=row.voice;u.rate=speed*.96;u.pitch=.97;
          started=performance.now()-1000*row.length*start/parts.length/speed;
          u.onstart=()=>{clearTimeout(guard);started=performance.now()-1000*row.length*start/parts.length/speed;};
          u.onend=()=>{if(id===epoch){clearTimeout(guard);start=to;part();}};
          u.onerror=fallback;
          guard=setTimeout(fallback,4000);
          try{synth.speak(u);}catch{fallback();}
        }
        part();
      }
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
      if(reading&&running){const resume=pos();speed=value;play(resume);}
      else{speed=value;audio.playbackRate=speed;paint();}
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
    hint.textContent=el.dataset.local==='1'?'Leitura indisponível. Verifique se o aparelho tem uma voz em português instalada ou selecione outra em Trocar voz.':'Não foi possível carregar o áudio. Confira a conexão e toque em reproduzir para tentar de novo.';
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
    const speaker=q.generated&&prefs.voiceMode==='device'?'Aparelho':readerName(prefs);
    el.dataset.local=q.generated?'1':'0';
    const duration=main.set(buildQueue(q,choice,prefs,accountName),rate);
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
      <button data-act="readers" aria-label="Trocar voz. Leitor atual, ${speaker}">${icon('Headphones',17)}${speaker} · Trocar voz</button>
      ${graded?'<button data-act="questionAudio">'+icon('BookOpen',16)+'Ouvir questão</button>':`<button data-act="toggleOptions" aria-pressed="${!!prefs.options}"><i class="optSwitch"></i>Ler alternativas</button>`}
    </div>
    ${q.generated&&prefs.voiceMode!=='device'&&!worker?'<p class="voiceSize">Primeiro uso desta voz · cerca de 48 MB. Para economizar dados, escolha a voz do aparelho.</p>':''}
    <p class="loadingAudio" role="status" hidden>Preparando a leitura… O primeiro uso da voz pode demorar um pouco.</p>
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
  },()=>notify('Não foi possível reproduzir esta prévia. Tente novamente.'));
  function stop(){preview.pause();btn=null;}
  function start(b,prefs,accountName,kind){
    const endOnly=btn===b&&preview.playing;
    stop();
    if(endOnly)return;
    btn=b;
    const row=kind==='device'?localRow('Julgue o item. A lei penal mais benéfica pode retroagir, mesmo após o trânsito em julgado. Certo, ou errado?',{...prefs,voiceMode:'device'}):['faber','cadu'].includes(kind)?clip('amostra',{voice:kind}):intro(prefs,accountName,kind==='acerto');
    preview.set([row]);preview.play(0);
  }
  window.addEventListener('pagehide',stop);
  return {start,stop};
}
