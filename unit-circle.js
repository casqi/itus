function angleControls(panel,input,button,speed,draw,bounce=false){
  let frame=0,direction=1
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    button.textContent='Play'
    button.title='Play'
  }
  function set(value){
    stop()
    input.value=value
    draw()
  }
  input.oninput=()=>set(input.value)
  button.onclick=()=>{
    if(frame){stop();return}
    button.textContent='Pause'
    button.title='Pause'
    let last=performance.now(),v=+input.value
    function tick(now){
      if(!input.isConnected||panel.hidden){stop();return}
      v+=Math.min(100,now-last)*.045*direction*speed.value
      last=now
      if(bounce){
        if(v>=90||v<=0){direction=v>=90?-1:1;v=Math.max(0,Math.min(90,v))}
      }else v%=360
      if(+input.value!==Math.round(v)){input.value=Math.round(v);draw()}
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  function drag(svg,fn){
    function move(e){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
      set(Math.round(fn(p)))
    }
    svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);move(e)}
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}
  }
  return {set,stop,drag}
}

function angleGraphics(){
  const rad=a=>a*Math.PI/180
  const orange='#ff9148',purple='#af95ff',mint='#4be1bb',red='#ff5252'
  const line=(x,y,X,Y,c,w=2)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const text=(x,y,s,c='white',size=15)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-weight="700">${s}</text>`
  const arc=(x,y,r,a)=>`<path d="M${x+r} ${y} A${r} ${r} 0 ${a>180?1:0} 0 ${x+r*Math.cos(rad(Math.min(a,359.99)))} ${y-r*Math.sin(rad(Math.min(a,359.99)))}" fill="none" stroke="${mint}" stroke-width="3"/>`
  return {rad,orange,purple,mint,red,line,dot,text,arc}
}

function unitCircle(panel,heading){
  const presets=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330]
  const {rad,orange,purple,mint,red,line,dot,text,arc}=angleGraphics()
  const fixed=n=>Math.abs(n)<.00005?'0.0000':n.toFixed(4)
  const ratio=(x,y)=>Math.abs(y)<1e-9?'Undefined':fixed(x/y)
  const pi=a=>{
    const gcd=(x,y)=>y?gcd(y,x%y):x
    const d=gcd(a,180)
    return !a?'0':(a/d===1?'':a/d)+'π'+(d===180?'':'/'+180/d)
  }
  panel.innerHTML=heading+`<div class="uc">
    <section id="free">
      <div class="uc-box uc-split">
        <div class="uc-screen"><svg id="circle" viewBox="0 0 420 370" aria-label="Unit circle"></svg>
          <div class="uc-key"><span>cos θ</span><span>sin θ</span><span>Radius 1</span></div>
          <svg id="waves" viewBox="0 0 420 148" aria-label="Sine and cosine graphs"></svg></div>
        <div class="uc-info">
          <label>Angle θ <output id="reading"></output><input id="angle" type="range" min="0" max="360" value="30"></label>
          <div class="uc-row"><button id="units">Use radians</button><button id="play" class="primary">Play</button><button id="reset">Reset</button></div>
          <label>Animation speed <output id="speed-value">1×</output><input id="speed" type="range" min=".25" max="3" step=".25" value="1"></label>
          <h3>Special angles</h3><div id="presets"></div>
          <div class="uc-options"><label><input type="checkbox" id="marks" checked> Angles</label><label><input type="checkbox" id="coords" checked> Coordinates</label><label><input type="checkbox" id="six"> All six</label></div>
          <div id="values"></div><p id="summary"></p>
        </div>
      </div>
      <div class="uc-box uc-practice"><h3>Try it yourself</h3><p>Find the angle in quadrant II where sin θ = 0.5.</p>
      <button class="primary" id="check">Check result</button> <span role="status"></span></div>
      <div class="uc-row"><button id="done">Mark complete</button><a href="#grade-12/math/1/8">Next · Trig graphs →</a></div>
    </section></div>`
  const $=s=>panel.querySelector(s)
  const on=(id,f)=>$('#'+id).onclick=f
  const angle=$('#angle'),speed=$('#speed')
  let radians=false
  const {set,stop,drag}=angleControls(panel,angle,$('#play'),speed,draw)
  function diagram(a,marks,coords){
    const x=210+128*Math.cos(rad(a)),y=185-128*Math.sin(rad(a))
    let svg=line(34,185,386,185,'#565471')+line(210,36,210,335,'#565471')+
      '<circle cx="210" cy="185" r="128" fill="#4031c728" stroke="#788bff" stroke-width="2"/>'
    if(marks)for(const t of presets){
      const c=Math.cos(rad(t)),s=Math.sin(rad(t))
      svg+=dot(210+128*c,185-128*s,3,'white')+text(210+157*c,190-157*s,radians?pi(t):t+'°','#ddd9ff',13)
    }
    svg+=arc(210,185,31,a)+line(210,185,x,185,orange,5)+line(x,185,x,y,purple,5)+line(210,185,x,y,red,4)+dot(210,185,4,'white')+dot(x,y,9,red)+dot(x,y,4,'white')
    if(coords)svg+=text(210,364,`(${fixed(Math.cos(rad(a)))}, ${fixed(Math.sin(rad(a)))})`)
    return svg
  }
  const waves=[Math.sin,Math.cos].map((fn,i)=>`<polyline stroke="${i?orange:purple}" fill="none" stroke-width="3" points="${Array.from({length:361},(_,x)=>`${30+x},${67-48*fn(rad(x))}`).join(' ')}"/>`).join('')
  function draw(){
    const a=+angle.value,c=Math.cos(rad(a)),s=Math.sin(rad(a))
    $('#reading').textContent=radians?pi(a)+' · '+rad(a).toFixed(3)+' rad':a+'°'
    $('#circle').innerHTML=diagram(a,$('#marks').checked,$('#coords').checked)
    $('#waves').innerHTML=line(30,67,390,67,'#565471')+waves+line(30+a,9,30+a,121,'white',1)+dot(30+a,67-48*s,5,purple)+dot(30+a,67-48*c,5,orange)+
      [0,90,180,270,360].map(t=>text(30+t,140,radians?pi(t):t+'°','white',13)).join('')
    const values=[fixed(s),fixed(c),ratio(s,c),ratio(1,s),ratio(1,c),ratio(c,s)]
    $('#values').innerHTML=['sin','cos','tan','csc','sec','cot'].slice(0,$('#six').checked?6:3).map((name,i)=>`<div>${name} θ<strong>${values[i]}</strong></div>`).join('')
    const ref=Math.min(a%180,180-a%180)
    const quadrant=a%90?'Quadrant '+['I','II','III','IV'][Math.floor(a/90)]:a%180?'Vertical axis':'Horizontal axis'
    $('#summary').textContent=quadrant+' · Reference angle '+(radians?pi(ref):ref+'°')+' · sin²θ + cos²θ = 1'
    panel.querySelectorAll('#presets button').forEach((b,i)=>b.setAttribute('aria-pressed',presets[i]===a))
    $('[role=status]').textContent=''
  }
  const turn=p=>(Math.atan2(185-p.y,p.x-210)*180/Math.PI+360)%360
  drag($('#circle'),turn)
  drag($('#waves'),p=>p.x-30)
  function units(){
    $('#units').textContent=radians?'Use degrees':'Use radians'
    $('#presets').innerHTML=presets.map(a=>`<button data-angle="${a}">${radians?pi(a):a+'°'}</button>`).join('')
    draw()
  }
  speed.oninput=()=>$('#speed-value').textContent=speed.value+'×'
  for(const id of ['marks','coords','six'])$('#'+id).onchange=draw
  on('presets',e=>{if(e.target.dataset.angle)set(e.target.dataset.angle)})
  on('units',()=>{radians=!radians;units()})
  on('reset',()=>{
    stop();radians=false;angle.value=30;speed.value=1;speed.oninput()
    $('#coords').checked=$('#marks').checked=true;$('#six').checked=false;units()
  })
  on('check',()=>{stop();$('[role=status]').textContent=+angle.value===150?'Correct! The coordinates are (−√3/2, 1/2).':'Try again. Look above the horizontal axis and left of the centre.'})
  function completion(done){
    $('#done').setAttribute('aria-pressed',done)
    $('#done').textContent=done?'✓ Completed':'Mark complete'
  }
  const key='itus-unit-circle-completed'
  try{completion(localStorage.getItem(key)==='true')}catch{}
  on('done',()=>{
    const done=$('#done').getAttribute('aria-pressed')!=='true'
    completion(done)
    try{localStorage.setItem(key,String(done))}catch{}
  })
  for(const box of panel.querySelectorAll('.uc-split')){
    addSimulationScreen(box,box.querySelector('.uc-screen'))
  }
  units()
}

function specialTriangles(panel){
  const section=document.createElement('section')
  section.className='uc special-triangles'
  section.innerHTML=`<div id="triangle">
    <h2>The Right Angle Triangles</h2>
    <p>Drag a side or corner to resize. Drag the background to pan. Drag icons to reposition them. Use Fit to see the entire triangle at any scale. Tap a side name or formula to highlight its sides. Change the scale to see why the ratios stay the same at a fixed angle.</p>
    <div class="uc-split"><div class="uc-screen">
      <aside class="special-info" id="triangle-guide" aria-label="Definitions and ratios">
        <div class="guide-tools" role="group" aria-label="Show or hide guide sections"></div>
        <div id="side-lengths">
          <strong>Side lengths</strong>
          <div class="length-controls"></div>
          <small>Change a leg to adjust the angle. Change the hypotenuse to scale all sides.</small>
        </div>
        <section class="side-guide" id="side-definitions">
          <strong>In a right-angled triangle, relative to your chosen angle</strong>
          <ul>
            <li><button type="button" data-definition="H" aria-pressed="false" aria-controls="demo">Hypotenuse</button> The longest side, across from the 90° angle.</li>
            <li><button type="button" data-definition="O" aria-pressed="false" aria-controls="demo">Opposite</button> The side directly across from your chosen angle.</li>
            <li><button type="button" data-definition="A" aria-pressed="false" aria-controls="demo">Adjacent</button> The side next to your chosen angle, excluding the hypotenuse.</li>
          </ul>
        </section>
      <div id="angle-sums">
      <div class="special-sums">
        <div>A + B = 90°<strong id="sum-ab"></strong></div>
        <div>A + B + C = 180°<strong id="sum-abc"></strong></div>
      </div>
      <div class="special-proof" id="triangle-proof"><strong>Pythagorean theorem</strong><b>c² = a² + b²</b><span id="special-equation"></span></div>
      </div>
      <div id="trig-guide">
        <div class="fixed-ratios" id="live-ratios">
          <span id="ratio-note">At a fixed angle, scaling keeps the ratios unchanged.</span>
          <div><span>sin θ <b></b></span><span>cos θ <b></b></span><span>tan θ <b></b></span></div>
        </div>

      <div id="special-values" role="group" aria-label="SOH CAH TOA"></div>
      </div>
      </aside>
      <div class="angle-actions">
      <button type="button" id="guide-toggle" aria-controls="triangle-guide" aria-expanded="true">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M9 4v16M5 8h1M5 12h1M5 16h1"/></svg>
        <span>Guide</span>
      </button>
      <button id="angle-view" title="Angle view" aria-label="Angle view" type="button" aria-pressed="true" aria-controls="demo">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="4" r="3"/><path d="M6 15V9Q12 6 18 9V15H16V11H15V22H13L12 16L11 22H9V11H8V15Z"/></svg>
      </button>
      <button id="switch-angle" title="Switch angle" aria-label="Switch angle" type="button" aria-controls="demo special-values">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18l-5-5M21 17H3l5 5"/></svg>
      </button>
      <button id="side-labels" type="button" aria-controls="demo similar-pair" aria-pressed="true" aria-label="Side labels" title="Hide side labels">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 3h9l10 10-9 9L3 12Z"/><circle cx="8" cy="8" r="1.5"/></svg>
      </button>
      <button id="compare-triangles" type="button" aria-pressed="false" aria-label="Compare triangles" title="Compare triangles" aria-controls="similar-pair">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"><path d="M1 19h7v-8Z M11 19h12V4Z"/></svg>
        <span>Compare</span>
      </button>
      <button id="fit-triangle" type="button" aria-label="Fit triangle to view" title="Fit triangle to view" aria-pressed="false">
        <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"><path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M6 17h11V7Z"/></svg>
        <span>Fit</span>
      </button>
      <button id="reset-special" type="button" title="Reset triangle" aria-label="Reset triangle">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>
      </button>
      </div>
      <svg id="demo" viewBox="0 0 660 384" aria-label="Draggable right triangle"></svg>
      <section id="similar-pair" hidden aria-label="Similar right triangles">
        <div class="pair-heading"><div class="pair-factor">
            <button type="button" aria-label="Decrease multiplier" id="factor-down">−</button>
            <label><input type="number" inputmode="decimal" aria-label="Comparison multiplier" min="0.01" step="any" id="pair-factor" value="2">×</label>
            <button type="button" aria-label="Increase multiplier" id="factor-up">+</button>
          </div><button id="pair-example" type="button">Try 3–4–5</button></div>
        <div class="pair-window" tabindex="0" aria-label="Scroll to explore enlarged triangles"><svg viewBox="0 0 700 292" role="img"></svg></div>
        <div class="pair-key"><span>Adjacent</span><span>Opposite</span><span>Hypotenuse</span></div>
        <table aria-label="Compare the ratios"><thead><tr><th>Ratio</th><th>Original</th><th id="pair-column">2×</th><th>Same value</th></tr></thead><tbody></tbody></table>
      </section>
      <div class="special-playback">
        <div class="triangle-slider">
          <label for="tilt">Angle θ</label><output id="tilt-value" for="tilt"></output>
          <input id="tilt" type="range" min="0" max="90" step="any">
        </div>
        <div class="triangle-slider">
          <label for="triangle-scale">Triangle scale</label><span class="scale-entry"><input type="number" aria-label="Exact triangle scale" id="scale-value" min="0.01" step="any" value="1">×</span>
          <input id="triangle-scale" type="range" min="0.01" max="2" step="any" value="1">
        </div>
        <div class="play-row">
          <button id="animate" type="button">Play</button>
          <label for="lesson-speed" title="Animation speed" aria-label="Animation speed">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="M3 18a10 10 0 1 1 18 0M12 14l5-6M5 12h1M12 5v1M19 12h-1"/><circle cx="12" cy="14" r="1.5"/></svg>
          </label>
          <input id="lesson-speed" aria-label="Animation speed" type="range" min="0.25" max="3" step="0.25" value="1">
          <output id="lesson-rate" for="lesson-speed">1×</output>
        </div>
      </div>
    </div></div></div>`
  panel.append(section)
  const $=s=>section.querySelector(s)
  const tilt=$('#tilt'),graph=$('#demo'),speed=$('#lesson-speed')
  const guide=$('#triangle-guide'),toggle=$('#guide-toggle')
  const guideTools=$('.guide-tools')
  const stage=$('.uc-screen')
  // Leave a marker for each section so returning it preserves the original order.
  const floating=new Map()
  const movedIcons=new Map()
  function place(node,left,top){
    node.style.left=Math.max(0,Math.min(left,stage.clientWidth-node.offsetWidth))+'px'
    node.style.top=Math.max(0,Math.min(top,stage.clientHeight-node.offsetHeight))+'px'
  }
  function confine(){
    for(const node of [...floating.keys(),...movedIcons.keys()]){
      if(node.offsetWidth)place(node,parseFloat(node.style.left),parseFloat(node.style.top))
    }
  }
  const bounds=new ResizeObserver(confine)
  bounds.observe(stage)
  function movable(node,title,hide){
    const main=node===guide
    const marker=document.createComment(title)
    node.before(marker)
    const bar=document.createElement('div')
    bar.className='move-bar'
    bar.innerHTML='<button type="button" class="move-handle" title="Drag or use arrow keys"><svg viewBox="0 0 18 20" aria-hidden="true"><path d="M6 4h.1M12 4h.1M6 10h.1M12 10h.1M6 16h.1M12 16h.1" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'+title+'</button>'+
      '<button type="button" class="panel-dock"></button><button type="button" aria-label="Close '+title+'">×</button>'
    node.prepend(bar)
    const [handle,dock,close]=bar.children
    const caption=()=>{
      const action=floating.has(node)?'Dock':'Float'
      dock.textContent=action
      dock.setAttribute('aria-label',action+' '+title)
    }
    function lift(){
      for(const item of floating.keys())item.classList.toggle('front-panel',item===node)
    }
    function detach(){
      if(floating.has(node))return
      const box=node.getBoundingClientRect(),area=stage.getBoundingClientRect()
      floating.set(node,true)
      if(!main)stage.append(node)
      node.classList.add('free-panel')
      if(main)stage.classList.add('guide-free')
      place(node,box.left-area.left,box.top-area.top)
      lift()
      caption()
    }
    dock.onclick=()=>{
      if(!floating.has(node)){
        detach()
        if(!main)place(node,stage.clientWidth-node.offsetWidth-8,56)
      }else{
        floating.delete(node)
        node.classList.remove('free-panel','front-panel')
        node.style.left=node.style.top=''
        if(main)stage.classList.remove('guide-free')
        else{
          marker.after(node)
          showGuide(true)
          guide.scrollTop+=node.getBoundingClientRect().top-guideTools.getBoundingClientRect().bottom
        }
        caption()
      }
      dock.focus({preventScroll:true})
    }
    close.onclick=hide
    node.addEventListener('pointerdown',()=>{if(floating.has(node))lift()})
    let drag=null
    handle.onpointerdown=e=>{
      if(e.button!==0)return
      const rect=handle.getBoundingClientRect()
      drag={x:e.clientX-rect.left,y:e.clientY-rect.top,id:e.pointerId}
      handle.setPointerCapture(e.pointerId)
    }
    handle.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      detach()
      if(!handle.hasPointerCapture(e.pointerId))handle.setPointerCapture(e.pointerId)
      const area=stage.getBoundingClientRect()
      place(node,e.clientX-area.left-drag.x,e.clientY-area.top-drag.y)
    }
    handle.onlostpointercapture=()=>{drag=null}
    handle.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return
      e.preventDefault()
      detach()
      handle.focus({preventScroll:true})
      const step=e.shiftKey?40:10
      place(node,node.offsetLeft+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
        node.offsetTop+step*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
    }
    caption()
    bounds.observe(node)
  }
  movable(guide,'Guide',()=>showGuide(false))
  const sections=[
    ['side-lengths','Lengths','Side lengths','M2 16 16 2l6 6L8 22ZM6 12l3 3M10 8l3 3M14 4l3 3'],
    ['side-definitions','Definitions','Side definitions','M9 17h6M10 21h4M9 14c0-3-4-3-4-7a7 7 0 0 1 14 0c0 4-4 4-4 7M12 14V9m-2-2 2 2 2-2'],
    ['angle-sums','Angles','Angle sums and Pythagorean theorem','M21 19H3L17 4M12 19a9 9 0 0 0-3-7'],
    ['trig-guide','Trig','Trigonometric ratios and formulas','M2 12h20M3 12C6 0 9 0 12 12S18 24 21 12']
  ]
  for(const [id,caption,name,path] of sections){
    const target=$('#'+id)
    const button=document.createElement('button')
    button.type='button'
    button.setAttribute('aria-label',name)
    button.setAttribute('aria-controls',id)
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'+caption
    function displaySection(show){
      target.hidden=!show
      button.setAttribute('aria-pressed',show)
      button.title=(show?'Hide ':'Show ')+name
    }
    button.onclick=()=>{
      const reveal=guide.inert&&!floating.has(target)
      if(reveal)showGuide(true)
      displaySection(reveal||target.hidden)
      if(!target.hidden&&floating.has(target))confine()
      else if(!target.hidden){
        guide.scrollTop+=target.getBoundingClientRect().top-guideTools.getBoundingClientRect().bottom
      }
    }
    movable(target,caption,()=>displaySection(false))
    displaySection(true)
    guideTools.append(button)
  }
  function showGuide(open){
    guide.inert=!open
    toggle.setAttribute('aria-expanded',open)
    toggle.title=(open?'Hide':'Show')+' definitions and ratios'
    toggle.setAttribute('aria-label',toggle.title)
    stage.classList.toggle('guide-closed',!open)
    if(open)confine()
  }
  toggle.onclick=()=>showGuide(guide.inert)
  showGuide(!matchMedia('(max-width:720px)').matches)
  const labels=$('#side-labels')
  labels.onclick=()=>{
    const visible=labels.getAttribute('aria-pressed')!=='true'
    labels.setAttribute('aria-pressed',visible)
    labels.title=visible?'Hide side labels':'Show side labels'
    graph.classList.toggle('hide-side-labels',!visible)
    pair.classList.toggle('hide-side-labels',!visible)
  }
  const viewer=$('#angle-view')
  function toggleViewer(){
    viewer.setAttribute('aria-pressed',viewer.getAttribute('aria-pressed')!=='true')
    draw()
  }
  viewer.onclick=toggleViewer
  $('#switch-angle').onclick=()=>select(ref==='A'?'B':'A')
  function observer(anchor){
    if(viewer.getAttribute('aria-pressed')!=='true')return ''
    const atA=ref==='A'
    const pos=anchor||(atA?[x0-23,y0]:[x+23,y])
    return '<g data-observer transform="translate('+pos.join(' ')+') scale('+(atA?1:-1)+' 1)">'+
      '<title>Hide angle view</title><rect x="-11" y="-12" width="24" height="70" fill="transparent"/>'+
      '<path d="M-5 26L-6 51H-2L0 34L4 51H8L6 26Z" fill="#788bff"/>'+
      '<path d="M-6 52h6m4 0h6" stroke="white" stroke-width="3" stroke-linecap="round"/>'+
      '<path d="M-7 17L-9 29M7 16L9 28" stroke="#d99061" stroke-width="4" stroke-linecap="round"/>'+
      '<path d="M-10 18L-7 9Q0 5 7 9L10 18H6L7 28H-6V18Z" fill="#ff6600"/>'+
      '<path d="M-3 9V4Q-12 -7 0 -8Q7 -8 7 0L10 3H7V6H3V9Z" fill="#efa772"/>'+
      '<path d="M-5 4Q-12 -10 2 -10Q8 -10 8 -5L0 -4L-2 3Z" fill="#683728"/>'+
      '<circle cx="5" cy="0" r="1.5" fill="#060311"/><path d="M9 0H15" stroke="#4be1bb" stroke-dasharray="2 2" stroke-width="2"/></g>'
  }
  const exact={0:['0','1','0'],30:['1/2','√3/2','√3/3'],45:['√2/2','√2/2','1'],60:['√3/2','1/2','√3'],90:['1','0','Undefined']}
  const {rad,orange,purple,mint,red,line,dot,text,arc}=angleGraphics()
  const colors={O:purple,A:orange,H:mint}
  const definitions=section.querySelectorAll('[data-definition]')
  definitions.forEach(button=>{
    button.style.color=colors[button.dataset.definition]
    button.onclick=()=>highlight(button.dataset.definition)
  })
  function highlight(choice){
    section.classList.remove("angle-changing")
    active=choice
    definitions.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.definition===active))
    draw()
  }
  const names={O:'Opposite',A:'Adjacent',H:'Hypotenuse'}
  const formulas=[['sin','SOH'],['cos','CAH'],['tan','TOA']]
  const value=n=>String(+n.toFixed(3))
  const degrees=n=>Number(n.toFixed(1))
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
  const size=$('#triangle-scale')
  const exactSize=$('#scale-value')
  const ratioPanel=$('.fixed-ratios')
  const readings=ratioPanel.querySelectorAll('b')
  let scaledAt=null
  function resizeTo(next){
    stop()
    scaledAt=theta
    if(fitting&&pair.hidden){
      // Start growing from the fitted view, without jumping to the old zoom.
      unit=scale
      setFit(false)
    }
    length=next
    rotate()
  }
  function syncSize(){
    if(length>+size.max)size.max=Math.min(Number.MAX_VALUE,Math.ceil(length*1.25))
    size.value=length
    exactSize.value=value(length)
  }
  size.oninput=()=>{
    resizeTo(+Number(size.value).toFixed(2))
    exactSize.value=length
  }
  // Extend the next drag without moving the thumb during the current one.
  size.onchange=()=>{
    if(length>=+size.max*.98)size.max=Math.min(Number.MAX_VALUE,+size.max*2)
  }
  exactSize.onchange=()=>{
    const next=exactSize.valueAsNumber
    if(Number.isFinite(next)&&next>=.01){
      resizeTo(next)
      size.max=Math.max(2,Math.min(Number.MAX_VALUE,Math.ceil(length*1.25)))
    }
    syncSize()
  }
  exactSize.onkeydown=e=>{if(e.key==='Enter')exactSize.blur()}
  let ref,active,x0,y0,x,y,theta,length,pointer
  const lengthControls=Object.keys(names).map(key=>{
    const row=document.createElement('div')
    row.style.color=colors[key]
    row.innerHTML='<label for="length-'+key+'">'+names[key]+'</label>'+
      '<input type="range" min="0.01" max="2" step="any" aria-label="'+names[key]+' slider">'+
      '<input type="number" id="length-'+key+'" min="0.01" step="any" inputmode="decimal">'
    $('.length-controls').append(row)
    const [slider,input]=row.querySelectorAll('input')
    function change(next){
      if(!Number.isFinite(next)||next<.01){draw();return}
      stop()
      highlight(key)
      if(key==='H'){
        resizeTo(next)
      }else{
        const opposite=key==='O'?next:length*Math.sin(rad(theta))
        const adjacent=key==='A'?next:length*Math.cos(rad(theta))
        length=Math.hypot(opposite,adjacent)
        tilt.value=Math.atan2(opposite,adjacent)*180/Math.PI
        scaledAt=null
        rotate()
      }
      syncSize()
    }
    slider.oninput=()=>change(+Number(slider.value).toFixed(3))
    slider.onchange=()=>{
      if(+slider.value>=+slider.max*.98)slider.max=+slider.max*2
    }
    input.onfocus=()=>stop()
    input.onchange=()=>change(input.valueAsNumber)
    input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
    return {key,slider,input}
  })
  const fromBase=a=>ref==='A'?a:90-a
  const fraction=(top,bottom)=>`<span class="ratio-fraction"><span>${top}</span><span>${bottom}</span></span>`
  const cards=formulas.map(([fn,key],i)=>{
    const button=document.createElement('button')
    button.dataset.ratio=fn
    const [,n,d]=key
    const color=(side,word)=>`<b style="color:${colors[side]}">${word}</b>`
    button.innerHTML=`<span class="ratio-line"><strong>${key[0]}${color(n,n)}${color(d,d)}</strong>
      ${fn}(θ) = ${fraction(color(n,names[n]),color(d,names[d]))}</span>
      <span class="ratio-line working"></span>`
    button.onclick=()=>highlight(i)
    $('#special-values').append(button)
    return button
  })
  const pair=$('#similar-pair'),compare=$('#compare-triangles')
  const pairGraph=pair.querySelector('svg'),pairRows=pair.querySelector('tbody')
  const factorInput=$('#pair-factor')
  pairGraph.onclick=e=>{
    if(e.target.closest('[data-observer]'))toggleViewer()
    const point=e.target.closest('[data-pair-angle]')
    if(point)select(point.dataset.pairAngle)
  }
  const viewport=$('.pair-window')
  let multiplier=2,pairUnit=0,pan
  viewport.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('[data-observer],[data-pair-angle]'))return
    pan={x:e.clientX+viewport.scrollLeft,y:e.clientY+viewport.scrollTop}
    viewport.setPointerCapture(e.pointerId)
  }
  viewport.onpointermove=e=>{
    if(pan)viewport.scrollTo(pan.x-e.clientX,pan.y-e.clientY)
  }
  viewport.onlostpointercapture=()=>{pan=null}
  function fitPair(){
    pairUnit=0
    viewport.scrollTo(0,0)
  }
  function changeFactor(next){
    if(Number.isFinite(next)&&next>=.01)multiplier=next
    factorInput.value=multiplier
    $('#pair-column').textContent=multiplier+'×'
    $('#factor-down').disabled=multiplier<=.01
    draw()
  }
  factorInput.onchange=()=>changeFactor(factorInput.valueAsNumber)
  factorInput.onkeydown=e=>{if(e.key==='Enter')factorInput.blur()}
  $('#factor-down').onclick=()=>changeFactor(Math.max(.01,multiplier-1))
  $('#factor-up').onclick=()=>changeFactor(multiplier+1)
  function comparing(on){
    if(on)fitPair()
    pair.hidden=!on
    graph.inert=on
    section.classList.toggle('comparing',on)
    compare.setAttribute('aria-pressed',on)
    compare.title=on?'Return to one triangle':'Compare triangles'
  }
  compare.onclick=()=>{
    comparing(pair.hidden)
    if(pair.hidden && (x-x0>width-356 || y0-y>height-134)){
      setFit(true)
      rotate()
    }else draw()
  }
  $('#pair-example').onclick=()=>{
    changeFactor(2)
    length=5
    fitPair()
    ref='A'
    syncSize()
    set(Math.atan2(3,4)*180/Math.PI)
  }
  function drawPair(lengths){
    const angle=Number(theta.toFixed(2))+'°'
    const atA=ref==='A'
    const baseAngle=rad(fromBase(theta))
    const cos=Math.cos(baseAngle),sin=Math.sin(baseAngle)
    // Hold the drawing unit steady across scale and multiplier changes.
    if(!pairUnit)pairUnit=Math.min(216/cos,155/sin)/Math.max(1,multiplier)/length
    const spans=[length*pairUnit,length*pairUnit*multiplier]
    const slots=spans.map(span=>Math.max(350,span*cos+134))
    const base=Math.max(222,Math.max(...spans)*sin+67)
    const wide=slots[0]+slots[1],tall=base+70
    pairGraph.setAttribute('viewBox','0 0 '+wide+' '+tall)
    pairGraph.style.width=wide/7+'%'
    pairGraph.style.height=tall/2.92+'%'
    const label=(key,factor)=>value(lengths[key]*factor)
    function triangle(cx,factor){
      const span=length*pairUnit*factor
      const w=span*cos,h=span*sin
      const left=cx-w/2-10,right=left+w,top=base-h,mid=(left+right)/2
      const corner=Math.min(13,w/3,h/3)
      const side=(key,x1,y1,x2,y2,tx,ty)=>{
        const lit=typeof active==='number'?formulas[active][1].slice(1).includes(key):active===key
        const words=names[key]+' = '+label(key,factor)
        const rotation=x1===x2?' transform="rotate(-90 '+tx+' '+ty+')"':''
        const font=Math.min(18,300/words.length)
        return '<g data-side="'+key+'" data-lit="'+lit+'">'+line(x1,y1,x2,y2,colors[key],lit?8:4)+
          '<g class="pair-measure"'+rotation+'>'+text(tx,ty,words,colors[key],font)+'</g></g>'
      }
      const mark=atA?arc(left,base,Math.min(27,w*.45),theta):
        '<g transform="translate('+right+' '+top+') rotate(90) scale(1 -1)">'+arc(0,0,Math.min(27,h*.45),theta)+'</g>'
      const point=(name,u,v)=>'<g data-pair-angle="'+name+'" cursor="pointer">'+
        dot(u,v,ref===name?7:4,ref===name?orange:'white')+dot(u,v,15,'transparent')+'</g>'
      return '<g data-factor="'+factor+'"><polygon points="'+left+','+base+' '+right+','+base+' '+right+','+top+'" fill="#788bff20"/>'+
        line(right-corner,base,right-corner,base-corner,'white')+
        line(right-corner,base-corner,right,base-corner,'white')+
        '<g class="angle-arc">'+mark+'</g>'+
        side(atA?'A':'O',left,base,right,base,cx,base+61)+
        side(atA?'O':'A',right,base,right,top,right+48,Math.max(100,(base+top)/2-16))+
        side('H',left,base,right,top,mid-14,top-13)+
        text(cx,top-42,ref+' = '+angle,'white',22)+point('A',left,base)+point('B',right,top)+observer(atA?[left-20,base]:[right+20,top])+'</g>'
    }
    pairGraph.innerHTML=line(10,base,wide-10,base,'#788bff66',1)+triangle(slots[0]/2,1)+triangle(slots[0]+slots[1]/2,multiplier)
    if(!pan&&viewport.dataset.height!==String(tall)){
      viewport.dataset.height=tall
      viewport.scrollTop=viewport.scrollHeight
    }
    pairGraph.setAttribute('aria-label','Two right triangles at '+angle+'. The second has '+multiplier+' times the length of each side.')
    pairRows.innerHTML=formulas.map(([fn,key])=>{
      const [,n,d]=key
      const quotient=k=>label(n,k)+' / '+label(d,k)
      const answer=theta===90&&fn==='tan'?'Undefined':value(lengths[n]/lengths[d])
      return '<tr><th scope="row">'+fn+' θ</th><td>'+quotient(1)+'</td><td>'+quotient(multiplier)+'</td><td>'+answer+'</td></tr>'
    }).join('')
  }
  function badge(name,cx,cy,a){
    const selected=name===ref
    return `<g tabindex="0" role="button" aria-pressed="${selected}" data-angle-ref="${name}" transform="translate(${cx} ${cy})">
      <rect x="-45" y="-20" width="90" height="40" rx="12" fill="${selected?mint:'#18143b'}" stroke="${selected?mint:'#788bff'}"/>
      ${text(0,6,(selected?'θ=':'')+name+' '+degrees(a)+'°',selected?'#060311':'white',15)}</g>`
  }
  function draw(){
    const a=fromBase(theta)
    // Round the pair together so the visible angles always add to 90°.
    const tenths=Math.round(a*10)
    const shownA=tenths/10,b=(900-tenths)/10
    const pair=`${shownA}° + ${b}°`
    $('#sum-ab').textContent=pair+' = 90°'
    $('#sum-abc').textContent=pair+' + 90° = 180°'
    const lengths={H:length,O:length*Math.sin(rad(theta)),A:length*Math.cos(rad(theta))}
    for(const {key,slider,input} of lengthControls){
      const n=lengths[key]
      if(n>+slider.max||n<+slider.max/20 && document.activeElement!==slider){
        slider.max=Math.max(2,Math.ceil(n*1.5))
      }
      slider.value=n
      input.value=value(n)
    }
    if(!pair.hidden)drawPair(lengths)
    const base=ref==='A'?'A':'O',height=ref==='A'?'O':'A'
    const corner=Math.min(14,(x-x0)/2,(y0-y)/2)
    const right=theta>0&&theta<90
    const rightMark=right?line(x-corner,y0,x-corner,y0-corner,'white')+line(x-corner,y0-corner,x,y0-corner,'white'):''
    const activeArc=ref==='A'?arc(x0,y0,Math.min(40,(x-x0)*.7),a):
      `<g transform="translate(${x} ${y}) rotate(90) scale(1 -1)">${arc(0,0,Math.min(35,(y0-y)*.65),b)}</g>`
    $('#tilt-value').textContent=(ref==='A'?shownA:b)+'°'
    function side(key,start,end,caption){
      const lit=typeof active==='number'?formulas[active][1].slice(1).includes(key):active===key
      return `<g data-side="${key}" data-lit="${lit}" opacity="${active===null||lit?1:.65}">
        ${line(...start,...end,colors[key],lit?9:4)}${caption}</g>`
    }
    const mx=(x0+x)/2,my=(y0+y)/2
    // Each leader starts on its side, even for short or nearly vertical triangles.
    function caption(key,u,v,tx,ty,endX,endY){
      const label=names[key]+' = '+value(lengths[key])
      const font=Math.min(18,285/label.length)
      return '<g opacity=".85">'+line(u,v,endX,endY,colors[key],1.5)+'</g>'+text(tx,ty,label,colors[key],font)
    }
    const hx=mx-155,hy=my-38
    const diagonal=caption('H',mx,my,hx,hy,hx+34,hy+7)
    const handle=(name,u,v)=>`<g data-point="${name}">${dot(u,v,10,'white')}${dot(u,v,7,red)}${dot(u,v,20,'transparent')}</g>`
    section.classList.toggle('ratio-active',active!==null||section.classList.contains('angle-changing'))
    const edge=(name,u,v,w,z)=>`<line data-point="${name}" x1="${u}" y1="${v}" x2="${w}" y2="${z}" stroke="transparent" stroke-width="28"/>`
    graph.innerHTML=`<polygon data-point="move" points="${x0},${y0} ${x},${y0} ${x},${y}" fill="#788bff20"/>`+
      (right?'<g class="angle-arc">'+activeArc+'</g>':'')+
      side(base,[x0,y0],[x,y0],caption(base,mx,y0,mx,y0+66,mx,y0+45))+
      side(height,[x,y0],[x,y],caption(height,x,my,x+126,my+5,x+40,my))+
      side('H',[x0,y0],[x,y],diagonal)+rightMark+
      text(x+106,y0+36,'C = 90°','white',20)+
      edge('base',x0,y0,x,y0)+edge('height',x,y0,x,y)+edge('hypotenuse',x0,y0,x,y)+
      badge('A',x0-78,y0,shownA)+badge('B',x,y-32,b)+
      handle('C',x,y0)+handle('A',x0,y0)+handle('B',x,y)+observer()
    const legA=(y0-y)/scale,legB=(x-x0)/scale
    const square=n=>value(n)+'²'
    const sign=[length,legA,legB].every(n=>Math.abs(n-Number(value(n)))<1e-10)?'=':'≈'
    $('#special-equation').textContent=`${square(length)} ${sign} ${square(legA)} + ${square(legB)}`
    if(theta!==scaledAt)scaledAt=null
    ratioPanel.classList.toggle('is-scaled',scaledAt!==null)
    const note=scaledAt===null?'At a fixed angle, scaling keeps the ratios unchanged.':'Same angle · All three ratios unchanged'
    if($('#ratio-note').textContent!==note)$('#ratio-note').textContent=note
    cards.forEach((btn,i)=>{
      const [fn,key]=formulas[i],n=lengths[key[1]],d=lengths[key[2]]
      const answer=theta===90&&i===2?'Undefined':value(n/d)
      readings[i].textContent=answer
      btn.setAttribute('aria-pressed',active===i)
      const result=exact[theta]?.[i]
      const parts=result?.split('/')
      const simplified=parts?.length===2?fraction(...parts):result
      const substitution=fraction(value(n),value(d))
      const working=answer==='Undefined'?`${substitution} → Undefined`:
        `${simplified?'= '+simplified+' ':''}≈ ${substitution} ≈ ${answer}`
      btn.querySelector('.working').innerHTML=`${fn}(${degrees(theta)}°) <span class="answer">${working}</span>`
      btn.setAttribute('aria-label',`${key}, ${fn} of ${degrees(theta)} degrees, ${names[key[1]]} divided by ${names[key[2]]}, ${answer}`)
    })
  }
  // Diagram coordinates follow the whole stage, including wide and portrait layouts.
  const fitButton=$('#fit-triangle')
  let scale,centerX,centerY,fitting=false,unit=150
  let width=660,height=384
  function setFit(on){
    fitting=on
    fitButton.setAttribute('aria-pressed',on)
  }
  function home(){
    centerX=330
    centerY=184
    unit=Math.min(width-470,height-134)*.65
  }
  function measure(){
    const w=graph.clientWidth,h=graph.clientHeight
    if(!w||!h)return
    const factor=Math.max(660/w,384/h,.85)
    const oldWidth=width,oldHeight=height
    width=w*factor
    height=h*factor
    graph.setAttribute('viewBox',[330-width/2,192-height/2,width,height].join(' '))
    if(oldWidth!==width||oldHeight!==height){
      unit*=Math.min(width-470,height-134)/Math.min(oldWidth-470,oldHeight-134)
      rotate()
    }
  }
  function rotate(){
    theta=+tilt.value
    const a=rad(fromBase(theta)),cos=Math.cos(a),sin=Math.sin(a)
    const available=Math.min((width-356)/cos,(height-134)/sin)
    // Only Fit changes the zoom to contain the drawing. Free scaling stays linear.
    const span=fitting?available:unit*length
    scale=span/length
    const w=cos*span,h=sin*span
    if(fitting){centerX=Math.min(330,330+width/2-228-w/2);centerY=184}
    x0=centerX-w/2
    y0=centerY+h/2
    x=x0+w;y=y0-h
    draw()
  }
  fitButton.onclick=()=>{
    stop()
    if(!pair.hidden){fitPair();draw();return}
    setFit(!fitting)
    if(!fitting)home()
    rotate()
  }
  const {set,stop}=angleControls(panel,tilt,$('#animate'),speed,rotate,true)
  tilt.addEventListener('input',()=>{
    section.classList.add('angle-changing','ratio-active')
  })
  function select(name){
    stop()
    if(name!==ref)theta=90-theta
    ref=name
    tilt.value=theta
    draw()
  }
  function locate(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse())}
  graph.onkeydown=e=>{
    const name=e.target.dataset.angleRef
    if(!name||!['Enter',' '].includes(e.key))return
    e.preventDefault()
    select(name)
    graph.querySelector('[data-angle-ref="'+name+'"]').focus()
  }
  graph.onpointerdown=e=>{
    if(e.target.closest('[data-observer]')){toggleViewer();return}
    if(pointer||e.button!==0)return
    const badge=e.target.closest('[data-angle-ref]')
    if(badge){select(badge.dataset.angleRef);return}
    const key=e.target.closest('[data-point]')?.dataset.point||'move'
    stop()
    graph.setPointerCapture(e.pointerId)
    pointer={id:e.pointerId,key,start:locate(e),x0,y0,x,y,scale}
  }
  graph.onpointermove=e=>{
    const p=pointer
    if(!p||p.id!==e.pointerId)return
    const point=locate(e),dx=point.x-p.start.x,dy=point.y-p.start.y
    if(!p.moved&&Math.hypot(dx,dy)<3)return
    p.moved=true
    if(fitting){unit=p.scale;setFit(false)}
    if(p.key==='move'){
      x0=p.x0+dx;x=p.x+dx;y0=p.y0+dy;y=p.y+dy
    }else{
      // Measure from the original pointer position so repeated drags keep the same zoom.
      let left=p.x0,right=p.x,top=p.y,bottom=p.y0
      if(['A','hypotenuse'].includes(p.key))left+=dx
      if(['B','C','height'].includes(p.key))right+=dx
      if(['B','hypotenuse'].includes(p.key))top+=dy
      if(['A','C','base'].includes(p.key))bottom+=dy
      const w=Math.max(2,right-left),h=Math.max(2,bottom-top)
      scale=p.scale
      x0=p.key==='A'||p.key==='hypotenuse'?p.x-w:p.x0
      y0=['A','C','base'].includes(p.key)?p.y+h:p.y0
      x=x0+w
      y=y0-h
      theta=fromBase(Math.atan2(h,w)*180/Math.PI)
      length=Math.hypot(w,h)/p.scale
      syncSize()
      tilt.value=theta
    }
    centerX=(x0+x)/2;centerY=(y0+y)/2
    draw()
  }
  graph.onpointerup=e=>{
    if(pointer?.id!==e.pointerId)return
    if(!pointer.moved&&pointer.key.match(/^[AB]$/))select(pointer.key)
    pointer=null
  }
  graph.onlostpointercapture=()=>{pointer=null}
  speed.oninput=()=>$('#lesson-rate').textContent=speed.value+'×'
  function reset(){
    pointer=null
    section.classList.remove('angle-changing')
    fitPair();setFit(false);home();length=1;ref='A';active=null;scaledAt=null
    definitions.forEach(btn=>btn.setAttribute('aria-pressed','false'))
    size.max=2
    lengthControls.forEach(({slider})=>slider.max=2)
    syncSize()
    speed.value=1;speed.oninput();set(60)
    fitPair();changeFactor(2)
  }
  $('#reset-special').onclick=reset
  addSimulationScreen($('.uc-split'),$('.uc-screen'))
  reset()
  new ResizeObserver(measure).observe(graph)
  const restore=document.createElement('button')
  restore.type='button'
  restore.className='restore-icons'
  restore.textContent='Restore icons'
  restore.hidden=true
  stage.append(restore)
  function returnIcon(icon){
    const marker=movedIcons.get(icon)
    if(!marker)return
    marker.replaceWith(icon)
    movedIcons.delete(icon)
    icon.classList.remove('loose-icon')
    icon.style.removeProperty('left')
    icon.style.removeProperty('top')
    restore.hidden=!movedIcons.size
  }
  restore.onclick=()=>{
    for(const icon of movedIcons.keys())returnIcon(icon)
  }
  // Move the original element so its listeners, pressed state and live icon stay intact.
  function detachIcon(icon){
    if(!movedIcons.has(icon)){
      const marker=document.createComment('Original icon position')
      icon.before(marker)
      movedIcons.set(icon,marker)
      stage.append(icon)
      icon.classList.add('loose-icon')
      restore.hidden=false
    }
  }
  const controls=stage.querySelectorAll('.angle-actions button,.guide-tools button,.sim-expand,#animate,.play-row label,#factor-up,#factor-down')
  for(const icon of controls){
    icon.classList.add('movable-icon')
    if(icon.closest('.guide-tools'))icon.classList.add('guide-icon')
    if(icon.closest('.pair-factor'))icon.classList.add('factor-icon')
    let start=null,dragging=false
    icon.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return
      const box=icon.getBoundingClientRect()
      dragging=false
      start={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-box.left,dy:e.clientY-box.top}
      icon.setPointerCapture(e.pointerId)
    }
    icon.onpointermove=e=>{
      if(!start||start.id!==e.pointerId)return
      if(!dragging){
        if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<7)return
        dragging=true
        detachIcon(icon)
        icon.setPointerCapture(e.pointerId)
      }
      const area=stage.getBoundingClientRect()
      place(icon,e.clientX-area.left-start.dx,e.clientY-area.top-start.dy)
    }
    icon.onpointerup=icon.onpointercancel=()=>{start=null}
    icon.addEventListener('click',e=>{
      if(dragging&&e.detail){
        dragging=false
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    },true)
    icon.onkeydown=e=>{
      if(!e.altKey||!e.key.startsWith('Arrow'))return
      e.preventDefault()
      const box=icon.getBoundingClientRect(),area=stage.getBoundingClientRect()
      detachIcon(icon)
      place(icon,box.left-area.left+12*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
        box.top-area.top+12*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
      icon.focus({preventScroll:true})
    }
  }
}
