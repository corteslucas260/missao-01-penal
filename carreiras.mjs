export const editais={
  "cl": "https://www.cl.df.gov.br/documents/5670661/29483374/Edital%2Bn%C2%BA%2B4%2B%282018%29%2B-%2BAbertura%2Bdas%2BInscri%C3%A7%C3%B5es.pdf/db15553c-5bc7-05a8-2f77-8c781c248f5c?t=1728335916767&version=1.0",
  "cd": "https://cdn.cebraspe.org.br/concursos/CD_26_PL/arquivos/CC59A3AB7EA481F1C0062EA3EEDC1AC0926DA7C34A04A1ED0EEAADACF837C85C.html",
  "sf": "https://conhecimento.fgv.br/sites/default/files/concursos/edital_5_2022_assinado_digitalmente.pdf",
  "am": "https://conhecimento.fgv.br/sites/default/files/concursos/edital_retificado_9_demais_cargos.pdf",
  "pr": "https://cdn.cebraspe.org.br/concursos/PRF_21/arquivos/ED_2_PRF_2021_RETIFICACAO.PDF",
  "pp": "https://cdn.cebraspe.org.br/concursos/depen_20/arquivos/ed_1_depen_2020_abt.pdf",
  "pf": "https://cdn.cebraspe.org.br/concursos/PF_25/arquivos/Ed_1_PF_25_Abertura.html",
  "pm": "https://cdn.cebraspe.org.br/concursos/PM_DF_25_CFO/arquivos/Ed_03.2025_PMDF_CFO_25_abertura_atualizado_ret_39.pdf",
  "jud": "https://cdn.cebraspe.org.br/concursos/cpnuje_24/arquivos/EDITAL_1_2024_CPNUJE_ABERTURA_ATUALIZADO_RET_2_ACESSVEL..PDF",
  "pc": "https://cdn.cebraspe.org.br/concursos/PC_DF_19_ESCRIVAO/arquivos/ED_1_2019_PCDF_ESCRIVAO_19_ABERTURA.PDF",
  "ppdf": "https://www.economia.df.gov.br/pt/002-PPENAL-012022",
  "prOriginal": "https://cdn.cebraspe.org.br/concursos/PRF_21/arquivos/ED_1_PRF_2021_ABERTURA.PDF"
};
const units=[
  ['Parte geral',[1,25,2,3,4,5,6,7,8,9,10,26]],
  ['Crimes em espécie',[11,12,13,14,15,16,17,18,19,20,21]],
  ['Processo penal',[27,28,29,30,31,32,33,34,35,36,48]],
  ['Execução penal',[37,38]],
  ['Legislação especial',[22,23,24,39,40,41,42,43,44,45,46,47]]
];
export const category=n=>units.find(x=>x[1].includes(n))[0];
const defs=[
 ['pr','PRF','Policial Rodoviário Federal','Cebraspe',2021,'rod','1 25 2 3 4 5 9 10 11 12 13 14 15 16 17 18 19 27 28 29 30 31 32 36 22 23 24 39 41 42 44','abuso tort drog s607 hed org amb','Estude o núcleo penal e a prova no processo. Depois, treine flagrante, identificação criminal e crimes de trânsito. O edital separa legislação de trânsito e legislação especial.'],
 ['pf','PF','Agente de Polícia Federal','Cebraspe',2025,'pf','1 25 2 3 4 11 12 13 15 16 17 18 28 29 30 31 32 22 23 24 40 42 43 44','tort drog s607 amb','Comece pela teoria do crime. Compare inquérito, prova e prisão em flagrante. Na legislação especial, reveja as atribuições federais, migração e identificação civil.'],
 ['pp','Polícia Penal Federal','Policial Penal Federal · antigo DEPEN','Cebraspe',2020,'dep','1 25 2 3 4 11 12 13 15 16 17 18 27 28 32 33 34 35 37 38 22 23 24 39 44 47 48','org lav tort abuso drog s607','O edital usava o nome Agente Federal de Execução Penal. Reserve uma sessão para remição, direitos, faltas, conselhos e permanência no sistema federal.'],
 ['am','PC-AM','Investigador de Polícia · 4ª classe','FGV',2021,'inv','1 25 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 28 29 30 31 32 33 37 38 22 23 41 43 44 45 48','hed maria drog s607 org abuso','A prova de 2022 reuniu Penal, Processo Penal e legislação extravagante. Treine casos de concurso de crimes, dosimetria, inquérito, provas e cautelares.'],
 ['cd','Câmara dos Deputados','Policial Legislativo Federal','Cebraspe',2026,'cd','1 25 2 3 4 5 7 9 10 26 11 12 13 15 16 17 18 19 21 27 28 29 30 31 32 33 34 35 36 37 38 22 23 39 41 43 44','abuso drog s607 org','Diferencie imunidade material e formal. Revise os crimes contra o Estado Democrático de Direito, procedimentos, perícia, juizados e a Convenção de Budapeste.','21.328,08'],
 ['sf','Senado Federal','Policial Legislativo Federal','FGV',2022,'sen','1 25 2 3 4 5 6 7 8 9 10 26 11 12 13 14 15 16 17 18 19 27 28 29 30 31 32 33 34 35 36 22 23 24 41 42 43 44 46','rac hed org tort maria drog s607 abuso','Dê atenção a imunidades, competência, prisão temporária, habeas corpus e meios de prova. Na legislação especial, compare as normas dos juizados estaduais e federais.','19.427,79'],
 ['cl','CLDF · Agente','Agente de Polícia Legislativa','FCC',2018,'cl','2 3 4 5 26 11 15 16 17 18 20 28 32 33 34 23 42 44 45 46','drog s607','Priorize imunidades, crimes funcionais, crimes contra a organização do trabalho, competência e prisão. Inclua consumidor, proteção da criança e crimes eleitorais.','10.650,18'],
 ['insp','CLDF · Inspetor','Inspetor de Polícia Legislativa','FCC',2018,'','2 3 4 5 26 11 15 16 17 18 20 28 29 30 31 32 33 34 23 42 44 45 46','drog s607 hed','Para o cargo de inspetor, aprofunde o caminho do crime, nexo causal, contrabando, descaminho e ordem tributária. As questões de agente são indicadas como treino complementar.','15.879,40'],
 ['pc','PCDF','Escrivão de Polícia','Cebraspe',2019,'','1 25 11 12 13 15 16 17 27 28 32 33 36','','Revise a lei penal no tempo, crimes contra a pessoa, patrimônio e administração, inquérito, prisão e liberdade. A referência é a seleção de escrivão.'],
 ['ppdf','Polícia Penal DF','Policial Penal do Distrito Federal','Instituto AOCP',2022,'','1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 19 21 27 28 29 30 31 32 33 34 35 37 38 23','hed','Combine execução penal com ação penal, incidentes, competência, liberdade e medidas de segurança. Confira o Código Penitenciário do DF no bloco local do edital.'],
 ['pm','PMDF','Curso de Formação de Oficiais','Cebraspe',2025,'','1 25 2 3 4 5 6 9 10 11 12 13 14 15 16 17 18 19 27 28 29 30 31 32 33 34 35 36 22 23 24 41 42 44 47','rac hed org tort amb drog s607 maria abuso','Recorte de Penal comum e Processo Penal. Reforce concurso de pessoas, prescrição e licitações. As disciplinas militares específicas ficam fora desta seleção.'],
 ['jud','Polícia Judicial','Justiça Eleitoral · Agente da Polícia Judicial','Cebraspe',2024,'','1 2 3 4 11 12 13 15 16 17 18 28 29 30 31 32 33 35 36 22 24 39 44 46','abuso rac','Referência do concurso unificado da Justiça Eleitoral. Reveja crimes contra o patrimônio, resistência, desobediência, abuso de autoridade e infrações de menor potencial ofensivo.']
];
export const tracks=Object.fromEntries(defs.map(([id,name,role,board,year,exam,chapters,laws,about,salary])=>
 [id,{id,name,role,board,year,exam,chapters:chapters.split(' ').map(Number),laws:laws.split(' '),about,salary,link:editais[id==='insp'?'cl':id]}]));
tracks.all={id:'all',name:'Todos os concursos',role:'Caderno completo',board:'Várias bancas',about:'Treine o banco inteiro, incluindo questões de outras polícias e conteúdos complementares.'};
export const groups=[['Federais',['pr','pf','pp']],['Amazonas',['am']],['Polícias legislativas de Brasília',['cd','sf','insp','cl']],['Outras carreiras do DF e da Justiça',['pc','ppdf','pm','jud']]];
export function forTrack(track,bank,chapters){
 const t=tracks[track]||tracks.all;
 if(t.id==='all')return bank;
 return bank.filter(q=>{
   const n=chapters.indexOf(q.topic)+1;
   if(t.exam&&q.exam?.tag===t.exam)return true;
   if(!t.chapters.includes(n))return false;
   if([22,23,24].includes(n))return t.laws.includes(q.law);
   if(n===5&&['pr','cl','insp'].includes(track))return !/\b(?:29|30|31)\b/.test(q.cite);
   if(n===11&&['cl','insp'].includes(track))return q.generated?[q.article,q.second].filter(Boolean).every(k=>parseInt(k,10)<=129):q.id!==154;
   if(n===36&&track!=='sf'&&track!=='pm'&&q.law==='jef')return false;
   if(n===28&&track==='pr')return q.id===322;
   if(n===27&&track==='pc')return q.cite==='Art. 2º';
   if(n===34&&['cl','insp'].includes(track))return [305,340].includes(q.id);
   if(n===34&&track==='pp')return [263,343].includes(q.id);
   if(n===35&&['pp','ppdf'].includes(track))return q.law!=='temp';
   if(n===35&&['jud','pm'].includes(track))return q.law==='temp';
   if(n===47&&track==='pm')return q.law==='imp';
   if(n===42&&track==='pm')return q.id!==304;
   if(q.generated&&n===19)return [q.article,q.second].filter(Boolean).every(ref=>['pr','cd','pm'].includes(track)?Number(ref)>=286:['ppdf','sf'].includes(track)?Number(ref)<286:true);
   if(q.generated&&n===20)return [q.article,q.second].filter(Boolean).every(ref=>track==='am'?ref==='184':['199','203'].includes(ref));
   if(n===19)return ['pr','cd','pm'].includes(track)?![201,202,204,205].includes(q.id):['ppdf','sf'].includes(track)?[201,202,204,205].includes(q.id):true;
   if(n===20)return track==='am'?[208,213].includes(q.id):q.id===210;
   if(n===39)return track==='pr'||(track==='pp'?q.law==='susp':q.law==='doc');
   if(n===43)return (track==='pf'?q.law==='bud':track==='cd'||q.law==='inter');
   if(n===44)return track==='cd'||(track==='cl'||track==='insp'?q.law==='lcp':q.law==='est');
   if(n===45)return track==='am'?q.law==='trib':track!=='cl'||q.law==='cdc';
   if(n===46)return (track==='cl'||track==='insp'?q.law==='ce':q.law==='idoso');
   if(n===35&&track==='cd')return q.law==='temp';
   if(n===38&&track!=='pp'&&q.law==='penit')return false;
   return true;
 });
}


// O recorte descreve os documentos vinculados, sem previsão de editais futuros.
export const roteiro={
 pr:['Edital 2/2021, p. 2 • Abertura, pp. 39 e 40','Tipicidade, patrimônio, fé pública, prova e flagrante. Em trânsito, comece pelos crimes do CTB.','Reforce atos do termo circunstanciado, diligências do art. 6º do CPP e as normas de trânsito além da parte penal.'],
 pf:['Edital 1/2025 • Cargo 16, bloco I','Teoria do crime, fé pública, administração, inquérito, provas, flagrante e legislação especial.','Aprofunde identificação civil, controle de produtos químicos e cooperação internacional da Convenção de Budapeste.'],
 pp:['Edital 1/2020 • Cargo 8, blocos II e III, pp. 39 e 40','Aplicação da lei, crimes, processo, execução penal e legislação especial.','Complemente as portarias de uso da força, intervenção penitenciária e as regras de tratamento das pessoas presas.'],
 am:['Edital 2/2021 retificado • Investigador, p. 49','Concurso de crimes, penas, patrimônio, propriedade imaterial, inquérito, cautelares e leis especiais.','Aprofunde acareação, nulidades da prova, delitos contra a ordem econômica e alterações do Pacote Anticrime.'],
 cd:['Edital 1/2026 • Penal e Processo Penal, itens 1 a 33','Imunidades, concurso de crimes, administração pública, Estado Democrático, execução e investigação.','Complete o estudo de súmulas, atos de comunicação, crimes cibernéticos e procedimentos. Criminalística é um bloco próprio.'],
 sf:['Edital 5/2022 • Anexo de conteúdos, p. 37','Teoria do crime, paz pública, competência, prisões e leis especiais.','Reforce sistemas processuais, comunicação dos atos, interceptação e Juizados Especiais Federais.'],
 cl:['Edital 4/2018 • Agente, pp. 40 e 41','Fato típico, vida e integridade, fé pública, trabalho, tráfico, imunidades, inquérito e competência.','Complemente prerrogativa de função, procedimentos de prisão e disposições específicas de segurança da CLDF.'],
 insp:['Edital 4/2018 • Inspetor, pp. 38 e 39','Caminho do crime, imputabilidade, organização do trabalho, sonegação, contrabando e prova.','Aprofunde os ritos processuais e as hipóteses de coerção. O treino da FCC de agente serve como complemento.'],
 pc:['Edital 1/2019 • Escrivão, pp. 44 e 45','Aplicação da lei, pessoa, patrimônio, administração, inquérito, prisão, liberdade e Lei 9.099.','Aprofunde formas de instauração e conclusão do inquérito e a parte procedimental dos Juizados.'],
 ppdf:['Edital de 2022 • Conhecimentos específicos e Direito Penitenciário','Teoria do crime, penas, medidas de segurança, paz pública, processo, hediondos e execução.','Estude à parte o Código Penitenciário do DF, a carreira local, criminologia e os incidentes processuais.'],
 pm:['CFO • Edital atualizado de 2025, pp. 59 e 60','Penal comum, licitações, processo, juizados, crimes de trânsito e leis especiais.','Penal Militar e Processo Penal Militar exigem preparação separada. Reforce as partes específicas do ECA e a lei de genocídio.'],
 jud:['Justiça Eleitoral • Cargo 20, pp. 65 e 66','Crimes contra a administração e a fé pública, prova, flagrante, prisões cautelares e legislação de segurança.','Complete as audiências de custódia, a legislação de acessibilidade e as normas de porte de arma no Judiciário.']
};
