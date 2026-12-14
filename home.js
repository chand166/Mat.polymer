'use strict'
const $=s=>document.querySelector(s),panel=$('#panel'),lab=$('#lab'),input=$('#messageInput'),historyItems=[]
const node=(tag,text='',parent=panel)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
const btn=(text,action,parent)=>{let b=node('button',text,parent);b.onclick=action;return b}
const show=title=>{panel.replaceChildren();node('h2',title);if(!lab.open)lab.showModal();lab.scrollTop=0}
$('#dismiss').onclick=()=>lab.close()
lab.addEventListener('close',()=>panel.replaceChildren())
const warn=()=>{show('Research access');node('p','This connector is limited to the private workspace. Public inference does not access private libraries, lab instruments or third-party accounts.');btn('Explore models',()=>models('pair'))}
function models(mode){
 show('Mat.polymer')
 const f=node('iframe');f.src='/models.html#'+mode;f.title='Property prediction and generation'
}
function tools(){
 show('Research tools')
 for(const [label,key] of [['Pair prediction','pair'],['Partner screen','library'],['Generate diamines','generate'],['PolyTAO-LoRA','chain'],['Three-repeat prediction','repeat'],['Research assistant','ask']])btn(label,()=>models(key))
 node('h3','Structure and evidence')
 btn('Structure recognition',()=>canvas(true,'ocr'));btn('SMILES descriptors',()=>canvas(true,'ocr'));btn('PDF records',()=>analyse('pdf'));btn('Spectrum to CSV',()=>analyse('FTIR'))
}
function canvas(open,tab='structure'){
 if(lab.open)lab.close()
 document.body.classList.toggle('canvas-open',open);document.body.classList.toggle('canvas-hidden',!open);document.body.dataset.overview=String(!open)
 document.querySelectorAll('[data-px-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.pxTab===tab)))
 document.querySelectorAll('#pxPanel section').forEach(e=>e.hidden=e.id!=='px-'+tab)
}
async function call(payload){
 const r=await fetch('/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
 if(!r.ok)throw Error('Please check the input and try again. Only supported structures and English questions are accepted.')
 return r.json()
}
function save(text,name,parent){
 btn('Download '+name,()=>{const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)},parent)
}
async function structure(smiles){
 try{const z=await call({mode:'structure',smiles})
 const a=$('#pxStructure'),b=$('#pxProperties');a.replaceChildren();b.replaceChildren()
 node('img','',a).src='data:image/png;base64,'+z.image;node('p',z.smiles,a)
 for(const [k,v] of Object.entries(z.properties))node('p',k+'   '+v,b)
 save(JSON.stringify(z.properties,null,2),'descriptors.json',b)
 canvas(true,'structure')
 }catch(e){show('Structure check');node('p',e.message)}
}
async function upload(file,kind,page,color){
 if(!file||file.size>11000000)throw Error('Select a file smaller than 11 MB.')
 const form=new FormData();form.append('file',file);form.append('kind',kind);form.append('page',page);if(color)form.append('color',color)
 const r=await fetch('/analyse',{method:'POST',body:form})
 if(!r.ok)throw Error('No result. Check the file, page and image size, then try again.')
 return r.json()
}
function analyse(start){
 show('Literature and spectral analysis')
 node('p','Choose a text PDF (up to 80 pages) or an image of one spectrum or structure. Submit only non-confidential material.')
 const kind=node('select')
 for(const s of ['pdf','structure','TGA','FTIR','NMR']){const o=node('option',s==='pdf'?'PDF records':s,kind);o.value=s}
 kind.value=start
 const file=node('input');file.type='file';file.accept='.pdf,.png,.jpg,.jpeg,.webp'
 const pg=node('input');pg.type='number';pg.min=1;pg.max=80;pg.value=1;pg.title='Page'
 const clr=node('input');clr.placeholder='Optional colour #rrggbb'
 kind.onchange=()=>{pg.hidden=kind.value!=='pdf';clr.hidden=['pdf','structure'].includes(kind.value)};kind.onchange()
 const run=btn('Analyse',async()=>{
  results.replaceChildren();run.disabled=true;run.textContent='Reading…'
  try{
   const k=kind.value,z=await upload(file.files[0],k,pg.value,clr.value)
   if(k==='structure'){await structure(z.smiles);return}
   if(k==='pdf'){
    node('p','Page '+pg.value+' of '+z.total+' · '+z.rows.length+' candidate records. Verify assignments against the original.',results)
    save(JSON.stringify(z.rows,null,2),'page.json',results)
    for(const row of z.rows){const a=node('article','',results);node('strong',row.slice(1,6).join('  '),a);node('p',row[6],a)}
   }else{
    node('p',z.ok?'Trace recovered. Verify axis calibration.':'Review required. Check calibration and overlapping curves.',results)
    node('img','',results).src='data:image/png;base64,'+z.overlay
    node('p',z.box.length?'Peaks and crossings  '+JSON.stringify([z.peaks,z.values]):'Pixel coordinates only. No calibrated axes found.',results)
    save((z.box.length?'x,y':'pixel_x,pixel_y')+'\n'+z.xy.map(a=>a.join(',')).join('\n'),'spectrum.csv',results)
   }
  }catch(e){node('p',e.message,results)}finally{run.disabled=false;run.textContent='Analyse'}
 })
 const results=node('div')
}
function renderChat(){
 show('Research conversation')
 for(const [q,a] of historyItems){const x=node('article');node('strong',q,x);node('p',a,x)}
 if(!historyItems.length)node('p','No questions in this tab yet.')
}
async function send(){
 const q=input.value.trim()
 if(!q){tools();return}
 if(/generat|design|predict|screen/i.test(q)){models(/polytao/i.test(q)?'chain':/generat|design/i.test(q)?'generate':/screen/i.test(q)?'library':q.includes('*')?'repeat':'pair');return}
 show('Research assistant');const result=node('p','Thinking locally…')
 try{const z=await call({mode:'ask',question:q});historyItems.push([q,z.answer]);input.value='';result.textContent=z.answer;$('#conversationList').replaceChildren();btn('Current conversation',renderChat,$('#conversationList'))}
 catch(e){result.textContent=e.message}
}
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}
function reset(){historyItems.length=0;input.value='';$('#conversationList').replaceChildren();canvas(false)}
function sidebar(){
 const s=$('#sidebar')
 if(innerWidth<=768){s.classList.toggle('open');s.style.transform=s.classList.contains('open')?'translateX(0)':'translateX(-105%)';$('#sidebarOverlay').classList.toggle('show');return}
 s.style.display=s.style.display==='none'?'':'none';margins()
}
function margins(){$('.main-area').style.marginLeft=innerWidth<=768?'0':$('#sidebar').style.display==='none'?'18px':'250px'}
margins();window.addEventListener('resize',margins);$('#sidebarOverlay').onclick=sidebar
const act={'newConversation()':reset,'clearChat()':reset,'deleteAllConversations()':reset,'toggleSidebar()':sidebar,'sendMessage()':send,'pxToggle(true)':()=>canvas(true),'pxToggle(false)':()=>canvas(false),'piScreenshot()':()=>canvas(true,'ocr'),"piStart('predict')":()=>models('pair'),"piStart('design')":()=>models('generate'),"wsView('knowledge')":()=>analyse('pdf'),"toggleLang()":()=>{show('English edition');node('p','The research interface is available in English.')},'pxSmilesToStructure()':()=>structure($('#pxSmilesInput').value.trim()),'pxConvert()':async()=>{let el=$('#pxCodeStatus');try{const z=await call({mode:'convert',source:$('#pxSource').value,domain:$('#pxDomain').value,format:$('#pxFormat').value,repeat:Number($('#pxRepeat').value)||100});el.textContent=z.smiles+' · '+z.formula+' · Round trip verified\n'+z.molecode}catch{el.textContent='Check the structure, repeat units and unresolved groups.'}},'pxRecognize()':async()=>{const s=$('#pxOcrStatus');s.textContent='Recognising…';try{const z=await upload($('#pxFile').files[0],'structure',1);$('#pxSmilesInput').value=z.smiles;s.textContent=z.smiles;await structure(z.smiles)}catch(e){s.textContent=e.message}}}
for(const b of document.querySelectorAll('button[data-act]')){
 const v=b.dataset.act
 b.onclick=act[v]||(()=>{if(b.dataset.pxTab)canvas(true,b.dataset.pxTab)
 else if(v.startsWith('pxExample'))$('#pxSource').value=v.split("'")[1]
 else if(b.dataset.fn==='predict')models('pair')
 else if(b.dataset.fn==='smart_design')models('generate')
 else if(b.dataset.fn==='descriptors')canvas(true,'ocr')
 else if(b.dataset.fn==='models')tools()
 else if(['scoring','download'].includes(b.dataset.fn))analyse('pdf')
 else warn()})
}
for(const b of document.querySelectorAll('[data-ws-nav]'))b.onclick=({chat:reset,tools,knowledge:()=>analyse('pdf'),history:renderChat})[b.dataset.wsNav]
$('#pdfLabEntry').onclick=e=>{e.preventDefault();analyse('pdf')}
$('#mpToolMenuButton').onclick=tools;$('#iwOnline').onclick=warn
$('#pxFile').onchange=()=>{const file=$('#pxFile').files[0];if(file){$('#pxRecognize').disabled=false;$('#pxUploadPreview').src=URL.createObjectURL(file);$('#pxUploadPreview').style.display='block'}}
document.addEventListener('paste',e=>{if(e.clipboardData.files.length&&e.clipboardData.files[0].type.startsWith('image/')){canvas(true,'ocr');$('#pxFile').files=e.clipboardData.files;$('#pxFile').onchange()}})
for(const b of document.querySelectorAll('button'))if(!b.onclick&&!b.closest('#lab'))b.onclick=b.textContent.includes('Simulation')?()=>models('repeat'):warn
window.PolymerScene?.mount($('#polymerSceneHost'),{isVisible:()=>!document.hidden,language:()=>'en'})

$('#fileUpload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 if(file.type==='application/pdf'){analyse('pdf');const dt=new DataTransfer();dt.items.add(file);$('#panel input[type=file]').files=dt.files;return}
 if(file.type.startsWith('image/')){canvas(true,'ocr');$('#pxFile').files=e.target.files;$('#pxFile').onchange();return}warn()
}
$('#folderUpload').onchange=()=>{warn();$('#folderUpload').value=''}
const sim=$('[data-dynamics-link]');if(sim)sim.onclick=()=>models('repeat')
