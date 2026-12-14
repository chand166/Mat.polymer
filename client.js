const $=s=>document.querySelector(s),out=$('#results'),form=$('form')
const modes={
 pair:['Pair prediction','Evaluate a polyimide pair','Estimate glass transition temperature and optical cutoff for the same two monomers.'],
 library:['Partner screen','Compare five dianhydrides','Keep the diamine fixed and compare PMDA, BPDA, ODPA, BTDA and 6FDA.'],
 generate:['Monomer design','Generate diamines','Sample a recurrent SMILES model. Screen up to 15 eligible diamines against five dianhydrides and rank the resulting pairs.'],
 chain:['PolyTAO-LoRA','Generate towards a target Tᵍ','Use the temperature target and 15 descriptors of your seed pair to condition the generator. Valid pairs are scored independently.'],
 repeat:['3RU prediction','Estimate repeat-unit properties','Use two terminal asterisks for a neutral linear repeat. The model uses a local trimer simulation.'],
 ask:['Research assistant','Ask about polymer models','A locally hosted Qwen model explains concepts in English. Check interpretations against the literature.']}
let mode,version=0
function add(tag,text,parent=out){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
function picture(img,el){const a=add('img','',el);a.src='data:image/png;base64,'+img;a.alt='Molecular structure'}
for(const [key,[tab,title,hint]] of Object.entries(modes)){
 const b=add('button',tab,$('nav'));b.type='button';b.onclick=()=>{
 mode=key;version++;for(const btn of $('nav').children)btn.setAttribute('aria-pressed',String(btn===b))
 $('#id').textContent='0'+(Object.keys(modes).indexOf(key)+1)+' / '+tab.toUpperCase();$('#title').textContent=title;$('#hint').textContent=hint
 $('#inputs').hidden=!['pair','chain','library'].includes(key);$('#al').hidden=key==='library';$('#limits').hidden=['ask','repeat'].includes(key);$('#rep').hidden=key!=='repeat';$('#ask').hidden=key!=='ask'
 out.replaceChildren();add('small','ANALYSIS OUTPUT');add('h2','What to expect')
 const l=add('ol','');for(const s of (key==='ask'?['English explanations of structure and property relationships','Local inference without external chat services','No access to private records or other sessions']:key==='repeat'?['Check the two attachment sites','Calculate local three-repeat features','Read the estimated properties in their native units']:['Check monomer connectivity and functional groups','Score both properties for each individual pair','Compare estimates with both thresholds before selecting a candidate']))add('li',s,l)
 add('p','Run an analysis to see results here.').className='note'
 }}
const pick=Object.keys(modes).indexOf(location.hash.slice(1));$('nav').children[Math.max(0,pick)].click()
form.onsubmit=async e=>{
 e.preventDefault();const ticket=version;const data={mode}
 for(const x of form.elements)if(x.name&&!x.closest('[hidden]'))data[x.name]=x.value.trim()
 $('#submit').disabled=true;out.replaceChildren();add('h2','Running inference…');add('p','Generation and local language inference can take a minute.')
 try{
 const r=await fetch('/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const z=await r.json();if(ticket!==version)return;out.replaceChildren()
 if(!r.ok){add('h2','Analysis paused');add('p',z.error);return}
 add('small','COMPUTATIONAL RESULT')
 if(z.answer){add('h2','Research note');add('p',z.answer);return}
 if(z.properties){add('h2','Repeat-unit estimates');picture(z.image,out);const units={Cp:'Heat capacity, Cp (J/kg/K)',Cv:'Heat capacity, Cv (J/kg/K)',density:'Density (g/cm³)',thermal_conductivity:'Thermal conductivity (W/m/K)',abbe_number_sos:'Abbe number',refractive_index:'Refractive index'};for(const [k,v] of Object.entries(z.properties))add('p',units[k]+'   ·   '+v);return}
 add('h2',z.hits+' of '+z.count+' pairs meet both targets')
 add('p','Showing '+z.rows.length+' ranked pair(s). Thresholds use unrounded predictions.')
 for(const [i,v] of z.rows.entries()){
 const a=add('article','');add('small','PAIR '+(i+1)+'   /   '+(v.meets?'MEETS BOTH TARGETS':'OUTSIDE TARGET'),a)
 add('h3','Tg '+v.tg+' °C    ·    λcutoff '+v.uv+' nm',a);picture(v.image,a);if(v.other)for(const [k,y] of Object.entries(v.other))add('p',k+'  ·  '+y,a);add('code',v.diamine+'  +  '+v.anhydride,a)}
 const save=add('button','Download predictions');save.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(z.rows.map(({image,...x})=>x),null,2)],{type:'application/json'}));a.download='predictions.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
 }catch{if(ticket===version)out.textContent='Service unavailable. Please retry shortly.'}finally{$('#submit').disabled=false}
}
