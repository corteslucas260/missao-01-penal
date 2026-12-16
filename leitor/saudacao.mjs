// Pronúncias brasileiras em IPA, sem gravações. As saudações são geradas só no navegador.
// As entradas frequentes seguem a pronúncia pt-BR do eSpeak NG usada no banco.
const lexicon = new Map([
  ["adriana","ˌadɾiʲˈɐ̃nɐ"],["adriano","ˌadɾiʲˈɐ̃nʊ"],["afonso","ˌafˈõnsʊ"],["alan","ˈalɐ̃m"],
  ["alberto","ˌaʊbˈɛɾtʊ"],["alessandra","ˌalesˈɐ̃ndɾɐ"],["alessandro","ˌalesˈɐ̃ndɾʊ"],["alex","ˈalɛks"],
  ["alexandra","ˌaleʃˈɐ̃ndɾɐ"],["alexandre","ˌaleʃˈɐ̃ndɾɪ"],["alice","ˌalˈisɪ"],["alisson","ˈalisõm"],
  ["amanda","ˌɐmˈɐ̃ndɐ"],["ana","ˈɐ̃nɐ"],["anderson","ˈɐ̃ndeɾsõm"],["andre","ɐ̃ndɾˈɛ"],
  ["andrea","ˌɐ̃ndɾˈɛɐ"],["andreia","ˌɐ̃ndɾˈɛɪɐ"],["angela","ˈɐ̃nʒelɐ"],["antonio","ˌɐ̃ntˈonjʊ"],
  ["arthur","aɾtˈuɾ"],["artur","aɾtˈuɾ"],["augusto","ˌaʊɡˈustʊ"],["beatriz","bˌeatɾˈis"],
  ["bianca","bˌiʲˈɐ̃ŋkɐ"],["bruna","bɾˈunɐ"],["bruno","bɾˈunʊ"],["caio","kˈaɪʲʊ"],
  ["camila","kˌɐmˈilɐ"],["carla","kˈaɾlɐ"],["carlos","kˈaɾlʊs"],["carolina","kˌaɾolˈinɐ"],
  ["catarina","kˌataɾˈinɐ"],["caua","kaʊˈɐ̃"],["cesar","sˈɛzaɾ"],["chico","ʃˈikʊ"],
  ["clara","klˈaɾɐ"],["claudia","klˈaʊdʒiʲɐ"],["claudio","klˈaʊdʒiʲʊ"],["cristiane","kɾˌistʃiʲˈɐ̃nɪ"],
  ["cristiano","kɾˌistʃiʲˈɐ̃nʊ"],["cristina","kɾˌistʃˈinɐ"],["daniel","dˌɐniʲˈɛʊ"],["daniela","dˌɐniʲˈɛlɐ"],
  ["daniele","dˌɐniʲˈɛlɪ"],["danilo","dˌɐnˈilʊ"],["davi","davˈi"],["david","davˈidʒ"],
  ["debora","dˈɛboɾɐ"],["diego","dʒˌiʲˈeɡʊ"],["diogo","dʒˌiʲˈoɡʊ"],["douglas","dˈoʊɡlɐs"],
  ["eduarda","ˌeduˈaɾdɐ"],["eduardo","ˌeduˈaɾdʊ"],["elias","ˌelˈiʲɐs"],["elisa","ˌelˈizɐ"],
  ["emanuel","ˌemɐnuˈɛʊ"],["emanuela","ˌemɐnuˈɛlɐ"],["enzo","ˈẽnzʊ"],["erica","ˈɛɾikɐ"],
  ["erika","ˈɛɾikɐ"],["everton","ˈɛveɾtõm"],["fabiana","fabˌɪʲiʲˈɐ̃nɐ"],["fabiano","fabˌɪʲiʲˈɐ̃nʊ"],
  ["fabio","fˈabjʊ"],["felipe","fˌelˈipɪ"],["fernanda","fˌeɾnˈɐ̃ndɐ"],["fernando","fˌeɾnˈɐ̃ndʊ"],
  ["flavia","flˈavjɐ"],["flavio","flˈavjʊ"],["francisco","fɾˌɐ̃nsˈiskʊ"],["gabriel","ɡˌabɾiʲˈɛʊ"],
  ["gabriela","ɡˌabɾiʲˈɛlɐ"],["gabriella","ɡˌabɾiʲˈɛlɐ"],["giovana","ʒˌiʲovˈɐ̃nɐ"],["giovanna","ʒˌiʲovˈɐ̃nɐ"],
  ["guerreira","ɡˌexˈeɪɾɐ"],["guerreiro","ɡˌexˈeɪɾʊ"],["guilherme","ɡˌiʎˈɛɾmɪ"],["gustavo","ɡˌustˈavʊ"],
  ["helena","ˌelˈenɐ"],["heloisa","ˌeloˈizɐ"],["henrique","ˌẽnxˈikɪ"],["hugo","ˈuɡʊ"],
  ["ian","iʲˈɐ̃m"],["igor","ˈiɡoɾ"],["ingrid","ˈĩŋɡɾidʒ"],["isabel","ˌizabˈɛʊ"],
  ["isabela","ˌizabˈɛlɐ"],["isabella","ˌizabˈɛlɐ"],["italo","ˈitɐlʊ"],["ivan","ivˈɐ̃m"],
  ["jane","ʒˈɐ̃nɪ"],["jefferson","ʒˈɛfeɾsõm"],["jenifer","ʒˈenifeɾ"],["jennifer","ʒˈenifeɾ"],
  ["jessica","ʒˈɛsikɐ"],["joao","ʒoˈɐ̃ʊ̃"],["joaquim","ʒˌoakˈĩm"],["jonathan","ʒˈonatɐ̃m"],
  ["jorge","ʒˈɔɾʒɪ"],["jose","ʒozˈɛ"],["josue","ʒozwˈɛ"],["juan","xuˈɐ̃m"],
  ["julia","ʒˈuljɐ"],["juliana","ʒˌuliʲˈɐ̃nɐ"],["juliano","ʒˌuliʲˈɐ̃nʊ"],["junior","ʒˈuniʲoɾ"],
  ["karen","kˈaɾeɪm"],["karina","kˌaɾˈinɐ"],["kelly","kˈɛli"],["kevin","kˈɛvĩm"],
  ["larissa","lˌaɾˈisɐ"],["laura","lˈaʊɾɐ"],["leandro","lˌeˈɐ̃ndɾʊ"],["leonardo","lˌeonˈaɾdʊ"],
  ["leticia","lˌetʃˈisjɐ"],["livia","lˈivjɐ"],["lorenzo","lˌoɾˈẽnzʊ"],["luan","luˈɐ̃m"],
  ["luana","lˌuˈɐ̃nɐ"],["lucas","lˈukɐs"],["lucca","lˈukɐ"],["luciano","lˌusiʲˈɐ̃nʊ"],
  ["luis","lwˈis"],["luisa","lˌuˈizɐ"],["luiz","luˈis"],["luiza","lˌuˈizɐ"],
  ["maite","maɪtˈe"],["manoel","mˌɐnoˈɛʊ"],["manuel","mˌɐnuˈɛʊ"],["marcelo","mˌaɾsˈɛlʊ"],
  ["marcia","mˈaɾsjɐ"],["marcio","mˈaɾsjʊ"],["marco","mˈaɾkʊ"],["marcos","mˈaɾkʊs"],
  ["maria","mˌaɾˈiʲɐ"],["mariana","mˌaɾiʲˈɐ̃nɐ"],["marina","mˌaɾˈinɐ"],["mario","mˈaɾjʊ"],
  ["mateus","matˈeʊs"],["matheus","matˈeʊs"],["mauro","mˈaʊɾʊ"],["miguel","miɡˈɛʊ"],
  ["milena","mˌilˈenɐ"],["natalia","nˌatˈaljɐ"],["nicolas","nˈikolɐs"],["nicole","nˌikˈɔlɪ"],
  ["otavio","ˌotˈavjʊ"],["patricia","pˌatɾˈisjɐ"],["paulo","pˈaʊlʊ"],["pedro","pˈedɾʊ"],
  ["priscila","pɾˌisˈilɐ"],["priscilla","pɾˌisˈilɐ"],["rafael","xˌafaˈɛʊ"],["rafaela","xˌafaˈɛlɐ"],
  ["raphael","xˌafaˈɛʊ"],["raquel","xakˈɛʊ"],["raul","xaˈu"],["rayane","xˌaɪʲˈɐ̃nɪ"],
  ["rebeca","xˌebˈɛkɐ"],["renan","xenˈɐ̃m"],["renata","xˌenˈatɐ"],["renato","xˌenˈatʊ"],
  ["ricardo","xˌikˈaɾdʊ"],["roberto","xˌobˈɛɾtʊ"],["rodrigo","xˌodɾˈiɡʊ"],["rogerio","xˌoʒˈɛɾjʊ"],
  ["ruan","xuˈɐ̃m"],["samuel","sˌɐmuˈɛʊ"],["sara","sˈaɾɐ"],["sarah","sˈaɾa"],
  ["sergio","sˈɛɾʒjʊ"],["silvana","sˌiʊvˈɐ̃nɐ"],["simone","sˌimˈonɪ"],["sofia","sˌofˈiʲɐ"],
  ["sophia","sˌofˈiʲɐ"],["thiago","tʃˌiʲˈaɡʊ"],["tiago","tʃˌiʲˈaɡʊ"],["valentina","vˌalẽntʃˈinɐ"],
  ["vanessa","vˌɐnˈesɐ"],["victor","vˈiktoɾ"],["vitor","vˈitoɾ"],["vitoria","vˌitˈɔɾjɐ"],
  ["wagner","vˈaɡneɾ"],["wellington","ˌuˈɛlĩntõm"],["william","wˈiliʲɐm"],["yasmin","jazmˈĩm"],
  ["yuri","ˌiʲˈuɾi"],
]);
const ids = {" ":3,"!":4,",":8,"a":14,"b":15,"d":17,"e":18,"f":19,"i":21,"j":22,"k":23,"l":24,"m":25,"n":26,"o":27,"p":28,"s":31,"t":32,"u":33,"v":34,"w":35,"x":36,"z":38,"ŋ":44,"ɐ":50,"ɔ":54,"ɛ":61,"ɡ":66,"ɪ":74,"ɲ":82,"ɾ":92,"ʃ":96,"ʊ":100,"ʎ":104,"ʒ":108,"ʲ":119,"ˈ":120,"ˌ":121,"̃":141,"aɪ":161,"aʊ":162,"ɔɪ":163,"eɪ":164,"oʊ":165};
// Para outras grafias, aproximar a pronúncia pelas regras do português brasileiro.
function pronounce(word) {
  const key=word.normalize('NFD').replace(/\p{M}/gu,'');
  if (lexicon.has(key)) return lexicon.get(key);
  if (!/^[a-zçáàãâéêíóôõúü]+$/.test(word)) return '';
  const units=word.match(/nh|lh|rr|ss|ch|th|ph|gu(?=[eiéêí])|qu|ão|ãe|õe|[aeo]i|[aeo]u|./gu);
  const vowel=x=>/^[aeiouyáàãâéêíóôõúü]/.test(x);
  const vowels=units.map((x,i)=>vowel(x)?i:-1).filter(i=>i>=0);
  if (!vowels.length) return '';
  let stress=units.findIndex(x=>/[áàãâéêíóôõú]/.test(x));
  if(stress<0)stress=vowels.at(/[aeo]s?$|em$|ens$/.test(word)&&vowels.length>1?-2:-1);
  const sounds={á:'a',à:'a',ã:'ɐ̃',â:'ɐ',é:'ɛ',ê:'e',í:'i',ó:'ɔ',ô:'o',õ:'õ',ú:'u',ü:'u',y:'i',
    ão:'ɐ̃ʊ̃',ãe:'ɐ̃ɪ̃',õe:'õɪ̃',ai:'aɪ',ei:'eɪ',oi:'ɔɪ',au:'aʊ',eu:'eʊ',ou:'oʊ',
    nh:'ɲ',lh:'ʎ',rr:'x',ss:'s',ch:'ʃ',th:'t',ph:'f',gu:'ɡ',qu:'k',ç:'s',j:'ʒ',h:'',x:'ʃ',w:'w',q:'k'};
  return units.map((unit,i)=>{
    const prev=units[i-1]||'',next=units[i+1]||'';
    if (vowel(unit)) {
      let sound=sounds[unit]??unit;
      if (/[mn]/.test(next)&&next!=='nh'&&!vowel(units[i+2]))sound=(unit==='a'?'ɐ':sound)+'̃';
      else if (i>stress&&i===vowels.at(-1)) sound=({a:'ɐ',e:'ɪ',o:'ʊ'})[unit]||sound;
      return (i===stress?'ˈ':'')+sound;
    }
    const soft=/^[eiéêíy]/.test(next);
    if(unit==='g')return soft?'ʒ':'ɡ';
    if(unit==='c')return soft?'s':'k';
    if(unit==='r')return !i||/^[nls]$/.test(prev)?'x':'ɾ';
    if(unit==='s'&&vowel(prev)&&vowel(next))return 'z';
    if(unit==='l'&&!vowel(next))return 'ʊ';
    if('td'.includes(unit)&&(/^[iíy]$/.test(next)||(next==='e'&&i===units.length-2)))return unit==='d'?'dʒ':'tʃ';
    return sounds[unit]??unit;
  }).join('');
}

function encode(ipa) {
  const output=[1,0];
  for (let i=0;i<ipa.length;i++) {
    const pair=ipa.slice(i,i+2);
    const code=Object.hasOwn(ids,pair)?ids[pair]:ids[ipa[i]];
    if(code===undefined) throw new Error('Fonema desconhecido');
    output.push(code,0);
    if(code>=161)i++;
  }
  output.push(2);
  return output;
}

export function greetingPhones(term) {
  if(!term||term.length>40)return null;
  const parts=term.toLocaleLowerCase('pt-BR').split(/[-’']/u).map(pronounce);
  if(parts.some(x=>!x))return null;
  return [encode('bˈoɐ, '+parts.join(' ')+'!'),encode('ɛ ˈisw aˈi!')];
}
