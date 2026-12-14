const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME || await require('@sparticuz/chromium').executablePath(),args:['--no-sandbox']})
try{
let p=await b.newPage({viewport:{width:390,height:844}}),click=t=>p.getByText(t,{exact:true}).first().click()
p.setDefaultTimeout(3000);p.on('pageerror',console.error);p.on('dialog',d=>d.accept())
await p.goto('http://127.0.0.1:8145/');await click('Start review →');await click('Show answer');await p.keyboard.press('3');await click('Undo');await click('Show answer');await p.keyboard.press('1')
await click('Import');await p.fill('#paste','[{"front":"Q","back":"A"},{"front":"Q","back":"B"}]');await click('Preview');assert.equal(await p.locator('.pick:checked').count(),1);await click('Add selected')
await click('Cards');await p.fill('#find','Q');await click('Stats');await click('Settings')
await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await p.context().setOffline(true);await p.reload();await click('Start review →')
assert.equal(await p.evaluate(()=>Object.keys(JSON.parse(localStorage['recall-knowledge-v1']).cards).length),86)
await p.context().setOffline(false);await p.evaluate(()=>{let k='recall-knowledge-v1',d=JSON.parse(localStorage[k]);delete d.syriaHistory1;for(let i of Object.keys(d.cards))if(i.startsWith('syria-history-'))delete d.cards[i];d.cards['classical-philosophy-001'].back='edited';localStorage[k]=JSON.stringify(d)});await p.reload();await p.getByText('Syria / Modern history').waitFor();await click('Today');assert.equal(await p.evaluate(()=>JSON.parse(localStorage['recall-knowledge-v1']).cards['classical-philosophy-001'].back),'edited');await p.locator('article').filter({hasText:'Syria / Modern history'}).getByText('Practice').click();assert.equal(await p.locator('aside').isVisible(),false);await click('Show answer');await p.locator('aside').waitFor();await p.getByText('The Ottoman Empire.',{exact:true}).waitFor()
await p.evaluate(()=>{let k='recall-knowledge-v1',d=JSON.parse(localStorage[k]);delete d.syriaContext1;for(let c of Object.values(d.cards))delete c.context;localStorage[k]=JSON.stringify(d)})
await p.reload();await p.waitForFunction(()=>JSON.parse(localStorage['recall-knowledge-v1']).syriaContext1)
assert.equal(await p.evaluate(()=>Object.values(JSON.parse(localStorage['recall-knowledge-v1']).cards).filter(c=>c.context).length),40)
console.log('PASS')
}finally{await b.close()}
})()
