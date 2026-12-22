function playback(root,explanation){
  const bar=document.createElement('div')
  bar.className='sim-bar'
  bar.innerHTML=`<button class="sim-play" id="play">Play</button>
    <button id="reset">Reset</button>
    <div class="sim-rate" role="group" aria-label="Playback speed">
      <button aria-label="Slower">−</button><output aria-label="Speed"></output><button aria-label="Faster">+</button>
    </div>
    <button id="expand">Full screen</button>
    <button id="explain" aria-expanded="false">Show explanation</button>`
  root.prepend(bar)
  const play=bar.querySelector('#play'), expand=bar.querySelector('#expand'), explain=bar.querySelector('#explain')
  const [minus,plus]=bar.querySelectorAll('.sim-rate button')
  const speeds=[.25,.5,.75,1,1.25,1.5,2,3]
  let speed=3
  function rate(i){
    speed=i
    bar.querySelector('output').value=speeds[i]+'×'
    minus.disabled=i===0
    plus.disabled=i===speeds.length-1
  }
  rate(speed)
  minus.onclick=()=>rate(speed-1)
  plus.onclick=()=>rate(speed+1)
  function reveal(open){
    explanation.hidden=!open
    explain.setAttribute('aria-expanded',open)
    explain.textContent=open?'Hide explanation':'Show explanation'
  }
  reveal(false)
  explain.onclick=()=>{reveal(explanation.hidden);api.onReveal?.(!explanation.hidden)}
  function resize(){
    const wide=document.fullscreenElement===root||root.classList.contains('sim-wide')
    expand.textContent=wide?'Exit full screen':'Full screen'
    if(wide)root.scrollTop=0
  }
  root.onfullscreenchange=resize
  expand.onclick=async()=>{
    if(document.fullscreenElement===root){await document.exitFullscreen();return}
    if(!root.classList.contains('sim-wide')&&root.requestFullscreen){
      try{await root.requestFullscreen();return}catch{}
    }
    root.classList.toggle('sim-wide')
    resize()
  }
  const api={play,reset:bar.querySelector('#reset'),reveal,normal:()=>rate(3),get speed(){return speeds[speed]}}
  return api
}

function sweepControls(root,ui,fields,update){
  // Sweep one parameter at a time, keeping the others at the student's settings.
  const inputs=[...fields.querySelectorAll('input,select')]
  const control=inputs.find(el=>el.parentElement.textContent.includes('°'))||inputs.find(el=>el.type==='range')||inputs[0]
  const range=control.type==='range'
  const min=range?+control.min:0
  const max=range?+control.max:control.options.length-1
  const step=range?+control.step:1
  let frame=0
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    ui.play.textContent='Play'
  }
  ui.play.onclick=()=>{
    if(frame){stop();return}
    let value=range?control.valueAsNumber:control.selectedIndex
    let last=performance.now(),dir=value===max?-1:1
    ui.play.textContent='Pause'
    function tick(now){
      if(!root.isConnected||root.closest('[hidden]')){stop();return}
      value+=dir*(max-min)*Math.min(100,now-last)*ui.speed/(range?8000:4000)
      last=now
      if(value>=max||value<=min){value=Math.max(min,Math.min(value,max));dir=value===max?-1:1}
      const next=min+Math.round((value-min)/step)*step
      if(next!==(range?control.valueAsNumber:control.selectedIndex)){
        if(range)control.value=next
        else control.selectedIndex=next
        update()
      }
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  return stop
}
