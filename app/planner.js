// Read-only 30-day projection. Sample existing reviews and introductions separately.
const Planner = (() => {
  const days=30, day=86400000
  function estimate(states, unseen, limit, target, used, now) {
    const scheduler=FSRS.fsrs({request_retention:target/100, enable_fuzz:false})
    const slots=Math.min(unseen,Math.max(0,limit-used)+(days-1)*limit)
    const end=now+days*day
    let ratings=0, recall=0
    function group(n,initial){
      if(!n)return
      const sample=Math.min(n,120), weight=n/sample
      for(let j=0;j<sample;j++){
        const index=Math.floor((j+.5)*weight)
        let {state,when}=initial(index)
        let seed=Math.imul(index+1,2654435761)>>>0
        while(when<end){
          const at=new Date(when)
          if(state?.state==null)state=FSRS.createEmptyCard(at)
          seed=(Math.imul(1664525,seed)+1013904223)>>>0
          const p=state.state?scheduler.get_retrievability(state,at,false):1
          state=scheduler.next(state,at,seed/4294967296<p?3:1).card
          ratings+=weight
          when=Math.max(when+60000,+state.due)
        }
        if(state?.state)recall+=weight*scheduler.get_retrievability(state,new Date(end),false)
      }
    }
    group(states.length,i=>({state:{...states[i]},when:Math.max(now,states[i].due)}))
    group(slots,i=>({when:now+day*Math.floor((i+Math.min(used,limit))/limit)}))
    return {slots,perDay:ratings/days,recall:Math.round(recall)}
  }
  function attach(){
    const host=$('#plan'),limit=$('#limit'),target=$('#target'),slider=$('#retention')
    const cards=all().filter(active),states=cards.map(r).filter(Boolean)
    const used=logs().filter(l=>l.new).length
    const times=db.log.slice(-200).map(l=>l.ms/1000).filter(x=>x>=1&&x<=120).sort((a,b)=>a-b)
    const seconds=times.length>=10?Math.round(times[Math.floor(times.length/2)]):15
    const now=Date.now()
    let timer
    function render(){
      if(!host.isConnected)return
      if(!limit.value||!target.value||!limit.checkValidity()||!target.checkValidity()){
        host.textContent='Choose 0–999 new cards and 70–97% retention.'
        return
      }
      const t=+target.value,n=+limit.value
      const plans=[[n,t],[n,Math.max(70,t-5)],[n,Math.min(97,t+5)],[Math.floor(n/2),t],[Math.min(999,Math.max(5,2*n)),t]]
      const seen=new Set()
      let rows=''
      for(const [cap,goal] of plans){
        const key=cap+'-'+goal
        if(seen.has(key))continue
        seen.add(key)
        const result=estimate(states,cards.length-states.length,cap,goal,used,now)
        const fmt=x=>x===0?'0':x<1?'<1':String(Math.round(x))
        rows+='<tr><td><button type="button" data-cap="'+cap+'" data-goal="'+goal+'">'+cap+' · '+goal+'%</button></td><td>'+result.slots+'</td><td>'+fmt(result.perDay)+'</td><td>'+fmt(result.perDay*seconds/60)+'</td><td>'+result.recall+'</td></tr>'
      }
      host.innerHTML='<table><thead><tr><th>New/day<br>· target</th><th>New<br>total</th><th>Ratings<br>/day</th><th>Min<br>/day</th><th>Recall<br>day 30</th></tr></thead><tbody>'+rows+'</tbody></table>'+
        '<small>Tap a plan to preview it. The first row is your selection. Recall is the estimated number of cards you could answer on day 30, out of '+cards.length+' active cards.</small>'+
        '<details><summary>How the estimate works</summary>Assumes daily study, all due reviews completed on time, Good on first exposure and simulated Good or Again thereafter. Includes learning steps. Uses '+seconds+' seconds per rating '+(times.length>=10?'from your recent median.':'as a default until 10 timed ratings.')+' Larger decks are sampled. Accuracy varies, especially for small decks. Current due dates stay fixed. The target applies at future reviews, not to the percentage of the whole deck learned.</details>'
    }
    host.onclick=e=>{
      const b=e.target.closest('button[data-cap]')
      if(!b)return
      limit.value=b.dataset.cap
      slider.value=target.value=b.dataset.goal
      render()
    }
    for(const input of [limit,target,slider])input.oninput=()=>{
      if(input===slider)target.value=slider.value
      else if(input===target)slider.value=target.value
      clearTimeout(timer)
      timer=setTimeout(render,140)
    }
    render()
  }
  return {attach,estimate}
})()
