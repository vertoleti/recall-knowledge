let sortField='',direction=1
function library(){
 const fields=['front','back','deck','topic','context','tags','source','due','difficulty','asOf','id']
 const titles={due:'Review',difficulty:'Difficulty',...Object.fromEntries(Excel.fields.map((k,i)=>[k,Excel.headings[i]]))}
 const decks=()=>[...new Set(all().map(c=>c.deck))].sort()
 let results=[],offset=0
 const size=100
 const status=c=>c.paused?'Suspended':c.bury===today()?'Buried':r(c)?new Date(r(c).due).toLocaleDateString():'New'
 const cell=(c,k)=>k==='due'?status(c):k==='difficulty'?r(c)?.difficulty?.toFixed(1)||'':Excel.value(c,k)
 const order=(c,k)=>k==='due'?r(c)?.due||0:k==='difficulty'?r(c)?.difficulty||0:cell(c,k)
 const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'})
 const headings=fields.map(k=>'<th scope=col><button data-sort="'+k+'">'+titles[k]+'</button></th>').join('')
 const exportTSV=()=>download('cards.tsv','#separator:Tab\n#html:false\n#tags column:3\n'+results.map(c=>[question(c),c.back,tags(c).replaceAll(', ',' ')].map(v=>v.replace(/[\t\r\n]/g,' ').replace(/^([=+@-])/,"'$1")).join('\t')).join('\n'))
 main.innerHTML='<div class="row spread gridtop"><h1>Cards</h1>'+row(button('Practice results',()=>start(results.filter(active),true))+button('Import',()=>go('Import'))+button('Export Excel',()=>Excel.exportFile(results),'go')+button('TSV',exportTSV,'tsv'))+'</div>'+
 '<div class="row filters"><input id=find placeholder="Search cards" aria-label="Search cards"><select id=deck aria-label="Deck"><option value="">All decks</option>'+options(decks())+'</select><select id=filter aria-label="State"><option value="">All states</option>'+options(['Due','New','Suspended','Buried','Difficult','Missing source','Check wording'])+'</select></div>'+
 row('<small id=results></small>'+button('‹',()=>{offset-=size;paint()},'prev')+button('›',()=>{offset+=size;paint()},'next')+'<small class="gridtip">Select a cell to edit · Enter saves · Esc cancels</small>')+
 '<div id=grid><table><thead><tr><th scope=col>#</th>'+headings+'<th>Actions</th></tr></thead><tbody></tbody></table></div>'
 for(const [id,v] of [['find',query],['deck',deck],['filter',filter]]){
  const el=$('#'+id);el.value=v;el.oninput=render
 }
 function render(){
  query=$('#find').value;deck=$('#deck').value||'';filter=$('#filter').value
  results=all().filter(c=>match(c)&&(!query||Excel.fields.some(k=>cell(c,k).toLowerCase().includes(query.toLowerCase())))&&(!filter||({
   Due:due(c)&&r(c),New:!r(c),Suspended:c.paused,Buried:c.bury===today(),Difficult:r(c)?.lapses>=2||r(c)?.difficulty>=8,'Missing source':!c.source,'Check wording':issue(c)
  })[filter]))
  if(sortField)results.sort((a,b)=>{
   const x=order(a,sortField),y=order(b,sortField)
   return direction*(typeof x==='number'?x-y:collator.compare(x,y))
  })
  offset=0;paint()
 }
 function paint(){
  $('#results').textContent=results.length?(offset+1)+'–'+Math.min(results.length,offset+size)+' of '+results.length+' cards':'No cards'
  $('.prev').disabled=offset===0;$('.next').disabled=offset+size>=results.length
  $('#grid').scrollTop=0
  document.querySelectorAll('[data-sort]').forEach(b=>{
   const k=b.dataset.sort
   b.textContent=titles[k]+(sortField===k?(direction===1?' ↑':' ↓'):'')
   b.parentNode.setAttribute('aria-sort',sortField===k?(direction===1?'ascending':'descending'):'none')
  })
  $('#grid tbody').innerHTML=results.slice(offset,offset+size).map((c,i)=>'<tr data-index="'+(offset+i)+'"><th scope=row><button data-op="edit" title="Edit full card" aria-label="Edit row '+(offset+i+1)+'">'+(offset+i+1)+'</button></th>'+fields.map(k=>{
   const v=esc(cell(c,k))
   return '<td class="'+k+'" title="'+v+'">'+(Excel.fields.includes(k)&&k!=='id'?'<button class=cell data-field="'+k+'" aria-label="'+titles[k]+' '+(i+1+offset)+'"><span>'+(v||'—')+'</span></button>':v)+'</td>'
  }).join('')+'<td><div class=tools><button data-op="edit">Edit</button><button data-op="pause">'+(c.paused?'Resume':'Suspend')+'</button><button data-op="delete">Delete</button></div></td></tr>').join('')
 }
 $('#grid').onclick=async e=>{
  const el=e.target.closest('button')
  if(!el)return
  const {sort,op,field}=el.dataset
  if(sort){direction=sortField===sort?-direction:1;sortField=sort;render();return}
  const c=results[+el.closest('tr').dataset.index]
  if(op==='edit')return edit(c)
  if(op==='pause'){c.paused=!c.paused;touch(c);await save();render();return}
  if(op==='delete'){
   if(!confirm('Remove card and its schedule?'))return
   delete db.cards[c.id];delete db.reviews[c.id];db.removed[c.id]=true;last=null;touch(c);await save();render();return
  }
  if(!field)return
  const td=el.parentNode,input=document.createElement('textarea')
  input.setAttribute('aria-label',titles[field]);input.value=cell(c,field)
  td.replaceChildren(input);input.focus();input.select()
  const cancel=()=>td.replaceChildren(el)
  input.onblur=cancel
  input.onkeydown=async ev=>{
   if(ev.isComposing)return
   if(ev.key==='Escape'){cancel();el.focus();return}
   if(ev.key!=='Enter'||ev.shiftKey)return
   ev.preventDefault()
   const v=input.value.trim()
   if(!v&&['deck','front','back'].includes(field))return alert('This cell cannot be empty.')
   const updated={...c,[field]:field==='tags'?v.split(',').map(t=>t.trim()).filter(Boolean):v}
   const problem=issue(updated)
   if(problem){input.setCustomValidity(problem);input.reportValidity();return}
   if(field==='source'&&c.source!==v)updated.sourceTitle=''
   input.onblur=null
   Object.assign(c,updated);touch(c);await save()
   if(field==='deck'){$('#deck').innerHTML='<option value="">All decks</option>'+options(decks());$('#deck').value=deck}
   const y=$('#grid').scrollTop,first=offset
   render()
   if(first&&first<results.length){offset=first;paint()}
   $('#grid').scrollTop=y
  }
  input.oninput=()=>input.setCustomValidity('')
 }
 render()
}
