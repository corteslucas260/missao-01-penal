import tipos from './tipos.mjs?v=5';
// Textos de reforço. O comentário de cada questão continua disponível por inteiro.
export const dicas=[
'',
'Faça uma linha do tempo com a conduta, o resultado e a lei nova. Para o tempo do crime, marque a data da ação ou da omissão. Para o lugar, considere também o resultado.',
'Descreva o que a pessoa quis e o que ela previu. No dolo eventual, ela assume o risco. Na culpa consciente, prevê o resultado e confia que vai evitá-lo.',
'Pergunte por que a execução parou. Se podia prosseguir e desistiu, investigue a desistência voluntária. Se foi impedido por circunstância externa, examine a tentativa.',
'Identifique o alvo do engano. Errar sobre um fato que integra o crime é diferente de conhecer os fatos e acreditar que a conduta é permitida.',
'Faça uma coluna para cada participante. Anote a idade, a capacidade de entender o fato, a contribuição e o que cada um sabia sobre os demais.',
'Separe as três fases. Primeiro vêm as circunstâncias judiciais. Depois, agravantes e atenuantes. Na última fase, aplique as causas de aumento e diminuição.',
'Conte as condutas antes de contar os resultados. Uma conduta pode atingir várias vítimas. Depois confira se houve desígnios autônomos.',
'No sursis, o juiz suspende a execução da pena. No livramento, o condenado já cumpriu uma parte. Localize a decisão na linha do tempo.',
'Descubra quem inicia a ação e se precisa de autorização da vítima. Representar e apresentar uma queixa são atos distintos.',
'Antes de calcular, identifique a fase do processo. Pena máxima em abstrato e pena concretamente aplicada podem levar a prazos diferentes.',
'Preste atenção à intenção. No caso de lesão seguida de morte, o agente quis lesionar e não quis nem assumiu o risco de matar.',
'Veja o que foi atribuído à vítima. Um crime falso aponta para calúnia. Um fato ofensivo à reputação sugere difamação. Uma ofensa à dignidade pode configurar injúria.',
'Veja como a coisa mudou de mãos. A vítima enganada entrega o bem no estelionato. No furto mediante fraude, o engano facilita a subtração pelo agente.',
'Antes de procurar violência, confira a idade e a possibilidade de resistência da vítima. Esses dados podem mudar o enquadramento da conduta.',
'Circule o verbo atribuído ao servidor. Exigir vantagem indevida remete à concussão. Solicitar ou receber em razão da função remete à corrupção passiva.',
'Identifique o autor e o verbo. Oferecer vantagem ao servidor para influenciar um ato funcional pode consumar a corrupção ativa, mesmo se ele recusar.',
'Na denunciação caluniosa, examine a pessoa acusada, a ciência de sua inocência e o procedimento provocado. Uma simples notícia de crime inexistente exige outro enquadramento.',
'Veja onde está a falsidade. Se o próprio documento foi fabricado ou alterado, investigue a falsidade material. Se é formalmente autêntico, examine o conteúdo declarado.',
'Pergunte o que foi colocado em risco. Perigo comum, como o de um incêndio, é diferente da associação estável voltada à prática de crimes.',
'Não classifique a conduta pelo cenário. Identifique o bem protegido, como direito autoral, liberdade de trabalho, respeito aos mortos ou assistência familiar.',
'Leia a finalidade exigida e o meio empregado. Ao comparar golpe de Estado e abolição violenta, identifique se o alvo é o governo ou o exercício dos poderes constitucionais.',
'Para cada lei especial, marque o autor, a vítima e a finalidade que o texto exige. Só depois compare com a conduta descrita no enunciado.',
'Separe o crime praticado da forma de organização do grupo. Registre quantos integrantes há, a divisão de tarefas, a estabilidade e a finalidade.',
'Identifique primeiro a lei aplicável. Na lavagem, procure atos de ocultação ou dissimulação e a origem ilícita dos bens.',
'Se duas normas parecem servir, compare seus elementos. A norma especial acrescenta um dado à descrição mais geral. Encontre esse elemento adicional.',
'Confira quem praticou o ato, em que momento e em qual função. Imunidade por opiniões, palavras e votos tem objeto distinto das regras sobre prisão.',
'Localize o ato no tempo. Em regra, a lei processual penal nova se aplica de imediato e preserva a validade dos atos já praticados.',
'Verifique quem instaurou o procedimento, quem investigou e quem tem atribuição para acusar. A autoridade policial não pode arquivar o inquérito por conta própria.',
'Descubra onde a prova foi produzida. Se veio só do inquérito, procure alguma das exceções legais antes de aceitar uma condenação baseada exclusivamente nela.',
'Refaça o caminho do vestígio. Quem reconheceu, coletou, embalou, transportou e recebeu o material? Procure o primeiro elo sem registro.',
'Marque o local, o horário e a justificativa da entrada. Um mandado judicial e uma situação de flagrante têm requisitos distintos.',
'Separe a captura, a lavratura do auto e o controle judicial. Verifique a hipótese de flagrante e, depois, os prazos de comunicação.',
'Pergunte quem pediu a prisão, quais fatos concretos a sustentam e por que medidas menos gravosas seriam insuficientes.',
'Comece pela regra de competência. Depois veja se há exceção pelo tipo de ação, pelo lugar desconhecido ou pela existência de conexão.',
'Na prisão temporária, verifique a fase investigativa e o prazo da lei aplicável. No habeas corpus, procure ameaça ou restrição ilegal à liberdade de locomoção.',
'Não troque os limites. Para menor potencial ofensivo, olhe a pena máxima. Para suspensão condicional do processo, olhe a mínima. Ainda há outros requisitos.',
'Na remição, faça contas separadas para trabalho e estudo. Três dias de trabalho ou doze horas de estudo distribuídas em pelo menos três dias podem remir um dia.',
'Identifique o órgão e a tarefa. Fiscalizar, planejar, aplicar sanção e decidir sobre a execução da pena são atribuições diferentes.',
'Em identificação criminal, verifique se existe identificação civil e qual exceção legal o enunciado apresenta. Depois confira a autoridade competente.',
'Veja qual órgão recebeu a atribuição na lei citada. Fiscalização, controle administrativo e investigação criminal podem ter fundamentos diferentes.',
'No trânsito, faça uma linha do tempo. Separe a condução, o acidente, a possibilidade de prestar socorro e a conduta posterior do motorista.',
'Fixe a idade na data do fato. Criança e adolescente recebem respostas diferentes quando praticam uma conduta descrita como crime ou contravenção.',
'Identifique o meio de obtenção da informação. Interceptar uma comunicação em curso e acessar um dado já armazenado exigem análises distintas.',
'Localize a arma, a autorização, a pessoa responsável e a conduta. Guardar, transportar e comercializar são verbos que podem mudar o tipo penal.',
'Primeiro descubra se o caso trata de tributo ou de relação de consumo. Depois procure o verbo da lei e o resultado exigido para consumação.',
'Em crime eleitoral, procure a finalidade ligada ao voto ou à abstenção. Na proteção à pessoa idosa, confira a regra de ação penal da lei específica.',
'Identifique quem responde e em qual esfera. A responsabilidade da empresa e a do dirigente precisam ser avaliadas separadamente.',
'No acordo de não persecução penal, verifique o cabimento antes de examinar as condições. Não confunda o momento da proposta com o do cumprimento integral.'
];
export const tecnicas={
 'Comparação de penas':'Escreva apenas os dois máximos na mesma unidade. Volte à ordem dos crimes na frase antes de marcar maior, menor ou igual.',
 'Pena em abstrato':'Leia a expressão logo antes do número. A banca pode trocar o mínimo pelo máximo ou mudar apenas reclusão para detenção.',
 'Sanções':'Leia a conjunção da pena. A palavra “e” soma a multa. A palavra “ou” apresenta uma alternativa. A ausência de multa é uma terceira possibilidade.',
 'Prescrição':'Use o máximo previsto para a figura indicada. Um máximo de quatro anos ainda fica na faixa de oito anos de prescrição. Só acima de quatro se passa à faixa seguinte.',
 'Limite legal':'Escreva mínimo ou máximo antes de copiar o número. A expressão “não ultrapassa” inclui a igualdade. A questão testa somente o limite numérico.',
 'Contagem de prazo':'No prazo penal material, conte o primeiro dia. Para cinco dias iniciados no dia dez, conte dez, onze, doze, treze e quatorze.',
 'Causa de diminuição':'Calcule o desconto e depois subtraia. Reduzir em um terço deixa dois terços da pena inicial.',
 'Concurso formal':'Faça duas contas. Some as penas e, à parte, aplique o aumento à mais grave. No concurso formal próprio, compare os resultados e use o menor.',
 'Livramento condicional':'Mais de um terço significa ultrapassar o marco. Se a pena é de trinta meses, dez meses exatos ainda não bastam para esse requisito.',
 'Dias-multa':'Separe quantidade de dias e valor de cada dia. Multiplique uma única vez e só considere atualização se o enunciado pedir.',
 'Prazo prescricional':'Converta a pena máxima em meses sem arredondar. Calcule o prazo e só depois verifique se a idade ou alguma exceção muda o resultado.',
 'Substituição da pena':'Compare o crime doloso sem violência ou grave ameaça com o culposo. Para o culposo, a duração isolada não impede a substituição. Os demais requisitos continuam valendo.'
};
const delitos=new Map(tipos.map(([,ref,nome,caso])=>[caso,[nome,ref]]));
export function bizu(q,chapters){const ref=(q.law||'cp')==='cp'&&q.cite.match(/^Arts?\. (\d+(?:-[A-Z])?)/)?.[1];
 return tecnicas[q.kind]||artigo[ref]||dicas[chapters.indexOf(q.topic)+1];}
export function explique(q,pick){
 const hit=q.key===pick, text=q.choices[pick], correct=q.choices[q.key];
 if(!hit&&q.kind==='Identificação do delito'&&delitos.has(text)){
  const [name,ref]=delitos.get(text);
  return 'A situação que você escolheu descreve '+name.toLocaleLowerCase('pt-BR')+' (art. '+ref+'). Compare o verbo dessa ação com o da alternativa '+ 'ABCDE'[q.key]+'.';
 }
 if(q.kind==='Casos combinados'||q.kind==='Análise conjunta'){
  const verdict=[...q.why.matchAll(/I+ — (certo|errado)\./gu)].map(x=>x[1]);
  return 'Julgue separadamente. O primeiro item está '+verdict[0]+' e o segundo está '+verdict[1]+'. '+(q.focus?'Agora compare esse par com a conclusão proposta.':'Só então escolha a combinação correspondente.');
 }
 if(q.focus)return 'Trecho decisivo — “'+q.focus+'”. '+(hit?'Tente explicar por que essa expressão torna o item '+correct.toLowerCase()+'.':correct==='Errado'?'Compare essa expressão com a regra acima e refaça a frase.':'Essa expressão está de acordo com a regra explicada acima.');
 if(!hit&&q.choices.length>2)return 'Você escolheu '+ 'ABCDE'[pick]+' e o gabarito é '+ 'ABCDE'[q.key]+'. Releia o comando e procure na alternativa correta a condição que decide o caso.';
 return '';
}
export const artigo={
 '1':'Faça duas perguntas. Havia lei antes da conduta? Essa lei já definia o crime e previa a pena? Um costume ou um decreto, sozinho, não cria crime.',
 '2':'Separe as hipóteses. Se o fato deixa de ser crime, cessam a execução e os efeitos penais. Se a lei apenas melhora a situação do agente, compare o tratamento anterior com o novo.',
 '3':'Marque a data do fato dentro ou fora do período de vigência. Uma lei temporária ou excepcional ainda alcança o fato cometido enquanto valia.',
 '4':'Na teoria da atividade, importa quando a pessoa agiu ou se omitiu. Se alguém completa dezoito anos entre a conduta e o resultado, considere a idade no momento da conduta.',
 '5':'Identifique onde está o navio ou a aeronave e se é público ou privado. Não resolva só pela bandeira.',
 '6':'Pense em dois lugares possíveis. O local da conduta e aquele onde o resultado ocorreu ou deveria ocorrer. O Código Penal adota a ubiquidade.',
 '7':'Com o fato praticado no exterior, identifique primeiro o inciso aplicável. Só depois confira se a hipótese exige condições adicionais.',
 '8':'Pena já cumprida no exterior pelo mesmo crime pode atenuar a pena brasileira quando são diferentes ou ser computada quando são idênticas.',
 '10':'O dia de início entra na contagem do prazo penal material. Cuidado para não importar a regra dos prazos processuais.',
 '13':'Em uma omissão, identifique quem tinha o dever de agir, quem podia agir e qual resultado a conduta exigida poderia evitar.',
 '14':'Delimite o começo da execução. Se faltou um elemento do tipo, descubra se a interrupção se deveu a circunstâncias alheias à vontade do agente.',
 '15':'Compare as etapas. Na desistência voluntária, o agente para de executar. No arrependimento eficaz, ele impede o resultado depois de realizar os atos executórios.',
 '16':'Procure três sinais. Crime sem violência ou grave ameaça à pessoa, reparação ou restituição voluntária e providência tomada até o recebimento da denúncia ou queixa.',
 '17':'A palavra decisiva é absoluta. Uma mera dificuldade para consumar o crime não basta para caracterizar crime impossível.',
 '20':'Se a pessoa estivesse certa sobre o fato que imaginou, a conduta ainda seria típica? Comece por essa pergunta para identificar o erro de tipo.',
 '21':'Quem sabe o que faz ainda pode se enganar sobre a proibição. Verifique se podia entender a ilicitude nas circunstâncias concretas.',
 '22':'Na obediência hierárquica, verifique se a ordem era manifestamente ilegal. Na coação, confira se o agente podia resistir.',
 '23':'Identifique a causa de justificação e confira seus limites. O excesso pode ser doloso ou culposo, desde que a modalidade seja punível.',
 '24':'No estado de necessidade, procure perigo atual, possibilidade de agir de outro modo e razoabilidade de exigir o sacrifício do direito ameaçado.',
 '25':'Na legítima defesa, identifique agressão injusta, atual ou iminente. Depois verifique necessidade dos meios e moderação no uso.',
 '26':'O diagnóstico, sozinho, não resolve a questão. Confira a capacidade de entender a ilicitude ou de agir segundo esse entendimento no momento da conduta.',
 '27':'A menoridade é verificada na data da ação ou omissão. Anote o aniversário e compare com essa data.',
 '28':'Em embriaguez, separe a causa e o grau. Confira se houve caso fortuito ou força maior e se a incapacidade era completa.',
 '29':'Não atribua automaticamente a mesma pena a todos. Verifique a contribuição, a culpabilidade e o crime que cada pessoa quis praticar.',
 '30':'Pergunte se a condição integra a definição do crime e se o outro participante a conhecia. Uma circunstância pessoal comum não se transmite automaticamente.',
 '31':'Confira se a execução chegou pelo menos à tentativa. Antes disso, ajuste, instigação e auxílio em regra não são puníveis, salvo previsão expressa.',
 '44':'A duração da pena é só um dos filtros. Observe também a natureza do crime, a reincidência e as circunstâncias que indicam se a substituição é suficiente.',
 '49':'Use duas colunas. Na primeira, registre quantos dias de multa foram fixados. Na segunda, o valor de cada dia. Multiplique no final.',
 '70':'Se uma só ação produziu vários crimes, confira os desígnios autônomos. No concurso formal próprio, compare o aumento com a soma das penas.',
 '83':'No livramento, a expressão “mais de” exige ultrapassar a fração. Verifique também o tipo de delito, a reincidência e os demais requisitos.',
 '109':'Monte duas colunas, uma para a pena máxima e outra para o prazo prescricional. Nos limites, confira se a faixa inclui a igualdade.',
 '115':'Diferencie os marcos de idade na data do crime e na sentença. Confira também a ressalva legal para violência sexual contra a mulher.',
 '155':'Procure a subtração de coisa alheia móvel. Monitoração por câmera e recuperação imediata do bem, por si sós, não tornam o furto impossível.',
 '157':'No roubo, identifique o vínculo entre a violência ou grave ameaça e a subtração. A inversão da posse não exige que o bem fique muito tempo com o agente.',
 '171':'Localize o engano, a vantagem ilícita e o prejuízo alheio. Veja quem realizou o ato de disposição patrimonial.',
 '312':'No peculato, identifique a relação entre a função e o acesso ao bem. Antes de analisar o efeito da reparação do dano, confira se a hipótese é culposa.',
 '319':'A prevaricação exige finalidade ligada a interesse ou sentimento pessoal. Só a demora do funcionário é insuficiente para concluir pelo crime.',
 '329':'Resistência exige oposição com violência ou ameaça à execução de ato legal. Compare a ação descrita com a simples recusa de obedecer.',
 '331':'Para o desacato, investigue se o funcionário estava no exercício da função ou foi ofendido em razão dela. O endereço da repartição não decide o caso.',
 '333':'Na corrupção ativa, perceba quem toma a iniciativa de oferecer ou prometer vantagem. O servidor pode recusar e ainda assim o crime estar consumado.'
};
