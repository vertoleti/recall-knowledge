'use strict'
const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog'),
esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
date=t=>new Date(t).toDateString(), today=()=>date(Date.now()),uid=()=>crypto.randomUUID()
let db, saving=false, timer, session=[], startedAt
let page='Today',deck='',query='',filter='',batch=[],last,queue=[],practice=false,startCount,shown=false,choices,typed=false
const actions=[],button=(title,fn,cls='')=>'<button class="'+cls+'" data-n="'+(actions.push(fn)-1)+'">'+title+'</button>'
document.addEventListener('click',e=>{let b=e.target.closest('[data-n]');if(b)actions[b.dataset.n]()})
async function save(reason){
 saving=true
 document.body.inert=true
 try{
  await Vault.write(db,reason)
  const warning=await SyncFile.update(db)
  if(warning)alert(warning)
 }
 catch(e){
  clearTimeout(timer)
  dlg.close()
  main.innerHTML='<h1>Changes were not saved</h1><p>'+esc(e.message)+'</p>'+row(button('Download unsaved copy',backup)+button('Reload',()=>location.reload()))
  document.querySelector('header').hidden=true
  page='Error'
  throw e
 }finally{saving=false;document.body.inert=false}
}
function backup(){download('recall-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(db))}
function touch(c){db.versions[c.id]=Date.now()}
const all=()=>Object.values(db.cards),r=c=>db.reviews[c.id],active=c=>!c.paused&&c.bury!==today(),
match=c=>!deck||c.deck===deck||c.deck.startsWith(deck+' / '),
due=c=>active(c)&&(!r(c)||r(c).due<=Date.now()),logs=()=>db.log.filter(l=>date(l.t)===today()),
fresh=()=>Math.max(0,db.limit-logs().filter(l=>l.new).length),
ready=cs=>[...cs.filter(c=>due(c)&&r(c)).sort((a,b)=>r(a).due-r(b).due),...cs.filter(c=>due(c)&&!r(c)).slice(0,fresh())],
tags=c=>Array.isArray(c.tags)?c.tags.join(', '):String(c.tags||''),
question=c=>c.front.replace(/\{\{(?:c1::)?(.*?)\}\}/g,'[…]'),
source=c=>/^https?:\/\//i.test(c.source)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(c.source)+'">'+esc(c.sourceTitle||c.source)+'</a>':esc(c.source),
meta=c=>'<small>'+esc(c.deck)+' · '+esc(tags(c))+'</small>',
row=s=>'<div class="row">'+s+'</div>',
panel=s=>'<article>'+s+'</article>',
options=xs=>xs.map(x=>'<option>'+esc(x)+'</option>').join('')
function go(p='Today'){
 clearTimeout(timer); page=p;actions.length=0;dlg.close()
 $('nav').innerHTML=['Today','Cards','Import','Stats','Settings'].map(x=>button(x,()=>go(x),page===x?'on':'')).join('')
 main.innerHTML=''
 ;({Today:home,Cards:library,Import:inbox,Stats:stats,Settings:settings,Study:study})[p]()
 window.scrollTo(0,0)
}
function home(){
 let cs=all(),q=ready(cs),n=q.filter(c=>r(c)).length
 main.innerHTML='<small>'+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</small><article class="hero"><h1>'+(q.length?q.length+' cards ready':cs.length?'Caught up':'Build your first deck')+'</h1><p>'+n+' due · '+(q.length-n)+' new · '+logs().length+' ratings today</p>'+button(q.length?'Start review →':cs.length?'Browse cards':'Import cards',()=>q.length?start(q):go(cs.length?'Cards':'Import'))+'</article><h2>Decks</h2>'
 const nextReview=cs.reduce((t,c)=>active(c)&&r(c)&&!due(c)?Math.min(t,r(c).due):t,nextMidnight())
 timer=setTimeout(()=>{if(!dlg.open&&!saving)go()},Math.max(250,nextReview-Date.now()+50))
 const groups=new Map()
 for(const c of cs){
  if(!groups.has(c.deck))groups.set(c.deck,[])
  groups.get(c.deck).push(c)
 }
 let rows=''
 for(const [d,a] of groups){
  const cards=ready(a), introduced=a.filter(r).length
  const next=a.reduce((t,c)=>active(c)&&r(c)&&!due(c)?Math.min(t,r(c).due):t,Infinity)
  const browse=()=>{deck=d;filter=query='';go('Cards')}
  const primary=cards.length?button('Study '+cards.length,()=>start(cards),'go'):button('Browse',browse)
  const topics=[...new Set(a.map(c=>c.topic).filter(Boolean))]
  const tools=row((cards.length?button('Browse',browse):'')+button('Practice',()=>start(a.filter(active),true)))
  const practiceTopics=topics.length?'<div class="topics"><small>Practice by topic</small>'+topics.map(topic=>{
   const subset=a.filter(c=>c.topic===topic&&active(c))
   return subset.length?button(esc(topic)+' <span>'+subset.length+'</span>',()=>start(subset,true)):''
  }).join('')+'</div>':''
  rows+='<article class="deck-row"><details><summary><b>'+esc(d)+'</b><small>'+introduced+' / '+a.length+' introduced</small></summary>'+
    '<progress aria-label="Cards introduced" value="'+introduced+'" max="'+a.length+'"></progress>'+
    (next<Infinity?'<small>Next review · '+new Date(next).toLocaleString()+'</small>':'')+tools+practiceTopics+
    '</details>'+primary+'</article>'
 }
 main.innerHTML+='<div class="decks">'+rows+'</div>'
 if(last)main.innerHTML+=button('Undo last rating',undo)
}
function nextMidnight(){const d=new Date();return d.setHours(24,0,0,0)}
function start(cs,p=false){
 if(!cs.length)return alert('No eligible cards')
 practice=p;session=cs.slice();queue=cs.slice();startCount=queue.length;shown=false;go('Study')
}
function advance(){queue.shift();shown=false;go('Study')}
async function undo(){
 if(!last)return
 const {c,prev}=last
 if(prev)db.reviews[c.id]=prev;else delete db.reviews[c.id]
 db.undone[eventId(db.log.pop())]=true
 last=null;await save()
 if(page!=='Study'||practice)return start([c])
 queue=[c,...queue.filter(x=>x.id!==c.id)];shown=false;go('Study')
}
function contextNote(c){
 return c.context?'<aside><b>Context</b>'+esc(c.context)+'</aside>':''
}
function schedule(c,now){
 const state=r(c)?.state!=null?r(c):FSRS.createEmptyCard(now)
 return FSRS.fsrs({request_retention:db.target/100}).repeat(state,now)
}
function dueAgain(){
 const queued=new Set(queue), midnight=nextMidnight()
 const learning=session.filter(c=>active(c)&&r(c)&&!queued.has(c)&&r(c).due<midnight).sort((a,b)=>r(a).due-r(b).due)
 queue.unshift(...learning.filter(due))
 if(queue.length||!learning.length)return ''
 const when=r(learning[0]).due
 timer=setTimeout(()=>{
  if(!dlg.open&&!saving)go('Study')
 },Math.max(250,when-Date.now()+50))
 return '<p>Next review at '+new Date(when).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})+'. Leave this screen open to continue automatically.</p>'
}
function studyDetails(c){
 let note=source(c)
 if(c.asOf)note+=(note?' · ':'')+'As of '+esc(c.asOf)
 const review=r(c)
 let memory=''
 if(review?.state){
  const estimate=FSRS.fsrs().get_retrievability(review,new Date())
  memory='<small>Estimated recall '+esc(estimate)+' · Difficulty '+review.difficulty.toFixed(1)+'/10 · Stability '+review.stability.toFixed(1)+' days</small>'
 }
 return contextNote(c)+(note?'<div class="citation">'+note+'</div>':'')+
 '<details class="more"><summary>Card details</summary>'+memory+'<small>'+esc(tags(c))+'</small><small>ID · '+esc(c.id)+'</small></details>'
}
function study(){
 const waiting=practice?'':dueAgain()
 if(!queue.length){main.innerHTML='<h1>'+(waiting?'Caught up for now':'Session complete')+'</h1>'+waiting+row(button('Today',()=>go(),'go')+(last&&!practice?button('Undo last rating',undo):''));return}
 let c=queue[0]
 shown=false;startedAt=Date.now()
 let answer=c.front.includes('{{')?c.front.replace(/\{\{(?:c1::)?(.*?)\}\}/g,'$1')+'\n'+c.back:c.back
 main.innerHTML=row(button('← Finish',()=>go())+(last&&!practice?button('Undo',undo):'')+'<small>'+(practice?'Practice · No scheduling':'Review')+' · '+queue.length+' left</small>')+'<progress max="'+startCount+'" value="'+Math.max(0,startCount-queue.length)+'"></progress>'+panel('<div class="subject">'+esc(c.deck)+(c.topic?' · '+esc(c.topic):'')+'</div>'+(c.image&&/^data:image\/(png|jpeg|webp);base64,/.test(c.image)?'<img alt="Card illustration" src="'+esc(c.image)+'">':'')+'<p class="question">'+esc(question(c))+'</p>'+(typed?'<textarea id=attempt placeholder="Type your answer"></textarea>':'')+'<section hidden><div class="label">Answer</div><p class="answer">'+esc(answer)+'</p>'+studyDetails(c)+'</section>')+'<div id=controls>'+button('Show answer',reveal,'go')+'</div><br>'+row(button('Edit',()=>edit(c))+button('Bury today',async()=>{c.bury=today();touch(c);await save();advance()})+button('Suspend',async()=>{c.paused=true;touch(c);await save();advance()})+button(typed?'Hide typing':'Type answer',()=>{typed=!typed;go('Study')}))
}
function reveal(){
 choices=practice?null:schedule(queue[0],new Date())
 shown=true;$('section').hidden=false
 $('#controls').innerHTML=practice?button('Next',advance,'go'):'<div class="ratings">'+['Again','Hard','Good','Easy'].map((x,i)=>{
 let m=Math.max(1,Math.round((choices[i+1].card.due-Date.now())/60000))
 return button(x+'<br>'+(m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d'),()=>rate(i+1))
 }).join('')+'</div>'
 $('#controls').scrollIntoView({block:'nearest'})
}
async function rate(i){
 if(!shown||saving||practice)return
 let c=queue[0],prev=r(c),t=Date.now(),a=schedule(c,new Date(t))[i].card
 const event=uid()
 last={c,prev};db.reviews[c.id]={...a,due:+a.due,last_review:new Date(t).toISOString(),last:t,event}
 db.log.push({id:c.id,t,i,new:!prev,uid:event,ms:Math.max(0,t-startedAt)})
 await save();advance()
}
document.onkeydown=e=>{
 if(saving||e.repeat||page!=='Study'||!queue.length||dlg.open||e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey)return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!shown)reveal()}
 else if(shown&&!practice&&/^[1-4]$/.test(e.key))rate(+e.key)
}
function library(){
 main.innerHTML='<h1>Cards</h1><input id=find placeholder="Search questions, answers, tags or sources">'+row('<select id=deck><option value="">All decks</option>'+options([...new Set(all().map(c=>c.deck))])+'</select><select id=filter><option value="">All states</option>'+options(['Due','New','Suspended','Buried','Difficult','Missing source'])+'</select>')+'<div id=list></div>'
 for(let [id,v] of [['find',query],['deck',deck],['filter',filter]]){
 let el=$('#'+id);el.value=v;el.oninput=render
 }
 function render(){
 query=$('#find').value;deck=$('#deck').value||'';filter=$('#filter').value
 let a=all().filter(c=>match(c)&&[c.front,c.back,c.context,c.source,c.topic,tags(c)].join(' ').toLowerCase().includes(query.toLowerCase())&&(!filter||({Due:due(c)&&r(c),New:!r(c),Suspended:c.paused,Buried:c.bury===today(),Difficult:r(c)?.lapses>=2||r(c)?.difficulty>=8,'Missing source':!c.source})[filter]))
 $('#list').innerHTML='<p>'+a.length+' results</p>'+row(button('Practice results',()=>start(a.filter(active),true))+button('Export TSV',()=>download('cards.tsv','#separator:Tab\n#html:false\n#tags column:3\n'+a.map(c=>[question(c),c.back,tags(c).replaceAll(', ',' ')].map(v=>v.replace(/[\t\r\n]/g,' ')).join('\t')).join('\n'))))+a.map(c=>panel(meta(c)+'<b>'+esc(question(c))+'</b><p>'+esc(c.back)+'</p>'+contextNote(c)+source(c)+'<small>'+(c.paused?'Suspended':c.bury===today()?'Buried':r(c)?'Due '+new Date(r(c).due).toLocaleString():'New')+'</small>'+row(button('Edit',()=>edit(c))+button(c.paused?'Resume':'Suspend',async()=>{c.paused=!c.paused;touch(c);await save();render()})+button('Delete',async()=>{if(confirm('Remove card and its schedule?')){delete db.cards[c.id];delete db.reviews[c.id];db.removed[c.id]=true;last=null;touch(c);await save();render()}})))).join('')
 }
 render()
}
function edit(c={},draft=false){
 dlg.innerHTML='<form><h2>'+(c.id?'Edit':'Add')+' card</h2>'+['deck','front','back','context','topic','tags','source','sourceTitle','asOf'].map(k=>'<label>'+(({asOf:'AS OF · DATE',sourceTitle:'SOURCE TITLE',context:'CONTEXT · WHY DOES THIS MATTER?'})[k]||k.toUpperCase())+(k==='front'?' · Use {{words}} for one blank':'')+(k==='front'||k==='back'||k==='context'?'<textarea '+(k==='context'?'':'required')+' name="'+k+'">'+esc(c[k])+'</textarea>':'<input name="'+k+'" value="'+esc(k==='tags'?tags(c):k==='deck'?c.deck||deck||'General knowledge':c[k])+'">')+'</label>').join('')+'<label>Optional image (under 500 KB)<input type=file accept="image/png,image/jpeg,image/webp"></label><button class=go>Save card</button> <button type=button>Cancel</button></form>'
 dlg.showModal();$('dialog [type=button]').onclick=()=>dlg.close()
 $('form').onsubmit=async e=>{
 e.preventDefault()
 let v=Object.fromEntries(new FormData(e.target))
 for(let k in v)v[k]=v[k].trim()
 if(!v.front||!v.back||!v.deck)return alert('Complete the deck and both sides.')
 let f=$('dialog [type=file]').files[0]
 if(f&&f.size>500000)return alert('Use a smaller image.')
 if(f)v.image=await new Promise(ok=>{let reader=new FileReader();reader.onload=()=>ok(reader.result);reader.readAsDataURL(f)})
 if(c.source!==v.source&&v.sourceTitle===c.sourceTitle)v.sourceTitle=''
 Object.assign(c,v,{id:c.id||uid(),tags:v.tags.split(',').map(t=>t.trim()).filter(Boolean)})
 if(draft)document.querySelectorAll('.pick').forEach((el,i)=>batch[i]._selected=el.checked)
 if(!draft){db.cards[c.id]=c;touch(c);await save()}
 dlg.close();go(page)
 }
}
$('#add').onclick=()=>edit()
function download(name,data){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const norm=c=>c.front.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function clean(c){
 if(!c||typeof c.front!=='string'||typeof c.back!=='string'||!c.front.trim()||!c.back.trim())throw Error('Each card needs front and back text.')
 let id=c.id||uid()
 if(typeof id!=='string'||id in Object.prototype)throw Error('Invalid ID')
 return {...c,id,deck:String(c.deck||'General knowledge'),source:String(c.source||'')}
}
async function published(){
 let res=await fetch('../knowledge/cards.json',{cache:'no-store'})
 if(!res.ok)throw Error('Published deck unavailable')
 return (await res.json()).cards.map(clean)
}
function preview(raw){
 try{
 let json=/^\s*[\[{]/.test(raw)?JSON.parse(raw):raw.split(/\r?\n/).filter(x=>x.trim()&&!x.startsWith('#')).map(s=>{let [front,back,tags]=s.split('\t');return {front,back,tags}})
 if(json.reviews)throw Error('Restore backups in Settings.')
 batch=(json.cards||json).map(clean);go('Import')
 }catch(e){alert('Check import. '+e.message)}
}
async function addSelected(){
 let count=0
 document.querySelectorAll('.pick').forEach((el,i)=>{if(el.checked){let c=batch[i];delete c._selected;if(db.cards[c.id])c.id=uid();db.cards[c.id]=c;delete db.removed[c.id];touch(c);count++}})
 await save();batch=[];alert(count+' added');go()
 }
function inbox(){
 let ids=new Set(Object.keys(db.cards)),seen=new Set(all().map(norm))
 main.innerHTML='<h1>Import</h1><p>Paste a ChatGPT card set or choose a JSON or tab-separated file. Selected cards stay on this device. Recall does not upload them to GitHub.</p><details><summary>Prompt for ChatGPT</summary><p>From the attached text propose 10 standalone recall questions, including causes and consequences. Return only a JSON array with id, deck, front, back, context (one short explanation of why the answer matters), tags (array), source (document and page), sourceTitle. Keep answers short. Mark interpretations and omit unsupported claims.</p></details><textarea id=paste placeholder="Paste JSON or tab-separated cards"></textarea><input type=file id=file>'+row(button('Preview',()=>preview($('#paste').value),'go')+button('Check published deck',async()=>{try{batch=(await published()).filter(c=>!db.cards[c.id]||db.cards[c.id].back!==c.back||db.cards[c.id].front!==c.front);if(!batch.length)alert('Already up to date');go('Import')}catch(e){alert(e.message)}}))+(batch.length?'<h2>Review suggestions</h2>'+row(button('Add selected',addSelected,'go')+'<small id="selection" aria-live="polite"></small>')+batch.map(c=>{
 let existing=ids.has(c.id),dup=seen.has(norm(c));ids.add(c.id);seen.add(norm(c))
 return panel('<label><input class=pick type=checkbox '+((c._selected??!(existing||dup))?'checked':'')+'> '+(existing?'ID conflict · import as separate copy':dup?'Possible duplicate':'Include')+'</label>'+meta(c)+'<b>'+esc(c.front)+'</b><p>'+esc(c.back)+'</p>'+contextNote(c)+row(source(c)+button('Edit',()=>edit(c,true))))
 }).join('')+button('Add selected',addSelected,'go'):'')
 if(batch.length){
  const count=()=>$('#selection').textContent=document.querySelectorAll('.pick:checked').length+' of '+batch.length+' selected'
  document.querySelectorAll('.pick').forEach(el=>el.onchange=count)
  count()
 }
 $('#file').onchange=async e=>preview(await e.target.files[0].text())
}
function stats(){
 let l=db.log,review=l.filter(x=>!x.new),a=all().filter(c=>r(c)&&active(c))
 main.innerHTML='<h1>Statistics</h1>'+panel('<h2>'+l.length+' ratings · '+new Set(l.map(x=>date(x.t))).size+' active days</h2>Recall on repeat reviews · '+(review.length?Math.round(100*review.filter(x=>x.i>1).length/review.length)+'%':'No data yet'))+
 ['Ratings · last 14 days','Due · next 14 days'].map((title,i)=>{
 let xs=Array.from({length:14},(_,j)=>{let d=new Date();d.setDate(d.getDate()+j-(i?0:13));return [date(d),i?a.filter(c=>date(r(c).due)===date(d)).length:l.filter(x=>date(x.t)===date(d)).length]})
 return panel('<h2>'+title+'</h2><div class=bars>'+xs.map(([d,n])=>'<div title="'+d+' · '+n+'" style="height:'+Math.max(2,n*100/Math.max(1,...xs.map(x=>x[1])))+'%"></div>').join('')+'</div><small>'+xs[0][0]+' – '+xs[13][0]+' · '+xs.reduce((s,x)=>s+x[1],0)+' total</small>')
 }).join('')
}
async function linkFolder(){
 let selection
 try{selection=await SyncFile.select()}
 catch(e){if(e.name!=='AbortError')alert('Could not open Recall Sync.json. Check the file and folder permissions.');return}
 if(page!=='Settings'||saving)return
 if(selection.data){
  await replaceCollection(selection.data,true,selection.connect)
 }else if(confirm('Write all cards and history to Recall Sync.json and keep it updated until this tab closes?')){
  selection.connect()
  await save()
  go('Settings')
 }
}
function linkControls(){
 if(!window.showDirectoryPicker)return ''
 return '<h3>Linked folder</h3><p>Choose a dedicated private folder. Recall merges Recall Sync.json when linked, then writes after each save while this tab is open. If another device changes the file, writes pause until you link again. Use one device at a time.</p>'+
 row((SyncFile.linked?button('Disconnect folder',()=>{SyncFile.disconnect();go('Settings')}):button('Link folder',linkFolder))+'<small>'+esc(SyncFile.status)+'</small>')
}
function settings(){
 main.innerHTML='<h1>Settings</h1>'+panel('<h2>FSRS scheduling</h2><label>New cards per day<input id=limit type=number min=0 max=999 value="'+db.limit+'"></label><label>Target retention (%)<input id=target type=number min=70 max=97 value="'+db.target+'"></label>'+button('Save preferences',async()=>{
 for(let k of ['limit','target']){let e=$('#'+k);if(!e.value||!e.checkValidity())return alert('Check the range')}
 db.limit=+$('#limit').value;db.target=+$('#target').value;await save();go()
 },'go'))+panel('<h2>Sync devices</h2><p>Save a copy to a private folder such as iCloud Drive. On the other device, merge that file, then save the merged copy back. Repeat on the first device to pick up changes. This is manual. Files include all cards and history in plain text.</p>'+button('Download backup',backup,'go')+'<label>Merge from another device<input id=merge type=file accept=".json"></label><small>Latest edits and latest schedules win separately. Both rating histories are retained. Preferences stay local.</small>'+linkControls())+
 panel('<h2>Recovery</h2><p>Recall keeps seven daily copies and seven recent safety copies in this browser. Clearing site data removes them. Keep a separate download.</p><div id=copies></div><label>Restore and replace collection<input id=restore type=file accept=".json"></label><div id=persistence></div>')+
 '<small>Space reveals · 1–4 rate · ts-fsrs 5.2.3 · <a href="FSRS-LICENSE.txt">License</a></small>'
 for(const id of ['restore','merge']){
  $('#'+id).onchange=async e=>{
   const file=e.target.files[0];if(!file)return
   e.target.value=''
   let incoming
   try{incoming=validateCollection(JSON.parse(await file.text()))}
   catch{return alert('Invalid backup. No changes made.')}
   if(page==='Settings')await replaceCollection(incoming,id==='merge')
  }
 }
 const copies=$('#copies')
 Vault.copies().then(keys=>{
  if(!copies.isConnected)return
  copies.innerHTML=keys.reverse().map(k=>row('<small>'+esc(new Date(+k.split(' · ')[0]).toLocaleString()+' · '+k.split(' · ')[1])+'</small>'+button('Restore',async()=>replaceCollection(validateCollection(await Vault.recover(k)),false)))).join('')
 })
 const status=$('#persistence')
 if(navigator.storage?.persist)navigator.storage.persisted().then(granted=>{
  if(status.isConnected)status.innerHTML=granted?'Persistent storage enabled':button('Request persistent storage',async()=>{
   status.textContent=await navigator.storage.persist()?'Persistent storage enabled':'Browser declined. Keep a downloaded backup.'
  })
 })
}
async function replaceCollection(incoming,merge,connect){
 const n=Object.keys(incoming.cards).length
 if(!confirm((merge?'Merge':'Replace all local data with')+' '+n+' cards and '+incoming.log.length+' ratings? A recovery copy will be saved.'+(connect?' This also updates Recall Sync.json after each save until this tab closes.':'')))return
 db=merge?combine(db,incoming):{...incoming,seeded:true}
 if(!merge)SyncFile.disconnect()
 if(connect)connect()
 last=null;batch=[];queue=[]
 await save(merge?'Before merge':'Before restore')
 go()
}
async function bootstrap(){
 document.body.inert=true
 try{
  const data=await Vault.load()
  db=validateCollection(data||{cards:{},reviews:{}})
 }catch(e){
  main.innerHTML='<h1>Could not open your collection</h1><p>'+esc(e.message)+'</p><p>Check browser storage access and reload. Your saved data has not been replaced.</p>'
  return
 }
 document.body.inert=false
 go()
if(!db.seeded||!db.syriaHistory1||!db.syriaContext1||!db.philosophyContext1){
 const loading=db
 published().then(async cs=>{
 if(saving||loading!==db)return
 const seen=new Set(all().map(norm))
 for(let c of cs){
  const local=db.cards[c.id]
  if(c.context && local && local.context===undefined && local.front===c.front && local.back===c.back)local.context=c.context
  if(db.syriaHistory1)continue
  if(db.seeded&&!c.id.startsWith('syria-history-'))continue
  if(!db.cards[c.id]&&!db.removed[c.id]&&!seen.has(norm(c)))db.cards[c.id]=c
 }
 db.philosophyContext1=cs.filter(c=>c.id.startsWith("classical-philosophy-")&&c.context).length===45
 db.syriaContext1=cs.filter(c=>c.id.startsWith("syria-history-")&&c.context).length>=40
 db.syriaHistory1=cs.some(c=>c.id==='syria-history-040')
 db.seeded=true;await save();if(page==='Today'&&!dlg.open)go()
}).catch(()=>{if(page==='Today')main.insertAdjacentHTML('beforeend','<p>Could not load starter cards. Reopen when online to retry.</p>')})
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js')

}
bootstrap()
