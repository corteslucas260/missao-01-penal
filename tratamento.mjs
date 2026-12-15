import { icon as I } from './icons.mjs?v=2';
import { firstName, preference, greeting } from './perfil.mjs';
import { makePreview, voices } from './voice.mjs?v=5';

export function profileEditor({accountName,preferences,show,close,commit}){
 const $=s=>document.querySelector(s);
 const preview=makePreview(msg=>{if($('#voiceNotice'))$('#voiceNotice').textContent=msg;});
 function paintBadge(){
   const f=preference(preferences,accountName);
   const badge=$('#profileBtn');
   if(f.name)badge.textContent=f.name[0];else badge.innerHTML=I('UserRound',19);
   badge.title='Meu perfil e voz';
   badge.setAttribute('aria-label','Meu perfil e voz');
 }
 function draft(){
   const callAs=$('input[name=callAs]:checked').value;
   const nickname=firstName($('#nick').value);
   return {callAs,nickname,voice:preferences.voice};
 }
 function values(){
   preview.stop();
   const d=draft();
   const useName=d.callAs==='nome';
   const valid=!useName||!!d.nickname;
   $('#nicknameBox').hidden=!useName;
   $('#nick').setAttribute('aria-invalid',useName&&!valid&&$('#nick').value.length>0?'true':'false');
   const g=greeting(d,accountName);
   $('#demoGood').textContent=valid?g.phrase:'Digite seu nome';
   $('[data-demo="acerto"]').disabled=!valid;
   $('#profileSave').disabled=!valid;
   $('#voiceNotice').textContent=(!valid&&$('#nick').value.length>0)?'Use apenas letras, hífen ou apóstrofo no seu nome.':'';
   $('#voiceDesc').textContent=!valid?'Digite seu primeiro nome para ouvir a saudação.':
   voices().some(v=>v.localService&&/^pt[-_]BR$/i.test(v.lang))?'A voz local do aparelho lê a saudação escolhida.':'Seu nome aparece na tela. A voz do leitor faz uma saudação geral.';

 }
 const demo=(key,caption,text,domId='')=>`<button type="button" class="demo" data-demo="${key}" aria-pressed="false">
   <span class="sound">${I('Play',16,true)}</span>
   <span><span class="demoType">${caption}</span><strong id="${domId||'demo-'+key}">${text}</strong></span>
   <span class="bars">${I('AudioLines',21)}</span></button>`;
 function open(){
   const f=preference(preferences,accountName);
   show('Meu perfil e voz',`
     <div class="voiceCover"><img src="./cabo-l-silva.svg" alt=""><div><b>Cabo L Silva</b><span>Instrutor de Direito Penal</span></div></div>
     <p class="note">Seu perfil e progresso ficam neste navegador. Use um primeiro nome ou escolha uma chamada abaixo.</p>
     <fieldset class="treat"><legend>Como devo te chamar?</legend><div class="switcher">
      ${[['nome','Pelo nome'],['guerreiro','Guerreiro'],['guerreira','Guerreira']].map(([id,label])=>`<label><input type="radio" name="callAs" value="${id}" ${id===f.kind?'checked':''}><span>${label}</span></label>`).join('')}
     </div></fieldset>
     <div id="nicknameBox"><label for="nick">Primeiro nome</label>
     <div class="editName"><input id="nick" maxlength="40" autocomplete="given-name" placeholder="Ex. Lucas" autocapitalize="words" spellcheck="false">${I('Pencil',17)}</div>
     </div>
     <h3 class="listenTo">Chamadas do Cabo L Silva</h3>
     <div class="soundDemos">
      ${demo('acerto','Acerto','Boa!','demoGood')}
      ${demo('erro','Erro','Vamos conferir a resposta juntos.')}

     </div>
     <p class="note" id="voiceDesc"></p>
     <p role="status" id="voiceNotice"></p>
     <button type="button" class="primary btn wide" id="profileSave">${I('Check',20)}Salvar perfil</button>`);
   $('#nick').value=f.name;
   document.querySelectorAll('input[name="callAs"]').forEach(el=>el.onchange=()=>{
     values();
     if(el.value==='nome'&&!$('#nick').value)$('#nick').focus();
   });
   $('#nick').oninput=values;
   values();
   document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>{
     $('#voiceNotice').textContent='';
     preview.start(b,draft(),accountName,b.dataset.demo);
   });
   $('#profileSave').onclick=()=>{
      const d=draft();
      preferences.callAs=d.callAs;
      preferences.nickname=d.nickname===accountName?'':d.nickname;
      close();paintBadge();commit();
   };
 }
 return {open,paintBadge,stop:preview.stop};
}
