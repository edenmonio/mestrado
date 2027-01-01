const KEY="ppgcinf.unb2027.v2",DB="ppgcinf-files-v1",$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const today=()=>{let d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},dt=s=>{let p=s.split("-").map(Number);return new Date(p[0],p[1]-1,p[2])},fmt=s=>s?dt(s).toLocaleDateString("pt-BR",{day:"2-digit",month:"short"}):"MAI/27",days=s=>Math.ceil((dt(s)-dt(today()))/86400000),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),pct=(a,b)=>b?Math.round(100*a/b):0;
function shiftTypeFor(date){
 if(date<"2027-01-02"||date>"2027-06-30")return null;
 if(date==="2027-02-14")return "exam";
 const diff=Math.round((dt(date)-dt("2027-01-02"))/86400000);
 if(diff%2===0)return "work";
 return date==="2027-01-05"?"commitment":"study";
}
function studyScheduleConfig(){
 let config={};try{config=JSON.parse(localStorage.getItem("edenmonio-study-schedule-12x36-v1")||"{}");}catch(e){}
 if(config.version!=="six-blocks-v1"){
  config={blocks:6,share:70,version:"six-blocks-v1"};
  try{localStorage.setItem("edenmonio-study-schedule-12x36-v1",JSON.stringify(config));}catch(e){}
 }
 return {blocks:Math.min(6,Math.max(2,Number(config.blocks)||6)),share:Math.min(90,Math.max(50,Number(config.share)||70))};
}
function studyBlockAllocation(date){
 const config=studyScheduleConfig(),blocks=config.blocks;
 if(shiftTypeFor(date)!=="study")return {ifg:0,unb:0,total:0};
 if(date>"2027-02-14")return {ifg:0,unb:blocks,total:blocks};
 if(date<"2027-01-03")return {ifg:0,unb:0,total:0};
 const studyDates=[];
 for(let d=dt("2027-01-03");d<=dt("2027-02-12");d.setDate(d.getDate()+1)){
  const iso=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  if(shiftTypeFor(iso)==="study")studyDates.push(iso);
 }
 const totalSlots=studyDates.length*blocks,unbSlots=Math.round(totalSlots*(100-config.share)/100);
 const unbPositions=new Set(Array.from({length:unbSlots},(_,i)=>Math.floor((i+.5)*totalSlots/Math.max(1,unbSlots))));
 const dayIndex=studyDates.indexOf(date);let unb=0;
 for(let block=0;block<blocks;block++)if(unbPositions.has(dayIndex*blocks+block))unb++;
 return {ifg:blocks-unb,unb,total:blocks};
}
const shiftScheduleFor=date=>{
 const type=shiftTypeFor(date);
 if(type==="work")return {type:"work",label:"Sem blocos de estudo",detail:"Não há blocos de estudo programados neste dia."};
 if(type==="commitment")return {type:"commitment",label:"Sem blocos de estudo",detail:"Não há blocos de estudo programados neste dia."};
 if(type==="exam")return {type:"commitment",label:"Prova IFG",detail:"Dia reservado para a prova objetiva do IFG. Não há blocos de estudo programados."};
 if(type==="study"){
  const allocation=studyBlockAllocation(date);
  const ifgHours=allocation.ifg*1.5,unbHours=allocation.unb*1.5;
  const label=allocation.unb?(allocation.ifg?("Estudo · IFG "+allocation.ifg+" / UnB "+allocation.unb):("Estudo · UnB "+allocation.unb)):"Estudo · IFG "+allocation.ifg;
  const detail=date<="2027-02-12"?"Blocos de estudo distribuídos entre IFG e UnB: "+ifgHours.toLocaleString("pt-BR")+"h para IFG e "+unbHours.toLocaleString("pt-BR")+"h para UnB.":"Blocos de estudo reservados à preparação da UnB após a prova do IFG.";
  return {type:"study",label,detail};
 }
 return null;
};
const EVENTS=[
["is1","2027-01-25","Abertura do pedido de isenção","25/01, 7h, até 29/01, 18h · e-mail pgcinf.selecao@unb.br","fixed"],["is2","2027-01-29","Fim do pedido de isenção","Até 18h · envio exclusivo por e-mail.","fixed"],["is3","2027-02-03","Resultado dos pedidos de isenção","Data provável · 8h.","prob"],["is4","2027-02-05","Recurso da isenção","04 e 05/02 · 7h30 às 19h30.","fixed"],["is5","2027-02-17","Resultado dos recursos de isenção","Data provável · 18h.","prob"],["ins1","2027-01-25","Abertura das inscrições","SIGAA · Stricto Sensu → Processos Seletivos.","fixed"],["ins2","2027-03-05","Encerramento das inscrições","Até 23h59.","fixed"],["delivery","2027-03-05","Prazo final: projeto e documentos da inscrição","Enviar pelo SIGAA o projeto de pesquisa anônimo (5–10 páginas) e todos os documentos exigidos. O prazo termina junto com as inscrições, às 23h59.","fixed"],["ins3","2027-03-17","Homologação das inscrições","Data provável · 8h.","prob"],["ins4","2027-03-19","Recurso das inscrições","18 e 19/03 · 7h às 18h.","fixed"],["ins5","2027-03-24","Resultado dos recursos das inscrições","Data provável · 18h.","prob"],["pe","2027-03-31","Prova escrita","9h · presencial na Faculdade de Ciência da Informação, campus Darcy Ribeiro.","fixed"],["pe1","2027-04-20","Resultado da prova escrita","Data provável · 18h.","prob"],["pe2","2027-04-23","Recurso da prova escrita","22 e 23/04 · 7h às 18h.","fixed"],["pe3","2027-04-27","Resultado dos recursos da prova escrita","Data provável · 18h.","prob"],["proj","2027-05-04","Resultado da avaliação dos projetos","Data provável · 18h.","prob"],["proj2","2027-05-06","Recurso do projeto","05 e 06/05 · 7h às 18h.","fixed"],["oral1","2027-05-11","Resultado dos recursos e convocação oral","Data provável · 18h.","prob"],["oral2","2027-05-17","Período das provas orais","17 a 21/05 · horário definido pela Comissão.","fixed"],["oral3","2027-05-24","Resultado da prova oral","Data provável · 18h.","prob"],["oral4","2027-05-26","Recurso da prova oral","25 e 26/05 · 7h às 18h.","fixed"],["oral5","2027-06-01","Resultado dos recursos da prova oral","Data provável · 18h.","prob"],["hetero",null,"Heteroidentificação","Maio de 2027 · data e horário a serem definidos pela COPEAA.","tbd"],["final1","2027-06-08","Resultado final","Data provável · 18h.","prob"],["final2","2027-06-22","Recurso ao Colegiado e ao DPG","09 a 22/06 · 7h30 às 19h30.","fixed"],["final3","2027-06-28","Resultado final após recursos","Data provável · 18h.","prob"],["entry","2027-06-30","Confirmação por escrito do ingresso","7h30 às 19h30.","fixed"]
].map(x=>({id:x[0],date:x[1],title:x[2],detail:x[3],kind:x[4]}));
const TASKS={
 application:[["a1","Escolher uma única linha de pesquisa","A inscrição permite concorrer em apenas uma linha."],["a2","Indicar no máximo duas diretrizes","Selecionar do Anexo IX e alinhar ao projeto."],["a3","Projeto em PDF anônimo","Mestrado: 5–10 páginas incluindo referências; sem anexos."],["a4","Diploma de graduação ou declaração de provável formando","Frente e verso quando aplicável."],["a5","Histórico escolar da graduação","Documento completo e legível."],["a6","Currículo Lattes atualizado","Menos de 90 dias de atualização na data da inscrição."],["a7","Documento com foto e CPF","Conferir legibilidade."],["a8","Título de eleitor e quitação eleitoral ou declaração","Comprovação militar quando aplicável."],["a9","Taxa de R$ 250 ou decisão de isenção","Se deferida, anexar a decisão nos campos indicados."],["a10","Autodeclaração trans (Anexo VII), se optar","Preencher no ato da inscrição."],["a11","Memorial descritivo/narrativo, se optar","Documento exigido para vagas trans."]],
 waiver:[["w1","Conferir elegibilidade","Servidor/a da FUnB ou pessoa de baixa renda/hipossuficiente."],["w2","Reunir documentos comprobatórios","O edital menciona famílias com renda igual ou inferior a um salário mínimo."],["w3","Preencher Anexo XIX, quando aplicável","Declaração de hipossuficiência."],["w4","Enviar para pgcinf.selecao@unb.br","25/01, 7h, até 29/01/2027, 18h."],["w5","Guardar cópia do e-mail e anexos","Manter comprovante de envio."],["w6","Consultar resultado em 03/02","Data provável."],["w7","Preparar recurso se indeferido","04 e 05/02/2027."],["w8","Se deferido, anexar decisão nos dois campos","Comprovante de pagamento e Cópia da GRU."]],
 trans:[["t1","Ler itens 2.17 e 3.5.10 e Anexo VII","Adesão voluntária; confirmação pela COPEAA-UnB."],["t2","Preencher autodeclaração trans (Anexo VII)","Entregar no ato da inscrição."],["t3","Desenvolver memorial descritivo/narrativo","Escrever no seu ritmo, seguindo o formulário e o edital."],["t4","Conferir elementos exigidos no memorial","Trajetória social; transição corporal/social; afirmação da identidade; prejuízos vivenciados; expectativas na UnB; importância da formação para a comunidade LGBTI."],["t5","Anexar memorial junto à inscrição","Guardar cópia exata."],["t6","Acompanhar a COPEAA","A confirmação da autodeclaração cabe ao Comitê."]],
 lattes:[["l1","Conferir cadastro na Plataforma Lattes","https://lattes.cnpq.br/"],["l2","Revisar formação acadêmica","Instituições, cursos, datas e situação."],["l3","Revisar experiências profissionais, estágios e bolsas","Dar atenção ao que dialoga com o projeto."],["l4","Revisar projetos e pesquisa","Participação efetiva e verificável."],["l5","Revisar publicações, trabalhos e apresentações","Conferir dados e datas."],["l6","Revisar cursos e eventos","Carga horária quando pertinente."],["l7","Relacionar trajetória e projeto para a prova oral","Critério vale 1 ponto."],["l8","Atualizar antes da inscrição","Menos de 90 dias da data de inscrição."]],
 proficiency:[["p1","Escolher exame ou comprovação aceita","Pessoas trans optantes podem apresentar depois, até integralização dos créditos."],["p2","Conferir instituição, nota mínima e formato","Ver lista ao lado."],["p3","Definir data-alvo pessoal e custos","Meta pessoal, não prazo da inscrição."],["p4","Organizar estudos de inglês","Simulados e registro de dificuldades."],["p5","Agendar e realizar o exame","Guardar resultado oficial."],["p6","Entregar certificado até integralização dos créditos","Confirmar o procedimento com a Secretaria."]],
 documents:[["d1","Diploma ou declaração de provável formando","Documento exigido no mestrado."],["d2","Histórico da graduação","Completo e legível."],["d3","Projeto de pesquisa em PDF","Anônimo, 5–10 páginas."],["d4","Currículo Lattes recente","Menos de 90 dias."],["d5","Documento com foto e CPF","Frente e verso quando aplicável."],["d6","Título e quitação eleitoral ou declaração","Legível."],["d7","Comprovação militar, se aplicável","Conforme recorte do edital."],["d8","Comprovante de taxa ou isenção","Conforme o caso."],["d9","Anexo VII e memorial trans, se optar","Conferir ambos."],["d10","Comprovante final do SIGAA","Salvar recibo da inscrição."]]
};
const THEMES=["Informação como objeto de estudo da Ciência da Informação","Ciência da Informação: perspectivas epistemológicas e dimensões sociais","Interdisciplinaridade na Ciência da Informação"];
const REFS=["Albagli (org.) · Fronteiras da ciência da informação (2013)","Araújo · A Ciência da Informação como ciência social (2003)","Belkin · Information concepts for information science (1978)","Bicalho e Oliveira · Multidisciplinaridade e interdisciplinaridade (2011)","Borko · Information science: what is it? (1968)","Capurro e Hjørland · O conceito de informação (2007)","Capurro · Epistemologia e Ciência da Informação (2003)","Farradane · Knowledge, information, and information science (1980)","Frohmann · O caráter social, material e público da informação (2008)","González de Gómez · Bibliotecas, símbolos e algoritmos (2026)","González de Gómez · Ciência, Estado e sociedade (2003)","Ingwersen · Information and information science in context (1992)","Le Coadic · A ciência da informação (2004)","McGarry · O contexto dinâmico da informação (1999)","Marques e Gomes · Ciência da Informação: visões e tendências (2017)","Pinheiro · Mutações na Ciência da Informação (2018)","Pinheiro · Desdobramentos disciplinares e interdisciplinaridade (2006)","Pinheiro (org.) · Ciência da informação, ciências sociais e interdisciplinaridade (1999)","Rabello · Informação materializada e institucionalizada como documento (2019)","Rendón Rojas · Epistemologia da ciência da informação (2012)","Rendón Rojas · Ciencia bibliotecológica y de la información (2008)","Robredo · Da Ciência da Informação revisitada (2003)","Saracevic · Ciência da Informação: origem, evolução e relações (1996)","Smit · A informação na Ciência da Informação (2012)","Tognoli et al. · O papel social da Ciência da Informação (2023)","Wersig · Information science: the study of post modern knowledge usage (1993)"];
const LINES=[{title:"Produção, socialização e usos da informação e do conhecimento",desc:"Produção, mediação, práticas sociais, circulação, apropriação e usos da informação.",dirs:[["1 · Agentes do Patrimônio, agentes da Informação","Informação, documentos e patrimonialização."],["2 · Escola Cidadã: Educação e Comunicação para a Promoção da saúde do escolar","Educação, comunicação e práticas participativas."],["3 · Ciência aberta e educação popular como práxis","Repositórios, tecnologias sociais e cidadania informacional."],["4 · Produção e pesquisa científica em Ciência da Informação","Métodos de pesquisa em CI, diversidade, arquivos de gênero e memória."],["5 · Usos sociopolíticos da informação, memória e conhecimento","Informação, memória, educação antirracista e relações étnico-raciais."],["6 · Consolidação e Operacionalização do Letramento","Busca, validação e uso crítico da informação."]]},{title:"Gestão, tecnologias e organização da informação e do conhecimento",desc:"Gestão e organização da informação, sistemas, tecnologias, metadados e preservação.",dirs:[["7 · Metadados como infraestrutura para dados abertos e conectados em bibliotecas","Metadados e Linked Open Data."],["8 · Modelos de Aceitação e Uso da Tecnologia em Ecossistemas Sociointeligentes","Apropriação informacional e tecnologias inteligentes."],["9 · Desafios dos metadados na organização e representação","Metadados, modelos conceituais e Linked Data."],["10 · Ontologias aplicadas à organização, interoperabilidade e governança","Ontologias e governança de dados."],["11 · Gestão, mediação e preservação em repositórios digitais","Preservação digital, OAIS e repositórios confiáveis."]]}];
function fresh(){return {checks:{},timerSoundEnabled:true,attachments:[],research:{title:"",question:"",objective:"",specific:"",justification:"",delimitation:"",method:"",line:"",directions:"",tcc:"",intro:"",literature:"",methodDraft:"",impact:"",results:"",schedule:"",refsDraft:"",works:[],references:[],matrix:[],ideas:[]},memorial:{trajectory:"",transition:"",affirmation:"",prejudice:"",expectations:"",community:"",notes:""},profile:{},prep:{notes:"",oral:"",practices:[],themeNotes:{},themeDrafts:{},writtenDraft:"",cadernoEntries:[],cadernoArchiveMigrated:false,readings:[],notebook:[],notebookDraft:{title:"",body:""},notebookActive:"",oralNotes:[],oralNotesDraft:{title:"",body:""},oralNotesActive:"",fichamentos:[],fichamentosDraft:{title:"",reference:"",body:""},fichamentosActive:"",fichamentosMigrated:false},projectPlan:{searches:[]},planning:{items:[],sessions:[]}}}
let data=null,key=null,editalMonitor=null,queue=Promise.resolve(),view="home",planningTab="agenda",sTab="timeline",rTab="information",pTab="information",prepNotebookSection="reading",prepThemeActive="0",calDate=new Date(2027,0,1),calSelected="2027-01-03",timer={left:5400,duration:5400,on:false,id:null,endsAt:null,mode:"study",activity:"",sessionSaved:false};
let timerAudioContext=null;
function getTimerAudioContext(){
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return null;
 if(!timerAudioContext)timerAudioContext=new AudioContextClass();
 if(timerAudioContext.state==="suspended")timerAudioContext.resume().catch(()=>{});
 return timerAudioContext;
}
function timerBellTone(freq,when,duration,volume){
 const ctx=getTimerAudioContext();if(!ctx)return;
 [1,2.01,3.9].forEach((partial,index)=>{
  const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+when,peak=volume/(index===0?1:index===1?3.3:7);
  osc.type="sine";osc.frequency.setValueAtTime(freq*partial,start);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(peak,start+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+duration+.025);
 });
}
function playTimerChime(kind){
 if(data&&data.timerSoundEnabled===false)return;
 if(!getTimerAudioContext())return;
 if(kind==="start"){timerBellTone(988,0,.22,.11);return;}
 [[784,0],[988,.16],[1175,.34],[988,.53],[1318,.74]].forEach(x=>timerBellTone(x[0],x[1],.34,.12));
}
function timerSnapshot(){
 if(!data)return;
 data.planning=data.planning||{items:[],sessions:[]};
 data.planning.timer={left:timer.left,duration:timer.duration,on:timer.on,endsAt:timer.endsAt,mode:timer.mode,activity:timer.activity,sessionSaved:timer.sessionSaved};
}
function persistTimerState(){timerSnapshot();return save();}
function restoreTimerState(){
 const saved=data&&data.planning&&data.planning.timer;
 if(saved&&typeof saved==="object"){
  timer.duration=Math.max(60,Number(saved.duration)||5400);
  timer.left=Math.max(0,Math.min(timer.duration,Number(saved.left)||0));
  timer.mode=saved.mode||"study";timer.activity=saved.activity||"";
  timer.sessionSaved=!!saved.sessionSaved;timer.on=!!saved.on;timer.endsAt=Number(saved.endsAt)||null;
 }
 if(timer.on&&timer.endsAt){
  timer.left=Math.max(0,Math.ceil((timer.endsAt-Date.now())/1000));
  if(timer.left<=0){completeTimer();return;}
  timer.id=setInterval(syncTimerClock,250);
 }else{timer.on=false;timer.endsAt=null;}
 updateTimer();
}
function msg(t){let e=$("#toast");if(!e)return;e.textContent=t;e.classList.add("show");clearTimeout(e._x);e._x=setTimeout(()=>e.classList.remove("show"),2400)}
function encode(buf){let b=new Uint8Array(buf),s="";for(let x of b)s+=String.fromCharCode(x);return btoa(s)}function decode(s){let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
async function enc(s){let iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(s));return {iv:encode(iv),cipher:encode(cipher)}}
async function dec(x){return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:decode(x.iv)},key,decode(x.cipher)))}
function vault(){try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){return null}}

function migratePrepFichamentos(){
 const p=data.prep||(data.prep={});
 if(p.fichamentosMigrated)return false;
 p.fichamentos=Array.isArray(p.fichamentos)?p.fichamentos:[];
 (p.readings||[]).forEach((row,i)=>{
  const body=String(row.notes||"").trim();if(!body)return;
  const title=String(row.title||"Leitura sem título").trim();
  p.fichamentos.push({
   id:"ficha-migrada-"+i,
   title:"Fichamento — "+title,
   reference:[title,row.date?"Leitura em "+row.date:"",row.start&&row.end?"páginas "+row.start+"–"+row.end:""].filter(Boolean).join(" · "),
   body,
   migrated:true,
   updatedAt:new Date().toISOString()
  });
 });
 p.fichamentosDraft=p.fichamentosDraft||{title:"",reference:"",body:""};
 p.fichamentosActive=p.fichamentosActive||"";
 p.fichamentosMigrated=true;
 return true;
}
function addCadernoEntry(section,title,body,meta={}){
 const p=data.prep||(data.prep={});p.cadernoEntries=Array.isArray(p.cadernoEntries)?p.cadernoEntries:[];
 const entry={id:"caderno-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),section,title:String(title||"Registro sem título").trim(),body:String(body||""),tag:meta.tag||"",subtitle:meta.subtitle||"",reference:meta.reference||"",origin:meta.origin||"",createdAt:meta.createdAt||new Date().toISOString()};
 p.cadernoEntries.unshift(entry);return entry;
}
function migratePrepCaderno(){
 const p=data.prep||(data.prep={});
 if(p.cadernoArchiveMigrated)return false;
 p.cadernoEntries=Array.isArray(p.cadernoEntries)?p.cadernoEntries:[];
 const add=(section,title,body,meta={})=>{
  if(!String(body||"").trim())return;
  p.cadernoEntries.push({id:"caderno-migrado-"+section+"-"+p.cadernoEntries.length,title:String(title||"Registro anterior"),body:String(body),section,tag:meta.tag||"",subtitle:meta.subtitle||"",reference:meta.reference||"",origin:meta.origin||"",createdAt:meta.createdAt||new Date().toISOString(),migrated:true});
 };
 const migratedReadingBodies=new Set();
 (p.fichamentos||[]).forEach(n=>{
  const fromReading=!!n.migrated;
  add(fromReading?"reading":"fichamentos",fromReading?String(n.title||"Fichamento").replace(/^Fichamento\s*[—-]\s*/i,""):n.title,n.body,{
   tag:fromReading?"Leitura migrada":"Fichamento",
   subtitle:fromReading?"Anotações de leitura anteriores":"",
   reference:n.reference||"",
   origin:fromReading?"Plano de leitura":"Fichamentos",
   createdAt:n.updatedAt||""
  });
  if(fromReading&&String(n.body||"").trim())migratedReadingBodies.add(String(n.body).trim());
 });
 (p.readings||[]).forEach(row=>{
  const body=String(row.notes||"").trim();if(!body||migratedReadingBodies.has(body))return;
  add("reading",row.title||"Leitura",body,{tag:"Anotações de leitura",subtitle:[row.date,row.start&&row.end?"páginas "+row.start+"–"+row.end:""].filter(Boolean).join(" · "),origin:"Plano de leitura"});
 });
 Object.entries(p.themeNotes||{}).forEach(([key,body])=>{
  const number=Number(key)+1;
  add("written","Tema "+number,body,{tag:"Tema "+number,subtitle:["Informação como objeto de estudo da Ciência da Informação","Ciência da Informação: perspectivas epistemológicas e dimensões sociais","Interdisciplinaridade na Ciência da Informação"][number-1]||"",origin:"Prova escrita"});
 });
 add("written","Anotações gerais da prova escrita",p.notes,{tag:"Anotações gerais",origin:"Prova escrita"});
 (p.oralNotes||[]).forEach(n=>add("oral",n.title||"Anotações da prova oral",n.body,{tag:"Prova oral",origin:"Prova oral",createdAt:n.updatedAt||""}));
 add("oral","Anotações gerais da prova oral",p.oral,{tag:"Anotações gerais",origin:"Prova oral"});
 (p.notebook||[]).forEach(n=>add("free",n.title||"Anotação livre",n.body,{tag:"Anotação livre",origin:"Anotações livres",createdAt:n.updatedAt||""}));
 p.themeDrafts=p.themeDrafts||{};
 p.writtenDraft=p.writtenDraft||"";
 p.oralNotesDraft=p.oralNotesDraft||{title:"",body:""};
 p.fichamentosDraft=p.fichamentosDraft||{title:"",reference:"",body:""};
 p.notebookDraft=p.notebookDraft||{title:"",body:""};
 p.cadernoArchiveMigrated=true;
 return true;
}
function cadernoArchiveSection(section,title,description,emptyText){
 const entries=(data.prep.cadernoEntries||[]).filter(x=>x.section===section).slice().sort((a,b)=>String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
 let h='<section class="card archive-library"><div class="cardhead"><div><h2>'+title+'</h2><p class="small">'+description+'</p></div><span class="small">'+entries.length+' registro(s)</span></div>';
 if(!entries.length)return h+'<div class="empty">'+emptyText+'</div></section>';
 h+=entries.map(e=>'<article class="archive-entry"><div class="archive-entry-head"><div>'+(e.tag?'<span class="archive-entry-tag">'+esc(e.tag)+'</span>':'')+'<h3>'+esc(e.title||"Registro")+'</h3>'+(e.subtitle?'<p class="small">'+esc(e.subtitle)+'</p>':'')+(e.reference?'<p class="small">'+esc(e.reference)+'</p>':'')+'</div><button type="button" class="btn-small danger" data-archive-delete="'+esc(e.id)+'">Excluir</button></div><div class="archive-entry-body">'+esc(e.body||"")+'</div><p class="archive-entry-meta">'+(e.origin?"Origem: "+esc(e.origin)+" · ":"")+"Salvo em "+(e.createdAt?new Date(e.createdAt).toLocaleString("pt-BR"):"data anterior")+'</p></article>').join("");
 return h+'</section>';
}
async function openPanel(){try{
 const keyName="ppgcinf.autoKey.v1";let token=localStorage.getItem(keyName);
 if(!token){token=encode(crypto.getRandomValues(new Uint8Array(32)));localStorage.setItem(keyName,token)}
 const raw=await crypto.subtle.importKey("raw",decode(token),"PBKDF2",false,["deriveKey"]);
 const salt=new Uint8Array(16);
 key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:1000,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
 const v=vault();
 if(v&&v.iv&&v.cipher){data=JSON.parse(await dec({iv:v.iv,cipher:v.cipher}));data.prep=data.prep||{};data.prep.themeNotes=data.prep.themeNotes||{};data.prep.themeDrafts=data.prep.themeDrafts||{};data.prep.writtenDraft=data.prep.writtenDraft||"";data.prep.cadernoEntries=Array.isArray(data.prep.cadernoEntries)?data.prep.cadernoEntries:[];data.prep.readings=data.prep.readings||[];data.prep.oralNotes=Array.isArray(data.prep.oralNotes)?data.prep.oralNotes:[];data.prep.oralNotesDraft=data.prep.oralNotesDraft||{title:"",body:""};data.prep.oralNotesActive=data.prep.oralNotesActive||"";data.prep.oral=data.prep.oral||"";data.prep.notebook=Array.isArray(data.prep.notebook)?data.prep.notebook:[];data.prep.notebookDraft=data.prep.notebookDraft||{title:"",body:""};data.prep.notebookActive=data.prep.notebookActive||"";data.prep.fichamentos=Array.isArray(data.prep.fichamentos)?data.prep.fichamentos:[];data.prep.fichamentosDraft=data.prep.fichamentosDraft||{title:"",reference:"",body:""};data.prep.fichamentosActive=data.prep.fichamentosActive||"";data.research.matrix=Array.isArray(data.research.matrix)?data.research.matrix:[];data.timerSoundEnabled=data.timerSoundEnabled!==false;data.projectPlan=data.projectPlan||{searches:[]};data.projectPlan.searches=data.projectPlan.searches||[];data.planning=data.planning||{items:[],sessions:[]};data.planning.items=Array.isArray(data.planning.items)?data.planning.items:[];data.planning.sessions=Array.isArray(data.planning.sessions)?data.planning.sessions:[]}else{data=fresh();await save()}
 const migratedFichamentos=migratePrepFichamentos();const migratedCaderno=migratePrepCaderno();if(migratedFichamentos||migratedCaderno)await save();
 data.timerSoundEnabled=data.timerSoundEnabled!==false;restoreTimerState();
 $("#appShell").hidden=false;render();
 }catch(err){console.error("Falha ao iniciar PPGCINF:",err);$("#appShell").hidden=false;$("#viewRoot").innerHTML='<section class="card"><h1>Não foi possível abrir o painel</h1><p>O navegador não conseguiu ler os dados locais. Detalhe: <b>'+esc(err&&err.name?err.name:"erro desconhecido")+'</b> — '+esc(err&&err.message?err.message:"sem detalhes")+'</p><p>Se você ainda não cadastrou informações importantes, pode reiniciar o armazenamento deste site. Isso apaga somente os dados locais deste painel neste navegador.</p><button class="btn primary" id="resetLocal">Reiniciar painel</button></section>';const rb=$("#resetLocal");if(rb)rb.addEventListener("click",()=>{if(!confirm("Apagar os dados locais deste painel e começar do zero? Esta ação não pode ser desfeita."))return;try{localStorage.removeItem(KEY);localStorage.removeItem("ppgcinf.autoKey.v1");location.reload()}catch(e){alert("O navegador está bloqueando o armazenamento local. Permita dados do site e recarregue.")}})}}
let saveVersion=0;
function setSaveIndicator(label,state){
 const el=$("#saveIndicator");if(!el)return;
 el.textContent=label;el.className="save-indicator"+(state?" "+state:"");
}
async function save(){
 if(!data||!key)return;
 const snapshot=JSON.stringify(data),version=++saveVersion;
 setSaveIndicator("Salvando…","saving");
 queue=queue.catch(()=>{}).then(async()=>{
  const encrypted=await enc(snapshot);
  localStorage.setItem(KEY,JSON.stringify({iv:encrypted.iv,cipher:encrypted.cipher}));
 });
 try{
  await queue;
  if(version===saveVersion)setSaveIndicator("Salvo neste navegador","saved");
 }catch(error){
  if(version===saveVersion)setSaveIndicator("Falha ao salvar","error");
  throw error;
 }
}
function set(obj,path,val){let p=path.split("."),o=obj;for(let i=0;i<p.length-1;i++)o=o[p[i]];o[p[p.length-1]]=val}
function tabs(items,active,attr){let cls=attr==="research-tab"?"subnav research-subnav":"subnav";return '<div class="'+cls+'">'+items.map(x=>'<button class="'+(x[0]===active?"active":"")+'" data-'+attr+'="'+x[0]+'">'+x[1]+'</button>').join("")+'</div>'}
function checks(items){return '<div class="checklist">'+items.map(x=>'<label class="check '+(data.checks[x[0]]?"done":"")+'"><input type="checkbox" data-check="'+x[0]+'" '+(data.checks[x[0]]?"checked":"")+'><span><strong>'+esc(x[1])+'</strong><small>'+esc(x[2])+'</small></span></label>').join("")+'</div>'}
function prog(items){let n=items.filter(x=>data.checks[x[0]]).length;return {n,total:items.length,p:pct(n,items.length)}}
function checklist(title,desc,items,aside){let p=prog(items);return '<div class="grid g2"><section class="card"><div class="cardhead"><div><h2>'+title+'</h2><p class="small">'+desc+'</p></div><span class="pill rose">'+p.n+'/'+p.total+'</span></div><div class="bar"><span style="width:'+p.p+'%"></span></div>'+checks(items)+'</section><section class="card">'+aside+'</section></div>'}
function status(e){if(e.kind==="prob")return '<span class="status prob">Data provável</span>';if(e.kind==="tbd")return '<span class="status">A confirmar</span>';return '<span class="status '+(days(e.date)<=14?"soon":"")+'">'+(days(e.date)===0?"Hoje":days(e.date)+" dias")+'</span>'}
function timeline(){return '<section class="card"><div class="cardhead"><div><h2>Cronograma oficial</h2><p class="small">Item 7 do edital. Resultados prováveis podem mudar; confirme nos canais oficiais.</p></div><span class="pill rose">Edital 7/2026</span></div><div class="timeline">'+EVENTS.map(e=>'<div class="timeline-row"><div class="dot"></div><div class="timeline-date">'+fmt(e.date)+'</div><div class="timeline-content"><strong>'+esc(e.title)+'</strong><small>'+esc(e.detail)+'</small>'+status(e)+'</div></div>').join("")+'</div></section>'}
function docsAside(){return '<h2>Dados da inscrição</h2><div class="info">Taxa: R$ 250. <a href="https://sigaa.unb.br/sigaa/public" target="_blank" rel="noopener">Abrir SIGAA</a></div><div class="field"><label>Linha de pesquisa em avaliação</label><select data-field="research.line"><option value="">Ainda em análise</option><option '+(data.research.line==="Linha 1"?"selected":"")+' value="Linha 1">Linha 1 · Produção, socialização e usos</option><option '+(data.research.line==="Linha 2"?"selected":"")+' value="Linha 2">Linha 2 · Gestão, tecnologias e organização</option></select></div><div class="field"><label>Até duas diretrizes em avaliação</label><input data-field="research.directions" value="'+esc(data.research.directions||"")+'" placeholder="Ex.: Linha 1 · Diretriz 4"></div>'}
function transAside(){let s='<h2>Memorial descritivo/narrativo</h2><p class="small">O edital pede os elementos abaixo. Desenvolva cada parte no seu tempo e compartilhe somente o que considerar necessário.</p><div class="info rose"><b>Vagas trans:</b> 2 vagas adicionais. Autodeclaração (Anexo VII) e memorial são anexados na inscrição; a confirmação é feita pela COPEAA-UnB.</div>';[["trajectory","Trajetória social"],["transition","Vivência da transição corporal e/ou social"],["affirmation","Processo de afirmação da identidade"],["prejudice","Prejuízos vivenciados em decorrência da transição"],["expectations","Expectativas de ingresso na Universidade"],["community","Importância da formação para a comunidade LGBTI"]].forEach(x=>s+='<div class="field"><label>'+x[1]+'</label><textarea class="large" data-field="memorial.'+x[0]+'">'+esc(data.memorial[x[0]]||"")+'</textarea></div>');s+='<div class="field"><label>Observações pessoais</label><textarea data-field="memorial.notes">'+esc(data.memorial.notes||"")+'</textarea></div><div class="privacy">Memorial é documento diferente do projeto de pesquisa anônimo. Texto criptografado no navegador.</div>';return s}
function proficiencyAside(){return '<div class="info green"><b>Regra para pessoas trans:</b> item 3.5.9.5 permite apresentar a proficiência depois, até a integralização dos créditos em disciplinas. O certificado continua necessário, mas não bloqueia a inscrição.</div><h2>Exames e pontuações</h2>'+[["Cambridge PET","60%"],["Michigan ECPE","H (Honors)"],["CEFR · 2 Skills (R)","B1 · 60%"],["TOEFL ITP Level 1","460"],["IELTS","6,0"],["TOEFL iBT","80"],["TOEFL PBT","550"],["TOEFL CBT","190"]].map(x=>'<div class="criteria"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join("")+'<p class="small">Outras comprovações: um ano de ensino médio em escola bilíngue; cursos reconhecidos somando 500 horas; Inglês sem Fronteiras presencial com 500 horas; ou diploma de Letras com habilitação, nos termos do edital.</p><div class="field mt"><label>Opção que pretendo utilizar</label><input data-field="profile.proficiencyPlan" value="'+esc(data.profile.proficiencyPlan||"")+'"></div><div class="field"><label>Minha data-alvo pessoal</label><input type="date" data-field="profile.proficiencyTarget" value="'+esc(data.profile.proficiencyTarget||"")+'"></div><div class="field"><label>Notas / instituições / custos</label><textarea data-field="profile.proficiencyNotes">'+esc(data.profile.proficiencyNotes||"")+'</textarea></div>'}
function fileList(){if(!data.attachments.length)return '<div class="empty">Nenhum arquivo anexado.</div>';return data.attachments.map(f=>'<div class="file"><div><b>'+esc(f.name)+'</b><small>'+esc(f.area)+' · '+Math.round(f.size/1024)+' KB</small></div><div class="file-actions"><button class="btn-small" data-open-file="'+f.id+'">Abrir</button><button class="btn-small" data-remove-file="'+f.id+'">Excluir</button></div></div>').join("")}
function planningTabsHtmlUnB(){
 return '<div class="subnav planning-subnav"><button class="'+(planningTab==="agenda"?"active":"")+'" data-planning-tab="agenda">Agenda</button><button class="'+(planningTab==="calendar"?"active":"")+'" data-planning-tab="calendar">Calendário</button><button class="'+(planningTab==="timer"?"active":"")+'" data-planning-tab="timer">Timer</button></div>';
}
function planning(){
 if(planningTab==="calendar")return planningCalendar();
 if(planningTab==="timer")return planningTimer();
 return planningAgenda();
}
function planningAgenda(){
 const items=((data.planning&&data.planning.items)||[]).slice().sort((a,b)=>(a.date||"").localeCompare(b.date||""));
 const upcoming=EVENTS.filter(e=>e.date&&e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
 const groups=[
  {title:"Inscrição e documentos",desc:"Projeto, dados pessoais, documentos e envio pelo SIGAA.",tasks:TASKS.application.concat(TASKS.documents),tab:"application"},
  {title:"Pedido de isenção",desc:"Critérios, comprovantes, envio e acompanhamento do resultado.",tasks:TASKS.waiver,tab:"waiver"},
  {title:"Ações afirmativas",desc:"Autodeclaração, memorial e acompanhamento da COPEAA.",tasks:TASKS.trans,tab:"trans"},
  {title:"Currículo Lattes",desc:"Formação, experiências, produção e atualização.",tasks:TASKS.lattes,tab:"lattes"},
  {title:"Proficiência",desc:"Exame aceito, plano de estudo e certificado.",tasks:TASKS.proficiency,tab:"proficiency"}
 ];
 let h=planningTabsHtmlUnB()+'<div class="planning-page-intro"><div class="eyebrow">ORGANIZAÇÃO DO MESTRADO</div><h2>Agenda</h2><p class="small">Organize suas tarefas pessoais e acompanhe as etapas do processo seletivo em um só lugar.</p></div>';
 h+='<section class="card agenda-add-card"><div class="cardhead"><div><h2>Adicionar atividade</h2><p class="small">Crie uma tarefa, meta de estudo ou etapa do projeto.</p></div></div><form id="planItemForm"><div class="field"><label for="planItemTitle">Atividade</label><input id="planItemTitle" name="title" required maxlength="120" placeholder="Ex.: revisar o recorte do projeto"></div><div class="formgrid"><div class="field"><label for="planItemDate">Data</label><input id="planItemDate" name="date" type="date" value="'+today()+'" required></div><div class="field"><label for="planItemArea">Área</label><select id="planItemArea" name="area"><option>Seleção</option><option>Pesquisa</option><option>Preparação</option><option>Proficiência</option><option>Outro</option></select></div></div><div class="field"><label for="planItemDetail">Observações</label><textarea id="planItemDetail" name="detail" rows="2" placeholder="Material, referência ou próximo passo..."></textarea></div><button class="primary" type="submit">Adicionar à agenda</button></form></section>';
 h+='<section class="card mt agenda-upcoming-card"><div class="cardhead"><div><h2>Próximos marcos do edital</h2><p class="small">Prazos oficiais e datas prováveis do cronograma.</p></div><span class="pill rose">'+upcoming.length+' próximos</span></div><div class="agenda-upcoming-list">'+(upcoming.length?upcoming.map(e=>'<div class="event"><div class="datebox"><b>'+fmt(e.date)+'</b><small>'+e.date.slice(0,4)+'</small></div><div class="agenda-upcoming-main"><strong>'+esc(e.title)+'</strong><p>'+esc(e.detail)+'</p></div>'+status(e)+'</div>').join(""):'<div class="empty">Não há próximos marcos listados.</div>')+'</div></section>';
 h+='<section class="card mt"><div class="cardhead"><div><h2>Meu plano de atividades</h2><p class="small">As atividades são privadas e ficam salvas no cofre local deste painel.</p></div><span class="pill rose">'+items.filter(x=>!x.done).length+' pendentes</span></div><div class="agenda-items">'+(items.length?items.map(x=>'<article class="agenda-item '+(x.done?"is-done":"")+'"><div class="agenda-item-date">'+(x.date?fmt(x.date):"Sem data")+'<small>'+esc(x.area||"Outro")+'</small></div><div class="agenda-item-body"><strong>'+esc(x.title)+'</strong>'+(x.detail?'<p>'+esc(x.detail)+'</p>':'')+'</div><div class="agenda-item-actions"><button class="secondary" type="button" data-plan-done="'+esc(x.id)+'">'+(x.done?"Reabrir":"Concluir")+'</button><button class="btn-small" type="button" data-plan-delete="'+esc(x.id)+'">Excluir</button></div></article>').join(""):'<div class="empty">Sua agenda pessoal está vazia. Adicione uma atividade acima para começar.</div>')+'</div></section>';
 h+='<section class="card mt"><div class="cardhead"><div><h2>Frentes de trabalho</h2><p class="small">As listas completas ficam em suas áreas, sem misturar todas as pendências na Agenda.</p></div></div><div class="grid g3 agenda-groups">'+groups.map(g=>{const done=g.tasks.filter(t=>data.checks[t[0]]).length;return '<article class="agenda-group"><div><span class="eyebrow">'+done+'/'+g.tasks.length+' CONCLUÍDAS</span><h3>'+g.title+'</h3><p class="small">'+g.desc+'</p><div class="bar"><span style="width:'+pct(done,g.tasks.length)+'%"></span></div></div><button class="secondary" type="button" data-plan-nav="selection" data-plan-tab="'+g.tab+'">Abrir lista →</button></article>';}).join("")+'</div></section>';
 $("#viewRoot").innerHTML=h;
 const form=$("#planItemForm");
 if(form)form.addEventListener("submit",async e=>{e.preventDefault();const x=Object.fromEntries(new FormData(form).entries());data.planning=data.planning||{items:[],sessions:[]};data.planning.items=data.planning.items||[];data.planning.items.push({id:"plan-"+Date.now(),date:x.date,title:x.title.trim(),area:x.area,detail:(x.detail||"").trim(),done:false});await save();refreshCurrentPage();msg("Atividade adicionada à agenda.");});
}
function planningCalendar(){
 $("#viewRoot").innerHTML=planningTabsHtmlUnB()+calendarPage();
 const prev=$("#calPrev"),next=$("#calNext"),now=$("#calToday");
 if(prev)prev.addEventListener("click",()=>{calDate=new Date(calDate.getFullYear(),calDate.getMonth()-1,1);planningCalendar();});
 if(next)next.addEventListener("click",()=>{if(calDate.getFullYear()===2027&&calDate.getMonth()>=5)return;calDate=new Date(calDate.getFullYear(),calDate.getMonth()+1,1);planningCalendar();});
 if(now)now.addEventListener("click",()=>{calDate=new Date();calSelected=today();planningCalendar();});
 // Os cliques nos dias são tratados pelo listener delegado em bindGlobal().
}
function planningTimer(){
 $("#viewRoot").innerHTML=planningTabsHtmlUnB()+'<div class="planning-page-intro"><div class="eyebrow">CENTRAL DE FOCO</div><h2>Timer</h2><p class="small">Blocos de concentração, pausas e uma simulação completa da prova escrita.</p></div><section class="card focus-timer"><div class="timer-presets"><button type="button" data-timer-preset="study" class="'+(timer.mode==="study"?"active":"")+'">Estudo · 90 min</button><button type="button" data-timer-preset="short" class="'+(timer.mode==="short"?"active":"")+'">Pausa curta · 15 min</button><button type="button" data-timer-preset="long" class="'+(timer.mode==="long"?"active":"")+'">Pausa longa · 30 min</button><button type="button" data-timer-preset="exam" class="'+(timer.mode==="exam"?"active":"")+'">Prova escrita · 3 h</button></div><div class="focus-clock" id="timerClock">'+timeText()+'</div><p class="focus-status" id="timerStatus">'+(timer.on?"Contagem em andamento":timer.left<timer.duration?"Pausado · tempo preservado":"Pronto para começar")+'</p><label class="timer-sound-toggle"><input id="timerSoundToggle" type="checkbox" '+(data.timerSoundEnabled!==false?"checked":"")+'><span><strong>Som do timer</strong><small>Toque ao iniciar e sininhos ao terminar.</small></span></label><div class="focus-settings"><div class="field"><label for="timerMinutes">Duração personalizada (minutos)</label><input id="timerMinutes" type="number" min="1" max="240" value="'+Math.round(timer.duration/60)+'"></div><div class="field"><label for="timerActivity">Atividade (opcional)</label><input id="timerActivity" maxlength="120" value="'+esc(timer.activity||"")+'" placeholder="Ex.: leitura de um artigo, fichamento..."></div></div><div class="buttonrow focus-controls"><button class="primary" id="timerStart" type="button">'+(timer.on?"Em andamento":"Iniciar")+'</button><button class="secondary" id="timerPause" type="button">Pausar</button><button class="secondary" id="timerReset" type="button">Reiniciar</button><button class="secondary" id="timerFinish" type="button">Finalizar e salvar</button></div></section><section class="card mt"><div class="cardhead"><div><h2>Sessões recentes</h2><p class="small">Histórico de tempo concluído pelo Timer.</p></div></div><div class="agenda-items">'+(((data.planning&&data.planning.sessions)||[]).slice().reverse().slice(0,8).map(x=>'<article class="agenda-item"><div class="agenda-item-date">'+fmt(x.date)+'<small>'+Math.round(x.minutes)+' min</small></div><div class="agenda-item-body"><strong>'+esc(x.activity||"Sessão de estudo")+'</strong><p>'+esc(x.modeLabel||"Estudo")+'</p></div></article>').join("")||'<div class="empty">Nenhuma sessão registrada ainda.</div>')+'</div></section>';
 const soundToggle=$("#timerSoundToggle");if(soundToggle)soundToggle.addEventListener("change",async()=>{data.timerSoundEnabled=soundToggle.checked;await save();msg(soundToggle.checked?"Sons ativados.":"Sons desativados.");});
 const mins=$("#timerMinutes"),activity=$("#timerActivity");
 if(mins)mins.addEventListener("change",()=>{const n=Math.max(1,Math.min(240,Number(mins.value)||90));pause();timer.mode="custom";timer.duration=n*60;timer.left=timer.duration;timer.sessionSaved=false;timer.endsAt=null;persistTimerState();planningTimer();});
 if(activity)activity.addEventListener("input",()=>{timer.activity=activity.value;});
 if(activity)activity.addEventListener("change",()=>persistTimerState());
 $$("[data-timer-preset]").forEach(b=>b.addEventListener("click",()=>{const settings={study:90,short:15,long:30,exam:180},mode=b.dataset.timerPreset;pause();timer.mode=mode;timer.duration=settings[mode]*60;timer.left=timer.duration;timer.sessionSaved=false;timer.endsAt=null;persistTimerState();planningTimer();}));
 const start=$("#timerStart"),stop=$("#timerPause"),reset=$("#timerReset"),finish=$("#timerFinish");
 if(start)start.addEventListener("click",()=>startTimer());
 if(stop)stop.addEventListener("click",()=>pause());
 if(reset)reset.addEventListener("click",()=>resetTimer());
 if(finish)finish.addEventListener("click",async()=>{if(timer.sessionSaved)return;const hadElapsed=timer.left<timer.duration;if(timer.on)pause();if(hadElapsed&&timer.left>0)playTimerChime("end");await timerSaveSession();timer.left=timer.duration;timer.endsAt=null;timer.on=false;timer.sessionSaved=false;await persistTimerState();planningTimer();});
}
async function timerSaveSession(){
 if(timer.sessionSaved)return;
 const minutes=Math.floor((timer.duration-timer.left)/60);
 timer.sessionSaved=true;
 if(minutes<1){msg("Sessão inferior a 1 minuto não foi registrada.");await persistTimerState();return;}
 if(timer.mode==="short"||timer.mode==="long"){msg("Pausas não entram no tempo de estudo.");await persistTimerState();return;}
 data.planning=data.planning||{items:[],sessions:[]};data.planning.sessions=data.planning.sessions||[];
 const labels={study:"Estudo",exam:"Simulação da prova",custom:"Sessão personalizada"};
 data.planning.sessions.push({id:"session-"+Date.now(),date:today(),minutes,activity:(timer.activity||"").trim(),mode:timer.mode,modeLabel:labels[timer.mode]||"Estudo"});
 await persistTimerState();msg(minutes+" min registrados no histórico.");
}

function monitorDate(value){
 if(!value)return "ainda não realizada";
 const date=new Date(value);
 if(Number.isNaN(date.getTime()))return "data indisponível";
 return date.toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
}
function updateEditalMonitorBanner(){
 const box=$("#editalMonitorBanner");if(!box)return;
 if(!editalMonitor||editalMonitor.checkStatus==="waiting"){
  box.innerHTML='<section class="monitor-status monitor-waiting"><div><b>Monitoramento do edital configurado</b><p>A primeira conferência automática está pendente. O painel consulta as fontes oficiais uma vez por dia, aproximadamente às 8h (horário de Brasília).</p></div><a href="https://ppgcinf.fci.unb.br/pt/component/k2/item/4949-edital-de-selecao-de-aluno-regular-mestrado-e-doutorado-2027-2" target="_blank" rel="noopener">Abrir edital oficial</a></section>';return;
 }
 const change=editalMonitor.latestChange||null;
 const seen=change&&localStorage.getItem("ppgcinf.edital.seen.v1")===change.id;
 if(change&&!seen){
  const changedDoc=!!change.documentChanged;
  box.innerHTML='<section class="monitor-alert"><div class="monitor-alert-kicker">ATENÇÃO · ALTERAÇÃO DETECTADA</div><h2>O edital ou o cronograma do PPGCINF foi atualizado.</h2><p>'+(changedDoc?'O arquivo do edital em PDF mudou desde a última conferência.':'A página oficial do edital ou a listagem de editais vigentes foi modificada.')+'</p><div class="monitor-alert-meta">Alteração detectada em '+monitorDate(change.detectedAt)+'. Confira o documento original antes de atualizar seu planejamento.</div><div class="monitor-alert-actions"><a class="primary" href="'+esc(change.documentUrl||"https://ppgcinf.fci.unb.br/pt/component/k2/item/4949-edital-de-selecao-de-aluno-regular-mestrado-e-doutorado-2027-2")+'" target="_blank" rel="noopener">Conferir edital atualizado</a><a class="secondary" href="'+esc(change.listingUrl||"https://ppgcinf.fci.unb.br/pt/component/k2/itemlist/category/31-vigente")+'" target="_blank" rel="noopener">Ver editais vigentes</a><label class="monitor-ack-check"><input type="checkbox" data-edital-ack="'+esc(change.id)+'"><span>Li e conferi o edital atualizado</span></label></div></section>';return;
 }
 if(editalMonitor.checkStatus==="error"){
  box.innerHTML='<section class="monitor-status monitor-error"><div><b>Não foi possível conferir o edital automaticamente.</b><p>Última tentativa: '+monitorDate(editalMonitor.lastCheckedAt)+'. '+esc(editalMonitor.lastError||"Erro de conexão")+'</p></div><button type="button" data-monitor-refresh>Verificar novamente</button></section>';return;
 }
 box.innerHTML='<section class="monitor-status monitor-ok"><div><b>Monitoramento automático ativo</b><p>Última conferência: '+monitorDate(editalMonitor.lastCheckedAt)+'. Verificação automática uma vez ao dia, aproximadamente às 8h (horário de Brasília). Enquanto esta página estiver aberta, o aviso de novas detecções é atualizado a cada 10 minutos. Nenhuma alteração nova pendente de leitura.</p></div><a href="https://ppgcinf.fci.unb.br/pt/component/k2/item/4949-edital-de-selecao-de-aluno-regular-mestrado-e-doutorado-2027-2" target="_blank" rel="noopener">Consultar edital oficial</a></section>';
}
async function loadEditalMonitor(){
 try{
  const response=await fetch("monitoramento.json?ts="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("Resposta HTTP "+response.status);
  editalMonitor=await response.json();
 }catch(error){
  editalMonitor={checkStatus:"error",lastCheckedAt:new Date().toISOString(),lastError:error&&error.message?error.message:"Falha ao ler o estado do monitoramento",latestChange:editalMonitor&&editalMonitor.latestChange||null};
 }
 updateEditalMonitorBanner();
}
function home(){
const all=Object.values(TASKS).flat(),done=all.filter(x=>data.checks[x[0]]).length,progress=pct(done,all.length);
const upcoming=EVENTS.filter(e=>e.date&&e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date));
const next=upcoming[0];
const pending=all.filter(x=>!data.checks[x[0]]).slice(0,4);
const cards=[
["planning","Planejamento","Agenda, calendário e timer de estudos."],
["selection","Seleção","Prazos, inscrição, documentos, isenção, Lattes e proficiência."],
["research","Pesquisa","Tema, pergunta, corpus, referências e projeto."],
["prep","Preparação","Temas da prova, plano de leitura e avaliações."]
];
let h='<div id="editalMonitorBanner"></div><div class="grid metrics">'+
'<section class="card"><div class="eyebrow">ANDAMENTO GERAL</div><div class="metric-value">'+progress+'%</div><div class="small">'+done+' de '+all.length+' tarefas concluídas</div><div class="bar mt"><span style="width:'+progress+'%"></span></div></section>'+
'<section class="card"><div class="eyebrow">PRÓXIMO PRAZO</div>'+(next?'<div class="metric-value">'+days(next.date)+'</div><div class="small">dia(s) · '+fmt(next.date)+'</div><h3 class="mt">'+esc(next.title)+'</h3>':'<div class="metric-value">—</div><div class="small">Nenhum prazo futuro listado</div>')+'</section>'+
'<section class="card"><div class="eyebrow">ETAPAS NO CRONOGRAMA</div><div class="metric-value">'+upcoming.length+'</div><div class="small">marcos futuros cadastrados no edital</div></section>'+
'<section class="card"><div class="eyebrow">TAREFAS PENDENTES</div><div class="metric-value">'+(all.length-done)+'</div><div class="small">itens ainda não marcados como concluídos</div></section></div>';
h+='<div class="grid g2 mt"><section class="card"><div class="cardhead"><div><h2>Progresso das etapas</h2><p class="small">Acompanhamento geral da candidatura e da preparação.</p></div><span class="pill rose">'+progress+'%</span></div><div class="bar"><span style="width:'+progress+'%"></span></div><p class="small">'+done+' de '+all.length+' tarefas concluídas.</p></section><section class="card"><div class="cardhead"><div><h2>Próximo prazo</h2><p class="small">Próximo marco do cronograma do edital.</p></div></div>'+(next?'<h3>'+esc(next.title)+'</h3><div class="date-chip">'+fmt(next.date)+'</div><p class="small">'+esc(next.detail)+'</p><span class="status '+(days(next.date)<=14?"soon":"")+'">'+(days(next.date)===0?"Hoje":days(next.date)+" dias")+'</span>':'<p class="small">Nenhum prazo futuro listado.</p>')+'</section></div>';
h+='<div class="grid g4 mt">'+cards.map(x=>'<section class="card"><h2>'+x[1]+'</h2><p class="small">'+x[2]+'</p><button class="secondary" data-home-nav="'+x[0]+'">Abrir seção →</button></section>').join("")+'</div>';
h+='<section class="card mt"><div class="cardhead"><div><h2>Próximas ações</h2><p class="small">Itens ainda pendentes no checklist geral.</p></div><span class="pill rose">'+pending.length+' exibidas</span></div>'+(pending.length?'<div class="timeline action-timeline">'+pending.map(x=>'<div class="timeline-row"><div class="dot"></div><div class="timeline-content"><strong>'+esc(x[1])+'</strong><small>'+esc(x[2])+'</small></div></div>').join("")+'</div>':'<p class="small">Tudo concluído por enquanto. Confira os próximos marcos do cronograma.</p>')+'</section>';
h+='<section class="card mt"><div class="cardhead"><div><h2>Informações essenciais</h2><p class="small">Dados centrais da seleção do mestrado acadêmico.</p></div><span class="pill rose">2º semestre de 2027</span></div><div class="grid g3"><div class="info"><b>Inscrições</b><br>25/01 a 05/03/2027<br><span class="small">Pelo SIGAA · taxa de R$ 250</span></div><div class="info"><b>Pedido de isenção</b><br>25 a 29/01/2027<br><span class="small">Envio por e-mail até 18h do dia 29</span></div><div class="info"><b>Prova escrita</b><br>31/03/2027 · 9h<br><span class="small">Presencial · 3 horas · 90 a 150 linhas</span></div></div><h3 class="mt">Linhas de pesquisa</h3><div class="grid g2"><div><b>1. Produção, socialização e usos da informação e do conhecimento</b><p class="small">Produção, circulação, mediação, apropriação e usos sociais da informação.</p></div><div><b>2. Gestão, tecnologias e organização da informação e do conhecimento</b><p class="small">Gestão, organização, representação, tecnologias e preservação da informação.</p></div></div><p class="small">A candidatura exige escolher uma linha e indicar até duas diretrizes de pesquisa. Todas as etapas eliminatórias exigem nota mínima 7,0.</p></section>';
h+='<section class="card mt home-milestones-card"><div class="cardhead"><div><h2>Próximos marcos do edital</h2><p class="small">Datas do cronograma; confirme eventuais atualizações oficiais.</p></div><span class="pill rose">2027</span></div><div class="home-milestones">'+upcoming.slice(0,4).map(e=>'<article class="home-milestone-item"><div class="home-milestone-date"><strong>'+dt(e.date).toLocaleDateString("pt-BR",{day:"2-digit"})+'</strong><span>'+dt(e.date).toLocaleDateString("pt-BR",{month:"short"}).replace(".","").toUpperCase()+'</span></div><div class="home-milestone-main"><div class="home-milestone-title-row"><strong>'+esc(e.title)+'</strong>'+status(e)+'</div><p class="home-milestone-detail">'+esc(e.detail)+'</p></div></article>').join("")+'</div><button class="secondary mt" data-home-nav="selection">Ver cronograma completo</button></section>';
$("#viewRoot").innerHTML=h;
$$("[data-home-nav]").forEach(b=>b.addEventListener("click",()=>{view=b.dataset.homeNav;render()}));
}
function selection(){let items=[["timeline","Prazos"],["application","Inscrição"],["documents","Documentos"],["waiver","Isenção"],["trans","Ações afirmativas"],["lattes","Lattes"],["proficiency","Proficiência"]],h=tabs(items,sTab,"selection-tab");
if(sTab==="timeline")h+=timeline();
if(sTab==="application")h+=checklist("Checklist da inscrição","SIGAA · 25/01/2027 a 05/03/2027, até 23h59.",TASKS.application,docsAside());
if(sTab==="waiver")h+=checklist("Pedido de isenção","25 a 29/01/2027 · pgcinf.selecao@unb.br.",TASKS.waiver,'<h2>Critérios e notas</h2><div class="info rose">O edital prevê isenção para servidores/as da FUnB e pessoas de baixa renda ou grupos hipossuficientes, mediante documentação. Para baixa renda, menciona família com renda igual ou inferior a um salário mínimo.</div><p class="small">Se deferido, anexar a decisão nos campos “comprovante de pagamento” e “Cópia da GRU”. Se indeferido, recursos em 04 e 05/02.</p><div class="field mt"><label>Protocolo / notas</label><textarea data-field="profile.waiverNotes">'+esc(data.profile.waiverNotes||"")+'</textarea></div>');
if(sTab==="trans")h+=checklist("Ações afirmativas para pessoas trans","Autodeclaração (Anexo VII), memorial e acompanhamento da COPEAA.",TASKS.trans,transAside());
if(sTab==="lattes")h+=checklist("Currículo Lattes","Obrigatório; atualizado há menos de 90 dias da inscrição. A trajetória também será considerada na prova oral.",TASKS.lattes,'<h2>Revisão do Lattes</h2><div class="info"><b>Prova oral:</b> relação entre produção intelectual, experiência acadêmica/profissional e projeto vale 1 ponto dos 10.</div><div class="field mt"><label>Data da última atualização</label><input type="date" data-field="profile.lattesUpdated" value="'+esc(data.profile.lattesUpdated||"")+'"></div><div class="field"><label>Experiências e produção para relacionar à pesquisa</label><textarea data-field="profile.lattesHighlights">'+esc(data.profile.lattesHighlights||"")+'</textarea></div><a href="https://lattes.cnpq.br/" target="_blank" rel="noopener">Acessar Plataforma Lattes</a>');
if(sTab==="proficiency")h+=checklist("Proficiência em inglês","Mestrado exige inglês; escolha uma comprovação aceita e planeje como obtê-la.",TASKS.proficiency,proficiencyAside());
if(sTab==="documents")h+='<div class="grid g2"><section class="card"><h2>Checklist documental</h2>'+checks(TASKS.documents)+'</section><section class="card"><h2>Arquivos do processo</h2><p class="small">Arquivos criptografados no navegador. Não são enviados ao GitHub.</p><div class="field mt"><label>Vincular à área</label><select id="fileArea"><option>Inscrição</option><option>Isenção</option><option>Ações afirmativas trans</option><option>Lattes</option><option>Proficiência</option><option>Projeto</option><option>Outro</option></select></div><label class="secondary" for="fileInput">+ Adicionar arquivo</label><input id="fileInput" type="file" multiple hidden><div class="mt" id="fileList">'+fileList()+'</div></section></div>';
$("#viewRoot").innerHTML=h;bindView()}
function field(label,path,val,placeholder,large){return '<div class="field"><label>'+label+'</label><textarea '+(large?'class="large"':'')+' data-field="'+path+'" placeholder="'+esc(placeholder||"")+'">'+esc(val||"")+'</textarea></div>'}
const RESEARCH_EXPORT_SECTIONS=[
 ["theme","Tema e pergunta"],["plan","Plano do projeto"],["works","Obras e autoria"],
 ["references","Referencial"],["matrix","Matriz de leitura"],["draft","Projeto de mestrado"],["ideas","Caderno de ideias"]
];
function getResearchExportSelection(){
 const current=data.research.exportSelection||{},result={};
 RESEARCH_EXPORT_SECTIONS.forEach(([id])=>result[id]=current[id]!==false);
 return result;
}
function researchExportToolbar(){
 const selection=getResearchExportSelection();
 return '<section class="research-export-toolbar"><div class="research-export-head"><div class="research-export-label"><b>Exportar</b><span>Baixe as partes selecionadas ou importe um documento para atualizar a Pesquisa.</span></div><div class="buttonrow"><button type="button" class="btn secondary research-save-inline" data-research-save>Salvar</button><button type="button" class="primary" id="exportResearchDoc">Exportar (.doc)</button><label class="btn top-control file-btn">Importar (.doc / .docx)<input id="researchImportInput" type="file" accept=".doc,.docx,.html,.htm" hidden></label></div></div><details class="research-export-options"><summary>Escolher partes para exportação</summary><div class="research-export-checks">'+RESEARCH_EXPORT_SECTIONS.map(([id,label])=>'<label class="check"><input type="checkbox" data-research-export="'+id+'" '+(selection[id]?'checked':'')+'><span><strong>'+label+'</strong></span></label>').join("")+'</div><p class="small">Na importação, somente as partes marcadas serão atualizadas. Partes vazias ou não reconhecidas são preservadas. Aceita o .doc exportado pelo painel e arquivos .docx salvos pelo Word. Se o Word salvar no formato antigo/binário .doc, converta para .docx antes de importar.</p></details></section>';
}
function exportResearchDoc(){
 const r=data.research||{},pp=data.projectPlan||{},selected=getResearchExportSelection();
 const section=(id,title,body)=>selected[id]?'<section><h2>'+title+'</h2>'+body+'</section>':"";
 const field=(label,value)=>'<h3>'+label+'</h3><p>'+esc(value||"")+'</p>';
 const record=(title,values)=>'<article><h3>'+title+'</h3>'+values.map(([label,value])=>'<p><b>'+label+':</b> '+esc(value||"")+'</p>').join("")+'</article>';
 const blocks=[];
 blocks.push(section("theme","1. Tema e pergunta",[
  field("Título provisório",r.title),field("Pergunta de pesquisa",r.question),field("Objetivo geral",r.objective),
  field("Objetivos específicos",r.specific),field("Justificativa e relevância",r.justification),
  field("Delimitação do objeto e corpus",r.delimitation),field("Metodologia em hipótese",r.method),
  field("Linha de pesquisa em avaliação",r.line),field("Diretrizes em avaliação",r.directions),
  field("Relação com o TCC",r.tcc)
 ].join("")));
 const tasks=[
  ["pp1","22/12–04/01 · Reconhecer o tema"],["pp2","05/01–18/01 · Mapear pesquisas existentes"],
  ["pp3","19/01–01/02 · Delimitar objeto e lacuna"],["pp4","02/02–15/02 · Construir teoria e método"],
  ["pp5","16/02–22/02 · Escrever primeira versão"],["pp6","23/02–01/03 · Revisar"],
  ["pp7","02/03–04/03 · Finalizar"]
 ];
 const planBody='<h3>Checklist do plano</h3>'+tasks.map(([id,label])=>'<p>'+esc(label)+' — '+(data.checks&&data.checks[id]?"Concluído":"Pendente")+'</p>').join("")+
  '<h3>Diário de busca bibliográfica</h3>'+(pp.searches||[]).map((x,i)=>record("Busca — "+(i+1),[
   ["Base / repositório",x.database],["Data",x.date],["Palavras-chave / estratégia",x.query],
   ["Resultados",x.count],["Selecionados",x.selected],["O que encontrei / como ajuda o projeto",x.notes]
  ])).join("");
 blocks.push(section("plan","2. Plano do projeto",planBody));
 blocks.push(section("works","3. Obras e autoria",(r.works||[]).map((x,i)=>record("Obra — "+(i+1),[
  ["Quadrinista / autoria",x.creator],["Título",x.title],["Ano",x.year],["Formato",x.format],
  ["Publicação / circulação",x.circulation],["Link / fonte",x.url],["Notas",x.notes]
 ])).join("")));
 blocks.push(section("references","4. Referencial",(r.references||[]).map((x,i)=>record("Referência — "+(i+1),[
  ["Autoria",x.author],["Título",x.title],["Ano",x.year],["Tipo",x.type],
  ["Link / DOI",x.url],["Fichamento / notas",x.notes]
 ])).join("")));
 blocks.push(section("matrix","5. Matriz de leitura",(r.matrix||[]).map((x,i)=>record("Leitura — "+(i+1),[
  ["Autor / autoria",x.author],["Título",x.title],["Ano",x.year],["Tipo",x.type],
  ["Conceitos principais",x.concepts],["Argumento / ideia central",x.argument],
  ["Abordagem / método",x.method],["Contribuição para meu projeto",x.contribution],
  ["Críticas, limites e perguntas",x.critique],["Link / DOI",x.url]
 ])).join("")));
 blocks.push(section("draft","6. Projeto de mestrado",[
  field("1. Introdução: contexto, problema, objetivos e justificativa",r.intro),
  field("2. Revisão da literatura preliminar",r.literature),field("3. Metodologia preliminar",r.methodDraft),
  field("4. Impacto social",r.impact),field("5. Resultados potenciais",r.results),
  field("6. Cronograma de 24 meses",r.schedule),field("7. Referências",r.refsDraft)
 ].join("")));
 blocks.push(section("ideas","7. Caderno de ideias",(r.ideas||[]).map((x,i)=>record("Ideia — "+(i+1),[
  ["Assunto",x.title],["Data",x.date],["Registro",x.body]
 ])).join("")));
 const chosen=blocks.filter(Boolean);
 if(!chosen.length){msg("Marque pelo menos uma parte para exportar.");return;}
 const html='<!doctype html><html><head><meta charset="utf-8"><title>Pesquisa — PPGCINF/UnB</title><style>body{font-family:Arial,sans-serif;color:#222;line-height:1.55;margin:2.5cm}h1{font-size:20pt;margin-bottom:4pt}h2{font-size:15pt;margin:24pt 0 10pt;border-bottom:1px solid #bbb;padding-bottom:4pt}h3{font-size:11pt;margin:15pt 0 4pt}p,li{font-size:10.5pt;white-space:pre-wrap;margin:3pt 0 7pt}section{page-break-inside:auto}article{page-break-inside:avoid;margin:12pt 0}.meta{color:#666;font-size:9pt;margin-bottom:24pt}</style></head><body><h1>Pesquisa — PPGCINF/UnB 2027</h1><p class="meta">Documento editável. Para importar de volta, mantenha os títulos das partes e os rótulos dos campos.</p>'+chosen.join("")+'</body></html>';
 const blob=new Blob(["\ufeff",html],{type:"application/msword;charset=utf-8"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="pesquisa-ppgcinf-"+today()+".doc";
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 msg("Partes selecionadas exportadas em .doc.");
}
function normalizeDocLabel(s){return String(s||"").replace(/\s+/g," ").replace(/[：:]\s*$/,"").trim().toLocaleLowerCase("pt-BR");}
function docElementsFromHtml(source){
 const parsed=new DOMParser().parseFromString(source,"text/html");
 return Array.from(parsed.body.querySelectorAll("h1,h2,h3,h4,p,li")).map(el=>{
  let tag=el.tagName.toLowerCase();
  if(tag==="p"){
   const style=(el.getAttribute("class")||"")+" "+(el.getAttribute("style")||"");
   if(/mso-heading-1|heading\s*1|titulo\s*1/i.test(style))tag="h1";
   else if(/mso-heading-2|heading\s*2|titulo\s*2/i.test(style))tag="h2";
   else if(/mso-heading-3|heading\s*3|titulo\s*3/i.test(style))tag="h3";
  }
  return {tag,text:(el.innerText||el.textContent||"").trim()};
 }).filter(x=>x.text);
}
async function docxElements(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
 let eocd=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(view.getUint32(i,true)===0x06054b50){eocd=i;break;}}
 if(eocd<0)throw new Error("Não consegui localizar a estrutura ZIP do DOCX.");
 const count=view.getUint16(eocd+10,true),central=view.getUint32(eocd+16,true);
 let offset=central,entry=null;
 for(let i=0;i<count;i++){
  if(view.getUint32(offset,true)!==0x02014b50)break;
  const method=view.getUint16(offset+10,true),size=view.getUint32(offset+20,true);
  const nameLen=view.getUint16(offset+28,true),extraLen=view.getUint16(offset+30,true),commentLen=view.getUint16(offset+32,true);
  const localOffset=view.getUint32(offset+42,true);
  const name=new TextDecoder().decode(bytes.slice(offset+46,offset+46+nameLen));
  if(name==="word/document.xml"){entry={method,size,localOffset};break;}
  offset+=46+nameLen+extraLen+commentLen;
 }
 if(!entry)throw new Error("O arquivo DOCX não contém o documento principal do Word.");
 const p=entry.localOffset,nameLen=view.getUint16(p+26,true),extraLen=view.getUint16(p+28,true);
 const compressed=bytes.slice(p+30+nameLen+extraLen,p+30+nameLen+extraLen+entry.size);
 let xml;
 if(entry.method===0)xml=new TextDecoder().decode(compressed);
 else if(entry.method===8){
  if(!("DecompressionStream" in window))throw new Error("Este navegador não oferece suporte à leitura de DOCX. Importe um .doc exportado pelo painel.");
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  xml=await new Response(stream).text();
 }else throw new Error("O DOCX usa um tipo de compactação não compatível.");
 const parsed=new DOMParser().parseFromString(xml,"application/xml");
 if(parsed.querySelector("parsererror"))throw new Error("O conteúdo XML do DOCX está inválido.");
 return Array.from(parsed.getElementsByTagNameNS("*","p")).map(p=>{
  const texts=Array.from(p.getElementsByTagNameNS("*","t")).map(t=>t.textContent||"");
  const style=p.getElementsByTagNameNS("*","pStyle")[0]?.getAttributeNS("http://schemas.openxmlformats.org/wordprocessingml/2006/main","val")||"";
  const n=style.toLowerCase(),tag=/heading1|titulo1/.test(n)?"h1":/heading2|titulo2/.test(n)?"h2":/heading3|titulo3/.test(n)?"h3":"p";
  return {tag,text:texts.join("").trim()};
 }).filter(x=>x.text);
}
function splitDocRecords(elements,marker,fieldLabels){
 const records=[];let current=null;const labelMap={};
 fieldLabels.forEach(([label,key])=>labelMap[normalizeDocLabel(label)]=key);
 elements.forEach(el=>{
  if(el.tag==="h3"&&normalizeDocLabel(el.text).startsWith(normalizeDocLabel(marker))){
   if(current)records.push(current);current={};return;
  }
  if(!current)return;
  const colon=el.text.indexOf(":");
  if(colon>0){const key=labelMap[normalizeDocLabel(el.text.slice(0,colon))];if(key)current[key]=el.text.slice(colon+1).trim();}
 });
 if(current)records.push(current);
 return records.filter(x=>Object.values(x).some(v=>String(v||"").trim()));
}
function fieldsFromDocSection(elements,labels){
 const map={};labels.forEach(([label,key])=>map[normalizeDocLabel(label)]=key);
 const out={};let active=null,parts=[];
 const flush=()=>{if(active&&parts.join("\n").trim())out[active]=parts.join("\n").trim();};
 elements.forEach(el=>{
  if(el.tag==="h3"){flush();active=map[normalizeDocLabel(el.text)]||null;parts=[];}
  else if(active&&el.tag!=="h2"&&el.tag!=="h1")parts.push(el.text);
 });
 flush();return out;
}
async function importResearchDocument(file){
 const name=file.name.toLowerCase();let elements;
 if(name.endsWith(".docx"))elements=await docxElements(file);
 else{
  const raw=await file.text();
  if(!/^\s*(?:<!doctype html|<html|<\?xml)/i.test(raw))throw new Error("Este .doc está no formato binário antigo. Abra no Word e salve como .docx para importar.");
  elements=docElementsFromHtml(raw);
 }
 const sections={},sectionNames=[
  ["theme","1. Tema e pergunta"],["plan","2. Plano do projeto"],["works","3. Obras e autoria"],
  ["references","4. Referencial"],["matrix","5. Matriz de leitura"],["draft","6. Projeto de mestrado"],["ideas","7. Caderno de ideias"]
 ];
 let active=null;
 elements.forEach(el=>{
  const match=sectionNames.find(([id,label])=>normalizeDocLabel(el.text)===normalizeDocLabel(label));
  if(match){active=match[0];sections[active]=[];return;}
  if(active)sections[active].push(el);
 });
 const selected=getResearchExportSelection(),parsed={fields:{},lists:{}};
 const themeLabels=[
  ["Título provisório","title"],["Pergunta de pesquisa","question"],["Objetivo geral","objective"],
  ["Objetivos específicos","specific"],["Justificativa e relevância","justification"],
  ["Delimitação do objeto e corpus","delimitation"],["Metodologia em hipótese","method"],
  ["Linha de pesquisa em avaliação","line"],["Diretrizes em avaliação","directions"],["Relação com o TCC","tcc"]
 ];
 const draftLabels=[
  ["1. Introdução: contexto, problema, objetivos e justificativa","intro"],
  ["2. Revisão da literatura preliminar","literature"],["3. Metodologia preliminar","methodDraft"],
  ["4. Impacto social","impact"],["5. Resultados potenciais","results"],
  ["6. Cronograma de 24 meses","schedule"],["7. Referências","refsDraft"]
 ];
 if(selected.theme)parsed.fields.theme=fieldsFromDocSection(sections.theme||[],themeLabels);
 if(selected.draft)parsed.fields.draft=fieldsFromDocSection(sections.draft||[],draftLabels);
 const specs=[
  ["works","Obra",[["Quadrinista / autoria","creator"],["Título","title"],["Ano","year"],["Formato","format"],["Publicação / circulação","circulation"],["Link / fonte","url"],["Notas","notes"]]],
  ["references","Referência",[["Autoria","author"],["Título","title"],["Ano","year"],["Tipo","type"],["Link / DOI","url"],["Fichamento / notas","notes"]]],
  ["matrix","Leitura",[["Autor / autoria","author"],["Título","title"],["Ano","year"],["Tipo","type"],["Conceitos principais","concepts"],["Argumento / ideia central","argument"],["Abordagem / método","method"],["Contribuição para meu projeto","contribution"],["Críticas, limites e perguntas","critique"],["Link / DOI","url"]]],
  ["ideas","Ideia",[["Assunto","title"],["Data","date"],["Registro","body"]]],
  ["plan","Busca",[["Base / repositório","database"],["Data","date"],["Palavras-chave / estratégia","query"],["Resultados","count"],["Selecionados","selected"],["O que encontrei / como ajuda o projeto","notes"]]]
 ];
 specs.forEach(([id,marker,labels])=>{if(selected[id]){const rows=splitDocRecords(sections[id]||[],marker,labels);if(rows.length)parsed.lists[id]=rows;}});
 if(selected.plan){
  const tasks=[["22/12–04/01 · Reconhecer o tema","pp1"],["05/01–18/01 · Mapear pesquisas existentes","pp2"],["19/01–01/02 · Delimitar objeto e lacuna","pp3"],["02/02–15/02 · Construir teoria e método","pp4"],["16/02–22/02 · Escrever primeira versão","pp5"],["23/02–01/03 · Revisar","pp6"],["02/03–04/03 · Finalizar","pp7"]];
  tasks.forEach(([label,id])=>{const line=(sections.plan||[]).find(x=>x.text.startsWith(label));if(line){parsed.fields.plan=parsed.fields.plan||{};parsed.fields.plan[id]=/conclu[ií]do/i.test(line.text);}});
 }
 const counts=[];
 Object.entries(parsed.fields).forEach(([id,v])=>{if(Object.keys(v).length)counts.push(id+": "+Object.keys(v).length+" campo(s)");});
 Object.entries(parsed.lists).forEach(([id,rows])=>counts.push(id+": "+rows.length+" registro(s)"));
 if(!counts.length)throw new Error("Não encontrei conteúdo reconhecível. Mantenha os títulos das partes e os rótulos dos campos.");
 if(!confirm("Importar alterações encontradas?\n\n"+counts.join("\n")+"\n\nSomente as partes marcadas e reconhecidas serão atualizadas. Listas reconhecidas substituirão os registros existentes daquela parte."))return;
 if(parsed.fields.theme)Object.assign(data.research,parsed.fields.theme);
 if(parsed.fields.draft)Object.assign(data.research,parsed.fields.draft);
 if(parsed.fields.plan){data.checks=data.checks||{};Object.entries(parsed.fields.plan).forEach(([id,val])=>data.checks[id]=val);}
 Object.entries(parsed.lists).forEach(([id,rows])=>{
  if(id==="plan"){data.projectPlan=data.projectPlan||{searches:[]};data.projectPlan.searches=rows;}
  else data.research[id]=rows;
 });
 await save();view="research";const order=["theme","plan","works","references","matrix","draft","ideas"],first=order.find(id=>selected[id]);
 rTab=({references:"refs"}[first]||first||"theme");research();msg("Documento importado e alterações salvas.");
}
function projectPlanPage(){return '<div class="grid g2"><section class="card"><h2>Roteiro até a inscrição</h2><p class="small">Metas pessoais sugeridas; não são prazos oficiais.</p>'+checks([["pp1","22/12–04/01 · Reconhecer o tema","Anotar conhecimentos prévios, dúvidas e palavras-chave."],["pp2","05/01–18/01 · Mapear pesquisas existentes","Pesquisar artigos, dissertações, teses e trabalhos relacionados."],["pp3","19/01–01/02 · Delimitar objeto e lacuna","Definir recorte, corpus inicial, problema e justificativa."],["pp4","02/02–15/02 · Construir teoria e método","Selecionar autores, conceitos, fontes e procedimentos."],["pp5","16/02–22/02 · Escrever primeira versão","Rascunhar introdução, revisão, metodologia, impacto e cronograma."],["pp6","23/02–01/03 · Revisar","Conferir linha, viabilidade em 24 meses e critérios."],["pp7","02/03–04/03 · Finalizar","Revisar referências, anonimização, PDF e documentos do SIGAA."]])+'</section><section class="card"><h2>Onde pesquisar</h2><div class="listcard"><b>BRAPCI</b><p>Artigos de Biblioteconomia e Ciência da Informação. <a href="https://brapci.inf.br/" target="_blank">Acessar</a></p></div><div class="listcard"><b>Oasisbr</b><p>Produção científica em acesso aberto. <a href="https://oasisbr.ibict.br/" target="_blank">Acessar</a></p></div><div class="listcard"><b>BDTD / IBICT</b><p>Dissertações e teses. <a href="https://bdtd.ibict.br/" target="_blank">Acessar</a></p></div><div class="listcard"><b>Catálogo CAPES</b><p>Pesquisas de pós-graduação. <a href="https://catalogodeteses.capes.gov.br/" target="_blank">Acessar</a></p></div><div class="listcard"><b>Google Acadêmico e SciELO</b><p><a href="https://scholar.google.com.br/" target="_blank">Google Acadêmico</a> · <a href="https://www.scielo.br/" target="_blank">SciELO</a></p></div><div class="info rose"><b>Descritores iniciais:</b> quadrinhos brasileiros; histórias em quadrinhos; pessoas trans; transgeneridade; representação; autoria; produção cultural; circulação; recepção; Ciência da Informação.</div></section></div><section class="card mt"><h2>Diário de busca bibliográfica</h2><form id="searchLogForm" class="mt"><div class="formgrid"><div class="field"><label>Base / repositório</label><input name="database" required placeholder="BRAPCI, BDTD..."></div><div class="field"><label>Data</label><input name="date" type="date" value="'+today()+'"></div></div><div class="field"><label>Palavras-chave / estratégia</label><input name="query" required placeholder="quadrinhos AND transgeneridade"></div><div class="formgrid"><div class="field"><label>Resultados</label><input name="count" type="number" min="0"></div><div class="field"><label>Selecionados</label><input name="selected" type="number" min="0"></div></div><div class="field"><label>O que encontrei / como ajuda o projeto?</label><textarea name="notes"></textarea></div><button class="primary">Registrar busca</button></form>'+(data.projectPlan.searches.map((x,n)=>'<div class="listcard"><b>'+esc(x.database)+' · '+esc(x.date||"")+'</b><button class="btn-small" data-del-search="'+n+'">Excluir</button><p>'+esc(x.query)+' · '+esc(x.count||0)+' resultados · '+esc(x.selected||0)+' selecionados</p><p>'+esc(x.notes||"")+'</p></div>').join(""))+'</section>'}
function renderResearchMatrix(){
 const items=Array.isArray(data.research.matrix)?data.research.matrix:[];
 let h='<div class="grid g2"><section class="card"><h2>Registrar leitura</h2><p class="small">Registre argumento, método e contribuição para sua pergunta de pesquisa.</p>';
 h+='<form id="matrixForm" class="mt">';
 h+='<div class="field"><label>Autor / autoria</label><input name="author" required></div>';
 h+='<div class="field"><label>Título</label><input name="title" required></div>';
 h+='<div class="formgrid"><div class="field"><label>Ano</label><input name="year" type="number" min="1800" max="2100"></div><div class="field"><label>Tipo</label><select name="type"><option>Artigo</option><option>Livro</option><option>Capítulo</option><option>Dissertação / tese</option><option>Documento</option><option>Obra / quadrinho</option></select></div></div>';
 h+='<div class="field"><label>Conceitos principais</label><textarea name="concepts" rows="2"></textarea></div>';
 h+='<div class="field"><label>Argumento / ideia central</label><textarea name="argument" rows="3"></textarea></div>';
 h+='<div class="field"><label>Abordagem / método</label><textarea name="method" rows="2"></textarea></div>';
 h+='<div class="field"><label>Contribuição para meu projeto</label><textarea name="contribution" rows="3"></textarea></div>';
 h+='<div class="field"><label>Críticas, limites e perguntas</label><textarea name="critique" rows="2"></textarea></div>';
 h+='<div class="field"><label>Link / DOI</label><input name="url"></div><button class="primary">Adicionar à matriz</button></form></section>';
 h+='<section class="card"><h2>Leituras fichadas</h2>';
 h+=items.length?items.map((x,i)=>'<article class="listcard"><div class="buttonrow" style="justify-content:space-between"><b>'+esc(x.author)+' ('+esc(x.year||"s.d.")+')</b><button class="btn-small" data-del-matrix="'+i+'">Excluir</button></div><p><strong>'+esc(x.title)+'</strong> · '+esc(x.type||"")+'</p><p><b>Conceitos:</b> '+esc(x.concepts||"—")+'</p><p><b>Argumento:</b> '+esc(x.argument||"—")+'</p><p><b>Método:</b> '+esc(x.method||"—")+'</p><p><b>Contribuição:</b> '+esc(x.contribution||"—")+'</p><p><b>Críticas:</b> '+esc(x.critique||"—")+'</p>'+(x.url?'<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener">Abrir fonte</a></p>':'')+'</article>').join(""):'<div class="empty">Sua matriz ficará organizada aqui conforme você registrar as leituras.</div>';
 h+='</section></div>';return h;
}
function researchInformationPage(){
 const r=data.research||{},checks=data.checks||{},plan=data.projectPlan||{searches:[]};
 const projectFields=[r.intro,r.literature,r.methodDraft,r.impact,r.results,r.schedule,r.refsDraft];
 const projectDone=projectFields.filter(x=>String(x||"").trim()).length;
 const planDone=["pp1","pp2","pp3","pp4","pp5","pp6","pp7"].filter(k=>checks[k]).length;
 const count=v=>Array.isArray(v)?v.length:0;
 const lineLabel=r.line==="Linha 1"?"Linha 1 · Produção, socialização e usos":r.line==="Linha 2"?"Linha 2 · Gestão, tecnologias e organização":"Ainda não escolhida";
 const summary=(label,value)=>'<div class="research-summary-item"><span>'+label+'</span><b>'+esc(value||"Ainda não registrado")+'</b></div>';
 const shortcut=(id,title,desc,n)=>'<button type="button" class="research-overview-link" data-research-tab="'+id+'"><span><b>'+title+'</b><small>'+desc+'</small></span><strong>'+n+' <span>→</span></strong></button>';
 let h=researchExportToolbar();
 h+='<section class="card mt research-criteria"><h2>Regras e critérios do projeto</h2><div class="criteria"><span>Extensão</span><b>5 a 10 páginas, incluindo referências</b></div><div class="criteria"><span>Identificação</span><b>PDF anônimo</b></div><div class="criteria"><span>Formatação</span><b>A4 · margens 2 cm · Arial 12 · espaçamento 1,5</b></div><div class="criteria"><span>Primeira página</span><b>Nível, linha, até duas diretrizes e título</b></div><div class="criteria"><span>Ferramentas de IA</span><b>Declarar uso e finalidade, conforme edital</b></div><p class="small">Critérios de avaliação: relevância 2 · viabilidade 1 · método 2 · teoria 2 · linha/diretriz 2 · impacto 1.</p><p class="small">Use o edital oficial como referência final para conferir a redação integral das exigências.</p><button type="button" class="btn secondary" data-research-tab="draft">Abrir estrutura do projeto</button></section>';
 h+='<section class="card mt"><div class="cardhead"><div><h2>Linhas de pesquisa e diretrizes</h2><p class="small">Conteúdo de consulta do edital. A escolha deve ser sustentada pela aderência entre objeto, problema e objetivos.</p></div></div>';
 h+=LINES.map(l=>'<div class="prep-info-group"><h3>'+esc(l.title)+'</h3><p class="small">'+esc(l.desc)+'</p><div class="prep-info-items">'+l.dirs.map(d=>'<article class="prep-info-item"><span class="prep-info-number">'+esc(d[0].split(" · ")[0])+'</span><div><strong>'+esc(d[0].replace(/^\d+\s·\s/,""))+'</strong><p>'+esc(d[1])+'</p></div></article>').join("")+'</div></div>').join("");
 h+='</section>';
 h+='<section class="card mt research-overview"><div class="cardhead"><div><div class="eyebrow">PANORAMA DO PROJETO</div><h2>Informações gerais</h2><p class="small">Uma visão do que já foi definido, do que está em andamento e onde cada registro é desenvolvido. Esta página reúne os dados das outras abas; edições continuam sendo feitas na área de origem.</p></div></div>';
 h+='<div class="research-summary-grid">'+summary("Título provisório",r.title)+summary("Pergunta de pesquisa",r.question)+summary("Objetivo geral",r.objective)+summary("Linha em avaliação",lineLabel)+summary("Diretrizes indicadas",r.directions)+summary("Justificativa e relevância",r.justification)+summary("Objetivos específicos",r.specific)+summary("Delimitação do objeto e corpus",r.delimitation)+summary("Metodologia em hipótese",r.method)+summary("Relação com o TCC",r.tcc)+'</div>';
 h+='<div class="buttonrow"><button type="button" class="btn secondary" data-research-tab="theme">Abrir tema e pergunta</button><button type="button" class="btn secondary" data-research-tab="draft">Abrir projeto</button></div></section>';
 h+='<section class="card mt"><div class="cardhead"><div><h2>Andamento da pesquisa</h2><p class="small">Contagens e progresso calculados a partir dos registros já existentes.</p></div></div><div class="research-overview-progress"><div><div class="cardhead"><b>Roteiro do projeto</b><strong>'+planDone+'/7 etapas</strong></div><div class="bar"><span style="width:'+pct(planDone,7)+'%"></span></div></div><div><div class="cardhead"><b>Texto do projeto</b><strong>'+projectDone+'/7 partes</strong></div><div class="bar"><span style="width:'+pct(projectDone,7)+'%"></span></div><p class="small">Preenchimento não significa avaliação de qualidade acadêmica.</p></div></div>';
 h+='<div class="research-overview-links">'+shortcut("plan","Plano do projeto","Etapas sugeridas, bases e diário de buscas",count(plan.searches)+" buscas")+shortcut("works","Obras e autoria","Mapeamento de quadrinistas e obras do corpus",count(r.works)+" obras")+shortcut("refs","Referencial","Cadastro bibliográfico das fontes",count(r.references)+" referências")+shortcut("matrix","Matriz de leitura","Conceitos, argumentos, métodos e críticas",count(r.matrix)+" leituras")+shortcut("draft","Projeto","Texto estruturado para a proposta",projectDone+"/7 partes")+shortcut("ideas","Caderno de ideias","Ideias e reflexões ainda em desenvolvimento",count(r.ideas)+" ideias")+'</div></section>';
 h+='<section class="card mt"><div class="cardhead"><div><h2>Como as áreas se complementam</h2><p class="small">Cada aba guarda um tipo diferente de informação, para evitar registros duplicados.</p></div></div><div class="research-role-grid"><article><b>Obras e autoria</b><p>Mapeia o corpus cultural: quadrinistas, obras, formatos e circulação.</p></article><article><b>Referencial</b><p>Guarda os dados bibliográficos das fontes que podem fundamentar a pesquisa.</p></article><article><b>Matriz de leitura</b><p>Registra a leitura analítica de cada fonte: conceitos, argumento, método, contribuição e crítica.</p></article><article><b>Plano do projeto</b><p>Organiza o roteiro de trabalho e o diário das buscas bibliográficas.</p></article><article><b>Projeto</b><p>Reúne as sete partes do texto que será desenvolvido para a seleção.</p></article><article><b>Caderno de ideias</b><p>Preserva hipóteses, perguntas e reflexões que ainda não pertencem a uma seção formal do projeto.</p></article></div></section>';
 return h;
}
function research(){let items=[["information","Informações"],["theme","Tema e pergunta"],["plan","Plano do projeto"],["works","Obras e autoria"],["refs","Referencial"],["matrix","Matriz de leitura"],["draft","Projeto"],["ideas","Caderno de ideias"]],h=tabs(items,rTab,"research-tab");if(rTab==="information")h+=researchInformationPage();else h+='<div class="research-manual-save"><span>As alterações são salvas automaticamente neste navegador.</span><button type="button" class="btn secondary" data-research-save>Salvar alterações</button></div>';
if(rTab==="theme")h+='<div class="card"><div class="cardhead"><div><h2>Formulação provisória</h2><p class="small">Hipótese de trabalho, não título definitivo.</p></div></div><div class="field mt"><label>Título provisório</label><textarea class="large" data-field="research.title" placeholder="Representações da transgeneridade em quadrinhos brasileiros de autoria trans: produção, circulação e recepção.">'+esc(data.research.title)+'</textarea></div>'+field("Pergunta de pesquisa","research.question",data.research.question,"Como se articulam produção, circulação e recepção...?")+field("Objetivo geral","research.objective",data.research.objective,"O que a pesquisa pretende compreender?")+field("Objetivos específicos","research.specific",data.research.specific,"Liste objetivos provisórios...",true)+field("Justificativa e relevância","research.justification",data.research.justification,"Por que a questão importa para a Ciência da Informação?")+field("Delimitação do objeto e corpus","research.delimitation",data.research.delimitation,"Período, obras, autoria, plataformas, formato...")+field("Metodologia em hipótese","research.method",data.research.method,"Possíveis técnicas, critérios de seleção, procedimentos...")+ '<div class="info rose">Produção, circulação e recepção podem virar três pesquisas diferentes. Precisaremos delimitar corpus, escala e métodos para caber em 24 meses.</div></div><div class="grid g2 mt"><section class="card"><h2>Linhas de pesquisa do PPGCINF</h2><div class="field mt"><label>Linha em avaliação</label><select data-field="research.line"><option value="">Ainda em análise</option><option value="Linha 1" '+(data.research.line==="Linha 1"?"selected":"")+'>Linha 1 · Produção, socialização e usos</option><option value="Linha 2" '+(data.research.line==="Linha 2"?"selected":"")+'>Linha 2 · Gestão, tecnologias e organização</option></select></div><div class="field"><label>Até duas diretrizes em avaliação</label><input data-field="research.directions" value="'+esc(data.research.directions||"")+'"></div><div class="info green">Encaixe preliminar: Linha 1. A Diretriz 4 merece análise, mas a aderência deve ser argumentada.</div></section><section class="card"><h2>Ponto de partida: seu TCC</h2><p class="small">Representações LGBTQIAPN+ em histórias em quadrinhos brasileiras (UFRN, 2023), com estudo de caso de <em>Arlindo</em>.</p>'+field("O que quero aproveitar ou transformar","research.tcc",data.research.tcc,"Conceitos, referências, metodologia, limites a superar...")+'</section></div>'
if(rTab==="matrix")h+=renderResearchMatrix();
if(rTab==="works")h+='<div class="grid g2"><section class="card"><h2>Mapear quadrinistas e obras</h2><p class="small">Use autodeclaração pública ou confirmação da própria pessoa; não infira identidade de gênero.</p><form id="workForm" class="mt"><div class="field"><label>Quadrinista / autoria</label><input name="creator" required></div><div class="field"><label>Obra</label><input name="title" required></div><div class="formgrid"><div class="field"><label>Ano</label><input name="year"></div><div class="field"><label>Formato</label><select name="format"><option>Impresso</option><option>Webcomic / digital</option><option>Independente</option><option>Antologia</option><option>Outro</option></select></div></div><div class="field"><label>Publicação / circulação</label><input name="circulation"></div><div class="field"><label>Link / fonte</label><input name="url"></div><div class="field"><label>Notas</label><textarea name="notes"></textarea></div><button class="primary">Adicionar obra</button></form></section><section class="card"><h2>Obras mapeadas</h2>'+(data.research.works.length?data.research.works.map((w,i)=>'<div class="listcard"><div class="buttonrow" style="justify-content:space-between"><b>'+esc(w.title)+' · '+esc(w.creator)+'</b><button class="btn-small" data-del-work="'+i+'">Excluir</button></div><p>'+esc([w.year,w.format,w.circulation].filter(Boolean).join(" · "))+'</p><p>'+esc(w.notes||"")+'</p>'+(w.url?'<p><a href="'+esc(w.url)+'" target="_blank">Fonte</a></p>':'')+'</div>').join(""):'<div class="empty">Adicione as obras encontradas.</div>')+'</section></div>';
if(rTab==="refs")h+='<div class="grid g2"><section class="card"><h2>Adicionar referência</h2><form id="refForm" class="mt"><div class="field"><label>Autoria</label><input name="author" required></div><div class="field"><label>Título</label><input name="title" required></div><div class="formgrid"><div class="field"><label>Ano</label><input name="year"></div><div class="field"><label>Tipo</label><select name="type"><option>Artigo</option><option>Livro</option><option>Capítulo</option><option>Tese/dissertação</option><option>Quadrinho/obra</option><option>Documento</option></select></div></div><div class="field"><label>Link / DOI</label><input name="url"></div><div class="field"><label>Fichamento / notas</label><textarea name="notes"></textarea></div><button class="primary">Salvar referência</button></form></section><section class="card"><h2>Biblioteca de pesquisa</h2>'+(data.research.references.length?data.research.references.map((r,i)=>'<div class="listcard"><div class="buttonrow" style="justify-content:space-between"><b>'+esc(r.author)+' ('+esc(r.year)+')</b><button class="btn-small" data-del-ref="'+i+'">Excluir</button></div><p>'+esc(r.title)+' · '+esc(r.type)+'</p><p>'+esc(r.notes||"")+'</p></div>').join(""):'<div class="empty">Suas referências aparecerão aqui.</div>')+'</section></div><div class="info">As referências do Anexo XIV para a prova escrita estão na aba Preparação → Plano de leitura.</div>';
if(rTab==="draft"){const required=[data.research.intro,data.research.literature,data.research.methodDraft,data.research.impact,data.research.results,data.research.schedule,data.research.refsDraft],filled=required.filter(x=>String(x||"").trim()).length,ready=pct(filled,required.length);h+='<div class="info green project-save-note"><b>Seu rascunho fica salvo automaticamente neste navegador.</b> O texto destas seções permanece no painel mesmo quando você monta o PDF em outro programa. Para guardar uma cópia completa, use <b>Exportar dados</b> no topo: o arquivo JSON inclui textos e anexos e pode ser restaurado em <b>Importar dados</b>.</div>';h+='<section class="card project-readiness"><div class="cardhead"><div><h2>Completude do rascunho</h2><p class="small">Acompanhe os sete componentes do projeto.</p></div><strong>'+ready+'%</strong></div><div class="bar"><span style="width:'+ready+'%"></span></div><p class="small">'+filled+' de 7 partes preenchidas. A porcentagem indica preenchimento, não qualidade acadêmica.</p></section>';}
if(rTab==="draft")h+='<div class="card"><h2>Estrutura do projeto de mestrado</h2><p class="small">5 a 10 páginas, incluindo referências.</p><div class="info rose"><b>Regras:</b> PDF sem identificação da autoria; trabalhos anteriores mencionados em terceira pessoa; primeira página com nível, linha única, até duas diretrizes e título; declarar ferramentas de IA e finalidade; A4, margens 2 cm, Arial 12, espaçamento 1,5.</div>'+field("1. Introdução: contexto, problema, objetivos e justificativa","research.intro",data.research.intro,"Rascunho...",true)+field("2. Revisão da literatura preliminar","research.literature",data.research.literature,"Conceitos, autores, debates e lacunas...",true)+field("3. Metodologia preliminar","research.methodDraft",data.research.methodDraft,"Abordagem, corpus, seleção, procedimentos e análise...",true)+field("4. Impacto social","research.impact",data.research.impact,"Relevância social...",true)+field("5. Resultados potenciais","research.results",data.research.results,"Contribuições plausíveis...",true)+field("6. Cronograma de 24 meses","research.schedule",data.research.schedule,"Etapas e prazos...",true)+field("7. Referências","research.refsDraft",data.research.refsDraft,"Referências preliminares...",true)+'<div class="score"><span>Critérios do projeto (Anexo XI)</span><b>Relevância 2 · Viabilidade 1 · Método 2 · Teoria 2 · Linha/diretriz 2 · Impacto 1</b></div></div>';
if(rTab==="plan")h+=projectPlanPage();
if(rTab==="ideas")h+='<div class="grid g2"><section class="card"><h2>Caderno de ideias</h2><form id="ideaForm" class="mt"><div class="field"><label>Assunto</label><input name="title" required></div><div class="field"><label>Registro</label><textarea class="large" name="body" required></textarea></div><button class="primary">Guardar ideia</button></form></section><section class="card"><h2>Ideias registradas</h2>'+(data.research.ideas.length?data.research.ideas.map((x,i)=>'<div class="listcard"><div class="buttonrow" style="justify-content:space-between"><b>'+esc(x.title)+'</b><button class="btn-small" data-del-idea="'+i+'">Excluir</button></div><p>'+esc(x.date)+'</p><p>'+esc(x.body)+'</p></div>').join(""):'<div class="empty">Ainda não há ideias registradas.</div>')+'</section></div>';
$("#viewRoot").innerHTML=h;bindView()}

function unbStudyTaskFor(index,date){
 const beforeApplication=[
  {short:"Projeto",title:"Projeto de pesquisa — recorte, problema e objetivos",detail:"Avançar na delimitação do tema, formulação do problema, objetivos e coerência do projeto."},
  {short:"Tema 1",title:"Tema 1 — Informação como objeto de estudo da Ciência da Informação",detail:"Estudar conceitos de informação, dado e conhecimento; dimensões semânticas, sociais e contextuais; produção, circulação, organização, acesso e uso."},
  {short:"Tema 2",title:"Tema 2 — Perspectivas epistemológicas e dimensões sociais da Ciência da Informação",detail:"Estudar paradigmas, fundamentos epistemológicos, historicidade, sujeitos, instituições, poder, cultura e desigualdades."},
  {short:"Tema 3",title:"Tema 3 — Interdisciplinaridade na Ciência da Informação",detail:"Estudar os diálogos da Ciência da Informação com Biblioteconomia, Arquivologia, Computação, Comunicação, Sociologia e Filosofia."},
  {short:"Bibliografia",title:"Leitura e fichamento da bibliografia dos temas",detail:"Ler os textos de referência e registrar conceitos, argumentos, autores e páginas no Caderno."}
 ];
 const beforeWritten=[
  {short:"Tema 1",title:"Tema 1 — Informação como objeto de estudo da Ciência da Informação",detail:"Revisar conceitos e autores e construir uma síntese argumentativa."},
  {short:"Tema 2",title:"Tema 2 — Perspectivas epistemológicas e dimensões sociais",detail:"Relacionar paradigmas, contexto, poder, memória, cidadania e dimensões sociais."},
  {short:"Tema 3",title:"Tema 3 — Interdisciplinaridade na Ciência da Informação",detail:"Comparar multidisciplinaridade, interdisciplinaridade e transdisciplinaridade."},
  {short:"Síntese",title:"Síntese comparativa dos três temas",detail:"Conectar conceitos e autores sem reduzir os temas a definições isoladas."},
  {short:"Resposta",title:"Estruturação de respostas discursivas",detail:"Organizar introdução, desenvolvimento, exemplos, relações entre autores e conclusão."}
 ];
 const oralPrep=[
  {short:"Projeto",title:"Prova oral — apresentação e defesa do projeto",detail:"Apresentar problema, objetivos, justificativa, referencial e método com coerência."},
  {short:"Trajetória",title:"Prova oral — trajetória acadêmica e currículo Lattes",detail:"Relacionar formação, experiências e produção acadêmica ao projeto."},
  {short:"Autores",title:"Prova oral — autores e referências do projeto",detail:"Revisar fundamentos teóricos e justificar as escolhas bibliográficas."},
  {short:"Arguição",title:"Prova oral — perguntas e arguição",detail:"Treinar respostas claras sobre recorte, viabilidade, método e contribuição da pesquisa."},
  {short:"Linha",title:"Prova oral — aderência à linha de pesquisa",detail:"Explicar a relação entre o projeto, a linha escolhida e as diretrizes de pesquisa."}
 ];
 const tasks=date<="2027-03-05"?beforeApplication:date<="2027-03-30"?beforeWritten:oralPrep;
 return tasks[index%tasks.length];
}
function unbStudyBlocksForDate(date){
 const cfg=studyScheduleConfig(),blocks=cfg.blocks;
 if(shiftTypeFor(date)!=="study"||date>"2027-05-16")return [];
 if(date<="2027-02-12"){
  const studyDates=[];
  for(let d=dt("2027-01-03");d<=dt("2027-02-12");d.setDate(d.getDate()+1)){
   const iso=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
   if(shiftTypeFor(iso)==="study")studyDates.push(iso);
  }
  const totalSlots=studyDates.length*blocks,unbSlots=Math.round(totalSlots*(100-cfg.share)/100);
  const positions=new Set(Array.from({length:unbSlots},(_,i)=>Math.floor((i+.5)*totalSlots/Math.max(1,unbSlots))));
  const dayIndex=studyDates.indexOf(date);if(dayIndex<0)return [];
  let unbIndex=0;const out=[];
  for(let pos=0;pos<totalSlots;pos++){
   if(!positions.has(pos))continue;
   if(Math.floor(pos/blocks)===dayIndex)out.push({block:pos%blocks+1,...unbStudyTaskFor(unbIndex,date)});
   unbIndex++;
  }
  return out;
 }
 let priorStudyDays=0;
 for(let d=dt("2027-02-16");d<dt(date);d.setDate(d.getDate()+1)){
  const iso=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  if(shiftTypeFor(iso)==="study")priorStudyDays++;
 }
 return Array.from({length:blocks},(_,i)=>({block:i+1,...unbStudyTaskFor(priorStudyDays*blocks+i,date)}));
}
function calendarPage(){
 const y=calDate.getFullYear(),m=calDate.getMonth(),first=new Date(y,m,1),start=(first.getDay()+6)%7,daysIn=new Date(y,m+1,0).getDate();
 const month=calDate.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
 const selected=calSelected||today(),selectedEvents=EVENTS.filter(e=>e.date===selected),planItems=(data.planning&&data.planning.items)||[],selectedPlans=planItems.filter(x=>x.date===selected),selectedStudies=unbStudyBlocksForDate(selected);
 let cells="";
 for(let n=0;n<start;n++)cells+='<div class="cal-cell blank"></div>';
 for(let d=1;d<=daysIn;d++){
  let dayKey=y+"-"+String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
  const dayEvents=EVENTS.filter(e=>e.date===dayKey),dayPlans=planItems.filter(x=>x.date===dayKey),dayStudies=unbStudyBlocksForDate(dayKey);
  let ev=dayEvents.length>0||dayPlans.length>0||dayStudies.length>0,active=dayKey===selected;
  const labels=[...dayEvents.map(e=>e.title),...dayPlans.map(x=>x.title)];
  const eventLabel=labels.length?'<small class="calendar-deadline-label" style="display:block;font-size:9px;line-height:1.15;white-space:normal;overflow-wrap:anywhere;margin-top:3px">'+labels.map(x=>esc(x)).join(" · ")+'</small>':"";
  const studyNames=[...new Set(dayStudies.map(x=>x.short))];
  const studyLabel=studyNames.length?'<small class="calendar-study-label" style="display:block;font-size:9px;line-height:1.15;white-space:normal;overflow-wrap:anywhere;margin-top:3px">UnB: '+studyNames.map(x=>esc(x)).join(" · ")+'</small>':"";
  cells+='<button class="cal-cell '+(active?'selected ':'')+(dayKey===today()?'today ':'')+(ev?'has-event ':'')+'" data-cal-day="'+dayKey+'"><b>'+d+'</b>'+studyLabel+eventLabel+'</button>';
 }
 const selectedStudyHtml=selectedStudies.map(x=>'<div class="calendar-event study-event"><b>Bloco '+x.block+' · '+esc(x.title)+'</b><p>90 minutos · '+esc(x.detail)+'</p><span class="status">Estudo previsto</span></div>').join("");
 const selectedHtml=selectedStudyHtml+
  selectedEvents.map(e=>'<div class="calendar-event"><b>'+esc(e.title)+'</b><p>'+esc(e.detail)+'</p>'+status(e)+'</div>').join("")+
  selectedPlans.map(x=>'<div class="calendar-event personal-event"><b>'+esc(x.title)+'</b><p>'+esc(x.detail||x.area||"Atividade planejada")+'</p><span class="status">'+(x.done?"Concluída":"Planejamento pessoal")+'</span></div>').join("");
 const upcoming=[
  ...EVENTS.filter(e=>e.date&&e.date>=today()).map(e=>({date:e.date,title:e.title,detail:e.detail,kind:e.kind,source:"edital"})),
  ...planItems.filter(x=>x.date&&x.date>=today()&&!x.done).map(x=>({date:x.date,title:x.title,detail:x.detail||x.area||"Atividade planejada",kind:"personal",source:"pessoal"}))
 ].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,10);
 return '<section class="card calendar-card"><div class="calendar-head"><button class="secondary" id="calPrev">← Anterior</button><h2>'+month+'</h2><div class="buttonrow"><button class="secondary" id="calToday">Hoje</button><button class="secondary" id="calNext" '+(y===2027&&m>=5?'disabled':'')+'>Próximo →</button></div></div><div class="calendar-grid weekdays">'+["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map(x=>'<span>'+x+'</span>').join("")+'</div><div class="calendar-grid">'+cells+'</div><div class="calendar-legend"><span><i></i> Prazo, atividade ou estudo previsto</span><span class="today-key">Hoje</span></div><p class="small">Até 12/02, os blocos são divididos entre IFG (70%) e UnB (30%). Após a prova do IFG, os blocos de estudo ficam destinados à preparação da UnB. Os temas e tarefas aparecem ao selecionar cada dia.</p></section><section class="card mt"><div class="cardhead"><div><h2>Agenda do dia</h2><p class="small">'+new Date(selected+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})+'</p></div></div>'+(selectedHtml||'<div class="empty">Nenhum prazo, estudo ou atividade planejada para este dia.</div>')+'</section><section class="card mt"><h2>Próximos prazos e atividades</h2><div class="upcoming">'+(upcoming.length?upcoming.map(e=>'<div class="event"><div class="datebox"><b>'+fmt(e.date)+'</b><small>'+e.date.slice(0,4)+'</small></div><div><strong>'+esc(e.title)+'</strong><p>'+esc(e.detail)+'</p></div>'+(e.source==="edital"?status({date:e.date,kind:e.kind}):'<span class="status">Agenda pessoal</span>')+'</div>').join(""):'<div class="empty">Não há atividades futuras cadastradas.</div>')+'</div></section>';
}
function themesPage(){
 const guides=[
 ["1","Informação como objeto de estudo da Ciência da Informação","Delimite o que se entende por informação e por que ela é objeto de uma área científica. Explore diferenças entre dado, informação e conhecimento; dimensões semânticas, sociais, materiais e contextuais; produção, circulação, organização, acesso e uso.","Como diferentes autores definem informação?;A informação existe independentemente dos sujeitos e dos contextos?;Qual a diferença entre informação e conhecimento?;Como documentos, instituições e práticas sociais participam da produção de informação?","Borko; Belkin; Capurro e Hjørland; Le Coadic; Saracevic."],
 ["2","Ciência da Informação: perspectivas epistemológicas e dimensões sociais","Estude como a área constrói seu objeto, seus conceitos e seus métodos. Relacione fundamentos epistemológicos às condições históricas e sociais da informação, considerando sujeitos, instituições, poder, cultura, desigualdades e usos.","A Ciência da Informação é uma ciência social?;Quais são seus paradigmas e perspectivas epistemológicas?;Como contexto e historicidade alteram a compreensão da informação?;Que relações existem entre informação, poder, memória e cidadania?","Capurro; Araújo; González de Gómez; Frohmann; Saracevic; Tognoli et al."],
 ["3","Interdisciplinaridade na Ciência da Informação","Compreenda a interdisciplinaridade como relação de troca teórica e metodológica entre campos, não apenas como reunião de disciplinas. Discuta a formação da Ciência da Informação e seus diálogos com Biblioteconomia, Arquivologia, Computação, Comunicação, Sociologia, Filosofia e outras áreas.","Por que a Ciência da Informação é considerada interdisciplinar?;Qual a diferença entre multidisciplinaridade, interdisciplinaridade e transdisciplinaridade?;Que ganhos e tensões surgem desses diálogos?;Como preservar a identidade científica da área?","Bicalho e Oliveira; Pinheiro; Saracevic; Wersig; Albagli."]
 ];
 return '<div class="info rose"><strong>Como usar esta página:</strong> estude um tema por vez, desenvolva seu resumo e salve quando estiver pronto. Ao salvar, o texto sai desta área de escrita e passa a integrar o Caderno, identificado pelo tema.</div>'+guides.map(g=>{const i=Number(g[0])-1;return '<section class="card theme-study"><div class="theme-number">TEMA '+g[0]+'</div><h2>'+g[1]+'</h2><p>'+g[2]+'</p><h3>Perguntas para orientar o estudo</h3><ul>'+g[3].split(";").map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul><div class="info">Pontos de partida bibliográficos: '+g[4]+'.</div><label class="field"><span>Meu resumo, conceitos e relações entre autores</span><textarea class="large notebook-writing" data-field="prep.themeDrafts.'+i+'" placeholder="Registre seu resumo, conceitos centrais, citações, exemplos e relações ou divergências entre autores...">'+esc((data.prep.themeDrafts||{})[i]||"")+'</textarea></label><div class="buttonrow"><span class="small">Ao salvar, será arquivado no Caderno com a etiqueta Tema '+g[0]+'.</span><button type="button" class="btn primary" data-archive-theme="'+i+'">Salvar no Caderno</button></div><label class="check"><input type="checkbox" data-check="studyTheme'+g[0]+'" '+(data.checks["studyTheme"+g[0]]?"checked":"")+'><span><strong>Consigo explicar este tema sem consultar o material</strong></span></label></section>'}).join("");
}
function readingGroups(){
 const groups=new Map();
 data.prep.readings.forEach((row,index)=>{
  const title=String(row.title||"Texto sem título").trim(),total=Math.max(0,Number(row.total)||0),key=title.toLocaleLowerCase("pt-BR")+"|"+total;
  if(!groups.has(key))groups.set(key,{title,total,rows:[]});
  groups.get(key).rows.push({...row,index});
 });
 return Array.from(groups.values()).map(group=>{
  const intervals=group.rows.map(x=>({start:Math.max(1,Number(x.start)||1),end:Math.max(0,Number(x.end)||0)})).filter(x=>x.end>=x.start).sort((a,b)=>a.start-b.start);
  let pages=0,lo=null,hi=null;
  intervals.forEach(x=>{if(lo===null){lo=x.start;hi=x.end;}else if(x.start<=hi+1){hi=Math.max(hi,x.end);}else{pages+=hi-lo+1;lo=x.start;hi=x.end;}});
  if(lo!==null)pages+=hi-lo+1;
  return {...group,pages};
 });
}
function readingPage(){
 const groups=readingGroups(),total=groups.reduce((n,x)=>n+x.total,0),read=groups.reduce((n,x)=>n+x.pages,0);
 let h='<div class="grid g2"><section class="card"><h2>Registrar sessão de leitura</h2><p class="small">Use o mesmo título para continuar a leitura de uma obra. Páginas repetidas não serão contadas duas vezes.</p><form id="readingForm" class="mt">';
 h+='<div class="field"><label>Texto / referência</label><input name="title" required placeholder="Autor — Título da obra"></div>';
 h+='<div class="formgrid"><div class="field"><label>Total de páginas</label><input name="total" type="number" min="1" required placeholder="90"></div><div class="field"><label>Data</label><input name="date" type="date" value="'+today()+'"></div><div class="field"><label>Comecei na página</label><input name="start" type="number" min="1" required value="1"></div><div class="field"><label>Li até a página</label><input name="end" type="number" min="0" required value="0"></div></div>';
 h+='<div class="info"><b>Método para a UnB:</b> mantenha a leitura aprofundada. Antes de ler, formule uma pergunta sobre o tema; durante a leitura, registre tese, conceitos, argumentos, autores e páginas; ao terminar, escreva uma síntese própria e relacione o texto ao tema da prova e à sua proposta de pesquisa. Questões objetivas não substituem esse trabalho.</div><div class="info">Registre a sessão aqui e escreva suas anotações. Quando salvar, o texto será arquivado no Caderno, vinculado a esta leitura.</div><div class="buttonrow"><button type="button" class="btn secondary" data-open-library="reading">Ver anotações arquivadas</button><button class="primary">Adicionar sessão</button></div></form></section>';
 h+='<section class="card"><h2>Progresso da biblioteca</h2><div class="value">'+read+' páginas lidas</div><div class="bar"><span style="width:'+pct(read,total)+'%"></span></div><p class="small">'+groups.length+' texto(s) · '+read+' de '+total+' páginas únicas contabilizadas · '+pct(read,total)+'%.</p><p class="small">Ao registrar novamente uma página já lida, ela não aumenta o total.</p></section></div>';
 h+='<section class="card mt"><h2>Leituras em andamento</h2>';
 h+=groups.length?groups.map(g=>'<article class="listcard"><b>'+esc(g.title)+'</b><p>'+g.pages+' de '+g.total+' páginas únicas · '+pct(g.pages,g.total)+'%</p><div class="bar"><span style="width:'+pct(g.pages,g.total)+'%"></span></div>'+g.rows.map(x=>'<div class="reading-session"><p>'+esc(x.date||"Sem data")+' · páginas '+esc(x.start)+'–'+esc(x.end)+' ('+Math.max(0,Number(x.end)-Number(x.start)+1)+' nesta sessão)</p><form class="reading-update" data-reading-update="'+x.index+'"><label class="small">Li até a página <input name="end" type="number" min="'+Math.max(0,Number(x.start)-1)+'" max="'+esc(x.total)+'" value="'+esc(x.end)+'"></label><button class="btn-small">Atualizar</button><button type="button" class="btn-small" data-del-reading="'+x.index+'">Excluir sessão</button></form><label class="field reading-note-field"><span>Anotações para arquivar</span><textarea class="notebook-writing" data-field="prep.readings.'+x.index+'.notesDraft" placeholder="Ideias principais, conceitos, dúvidas, citações com página e relações com outros textos...">'+esc(x.notesDraft||"")+'</textarea></label><div class="buttonrow"><span class="small">Este texto só vai para o Caderno quando você salvar.</span><button type="button" class="btn primary" data-archive-reading="'+x.index+'">Salvar no Caderno</button></div></div>').join("")+'</article>').join(""):'<div class="empty">Adicione o primeiro texto para abrir seu espaço de anotações.</div>';
 h+='</section><section class="card mt"><h2>Referências do Anexo XIV</h2><p class="small">Marque após ler e fichar.</p><div class="bar"><span style="width:'+pct(REFS.filter((r,i)=>data.checks["ref"+i]).length,REFS.length)+'%"></span></div>'+REFS.map((r,i)=>'<label class="check"><input type="checkbox" data-check="ref'+i+'" '+(data.checks["ref"+i]?"checked":"")+'><span><strong>'+esc(r)+'</strong></span></label>').join("")+'</section>';
 return h;
}

function notebookFreePage(){
 return cadernoArchiveSection("free","Anotações livres","Registros livres concluídos e guardados para consulta.","Ainda não há anotações livres arquivadas. Use Anotações livres para escrever e salvar.");
}

function notebookReadingPage(){
 return cadernoArchiveSection("reading","Plano de leitura","Anotações finalizadas, vinculadas ao texto e à sessão de leitura de origem.","Ainda não há anotações arquivadas. Escreva no Plano de leitura e use Salvar no Caderno.");
}

function notebookWrittenPage(){
 return cadernoArchiveSection("written","Prova escrita","Resumos e textos concluídos, organizados pela etiqueta do tema correspondente.","Ainda não há textos arquivados. Escreva em Prova escrita e salve cada tema no Caderno.");
}

function oralNotesPage(){
 const draft=data.prep.oralNotesDraft||{title:"",body:""};
 return '<section class="card notebook-editor oral-notes-card"><div class="cardhead"><div><h2>Preparar anotações para a prova oral</h2><p class="small">Escreva um registro por assunto, com os pontos em linhas separadas. Ao salvar, ele sai daqui e fica arquivado em Caderno → Prova oral.</p></div></div><form id="prepOralNoteForm"><label class="field"><span>Assunto / título</span><input id="prepOralNoteTitle" maxlength="120" required placeholder="Ex.: justificativa e relevância" value="'+esc(draft.title||"")+'"></label><label class="field"><span>Minhas anotações em tópicos</span><textarea id="prepOralNoteBody" class="large notebook-writing" required placeholder="• Ideia principal&#10;• Argumento ou referência que sustenta a ideia&#10;• Exemplo ou possível pergunta da banca">'+esc(draft.body||"")+'</textarea></label><div class="buttonrow"><span class="small">Cada salvamento cria um registro organizado no Caderno.</span><button class="btn primary" type="submit">Salvar no Caderno</button></div></form></section>';
}
function notebookOralPage(){
 return cadernoArchiveSection("oral","Prova oral","Registros finalizados para apresentação e arguição, separados por assunto.","Ainda não há anotações arquivadas. Escreva na Prova oral e salve no Caderno.");
}
function notebookFichamentosPage(){
 return cadernoArchiveSection("fichamentos","Fichamentos","Fichamentos prontos, com referência bibliográfica e conteúdo preservados.","Ainda não há fichamentos arquivados. Use a aba Fichamentos para escrever e salvar.");
}

function notebookPage(){
 const section=prepNotebookSection||"reading";
 let h='<section class="card notebook-card"><div class="cardhead"><div><h2>Biblioteca de estudos</h2><p class="small">Este é o arquivo do que já foi escrito e salvo nas áreas de preparação. Aqui você consulta e organiza os registros; a escrita acontece nas abas de origem.</p></div></div><div class="notebook-tabs">';
 h+='<button type="button" class="notebook-tab '+(section==="reading"?"active":"")+'" data-notebook-section="reading">Plano de leitura</button>';
 h+='<button type="button" class="notebook-tab '+(section==="written"?"active":"")+'" data-notebook-section="written">Prova escrita</button>';
 h+='<button type="button" class="notebook-tab '+(section==="oral"?"active":"")+'" data-notebook-section="oral">Prova oral</button>';
 h+='<button type="button" class="notebook-tab '+(section==="fichamentos"?"active":"")+'" data-notebook-section="fichamentos">Fichamentos</button>';
 h+='<button type="button" class="notebook-tab '+(section==="free"?"active":"")+'" data-notebook-section="free">Anotações livres</button></div></section>';
 if(section==="reading")h+=notebookReadingPage();
 else if(section==="written")h+=notebookWrittenPage();
 else if(section==="oral")h+=notebookOralPage();
 else if(section==="fichamentos")h+=notebookFichamentosPage();
 else h+=notebookFreePage();
 return h;
}

function prepFichamentosPage(){
 const draft=data.prep.fichamentosDraft||{title:"",reference:"",body:""};
 return '<section class="card notebook-editor"><div class="cardhead"><div><h2>Fichamentos</h2><p class="small">Escreva aqui. Ao salvar, o fichamento sai desta página e passa a integrar o Caderno, organizado com seu título e sua referência bibliográfica.</p></div></div><form id="prepFichaForm"><label class="field"><span>Nome do fichamento</span><input id="prepFichaTitle" maxlength="120" required placeholder="Ex.: O conceito de informação" value="'+esc(draft.title||"")+'"></label><label class="field"><span>Referência bibliográfica</span><input id="prepFichaReference" maxlength="400" placeholder="Autor. Título. Ano..." value="'+esc(draft.reference||"")+'"></label><label class="field"><span>Fichamento / suas anotações</span><textarea id="prepFichaBody" class="large notebook-writing" required placeholder="Ideias centrais, conceitos, argumentos, citações com páginas, comentários e relações com outros textos...">'+esc(draft.body||"")+'</textarea></label><div class="buttonrow"><span class="small">Um fichamento salvo deixa de aparecer neste formulário.</span><button class="btn primary" type="submit">Salvar no Caderno</button></div></form></section>';
}
function prepFreeNotesPage(){
 const draft=data.prep.notebookDraft||{title:"",body:""};
 return '<section class="card notebook-editor"><div class="cardhead"><div><h2>Anotações livres</h2><p class="small">Use somente para ideias que não tenham um campo próprio nas outras áreas. Ao salvar, elas ficam arquivadas no Caderno.</p></div></div><form id="prepNoteForm"><label class="field"><span>Título da anotação</span><input id="prepNoteTitle" maxlength="90" placeholder="Ex.: relação entre autores, pergunta para investigar..." value="'+esc(draft.title||"")+'"></label><label class="field"><span>Escreva livremente</span><textarea id="prepNoteBody" class="large notebook-writing" placeholder="Este espaço é para ideias, conexões, dúvidas e reflexões sem seção própria...">'+esc(draft.body||"")+'</textarea></label><div class="buttonrow"><span class="small">Depois de salvar, o texto fica somente no Caderno.</span><button class="btn primary" type="submit">Salvar no Caderno</button></div></form></section>';
}
function prepInformationPage(){
 const groups=[
  {title:"Produção, socialização e usos da informação e do conhecimento",intro:"Produção, mediação, práticas sociais, circulação, apropriação e usos da informação.",items:[
   ["1","Agentes do Patrimônio, agentes da Informação","Informação, documentos e patrimonialização."],
   ["2","Escola Cidadã: Educação e Comunicação para a Promoção da saúde do escolar","Educação, comunicação e práticas participativas."],
   ["3","Ciência aberta e educação popular como práxis","Repositórios, tecnologias sociais e cidadania informacional."],
   ["4","Produção e pesquisa científica em Ciência da Informação","Métodos de pesquisa em CI, diversidade, arquivos de gênero e memória."],
   ["5","Usos sociopolíticos da informação, memória e conhecimento","Informação, memória, educação antirracista e relações étnico-raciais."],
   ["6","Consolidação e Operacionalização do Letramento","Busca, validação e uso crítico da informação."]
  ]},
  {title:"Gestão, tecnologias e organização da informação e do conhecimento",intro:"Gestão e organização da informação, sistemas, tecnologias, metadados e preservação.",items:[
   ["7","Metadados como infraestrutura para dados abertos e conectados em bibliotecas","Metadados e Linked Open Data."],
   ["8","Modelos de Aceitação e Uso da Tecnologia em Ecossistemas Sociointeligentes","Apropriação informacional e tecnologias inteligentes."],
   ["9","Desafios dos metadados na organização e representação","Metadados, modelos conceituais e Linked Data."],
   ["10","Ontologias aplicadas à organização, interoperabilidade e governança","Ontologias e governança de dados."],
   ["11","Gestão, mediação e preservação em repositórios digitais","Preservação digital, OAIS e repositórios confiáveis."]
  ]}
 ];
 let h='<section class="card"><div class="cardhead"><div><h2>Ementas e diretrizes do edital</h2><p class="small">Conteúdo informativo de consulta. Esta aba reúne os dois eixos e seus onze tópicos, sem campos de resposta ou atividades.</p></div></div>';
 groups.forEach(g=>{h+='<section class="prep-info-group"><h3>'+esc(g.title)+'</h3><p class="small">'+esc(g.intro)+'</p><div class="prep-info-items">'+g.items.map(x=>'<article class="prep-info-item"><span class="prep-info-number">'+x[0]+'</span><div><strong>'+esc(x[1])+'</strong><p>'+esc(x[2])+'</p></div></article>').join("")+'</div></section>';});
 h+='</section><section class="card mt"><h2>Etapas e formato da seleção</h2><div class="criteria"><span>Prova escrita</span><b>31/03/2027 · 9h · 3 horas</b></div><div class="criteria"><span>Extensão da prova escrita</span><b>90 a 150 linhas</b></div><div class="criteria"><span>Nota mínima</span><b>7,0</b></div><div class="criteria"><span>Prova oral</span><b>17 a 21/05/2027</b></div><p class="small">Consulte o edital oficial para conferir a redação integral e eventuais atualizações.</p></section>';
 return h;
}
function prep(){
 let items=[["information","Informações"],["reading","Plano de leitura"],["written","Prova escrita"],["oral","Prova oral"],["fichamentos","Fichamentos"],["free","Anotações livres"],["notebook","Caderno"]];
 let h=tabs(items,pTab,"prep-tab");
 if(pTab==="information")h+=prepInformationPage();
 if(pTab==="written")h+=themesPage();
 if(pTab==="written")h+='<div class="grid g2"><section class="card"><h2>Treino de escrita</h2><p class="small">Use esta área para organizar seus treinos discursivos. O cronômetro de 180 minutos fica em Planejamento → Timer.</p><div class="criteria"><span>Tempo de prova</span><b>3 horas</b></div><div class="criteria"><span>Extensão</span><b>90 a 150 linhas</b></div><div class="criteria"><span>Nota mínima</span><b>7,0 / 10</b></div></section><section class="card"><h2>Critérios de avaliação</h2>'+[["Norma culta e redação científica","1"],["Fluência e argumentação","2"],["Coerência com tema sorteado","3"],["Consistência teórica","2"],["Diálogo entre autores do Anexo XIV","2"]].map(x=>'<div class="criteria"><span>'+x[0]+'</span><b>'+x[1]+' pts</b></div>').join("")+'</section></div><section class="card mt"><h2>Meu espaço de escrita</h2><p class="small">Anote reflexões gerais sobre a prova escrita. Para textos mais longos e separados, use o Caderno.</p>'+field("Anotações gerais da prova escrita","prep.writtenDraft",data.prep.writtenDraft,"Argumentos transversais, estrutura de resposta, dúvidas e pontos para revisar...",true)+'<div class="buttonrow prep-save-row"><button type="button" class="btn primary" data-archive-written-general>Salvar no Caderno</button></div></section>';
 if(pTab==="reading")h+=readingPage();
 if(pTab==="oral")h+='<div class="grid g2"><section class="card"><h2>Critérios da prova oral</h2>'+[["Exequibilidade em 24 meses","1"],["Relevância da problemática para área e linha","2"],["Organização e exposição dos argumentos","2"],["Conhecimento dos referenciais","2"],["Defesa da metodologia","1"],["Relação entre Lattes/experiência e projeto","1"],["Impactos sociais","1"]].map(x=>'<div class="criteria"><span>'+x[0]+'</span><b>'+x[1]+' pts</b></div>').join("")+'<div class="score"><span>Nota mínima</span><b>7,0 / 10</b></div><div class="info">Até 10 minutos de exposição + 10 minutos de arguição.</div></section><section class="card"><h2>Organização da apresentação</h2><p class="small">Use esta lista para conferir se sua apresentação contempla os elementos centrais do projeto.</p>'+checks([["o1","Problema de pesquisa","Qual questão e por que importa?"],["o2","Objetivos","Alinhamento entre pergunta e objetivos."],["o3","Referencial","Autores e conceitos que sustentam."],["o4","Metodologia","Como corpus e análise serão realizados."],["o5","Viabilidade","Cabe em 24 meses?"],["o6","Trajetória e Lattes","Experiências pertinentes."],["o7","Impactos sociais","Contribuições plausíveis."]])+'</section></div>';
 if(pTab==="oral")h+=oralNotesPage();
 if(pTab==="fichamentos")h+=prepFichamentosPage();
 if(pTab==="free")h+=prepFreeNotesPage();
 if(pTab==="notebook")h+=notebookPage();
 $("#viewRoot").innerHTML=h;bindView();updateTimer();updateDeadlineBanner()
}
function updateDeadlineBanner(){const box=$("#deadlineBanner");if(!box)return;const next=EVENTS.filter(e=>e.date&&e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date))[0];if(!next){box.innerHTML='<span class="deadline-kicker">PRÓXIMO PRAZO</span><b>Consulte o cronograma oficial</b>';return}let extra=next.id==="is1"||next.id==="is2"?'Pedido de isenção: envio até 29/01/2027, às 18h.':next.id==="ins1"||next.id==="ins2"?'Inscrição pelo SIGAA até 05/03/2027, às 23h59.':next.id==="pe"?'Prova presencial: 31/03, às 9h.':next.detail;let d=days(next.date),when=d===0?"É hoje":d===1?"Amanhã":"Em "+d+" dias";box.innerHTML='<span class="deadline-kicker">PRÓXIMO PRAZO · '+when+'</span><b>'+esc(next.title)+' · '+fmt(next.date)+'</b><small>'+esc(extra)+'</small>';}
function syncMainNav(){document.querySelectorAll("#mainNav .nav").forEach(b=>{const selected=b.dataset.view===view;b.classList.toggle("active",selected);b.setAttribute("aria-current",selected?"page":"false");b.dataset.current=selected?"true":"false"})}
function refreshCurrentPage(){
 const y=window.scrollY||document.documentElement.scrollTop||0;
 const root=$("#viewRoot"),innerY=root?root.scrollTop:0;
 if(view==="research")research();
 else if(view==="prep")prep();
 else if(view==="selection")selection();
 else if(view==="planning")planning();
 else render();
 requestAnimationFrame(()=>{window.scrollTo(0,y);const next=$("#viewRoot");if(next)next.scrollTop=innerY;});
}
function render(){if(!data)return;syncMainNav();if(view==="home"){home();updateEditalMonitorBanner();}if(view==="planning")planning();if(view==="selection")selection();if(view==="research")research();if(view==="prep")prep();syncMainNav();updateTimer();updateDeadlineBanner()}
function bindView(){
$("[data-check]").forEach(c=>c.addEventListener("change",async()=>{data.checks[c.dataset.check]=c.checked;await save();refreshCurrentPage()}));
$("#calPrev")?.addEventListener("click",async()=>{await save();calDate=new Date(calDate.getFullYear(),calDate.getMonth()-1,1);prep()});$("#calNext")?.addEventListener("click",async()=>{await save();calDate=new Date(calDate.getFullYear(),calDate.getMonth()+1,1);prep()});
$$("[data-cal-day]").forEach(b=>b.addEventListener("click",()=>{calSelected=b.dataset.calDay;prep()}));

let rf=$("#readingForm");if(rf)rf.addEventListener("submit",async e=>{e.preventDefault();let x=Object.fromEntries(new FormData(rf).entries());if(+x.end>+x.total||+x.end<+x.start-1){msg("Confira o intervalo de páginas.");return}data.prep.readings.push(x);await save();refreshCurrentPage()});document.querySelectorAll("[data-reading-update]").forEach(f=>f.addEventListener("submit",async e=>{e.preventDefault();let x=data.prep.readings[+f.dataset.readingUpdate],end=+new FormData(f).get("end");if(end>+x.total||end<+x.start-1){msg("Confira o número da página.");return}x.end=String(end);await save();refreshCurrentPage()}));document.querySelectorAll("[data-del-reading]").forEach(b=>b.addEventListener("click",async()=>{data.prep.readings.splice(+b.dataset.delReading,1);await save();refreshCurrentPage()}));
$$("[data-del-matrix]").forEach(b=>b.addEventListener("click",async()=>{data.research.matrix.splice(+b.dataset.delMatrix,1);await save();refreshCurrentPage()}));
$$("[data-del-search]").forEach(b=>b.addEventListener("click",async()=>{data.projectPlan.searches.splice(+b.dataset.delSearch,1);await save();refreshCurrentPage()}));
$$("[data-del-work]").forEach(b=>b.addEventListener("click",async()=>{data.research.works.splice(+b.dataset.delWork,1);await save();refreshCurrentPage()}));
$$("[data-del-ref]").forEach(b=>b.addEventListener("click",async()=>{data.research.references.splice(+b.dataset.delRef,1);await save();refreshCurrentPage()}));


$("#fileInput")?.addEventListener("change",async e=>{await addFiles(e.target.files,$("#fileArea").value);e.target.value="";refreshCurrentPage()});
$$("[data-open-file]").forEach(b=>b.addEventListener("click",()=>downloadFile(b.dataset.openFile)));
$$("[data-remove-file]").forEach(b=>b.addEventListener("click",async()=>{if(confirm("Excluir arquivo?")){await deleteStored(b.dataset.removeFile);data.attachments=data.attachments.filter(x=>x.id!==b.dataset.removeFile);await save();refreshCurrentPage()}}));
$("#timerStart")?.addEventListener("click",startTimer);$("#timerPause")?.addEventListener("click",pause);$("#timerReset")?.addEventListener("click",resetTimer)}
function bindGlobal(){
 const root=$("#viewRoot");
 root?.addEventListener("input",e=>{
  const field=e.target.closest("[data-field]");if(!field){if(["prepNoteTitle","prepNoteBody","prepFichaTitle","prepFichaReference","prepFichaBody","prepOralNoteTitle","prepOralNoteBody"].includes(e.target.id)){const isFicha=e.target.id.startsWith("prepFicha"),isOral=e.target.id.startsWith("prepOralNote");const draftKey=isFicha?"fichamentosDraft":isOral?"oralNotesDraft":"notebookDraft";data.prep[draftKey]=data.prep[draftKey]||(isFicha?{title:"",reference:"",body:""}:{title:"",body:""});const part=e.target.id.endsWith("Title")?"title":e.target.id.endsWith("Reference")?"reference":"body";data.prep[draftKey][part]=e.target.value;setSaveIndicator("Alterações pendentes","pending");clearTimeout(e.target._saveTimer);e.target._saveTimer=setTimeout(()=>save().catch(()=>msg("Falha ao salvar no navegador.")),350);}return;}
  set(data,field.dataset.field,field.value);
  setSaveIndicator("Alterações pendentes","pending");
  clearTimeout(field._saveTimer);
  field._saveTimer=setTimeout(()=>save().catch(()=>msg("Falha ao salvar no navegador.")),350);
 });
 root?.addEventListener("change",async e=>{
  const exp=e.target.closest("input[data-research-export]");
  if(!exp)return;
  data.research.exportSelection=data.research.exportSelection||{};
  data.research.exportSelection[exp.dataset.researchExport]=exp.checked;
  try{await save();}catch(err){msg("Não foi possível salvar as opções de exportação.");}
 });
 root?.addEventListener("change",async e=>{
  const fileInput=e.target.closest("#researchImportInput");
  if(!fileInput)return;
  const file=fileInput.files&&fileInput.files[0];if(!file)return;
  try{await importResearchDocument(file);}
  catch(err){console.error("Falha ao importar documento de Pesquisa:",err);alert("Não foi possível importar o documento. "+(err&&err.message?err.message:"Verifique o formato do arquivo."));}
  finally{fileInput.value="";}
 });
 root?.addEventListener("change",async e=>{
  const field=e.target.closest("[data-field]");if(!field){if(["prepNoteTitle","prepNoteBody","prepFichaTitle","prepFichaReference","prepFichaBody","prepOralNoteTitle","prepOralNoteBody"].includes(e.target.id)){const isFicha=e.target.id.startsWith("prepFicha"),isOral=e.target.id.startsWith("prepOralNote");const draftKey=isFicha?"fichamentosDraft":isOral?"oralNotesDraft":"notebookDraft";data.prep[draftKey]=data.prep[draftKey]||(isFicha?{title:"",reference:"",body:""}:{title:"",body:""});const part=e.target.id.endsWith("Title")?"title":e.target.id.endsWith("Reference")?"reference":"body";data.prep[draftKey][part]=e.target.value;try{await save()}catch(err){msg("Falha ao salvar no navegador.");}}return;}
  clearTimeout(field._saveTimer);set(data,field.dataset.field,field.value);
  try{await save();}catch(err){msg("Falha ao salvar no navegador.");}
 });
 root?.addEventListener("submit",async e=>{
  if(e.target.id==="prepFichaForm"){
   e.preventDefault();
   const title=$("#prepFichaTitle")?.value.trim()||"",reference=$("#prepFichaReference")?.value.trim()||"",body=$("#prepFichaBody")?.value.trim()||"";
   if(!title){msg("Dê um nome ao fichamento antes de salvar.");return;}
   addCadernoEntry("fichamentos",title,body,{tag:"Fichamento",reference,origin:"Fichamentos"});
   data.prep.fichamentosDraft={title:"",reference:"",body:""};data.prep.fichamentosActive="";
   await save();refreshCurrentPage();msg("Fichamento arquivado no Caderno.");return;
  }
  if(e.target.id==="prepOralNoteForm"){
   e.preventDefault();const title=$("#prepOralNoteTitle")?.value.trim()||"",body=$("#prepOralNoteBody")?.value.trim()||"";
   if(!title){msg("Dê um assunto ao tópico antes de salvar.");return;}
   addCadernoEntry("oral",title,body,{tag:"Prova oral",origin:"Prova oral"});
   data.prep.oralNotesDraft={title:"",body:""};
   await save();refreshCurrentPage();msg("Anotações arquivadas no Caderno.");return;
  }
  if(e.target.id==="prepNoteForm"){
   e.preventDefault();
   const title=$("#prepNoteTitle")?.value.trim()||"",body=$("#prepNoteBody")?.value.trim()||"";
   if(!title&&!body){msg("Escreva algo antes de salvar.");return;}
   addCadernoEntry("free",title||("Anotação "+((data.prep.cadernoEntries||[]).filter(n=>n.section==="free").length+1)),body,{tag:"Anotação livre",origin:"Anotações livres"});
   data.prep.notebookDraft={title:"",body:""};data.prep.notebookActive="";
   await save();refreshCurrentPage();msg("Anotação arquivada no Caderno.");return;
  }

  const f=e.target;
  if(!f.matches("#workForm,#refForm,#matrixForm,#searchLogForm,#ideaForm"))return;
  e.preventDefault();
  const x=Object.fromEntries(new FormData(f).entries());
  try{
   if(f.id==="workForm"){data.research.works=data.research.works||[];data.research.works.push(x);rTab="works";msg("Obra registrada e salva.");}
   else if(f.id==="refForm"){data.research.references=data.research.references||[];data.research.references.push(x);rTab="refs";msg("Referência registrada e salva.");}
   else if(f.id==="matrixForm"){data.research.matrix=data.research.matrix||[];data.research.matrix.push(x);rTab="matrix";msg("Leitura adicionada à matriz e salva.");}
   else if(f.id==="searchLogForm"){data.projectPlan=data.projectPlan||{searches:[]};data.projectPlan.searches=data.projectPlan.searches||[];data.projectPlan.searches.push(x);rTab="plan";msg("Busca registrada e salva.");}
   else if(f.id==="ideaForm"){data.research.ideas=data.research.ideas||[];x.date=today();data.research.ideas.push(x);rTab="ideas";msg("Ideia registrada e salva.");}
   await save();refreshCurrentPage();
  }catch(err){console.error("Falha ao salvar formulário de Pesquisa:",err);msg("Não foi possível salvar. Confira o indicador de armazenamento.");}
 });
 $("#mainNav")?.addEventListener("click",async e=>{const b=e.target.closest("button[data-view]");if(!b)return;e.preventDefault();await save();view=b.dataset.view;render();});
 $("#viewRoot")?.addEventListener("change",e=>{const check=e.target.closest("input[data-edital-ack]");if(!check||!check.checked)return;localStorage.setItem("ppgcinf.edital.seen.v1",check.dataset.editalAck);updateEditalMonitorBanner();});
 $("#viewRoot")?.addEventListener("click",async e=>{
  const ideaDelete=e.target.closest("button[data-del-idea]");
  if(ideaDelete){e.preventDefault();const n=Number(ideaDelete.dataset.delIdea);if(Number.isInteger(n)&&n>=0&&n<(data.research.ideas||[]).length){data.research.ideas.splice(n,1);await save();refreshCurrentPage();msg("Ideia excluída.");}return;}
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.archiveTheme!==undefined){
   const index=Number(b.dataset.archiveTheme),body=String((data.prep.themeDrafts||{})[index]||"").trim();
   if(!body){msg("Escreva o conteúdo antes de salvar.");return;}
   const names=["Informação como objeto de estudo da Ciência da Informação","Ciência da Informação: perspectivas epistemológicas e dimensões sociais","Interdisciplinaridade na Ciência da Informação"];
   addCadernoEntry("written",names[index]||("Tema "+(index+1)),body,{tag:"Tema "+(index+1),origin:"Prova escrita"});
   data.prep.themeDrafts[index]="";await save();refreshCurrentPage();msg("Texto arquivado no Caderno · Tema "+(index+1)+".");return;
  }
  if(b.hasAttribute("data-archive-written-general")){
   const body=String(data.prep.writtenDraft||"").trim();if(!body){msg("Escreva o conteúdo antes de salvar.");return;}
   addCadernoEntry("written","Anotações gerais da prova escrita",body,{tag:"Anotações gerais",origin:"Prova escrita"});
   data.prep.writtenDraft="";await save();refreshCurrentPage();msg("Anotações arquivadas no Caderno.");return;
  }
  if(b.dataset.archiveReading!==undefined){
   const index=Number(b.dataset.archiveReading),row=data.prep.readings[index],body=String(row&&row.notesDraft||"").trim();
   if(!row||!body){msg("Escreva as anotações antes de salvar.");return;}
   addCadernoEntry("reading",row.title||"Leitura",body,{tag:"Leitura",subtitle:[row.date,row.start&&row.end?"páginas "+row.start+"–"+row.end:""].filter(Boolean).join(" · "),origin:"Plano de leitura"});
   row.notesDraft="";await save();refreshCurrentPage();msg("Anotações arquivadas no Caderno.");return;
  }
  if(b.dataset.archiveDelete){
   if(!confirm("Excluir este registro do Caderno?"))return;
   data.prep.cadernoEntries=(data.prep.cadernoEntries||[]).filter(x=>x.id!==b.dataset.archiveDelete);
   await save();refreshCurrentPage();msg("Registro excluído do Caderno.");return;
  }
  if(b.dataset.openLibrary){e.preventDefault();view="prep";pTab="notebook";prepNotebookSection=b.dataset.openLibrary;if(b.dataset.notebookTheme!==undefined)prepThemeActive=b.dataset.notebookTheme;render();return;}
  if(b.dataset.go){e.preventDefault();view=b.dataset.go;if(b.dataset.sub){if(view==="selection")sTab=b.dataset.sub;if(view==="prep")pTab=b.dataset.sub;}if(b.dataset.notebookSection)prepNotebookSection=b.dataset.notebookSection;if(b.dataset.notebookTheme!==undefined)prepThemeActive=b.dataset.notebookTheme;render();return;}
  if(b.hasAttribute("data-research-save")){try{await save();msg("Alterações da Pesquisa salvas.");}catch(err){msg("Não foi possível salvar. Confira o indicador de armazenamento.");}return;}
  if(b.id==="exportResearchDoc"){await save();exportResearchDoc();return;}
  if(b.dataset.monitorRefresh){loadEditalMonitor();return;}
  if(b.dataset.homeNav){view=b.dataset.homeNav;render();return;}
  if(b.dataset.planningTab){planningTab=b.dataset.planningTab;planning();return;}
  if(b.dataset.planNav){view=b.dataset.planNav;if(b.dataset.planTab){if(view==="selection")sTab=b.dataset.planTab;}render();return;}
  if(b.dataset.planDone){const item=(data.planning.items||[]).find(x=>x.id===b.dataset.planDone);if(item){item.done=!item.done;await save();refreshCurrentPage();}return;}
  if(b.dataset.planDelete){if(!confirm("Excluir esta atividade da agenda?"))return;data.planning.items=(data.planning.items||[]).filter(x=>x.id!==b.dataset.planDelete);await save();refreshCurrentPage();return;}
  if(b.dataset.calDay){calSelected=b.dataset.calDay;planningCalendar();return;}
  if(b.dataset.selectionTab){await save();view="selection";sTab=b.dataset.selectionTab;selection();return;}
  if(b.dataset.researchTab){await save();view="research";rTab=b.dataset.researchTab;research();return;}
  if(b.dataset.prepTab){await save();view="prep";pTab=b.dataset.prepTab;prep();return;}
  if(b.dataset.notebookSection){prepNotebookSection=b.dataset.notebookSection;await save();prep();return;}
  if(b.dataset.notebookTheme!==undefined){prepThemeActive=b.dataset.notebookTheme;await save();prep();return;}
  if(b.hasAttribute("data-prep-ficha-new")){data.prep.fichamentosActive="";await save();prep();return;}
  if(b.dataset.prepFichaSelect){data.prep.fichamentosActive=b.dataset.prepFichaSelect;await save();prep();return;}
  if(b.hasAttribute("data-prep-oral-new")){data.prep.oralNotesActive="";await save();prep();return;}
  if(b.dataset.prepOralSelect){data.prep.oralNotesActive=b.dataset.prepOralSelect;await save();prep();return;}
  if(b.dataset.prepOralDelete){if(!confirm("Excluir este tópico da prova oral?"))return;data.prep.oralNotes=(data.prep.oralNotes||[]).filter(n=>n.id!==b.dataset.prepOralDelete);data.prep.oralNotesActive="";await save();refreshCurrentPage();msg("Tópico excluído.");return;}
  if(b.dataset.prepFichaDelete){if(!confirm("Excluir este fichamento?"))return;data.prep.fichamentos=(data.prep.fichamentos||[]).filter(n=>n.id!==b.dataset.prepFichaDelete);data.prep.fichamentosActive="";await save();refreshCurrentPage();msg("Fichamento excluído.");return;}
  if(b.hasAttribute("data-prep-save")){try{await save();msg("Alterações salvas.");}catch(err){msg("Não foi possível salvar. Confira o armazenamento.");}return;}
  if(b.hasAttribute("data-prep-note-new")){data.prep.notebookActive="";await save();prep();return;}
  if(b.dataset.prepNoteSelect){data.prep.notebookActive=b.dataset.prepNoteSelect;await save();prep();return;}
  if(b.dataset.prepNoteDelete){if(!confirm("Excluir esta anotação?"))return;data.prep.notebook=(data.prep.notebook||[]).filter(n=>n.id!==b.dataset.prepNoteDelete);data.prep.notebookActive="";await save();refreshCurrentPage();msg("Anotação excluída.");return;}

 });
 $("#timerToggle")?.addEventListener("click",()=>timer.on?pause():startTimer());
 $("#backupBtn")?.addEventListener("click",makeBackup);
 $("#backupInput")?.addEventListener("change",restore);
}
function timeText(){return [Math.floor(timer.left/3600),Math.floor(timer.left%3600/60),timer.left%60].map(x=>String(x).padStart(2,"0")).join(":")}
function updateTimer(){
 if($("#timerClock"))$("#timerClock").textContent=timeText();
 if($("#timerStatus"))$("#timerStatus").textContent=timer.left===0?"Tempo concluído":timer.on?"Contagem em andamento":timer.left<timer.duration?"Pausado · tempo preservado":"Pronto para começar";
 if($("#timerStart"))$("#timerStart").textContent=timer.on?"Em andamento":"Iniciar";
 if($("#timerFinish"))$("#timerFinish").disabled=timer.sessionSaved||timer.left===0;
 if($("#timerSoundToggle"))$("#timerSoundToggle").checked=data&&data.timerSoundEnabled!==false;
}
function syncTimerClock(){
 if(!timer.on||!timer.endsAt)return;
 timer.left=Math.max(0,Math.ceil((timer.endsAt-Date.now())/1000));
 if(timer.left<=0){completeTimer();return;}
 updateTimer();
}
function completeTimer(){
 if(!timer.on&&timer.left===0)return;
 if(timer.id)clearInterval(timer.id);
 timer.id=null;timer.on=false;timer.endsAt=null;timer.left=0;
 playTimerChime("end");updateTimer();
 timerSaveSession();
}
function startTimer(){
 if(timer.on)return;
 if(timer.left<=0){timer.left=timer.duration;timer.sessionSaved=false;}
 timer.on=true;timer.endsAt=Date.now()+timer.left*1000;
 playTimerChime("start");
 if(timer.id)clearInterval(timer.id);
 timer.id=setInterval(syncTimerClock,250);
 updateTimer();persistTimerState();
}
function pause(){
 if(timer.on){
  timer.left=Math.max(0,Math.ceil((timer.endsAt-Date.now())/1000));
  if(timer.left===0){completeTimer();return;}
  if(timer.id)clearInterval(timer.id);
  timer.id=null;timer.on=false;timer.endsAt=null;updateTimer();persistTimerState();
 }
}
function resetTimer(){
 pause();if(timer.id)clearInterval(timer.id);
 timer.id=null;timer.on=false;timer.endsAt=null;timer.left=timer.duration;timer.sessionSaved=false;
 updateTimer();persistTimerState();
}
async function db(){return new Promise((res,rej)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("files"))r.result.createObjectStore("files",{keyPath:"id"})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function putFile(x){let d=await db();return new Promise((res,rej)=>{let t=d.transaction("files","readwrite");t.objectStore("files").put(x);t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();rej(t.error)}})}
async function getFile(id){let d=await db();return new Promise((res,rej)=>{let r=d.transaction("files").objectStore("files").get(id);r.onsuccess=()=>{d.close();res(r.result)};r.onerror=()=>{d.close();rej(r.error)}})}
async function allFiles(){let d=await db();return new Promise((res,rej)=>{let r=d.transaction("files").objectStore("files").getAll();r.onsuccess=()=>{d.close();res(r.result||[])};r.onerror=()=>{d.close();rej(r.error)}})}
async function deleteStored(id){let d=await db();return new Promise((res,rej)=>{let t=d.transaction("files","readwrite");t.objectStore("files").delete(id);t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();rej(t.error)}})}
async function addFiles(list,area){for(let f of Array.from(list||[])){try{let iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,await f.arrayBuffer()),id="f"+Date.now()+Math.random().toString(36).slice(2,6);await putFile({id,name:f.name,type:f.type||"application/octet-stream",size:f.size,iv:encode(iv),cipher});data.attachments.push({id,name:f.name,area,size:f.size})}catch(e){msg("Falha ao guardar "+f.name)}}await save();msg("Arquivo salvo neste navegador.")}
async function downloadFile(id){try{let f=await getFile(id),plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:decode(f.iv)},key,f.cipher),u=URL.createObjectURL(new Blob([plain],{type:f.type})),a=document.createElement("a");a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch(e){msg("Arquivo não encontrado; confira o backup.")}}
async function makeBackup(){try{await save();let fs=await allFiles(),b={format:"ppgcinf-backup-enc-v1",keyToken:localStorage.getItem("ppgcinf.autoKey.v1"),vault:localStorage.getItem(KEY),files:fs.map(f=>({id:f.id,name:f.name,type:f.type,size:f.size,iv:f.iv,cipher:encode(f.cipher)}))},u=URL.createObjectURL(new Blob([JSON.stringify(b)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="unb-mestrado-dados-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);msg("Dados exportados.")}catch(e){msg("Falha ao exportar dados.")}}
async function restore(e){let f=e.target.files&&e.target.files[0];if(!f)return;try{let b=JSON.parse(await f.text());if(b.format!=="ppgcinf-backup-enc-v1"||!b.vault||!b.keyToken)throw 0;if(!confirm("Importar este arquivo? Os dados atuais deste painel serão substituídos."))return;localStorage.setItem("ppgcinf.autoKey.v1",b.keyToken);localStorage.setItem(KEY,b.vault);let d=await db();await new Promise((res,rej)=>{let t=d.transaction("files","readwrite"),s=t.objectStore("files");s.clear();(b.files||[]).forEach(x=>s.put({id:x.id,name:x.name,type:x.type,size:x.size,iv:x.iv,cipher:decode(x.cipher).buffer}));t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();rej(t.error)}});key=null;data=null;await openPanel()}catch(err){msg("Arquivo de dados inválido ou danificado.")}finally{e.target.value=""}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(timer.on)syncTimerClock();loadEditalMonitor();}});
window.addEventListener("focus",()=>{if(timer.on)syncTimerClock();loadEditalMonitor();});
document.addEventListener("DOMContentLoaded",()=>{try{if(!window.crypto||!crypto.subtle||!window.indexedDB){$("#viewRoot").innerHTML='<section class="card"><h1>Navegador incompatível</h1><p>Este painel exige HTTPS, Web Crypto e IndexedDB.</p></section>';return}bindGlobal();openPanel();loadEditalMonitor();window.setInterval(loadEditalMonitor,10*60*1000)}catch(err){console.error("Falha ao iniciar a interface:",err);const root=$("#viewRoot");if(root){root.innerHTML='<section class="card"><h1>Não foi possível carregar o painel</h1><p>'+esc(err&&err.message?err.message:"Erro inesperado")+"</p><p>Seus dados locais não foram apagados. Atualize a página com Ctrl + F5.</p></section>";}}});