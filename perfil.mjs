export function firstName(value) {
  const text=String(value||'').trim().normalize('NFC');
  if(!text || text.includes('@')) return '';
  const first=text.split(/\s+/u)[0];
  if(!/^\p{L}[\p{L}\p{M}’'-]{0,39}$/u.test(first))return '';
  return first.toLocaleLowerCase('pt-BR').replace(/(^|[-’'])(\p{L})/gu,(_,sep,c)=>sep+c.toLocaleUpperCase('pt-BR'));
}
export function preference(prefs,accountName) {
  const name=firstName(prefs.nickname)||firstName(accountName);
  const kind=['guerreiro','guerreira'].includes(prefs.callAs)?prefs.callAs:(name?'nome':'guerreiro');
  return {name,kind,term:kind==='nome'?name:kind};
}
export function greeting(prefs,accountName) {
  const {term}=preference(prefs,accountName);
  return {term,phrase:'Boa, '+term+'!'};
}

export function resolveProfile(){
  return {accountName:'',scope:'navegador'};
}
