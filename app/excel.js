// Text-only Office Open XML interchange. Never load formulae, hyperlinks or macros.
const Excel=(()=>{
 const fields=['front','back','context','deck','topic','tags','source','sourceTitle','asOf','id']
 const headings=['Question','Answer','Context','Deck','Topic','Tags','Source','Source title','As of','ID']
 const widths=[58,42,64,33,24,27,38,28,16,36]
 const letter=i=>String.fromCharCode(65+i)
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const types='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 const value=(c,k)=>k==='tags'?tags(c):String(c[k]??'')
 function workbook(cards){
  const parts={}
  const part=(name,data)=>parts[name]=fflate.strToU8(xml+data)
  const links=entries=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+entries.map(([kind,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+kind+'" Target="'+path+'"/>').join('')+'</Relationships>'
  part('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+types+'sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="'+types+'styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+types+'worksheet+xml"/></Types>')
  part('_rels/.rels',links([['officeDocument','xl/workbook.xml']]))
  part('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Cards" sheetId="1" r:id="rId1"/></sheets></workbook>')
  part('xl/_rels/workbook.xml.rels',links([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]))
  part('xl/styles.xml','<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/><name val="Aptos"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Aptos"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0A2343"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1" applyNumberFormat="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
  const rowXML=(values,n)=>'<row r="'+n+'" ht="'+(n===1?26:65)+'" customHeight="1">'+values.map((v,i)=>{
    if(v.length>32767||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v))throw Error('Invalid or oversized cell in row '+n)
    return '<c r="'+letter(i)+n+'" s="'+(n===1?1:2)+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v.replace(/_x([0-9a-f]{4})_/gi,'_x005F_x$1_'))+'</t></is></c>'
  }).join('')+'</row>'
  part('xl/worksheets/sheet1.xml','<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>'+widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rowXML(headings,1)+cards.map((c,i)=>rowXML(fields.map(k=>value(c,k)),i+2)).join('')+'</sheetData><autoFilter ref="A1:J'+(cards.length+1)+'"/></worksheet>')
  return fflate.zipSync(parts,{level:5})
 }
 function read(bytes){
  let total=0
  if(bytes.length>10000000)throw Error('Choose an .xlsx file smaller than 10 MB.')
  const files=fflate.unzipSync(bytes,{filter:part=>{
   if(!/^xl\/(?:sharedStrings|worksheets\/sheet1)\.xml$/.test(part.name))return false
   total+=Math.max(part.size,part.originalSize)
   if(total>24000000||!Number.isSafeInteger(total))throw Error('Workbook too large. Split it into smaller files.')
   return true
  }})
  function doc(name){
   if(!files[name])throw Error('Use a standard .xlsx workbook with cards in sheet1.')
   const content=fflate.strFromU8(files[name])
   if(/<!DOCTYPE|<!ENTITY/i.test(content))throw Error('Unsupported XML.')
   const dom=new DOMParser().parseFromString(content,'application/xml')
   if(dom.querySelector('parsererror'))throw Error('Unreadable workbook.')
   return dom
  }
  const nodes=(root,tag)=>Array.from(root.getElementsByTagNameNS('*',tag))
  const strings=root=>nodes(root,'t').map(t=>t.textContent).join('').replace(/_x([0-9a-f]{4})_/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
  const shared=files['xl/sharedStrings.xml']?nodes(doc('xl/sharedStrings.xml'),'si').map(strings):[]
  const sheet=doc('xl/worksheets/sheet1.xml')
  const aliases=new Map([...headings,...fields].map((s,i)=>[s.toLowerCase(),fields[i%fields.length]]))
  const cards=[],ids=new Set()
  let columns
  for(const row of nodes(sheet,'row')){
   const cells=new Map()
   for(const cell of nodes(row,'c')){
    const address=cell.getAttribute('r')||'',col=address.match(/^[A-Z]+/)?.[0]
    if(!col)throw Error('Missing cell address.')
    if(nodes(cell,'f').length)throw Error('Paste values before importing. Formula in '+address+'.')
    const type=cell.getAttribute('t'),v=nodes(cell,'v')[0]?.textContent||''
    if(type==='e')throw Error('Check Excel error in '+address+'.')
    const text=type==='s'?shared[Number(v)]:type==='inlineStr'?strings(cell):v
    if(text===undefined)throw Error('Missing text at '+address)
    if(text.trim())cells.set(col,text.trim())
   }
   if(!cells.size)continue
   if(!columns){
    columns=new Map()
    for(const [col,v] of cells){
     const k=aliases.get(v.toLowerCase())
     if(!k)continue
     if([...columns.values()].includes(k))throw Error('Duplicate header '+v)
     columns.set(col,k)
    }
    if(!['front','back'].every(k=>[...columns.values()].includes(k)))throw Error('Use Question and Answer in the first row.')
    continue
   }
   const data={}
   for(const [col,key] of columns)data[key]=cells.get(col)||''
   if(!Object.values(data).some(Boolean))continue
   if(!data.front||!data.back)throw Error('Missing question or answer on row '+row.getAttribute('r'))
   if(data.id&&ids.has(data.id))throw Error('Repeated ID '+data.id)
   if(data.id)ids.add(data.id)
   if('tags' in data)data.tags=data.tags.split(',').map(t=>t.trim()).filter(Boolean)
   if(/^\d{5}$/.test(data.asOf))data.asOf=new Date((Number(data.asOf)-25569)*86400000).toISOString().slice(0,10)
   const prior=data.id&&Object.hasOwn(db.cards,data.id)?db.cards[data.id]:null
   if(prior){
    if(Object.keys(data).every(k=>value(prior,k)===value(data,k)))continue
    if(!data.deck)data.deck=prior.deck
    cards.push(clean({...prior,...data}))
   }else cards.push(clean(data))
  }
  return cards
 }
 function exportFile(cards){
  try{download(cards.length?'Recall.xlsx':'Recall-template.xlsx',workbook(cards))}
  catch(e){alert(e.message)}
 }
 return {exportFile,read,workbook,fields,headings,value}
})()
