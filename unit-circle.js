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
  const holdSeconds=3
  const presets=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360]
  const functions=['cos','sin','tan','sec','cot','csc']
  const formulas=['x','y','sin / cos','1 / cos','cos / sin','1 / sin']
  const icons={
    autoPause:'M9 9v6m6-6v6M12 2a10 10 0 1 0 10 10M17 5h4m-2-2v4',
    light:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
    tri:'M3 20h18V4ZM16 20v-5h5',
    squares:'M3 3h9v9H3ZM12 12h9v9h-9ZM3 13v6h6v-6Z',
    six:'M2 5h20M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 5v7',
    wave:'M2 12h20M2 12Q7-5 12 12T22 12',
    guide:'M9 17h6m-5 4h4M9 14Q2 7 7 4a7 7 0 0 1 10 0q5 3-2 10M12 14V9',
    labels:'M3 3h9l10 10-9 9L3 12ZM7 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
    reverse:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6M12 8v5l3 2',
    pan:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3'
  }
  const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
  const tools={labels:'Labels',light:'Light',sound:'Sound',tri:'Triangle',squares:'Squares',six:'Trig',wave:'Waves',guide:'Guide'}
  const tool=(k,name)=>`<button type="button" data-tool="${k}" title="${name}" aria-label="${name}">${icon(k)}<span>${name}</span></button>`
  panel.innerHTML=heading+`<div class="uc orbit">
    <section id="free" class="uc-box"><div class="orbit-stage">
      <div class="orbit-tools">${Object.entries(tools).map(([k,v])=>tool(k,v)).join('')}</div>
      <div class="orbit-menu" id="trig-menu" role="group" aria-label="Visible functions" hidden>
        <div><b>Functions</b><button data-pick="all">All</button><button data-pick="none">None</button></div>
        <div class="function-list"></div>
        <div id="angle-options" hidden>
          <div class="unit-options label-units" role="group" aria-label="Angle labels">
            <button data-unit="deg">Degrees</button><button data-unit="rad">Radians</button><button data-unit="both">Both</button>
          </div>
          <div class="unit-options" role="group" aria-label="Value format">
            <button data-format="exact">√ Radicals</button><button data-format="decimal">Decimals</button>
          </div>
          <label><input type="checkbox" id="reference" checked> All angle values</label>
          <label><input type="checkbox" id="marks"> Angle marks</label>
          <label><input type="checkbox" id="coords" checked> Coordinates (cos θ, sin θ)</label>
          <label><input type="checkbox" id="wait-play"> Wait for Play after ${holdSeconds} s</label>
          <label><input type="checkbox" id="arc-length"> Show radian arc</label>
        </div>
      </div>
      <div class="orbit-field">
        <svg id="circle" role="img" aria-label="Unit circle"></svg>
        <div class="wave-angles" role="group" aria-label="Special angles on waves" hidden></div>
        <div class="orbit-flash" aria-hidden="true"></div>
        <div class="orbit-point" aria-hidden="true" hidden></div>
        <div class="orbit-read"><b id="reading"></b><span id="position"></span><span id="where"><span id="resume-time"></span><span id="turn-info"></span></span></div>
        <div class="orbit-zoom">${tool('pan','Pan')}<button aria-label="Zoom in" data-zoom="1.2">+</button><button aria-label="Zoom out" data-zoom="0.8333333333">−</button><button id="orbit-fit">Fit</button></div>
        <div class="orbit-proof" hidden><b>sin² θ + cos² θ = 1</b><span></span><div><i></i></div></div>
        <div class="orbit-rad" hidden><button id="bend">Wrap 1 radian</button><span></span></div>
        <div class="orbit-note" role="status" hidden></div>
        <aside data-pane="guide" hidden><header>Explore the circle</header>
          <p>Start at (1, 0). Drag the dot counterclockwise for positive angles or clockwise for negative angles. Keep going past a full turn. Tap a marked angle to snap to it. Choose degrees or radians in Labels and enter a value such as 45 or π/4.</p>
          <p><b>Auto-pause</b> · Use the pause icon beside Play to stop for ${holdSeconds} seconds at each special angle. Tap Play to continue early. To stay paused, select Wait for Play in Labels.</p>
          <p><b>All angle values</b> · Read degrees near the rim, radians in blue and (cos θ, sin θ) outside. Turn off extra lines to see the full chart.</p>
          <p><b>Radicals</b> · Drag the dot to snap to special angles. At 45°, cos θ = sin θ = √2/2. Switch to Decimals for free movement. During playback, values between special angles are shown as decimals.</p>
          <p><b>Radians</b> · Select Show radian arc in Labels to wrap one radius along the rim. On this circle, signed arc length equals θ in radians. A complete turn is 2π.</p>
          <p><b>Light</b> · Choose X shadow, Y shadow or both. Select None to hide both lights. In Waves, choose sine, cosine or tangent. The left edge shows the current angle. Each new wave starts at the current angle and grows as the dot moves. Reverse the motion to retrace it. Tap a label or point on a wave to select its angle. Drag horizontally to change the angle. The vertical beam gives x = cos θ. The horizontal beam gives y = sin θ. Left and down are negative.</p>
          <p><b>Triangle</b> · The legs have lengths |cos θ| and |sin θ|. The radius is always 1. Turn on Squares to compare their areas.</p>
          <p><b>Trig</b> · The tangent through P is perpendicular to OP. It meets the axes at X = (sec θ, 0) and Y = (0, csc θ). PX has length |tan θ| and PY has length |cot θ|. Values below use signs.</p>
          <p>1 + tan² θ = sec² θ<br><span class="orbit-math" id="tan-proof"></span><br>1 + cot² θ = csc² θ<br><span class="orbit-math" id="cot-proof"></span></p>
          <p>Tap a function card to pulse its matching line. Use the Trig menu to show or hide lines. Drag the toolbar buttons and panel headings to move them.</p>
        </aside>
      </div>
      <div class="orbit-values">${functions.map((k,i)=>`<button data-fn="${k}" style="--tone:var(--${k})"><span class="orbit-equation"></span><strong></strong><small>${formulas[i]}</small></button>`).join('')}</div>
      <div class="orbit-controls">
        <button id="play" class="primary">Play</button>${tool('autoPause','Auto-pause')}${tool('reverse','Reverse')}
        <label class="angle-entry">θ <input id="degrees" type="text" aria-label="Angle in degrees" autocomplete="off" spellcheck="false"></label>
        <input id="angle" type="range" aria-label="Angle within turn" min="0" max="360" step="0.1">
        <span id="units"></span>
        <label class="rate-entry">Speed <input id="speed" type="range" min=".25" max="3" step=".25" value="1"><output id="speed-value">1×</output></label>
        ${tool('reset','Reset')}
      </div>
    </div></section>
    <div class="uc-box uc-practice"><h3>Try it yourself</h3><p>Find the angle in quadrant II where sin θ = 0.5.</p>
      <button class="primary" id="check">Check result</button> <span role="status"></span></div>
    <div class="uc-row"><button id="done">Mark complete</button><a href="#grade-12/math/1/8">Next · Trig graphs →</a></div></div>`
  const root=panel.querySelector('.orbit'),$=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  const stage=$('.orbit-stage'),field=$('.orbit-field'),graph=$('#circle')
  addSimulationScreen($('#free'),stage)
  const rad=a=>a*Math.PI/180,mod=a=>((a%360)+360)%360
  const fixed=n=>Number.isFinite(n)?String(+n.toFixed(4)):'Undefined'
  function pi(a){
    if(!a)return '0'
    if(!Number.isInteger(a))return fixed(rad(a))
    const gcd=(x,y)=>y?gcd(y,x%y):x,d=gcd(Math.abs(a),180)
    return (a<0?'−':'')+(Math.abs(a)===d?'':Math.abs(a)/d)+'π'+(d===180?'':'/'+180/d)
  }
  // Magnitudes in the first quadrant, ordered like the six function cards.
  const exactValues={
    0:['1','0','0','1',null,null],
    15:['√6+√2/4','√6−√2/4','2−√3','√6−√2','2+√3','√6+√2'],
    75:['√6−√2/4','√6+√2/4','2+√3','√6+√2','2−√3','√6−√2'],
    30:['√3/2','1/2','√3/3','2√3/3','√3','2'],
    45:['√2/2','√2/2','1','√2','1','√2'],
    60:['1/2','√3/2','√3','2','√3/3','2√3/3'],
    90:['0','1',null,null,'0','1']
  }
  function displayValue(value,exact){
    if(!exact)return fixed(value)
    const sign=value<0?'−':''
    const [top,bottom]=exact.split('/')
    if(!bottom)return sign&&/[+−]/.test(top)?'−('+top+')':sign+top
    return sign+'<span class="orbit-fraction"><span>'+top+'</span><span class="bar">/</span><span>'+bottom+'</span></span>'
  }
  function nearestMark(value){
    const base=360*Math.floor(value/360)
    const within=value-base
    return base+presets.reduce((best,v)=>Math.abs(v-within)<Math.abs(best-within)?v:best)
  }
  // Keep the turn when dragging across zero. Do not replay the chime within a snap zone.
  function dragAngle(value,keepTurn=false){
    const next=has('exact')?nearestMark(value):Math.round(value*10)/10
    if(next!==a)update(next,keepTurn,!has('exact'))
    else angle.value=a-turn
  }
  const state=new Set()
  const angle=$('#angle'),degrees=$('#degrees'),speed=$('#speed')
  const trig=all('[data-fn]'),actions=all('[data-tool]')
  let labelUnit='both'
  let a=0,turn=0,direction=1,radians=false,frame=0,bend=null,zoom=1,dx=0,dy=0
  let w,h,cx,cy,r,focus=null
  const has=k=>state.has(k)
  const put=(k,on)=>on?state.add(k):state.delete(k)
  const menu=$('#trig-menu')
  const waveKeys=['wave-sin','wave-cos','wave-tan']
  const groups={six:functions,light:['cos','sin'],wave:waveKeys}
  const fullNames=['Cosine','Sine','Tangent','Secant','Cotangent','Cosecant']
  let trigger,group,picks=[]
  for(const b of actions.filter(b=>groups[b.dataset.tool]||b.dataset.tool==='labels')){
    b.setAttribute('aria-controls',menu.id)
    b.setAttribute('aria-expanded','false')
  }
  function openGroup(b){
    const close=trigger===b&&!menu.hidden
    showMenu(false)
    if(close)return
    trigger=b
    group=b.dataset.tool
    const title=group==='six'?'Functions':tools[group]
    menu.querySelector('b').textContent=title
    menu.setAttribute('aria-label',title)
    const list=menu.querySelector('.function-list')
    list.replaceChildren()
    const choosing=group==='labels'
    $('#angle-options').hidden=!choosing
    list.hidden=choosing
    all('[data-pick]').forEach(el=>el.hidden=choosing)
    picks=(groups[group]||[]).map((key,i)=>{
      const k=key.replace('wave-','')
      const name=group==='light'?(i?'Y shadow':'X shadow'):fullNames[functions.indexOf(k)]
      const label=document.createElement('label')
      label.style.color='var(--'+k+')'
      label.innerHTML='<input type="checkbox"><span>'+(i+1)+'. '+name+'</span><b>'+k+' θ</b>'
      list.append(label)
      const box=label.querySelector('input')
      box.value=key
      box.checked=has(key)
      box.onchange=()=>changeGroup([key],box.checked)
      return box
    })
    showMenu(true)
  }
  function changeGroup(keys,on){
    for(const k of keys){
      if(group==='wave'&&on&&!has(k))waveStarts.set(k.slice(5),a)
      put(k,on)
    }
    if(group!=='wave'&&on&&keys.length===1)focus=keys[0]
    sync()
  }
  function selectFunction(k){
    put(k,true)
    focus=k
    sync()
  }
  function showMenu(open){
    menu.hidden=!open
    trigger?.setAttribute('aria-expanded',open)
    if(!open)return
    const box=trigger.getBoundingClientRect(),area=stage.getBoundingClientRect()
    const top=box.bottom-area.top+5
    position(menu,box.left-area.left,top+menu.offsetHeight<=area.height?top:box.top-area.top-menu.offsetHeight-5)
  }
  showMenu(false)
  for(const b of all('[data-pick]'))b.onclick=()=>{
    changeGroup(groups[group],b.dataset.pick==='all')
  }
  stage.addEventListener('pointerdown',e=>{
    if(!menu.hidden&&!menu.contains(e.target)&&!trigger.contains(e.target))showMenu(false)
  },true)
  stage.addEventListener('keydown',e=>{
    if(!menu.hidden&&e.key==='Escape'){
      e.stopPropagation()
      showMenu(false)
      trigger.focus()
    }
  },true)
  let audio,lastTone=-Infinity
  const soundButton=$('[data-tool="sound"]')
  function soundOff(){
    put('sound',false)
    if(audio)audio.close()
    audio=null
    lastTone=-Infinity
  }
  function enableSound(){
    try{
      const ctx=new AudioContext()
      audio=ctx
      put('sound',true)
      ctx.resume().catch(()=>{if(audio===ctx){soundOff();sync()}})
    }catch{soundButton.disabled=true;soundButton.title='Audio unavailable'}
  }
  const flash=$('.orbit-flash')
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
  let pulse
  function flashPoint(){
    if(reducedMotion.matches)return
    // Merge closely spaced crossings during fast playback into a single glow.
    if(pulse?.playState==='running'){
      pulse.currentTime=Math.min(pulse.currentTime,100)
      return
    }
    pulse=flash.animate([
      {opacity:1,transform:'scale(0.9)'},
      {opacity:1,transform:'scale(1)',offset:.35},
      {opacity:0,transform:'scale(1.35)'}
    ],{duration:420,easing:'ease-out'})
  }
  // Detect crossings between frames, including clockwise motion and the 360° seam.
  function signalAngle(from,to,continuous){
    if(document.hidden)return
    const sign=to>from?1:-1
    const distance=Math.abs(to-from)
    const hit=presets.slice(0,-1).find(v=>{
      const gap=mod(sign*(v-from))
      return mod(to)===v||(continuous&&gap>0&&gap<=distance+1e-8)
    })
    if(hit===undefined)return
    if(!frame&&bend===null&&presets.includes(mod(to))){
      pulse?.cancel()
      pulse=null
      field.classList.add('angle-pulse')
    }else flashPoint()
    if(!audio||from===to)return
    const now=audio.currentTime,wall=performance.now()
    if(wall-lastTone<65)return
    lastTone=wall
    const tone=audio.createOscillator(),volume=audio.createGain()
    tone.frequency.value=hit%90===0?880:659.25
    volume.gain.setValueAtTime(0,now)
    volume.gain.linearRampToValueAtTime(.075,now+.012)
    volume.gain.exponentialRampToValueAtTime(.0001,now+.24)
    tone.connect(volume).connect(audio.destination)
    tone.start(now);tone.stop(now+.25)
  }
  function sync(){
    put('wave',waveKeys.some(has))
    picks.forEach(box=>box.checked=has(box.value))
    for(const [key,items] of Object.entries(groups)){
      const b=$('[data-tool="'+key+'"]'),count=items.filter(has).length
      b.querySelector('span').textContent=tools[key]+' · '+count+' ▾'
      b.title=tools[key]+' · '+count+' selected'
    }
    $('[data-tool="autoPause"]').title=has('autoPause')?'Turn off auto-pause':'Pause for '+holdSeconds+' seconds at each special angle'
    soundButton.title=has('sound')?'Mute special angle chimes':'Play special angle chimes'

    for(const button of actions){
      const k=button.dataset.tool
      if(k!=='reset')button.setAttribute('aria-pressed',groups[k]?groups[k].some(has):k==='reverse'?direction<0:has(k))
    }
    if(!has(focus))focus=null
    stage.classList.toggle('pulsing',!!focus)
    for(const b of trig){
      b.setAttribute('aria-pressed',b.dataset.fn===focus)
      b.classList.toggle('visible-line',has(b.dataset.fn))
    }
    for(const pane of all('[data-pane]'))pane.hidden=!has(pane.dataset.pane)
    $('.orbit-proof').hidden=!has('squares')
    $('.orbit-rad').hidden=!has('arc')
    $('#units').textContent=radians?'rad':'°'
    $('#arc-length').checked=has('arc')
    for(const b of all('[data-unit]'))b.setAttribute('aria-pressed',b.dataset.unit===labelUnit)
    for(const b of all('[data-format]'))b.setAttribute('aria-pressed',has('exact')===(b.dataset.format==='exact'))
    const labels=$('[data-tool="labels"]')
    labels.querySelector('span').textContent='Labels ▾'
    labels.removeAttribute('aria-pressed')
    labels.title='Labels · '+(has('exact')?'Radicals':'Decimals')
    const strip=$('.wave-angles')
    strip.hidden=!has('wave')||!$('#marks').checked
    if(!strip.hidden){
      const items=presets.map(m=>'<button data-wave-angle="'+m+'">'+
        (labelUnit==='rad'?'':'<span>'+m+'°</span>')+
        (labelUnit==='deg'?'':'<span class="wave-rad">'+pi(m)+'</span>')+'</button>').join('')
      if(strip.innerHTML!==items)strip.innerHTML=items
    }
    degrees.setAttribute('aria-label',radians?'Angle in radians, for example pi/4':'Angle in degrees')
    degrees.title=radians?'Radians, e.g. pi/4 or 1.57':'Degrees, e.g. 45'
    graph.style.cursor=has('pan')?'move':'crosshair'
    draw()
  }
  const waveStrip=$('.wave-angles')
  waveStrip.onclick=e=>{
    const button=e.target.closest('[data-wave-angle]')
    if(button){stop();update(turn+Number(button.dataset.waveAngle),true)}
  }
  const waveStarts=new Map()
  let waveScale=1,waveLeft=0,traceSign=1,traceLength=0
  function plotWaves(t,vals,stacked,reserve){
    const keys=waveKeys.filter(has).map(key=>key.slice(5))
    const left=stacked?24:Math.round(w*.44),right=w-17
    const span=stacked?360:540
    // The left edge is the live point. Only draw angles swept since each wave was enabled.
    const travel=keys.map(k=>a-waveStarts.get(k))
    const longest=travel.reduce((p,q)=>Math.abs(p)>=Math.abs(q)?p:q)
    traceSign=Math.sign(longest)||direction
    const lengths=travel.map(d=>Math.min(span,Math.max(0,d*traceSign)))
    traceLength=Math.max(...lengths)
    waveLeft=left
    waveScale=(right-left)/span
    const labelsOn=$('#marks').checked
    const middle=stacked?h-reserve+(reserve-(labelsOn?52:27))/2:cy
    const half=stacked?(reserve-(labelsOn?100:92))/2:Math.max(24,Math.min(cy-40,h-cy-(labelsOn?77:46)))
    const unit=stacked?half/(has('wave-tan')?1.45:1.15):r
    const font=stacked?12:w<950?14:19
    const path=(d,k,width=1,dash='')=>'<path d="'+d+'" stroke="var(--'+k+')" stroke-width="'+width+'" stroke-dasharray="'+dash+'" fill="none"/>'
    const label=(x,y,txt,k,size)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="var(--'+k+')">'+txt+'</text>'
    let out='<g id="waves">'
    if(stacked)out+=path('M0 '+(h-reserve)+'H'+w,'rule')+path('M'+left+' '+middle+'H'+right,'axis')
    out+=path('M'+left+' '+(middle-half)+'v'+2*half,'axis')
    for(const v of [-1,1]){
      if(unit>half)continue
      const level=middle-v*unit
      out+=path('M'+left+' '+level+'H'+right,'rule',1,'6 6')+label(left-12,level+4,v,'muted',11)
    }
    const marks=$('#marks').checked
    const spacing=waveScale*15
    const callouts=[]
    const special=presets.includes(t)
    let dots='',ticks=''
    if(marks){
      for(const m of presets.slice(0,-1)){
        for(let offset=mod(traceSign*(t-m));offset<=traceLength;offset+=360){
          const at=left+offset*waveScale
          const current=offset===0
          const tick=current||((!special||at-left>=33)&&(spacing>=35||m%90===0||(spacing>=19&&m%30===0)))
          if(tick){
            out+=path('M'+at+' '+(middle-half)+'v'+2*half,'rule',1,'3 6')
            if(at<right-8){
              const size=stacked?10:11
              const first=labelUnit==='rad'?pi(m):m+'°'
              const base=middle+half+11
              ticks+='<g class="'+(current?'pulse-angle':'')+'" data-wave-tick="'+m+'" style="cursor:pointer">'+
                '<rect x="'+(at-16)+'" y="'+(base-11)+'" width="32" height="26" fill="transparent"/>'+
                label(at,base,first,'fg',size)+(labelUnit==='both'?label(at,base+12,pi(m),'cos',size):'')+'</g>'
            }
          }
          for(const [i,k] of keys.entries()){
            if(offset===0||offset>lengths[i])continue
            const y=unit*Math[k](rad(m))
            if(Math.abs(y)<=half) dots+='<circle cx="'+at+'" cy="'+(middle-y)+'" r="'+(stacked?2.5:3.5)+'" fill="var(--'+k+')" stroke="var(--stage)" stroke-width="1"/>'
          }
        }
      }
    }
    keys.forEach((k,i)=>{
      const val=vals[functions.indexOf(k)],py=middle-val*unit
      const defined=Number.isFinite(val)
      const legend=defined?'y = '+k+' θ':'tan undefined'
      out+=label(left+(right-left)*(i+.5)/keys.length,stacked?h-reserve+17:29,legend,k,font)
      // Break at tangent asymptotes and include the fractional endpoint.
      let d='',pen=false
      for(let sample=0;sample<=Math.ceil(lengths[i]);sample++){
        const j=Math.min(sample,lengths[i])
        const scaled=unit*Math[k](rad(t-traceSign*j))
        if(!Number.isFinite(scaled)||Math.abs(scaled)>half){pen=false;continue}
        d+=(pen?'L':'M')+(left+j*waveScale).toFixed(1)+' '+(middle-scaled).toFixed(2)
        pen=true
      }
      if(k==='tan'){
        for(let offset=mod(traceSign*(t-90))%180;offset<=lengths[i];offset+=180)
          out+=path('M'+(left+offset*waveScale)+' '+(middle-half)+'v'+2*half,'tan',1,'3 7')
      }
      out+='<path data-curve="'+k+'" d="'+d+'" stroke="var(--'+k+')" stroke-width="'+(stacked?2.4:3)+'" fill="none" stroke-linejoin="round"/>'
      const value=trig[functions.indexOf(k)].querySelector('strong').textContent
      if(!defined)return
      callouts.push({k,value,y:Math.min(middle+half,Math.max(middle-half,py))})
      if(Math.abs(py-middle)>half){
        const edge=middle-Math.sign(val)*half
        dots+='<g class="wave-limit">'+path('M'+(left-5)+' '+(edge+Math.sign(val)*7)+'L'+left+' '+edge+'l5 '+Math.sign(val)*7,k,2)+'</g>'
        return
      }
      if(!stacked){
        const px=cx+r*vals[0],sy=cy-r*vals[1]
        if(k==='sin'){
          out+=path('M'+cx+' '+cy+'V'+py,k,4)
          out+=path('M'+Math.min(px,cx)+' '+py+'H'+left,k,1.6,'6 5')
        }else if(k==='cos'){
          out+=path('M'+cx+' '+cy+'H'+px,k,4)
          out+=path('M'+px+' '+sy+'V'+cy+'H'+(left-33)+'V'+py+'H'+left,k,1.6,'6 5')
        }else{
          const tx=cx+r
          out+=path('M'+tx+' '+cy+'V'+py,k,3)
          out+=path('M'+px+' '+sy+'L'+tx+' '+py+'H'+left,k,1.6,'6 5')
        }
      }
      dots+='<circle data-wave-point="'+k+'" cx="'+left+'" cy="'+py+'" r="5" fill="var(--'+k+')"/>'
    })
    // Separate coincident values without shifting their mathematical points.
    const step=stacked?17:22
    const low=middle-half+step/2,high=middle+half-step/2
    callouts.sort((a,b)=>a.y-b.y)
    let previous=low-step
    for(const [i,{k,y,value}] of callouts.entries()){
      const row=Math.min(high-step*(callouts.length-1-i),Math.max(y,previous+step))
      previous=row
      const body=k+' = '+value
      const size=stacked?10:12
      const width=body.length*size*.58+12
      const start=!stacked&&left-cx-r>width+50?left-width-22:left+17
      dots+='<g data-wave-value="'+k+'" pointer-events="none">'+
        path('M'+left+' '+y+'L'+(start<left?start+width:start)+' '+row,k,1.4)+
        '<rect x="'+start+'" y="'+(row-step/2+1)+'" rx="4" width="'+width+'" height="'+(step-2)+'" fill="var(--stage)" stroke="var(--'+k+')" stroke-opacity=".7"/>'+
        label(start+width/2,row+size*.33,body,k,size)+'</g>'
    }
    return out+dots+'<rect data-wave-drag="true" x="'+(left-6)+'" y="'+(middle-half-6)+'" width="'+(right-left+12)+'" height="'+(2*half+12)+'" fill="transparent" style="cursor:ew-resize"/>'+ticks+'</g>'
  }
  const pointLabel=$('.orbit-point')
  const obstacles=all('.orbit-read,.orbit-zoom,.orbit-proof,.orbit-rad,.orbit-note,[data-pane]')
  function placeCoordinates(px,py,marks){
    pointLabel.hidden=px<0||px>w||py<0||py>h
    if(pointLabel.hidden)return
    const width=pointLabel.offsetWidth,height=pointLabel.offsetHeight
    const boxes=obstacles.filter(el=>!el.hidden).map(el=>
      [el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight])
    let best=Infinity,left,top
    // Try nearby positions first, keeping the point and angle marks clear.
    for(const gap of [20,40]){
      for(const [sx,sy] of [[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1]]){
        const l=Math.max(3,Math.min(w-width-3,px-width/2+sx*(width/2+gap)))
        const t=Math.max(3,Math.min(h-height-3,py-height/2+sy*(height/2+gap)))
        const distance=(x,y)=>Math.hypot(Math.max(l-x,0,x-l-width),Math.max(t-y,0,y-t-height))
        const d=distance(px,py)
        if(d<20)continue
        let cost=d+Math.hypot(l+width/2-px,t+height/2-py)*.2
        for(const [x,y,bw,bh] of boxes){
          if(l<x+bw&&l+width>x&&t<y+bh&&t+height>y)cost+=500
        }
        for(const [x,y,margin=14] of marks)if(distance(x,y)<margin)cost+=margin>14?600:100
        if(distance(cx,cy)<22)cost+=80
        for(let i=1;i<8;i++)if(distance(cx+(px-cx)*i/8,cy+(py-cy)*i/8)<6)cost+=15
        if(cost<best){best=cost;left=l;top=t}
      }
    }
    pointLabel.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)'
  }
  function draw(){
    const t=mod(a),u=rad(t),clean=n=>Math.abs(n)<1e-12?0:n
    const x=clean(Math.cos(u)),y=clean(Math.sin(u))
    const vals=[x,y,x?y/x:NaN,x?1/x:NaN,y?x/y:NaN,y?1/y:NaN]
    const exact=exactValues[Math.min(t%180,180-t%180)]
    const values=vals.map((v,i)=>displayValue(v,has('exact')&&exact?.[i]))
    const label=radians?pi(a)+' rad':fixed(+a.toFixed(2))+'°'
    const argument=radians?pi(a)+(Number.isInteger(a)&&a!==0?'':' rad'):label
    trig.forEach((button,i)=>{
      const equation=button.querySelector('.orbit-equation')
      const expression=functions[i]+'('+argument+') ='
      if(equation.textContent!==expression)equation.textContent=expression
      const value=button.querySelector('strong')
      const html=values[i]
      if(value.innerHTML!==html)value.innerHTML=html
    })
    w=graph.clientWidth;h=graph.clientHeight
    if(!w||!h)return
    if(has('guide')){
      for(const [id,i] of [['tan',2],['cot',4]]){
        $('#'+id+'-proof').innerHTML=Number.isFinite(vals[i])?'1 + ('+values[i]+')² = ('+values[i+1]+')²':'Undefined at this angle'
      }
    }
    const ext=functions.slice(2).some(has)
    const lit=has('cos')||has('sin')
    const reach=Math.max(has('squares')?2.2:lit?1.5:1.28,ext?Math.min(3,Math.max(1.55,...vals.slice(2).map((n,i)=>has(functions[i+2])&&Number.isFinite(n)?Math.abs(n)+.25:0))):0)
    const reference=$('#reference').checked&&$('#marks').checked&&!lit&&!ext&&!['tri','squares','wave','arc'].some(has)
    stage.classList.toggle('reference-view',reference)
    const compact=w<560
    const wave=has('wave'),stacked=wave&&w<700&&h>320
    if(wave&&!waveStrip.hidden){
      const active=a-turn===360?360:t
      for(const b of waveStrip.children){
        const selected=+b.dataset.waveAngle===active
        if(b.classList.contains('current')!==selected)b.classList.toggle('current',selected)
      }
    }
    stage.classList.toggle('wave-view',wave)
    stage.classList.toggle('wave-stack',stacked)
    const reserve=stacked?Math.max(154,Math.min(270,h*.43)):0
    const circleWidth=wave&&!stacked?w*.43:w
    cx=circleWidth/2+dx;cy=(h-reserve)/2+dy+(compact?8:0)
    r=Math.max(1,Math.min(circleWidth-30,h-reserve-(compact?78:30))/(2*reach))*zoom
    if(wave){
      if(!stacked&&$('#marks').checked)cy-=18
      const available=Math.min(circleWidth/2-33,(h-reserve)/2-(stacked?53:$('#marks').checked?61:46))
      r=Math.max(22,Math.min(r,available/(has('wave-tan')?1.55:1.12)))
    }
    if(reference){
      const margin=compact?Math.max(143,h*.28):74
      r=Math.max(45,Math.min((w-(compact?115:220))/2,(h-margin)/2))*zoom
      if(compact)cy=h/2+dy+10
    }
    if(stacked){
      r=Math.max(28,Math.min(w*.32,(h-reserve-79)/2)/Math.max(1,reach/1.55))*zoom
      cy=(h-reserve)/2+dy+11
    }else if(wave&&h<350){
      cx=w*.29+dx
      r=Math.min(r,w*.094)
    }
    const X=v=>cx+v*r,Y=v=>cy-v*r
    const ink=k=>'var(--'+k+')'
    const line=(x1,y1,x2,y2,k,width=2,dash='',highlight=false)=>`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${ink(k)}" stroke-width="${width}" ${highlight?'data-highlight="true"':''} stroke-dasharray="${dash}" stroke-linecap="round"/>`
    const dot=(p,q,k,size)=>`<circle cx="${X(p)}" cy="${Y(q)}" r="${size}" fill="${ink(k)}"/>`
    const text=(p,q,label,k='fg',size=13)=>`<text x="${X(p)}" y="${Y(q)}" fill="${ink(k)}" font-size="${size}" text-anchor="middle" dominant-baseline="middle">${label}</text>`
    const polygon=(pts,k)=>`<polygon points="${pts.map(([p,q])=>X(p)+','+Y(q)).join(' ')}" stroke="${ink(k)}" fill="${ink(k)}" fill-opacity=".18" stroke-width="1.6"/>`
    const sweep=(v,radius,k)=>`<path d="M${cx+radius} ${cy} A${radius} ${radius} 0 ${Math.abs(v)>Math.PI?1:0} ${v<0?1:0} ${cx+radius*Math.cos(v)} ${cy-radius*Math.sin(v)}" fill="none" stroke="${ink(k)}" stroke-width="4" stroke-linecap="round"/>`
    let svg=line(-w/r-10,0,w/r+10,0,'axis',1.4)+line(0,-h/r-10,0,h/r+10,'axis',1.4)
    svg+=`<circle cx="${cx}" cy="${cy}" r="${r}" stroke="var(--ring)" stroke-width="2.4" fill="var(--cos)" fill-opacity=".045"/>`
    const marks=$('#marks').checked
    svg+=wave?plotWaves(t,vals,stacked,reserve):''
    const markPositions=[]
    let targets='',markLabels=''
    if(reference){
      const font=Math.max(9,Math.min(17,r*.078))
      for(const [i,label] of ['I','II','III','IV'].entries()){
        const qx=[1,-1,-1,1][i],qy=i<2?1:-1
        const signs='('+(qx>0?'+':'−')+', '+(qy>0?'+':'−')+')'
        markLabels+=text(qx*.26,qy*.26+font*.6/r,label,'muted',font*1.12)
        markLabels+=text(qx*.26,qy*.26-font*.62/r,signs,'muted',font*.87)
      }
    }
    for(const m of presets.slice(0,-1)){
      const c=Math.cos(rad(m)),s=Math.sin(rad(m))
      if(reference){
        const selected=Math.abs(t-m)<1e-7
        const font=Math.max(9,Math.min(17,r*.078))
        const away=Math.min(.24,Math.max(.12,25/r))
        const d=1-away,b=d*.74
        const coord=exactValues[Math.min(m%180,180-m%180)]
        const part=(n,i)=>has('exact')?(n<0&&coord[i]!=='0'?'−':'')+coord[i]:fixed(n)
        const pair='('+part(c,0)+', '+part(s,1)+')'
        const tone=selected?'tan':'fg'
        svg+=line(0,0,c,s,'rule',1.2)+dot(c,s,selected?'tan':'cos',Math.max(3,font*.34))
        const qsize=Math.max(8.5,font*.91)
        markLabels+='<g class="'+(selected?'pulse-angle':'')+'" data-reference="'+m+'" data-mark="'+m+'" style="cursor:pointer">'+
          (labelUnit==='rad'?'':text(c*d,s*d,m+'°',tone,font))+
          (labelUnit==='deg'?'':text(c*(radians?d:b),s*(radians?d:b),pi(m),selected?'tan':'cos',qsize))
        if($('#coords').checked){
          const cw=Math.min(font,compact?w/32:16)
          const shift=Math.abs(c)<.01?0:Math.sign(c)*(pair.length*cw*.25+10)
          const px=compact?Math.max(-w/2+pair.length*cw*.28+4,Math.min(w/2-pair.length*cw*.28-4,c*(r+18)+shift)):c*(r+8)+shift
          const py=s*(r+(compact?Math.min(38,(h/2-r)-53):24))
          if(selected)markLabels+='<g class="selected-pair">'
          markLabels+=text(px/r,py/r,pair,tone,cw)
          if(selected)markLabels+='</g>'
        }
        markLabels+='</g>'
        targets+='<circle data-mark="'+m+'" cx="'+X(c)+'" cy="'+Y(s)+'" r="'+Math.min(15,r*.12)+'" fill="transparent" style="cursor:pointer"/>'
        continue
      }
      if(!marks&&m%90)continue
      const f=1+(marks?(Math.abs(t-m)<1e-7?26:wave?14:20):16)/r
      markPositions.push([X(c*f),Y(s*f)],[X(c),Y(s)])
      const selected=marks&&Math.abs(t-m)<1e-7
      if(marks)targets+='<line data-mark="'+m+'" x1="'+X(c)+'" y1="'+Y(s)+'" x2="'+X(c*f)+'" y2="'+Y(s*f)+'" stroke="transparent" stroke-width="'+Math.min(28,r*.25)+'" stroke-linecap="round" style="cursor:pointer"/>'
      svg+=dot(c,s,selected?'tan':'ring',marks?4:3)
      markLabels+='<g class="'+(selected?'pulse-angle':'')+'">'+text(c*f,s*f,marks?(radians?pi(m):m+'°'):['1','1','−1','−1'][m/90],selected?'tan':'muted',compact?10:12)+'</g>'
    }
    if(has('tri')||has('squares')){
      svg+=polygon([[0,0],[x,0],[x,y]],'cos')+line(0,0,x,0,'cos',4)+line(x,0,x,y,'sin',4)
      const d=Math.min(12/r,Math.abs(x)/3,Math.abs(y)/3),p=x-Math.sign(x)*d,q=Math.sign(y)*d
      svg+=line(p,0,p,q,'fg')+line(p,q,x,q,'fg')
    }
    if(has('squares')){
      const sg=Math.sign(x||1)*Math.sign(y||1),a1=-sg*x,a2=sg*y
      const b=-sg*y,c=sg*x
      svg+=polygon([[0,0],[x,0],[x,a1],[0,a1]],'cos')+polygon([[x,0],[x,y],[x+a2,y],[x+a2,0]],'sin')+
        polygon([[0,0],[x,y],[x+b,y+c],[b,c]],'tan')
      if(Math.abs(x)*r>31)svg+=text(x/2,a1/2,'cos²','cos')
      if(Math.abs(y)*r>31)svg+=text(x+a2/2,y/2,'sin²','sin')
      svg+=text((x+b)/2,(y+c)/2,'1','tan')
      const square=n=>['0','1/4','1/2','3/4','1'][Math.round(n*n*4)]
      const pair=!has('exact')||!exact?[fixed(y*y),fixed(x*x)]:
        [15,75].includes(t%90)?(y*y<x*x?['(2−√3)/4','(2+√3)/4']:['(2+√3)/4','(2−√3)/4']):[square(y),square(x)]
      $('.orbit-proof span').textContent=pair.join(' + ')+' = 1'
      $('.orbit-proof i').style.width=(y*y*100)+'%'
    }
    if(has('cos'))svg+=line(x,y,x,0,'cos',2,'5 5')
    if(has('sin'))svg+=line(x,y,0,y,'sin',2,'5 5')
    // Draw the selected segment above overlapping projections and reciprocal lines.
    let highlighted=''
    const segments=[]
    const lamps=[]
    if(ext){
      // Tangent through P has equation xX + yY = 1. Limit drawing coordinates only.
      const far=(w+h+Math.abs(dx)+Math.abs(dy))/r+2
      svg+=line(x+y*far,y-x*far,x-y*far,y+x*far,'muted',1.6,'6 6')
      const d=Math.min(.14,12/r),p=x*(1-d),q=y*(1-d)
      svg+=line(p,q,p-d*y,q+d*x,'fg')+line(p-d*y,q+d*x,x-d*y,y+d*x,'fg')
      for(const [i,k] of functions.entries()){
        if(i<2||!has(k)||!Number.isFinite(vals[i]))continue
        const horizontal=i<4,origin=i%2===1
        const intercept=vals[horizontal?3:5],v=Math.max(-far,Math.min(far,intercept))
        const j=horizontal?v:0,l=horizontal?0:v
        const m=origin?0:x,n=origin?0:y
        if(k===focus)highlighted=line(m,n,j,l,k,origin?8:5,'',true)
        else svg+=line(m,n,j,l,k,origin?8:5)
        svg+=dot(j,l,k,4)
        const z=Math.min(.54,1.1/Math.hypot(j-m,l-n))
        const sx=Math.sign(x)||1,sy=Math.sign(y)||1
        segments.push([k,m+(j-m)*z,n+(l-n)*z,origin?(horizontal?0:sx):sx,origin?(horizontal?-sy:0):-sy])
      }
    }
    // A vertical beam projects onto x and a horizontal beam projects onto y.
    function beam(vertical){
      const px=X(x),py=Y(y)
      const side=(vertical?y:x)>=0?1:-1
      const room=vertical?(side>0?py:h-reserve-py):(side>0?w-px:px)
      const offset=Math.min(145,room-17,Math.max(70,r*.78))
      if(offset<26)return ''
      const lampX=px+(vertical?0:side*offset),lampY=py-(vertical?side*offset:0)
      lamps.push([lampX,lampY])
      const size=Math.min(1,offset/76)
      const length=(offset-16)/size
      let rays=''
      for(let i=-4;i<=4;i++){
        const spread=Math.min(8,length*.078)*i
        rays+='M'+i*1.6+' 9L'+spread+' '+(length*(1-.08*Math.abs(i)))+' '
      }
      for(let i=0;i<7;i++){
        const angle=rad(150+i*40),c=Math.cos(angle),s=Math.sin(angle)
        rays+='M'+14*c+' '+14*s+'L'+19*c+' '+19*s+' '
      }
      const rotation=vertical?(side>0?0:180):(side>0?90:-90)
      return '<g class="light-beam" transform="translate('+lampX+' '+lampY+') rotate('+rotation+') scale('+size+')" pointer-events="none">'+
        '<path d="'+rays+'" fill="none" stroke="var(--sun)" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>'+
        '<circle r="15" fill="var(--sun)" opacity=".22"/><circle r="9" fill="#ffcf48" stroke="var(--sun)" stroke-width="2"/><circle r="6" fill="#fff1a3"/></g>'
    }
    // Paint the projections last so the reciprocal segments cannot hide them.
    if(has('cos')){
      if(focus==='cos')highlighted=line(0,0,x,0,'cos',4,'',true)
      else svg+=line(0,0,x,0,'cos',4)
      svg+=dot(x,0,'cos',5)
      segments.unshift(['cos',x*.55,0,0,Math.sign(y)||1])
      svg+=beam(true)
    }
    if(has('sin')){
      if(focus==='sin')highlighted=line(0,0,0,y,'sin',4,'',true)
      else svg+=line(0,0,0,y,'sin',4)
      svg+=dot(0,y,'sin',5)
      segments.unshift(['sin',0,y*.55,-(Math.sign(x)||1),0])
      svg+=beam(false)
    }
    svg+=line(0,0,x,y,'radius',3.5)+dot(0,0,'fg',4)
    if(!reference&&r>78&&!has('squares')&&!ext)svg+=text(x*.53-y*14/r,y*.53+x*14/r,'1','radius',14)
    const signed=rad(a%360)
    const arcSize=Math.min(32,r*.27)
    svg+=sweep(signed,arcSize,'tan')
    if(lit||ext){
      const mid=signed/2
      const thetaRadius=Math.min(arcSize+12,r*.52)
      const tx=thetaRadius*Math.cos(mid),ty=thetaRadius*Math.sin(mid)
      svg+='<g data-line-label="θ">'+text(tx/r,ty/r,'θ','tan',compact||r<100?12:16)+'</g>'
      lamps.push([cx+tx,cy-ty])
    }
    if(has('arc')){
      if(bend!==null){
        const v=Math.max(0,(bend-.33)/.67),alpha=Math.min(1,bend/.33)*Math.PI/2
        const p=Math.cos(v),q=Math.sin(v)
        svg+=sweep(v,r,'tan')+line(p,q,p-(1-v)*Math.cos(alpha-v),q+(1-v)*Math.sin(alpha-v),'tan',5)
      }else svg+=sweep(signed||(!a?0:Math.sign(a)*(2*Math.PI-.00001)),r,'tan')
      $('.orbit-rad span').textContent='s = rθ = '+fixed(rad(a))+(Math.abs(rad(a)-1)<1e-8?' unit':' units')
    }
    svg+=highlighted+dot(x,y,'tan',13)+dot(x,y,'stage',7)+dot(x,y,'tan',4)
    // Prefer the midpoint, moving the label away from the dot, ticks and other labels.
    const occupied=[[X(x),Y(y)],...lamps]
    const size=compact||r<100?12:16
    for(const [k,m,n,sx,sy] of segments){
      const gap=18
      const crowded=ext&&r<118
      let best=Infinity,tx,ty
      const offsets=[[sx,sy],[-sy,sx],[sy,-sx],[-sx,-sy],[1,1],[1,-1],[-1,1],[-1,-1]]
      if(crowded){
        for(const distance of [2,3,4,5]){
          for(let step=0;step<12;step++)offsets.push([distance*Math.cos(step*Math.PI/6),distance*Math.sin(step*Math.PI/6)])
        }
      }
      for(const [i,j] of offsets){
        const px=X(m)+i*gap,py=Y(n)+j*gap
        const cost=(crowded?Math.hypot(i,j)+(Math.abs(px-cx)<18||Math.abs(py-cy)<10?15:0):0)+
          (px<24||px>w-24||py<10||py>h-reserve-10?1000:0)+
          (Math.abs(px-cx)<18&&Math.abs(py-cy)<11?50:0)+
          occupied.filter(([u,v])=>Math.abs(px-u)<43&&Math.abs(py-v)<23).length*100+
          markPositions.filter(([u,v])=>Math.abs(px-u)<31&&Math.abs(py-v)<14).length*10
        if(cost<best){best=cost;tx=px;ty=py}
        if(!cost)break
      }
      if(best>=1000)continue
      occupied.push([tx,ty])
      const lx=(tx-cx)/r,ly=(cy-ty)/r
      if(Math.hypot(tx-X(m),ty-Y(n))>28){
        svg+=line(m,n,lx,ly,k,1.2,'3 3')+dot(m,n,k,3)
      }
      svg+='<g data-line-label="'+k+'">'+text(lx,ly,k+' θ',k,size)+'</g>'
    }
    markPositions.push(...occupied.slice(1).map(([u,v])=>[u,v,20]))
    graph.innerHTML=svg+markLabels+targets
    flash.style.left=X(x)+'px'
    flash.style.top=Y(y)+'px'
    flash.classList.toggle('at-special',presets.includes(t))
    const reading=exact?fixed(a)+'° = '+pi(a)+' rad':label
    $('#reading').textContent='θ = '+reading
    const showCoords=$('#coords').checked
    const pair=showCoords?'(<b>'+values[0]+'</b>, <b>'+values[1]+'</b>)':''
    if(pointLabel.innerHTML!==pair){
      pointLabel.innerHTML=pair
      $('#position').innerHTML=showCoords?'P '+pair:''
    }
    pointLabel.hidden=!showCoords
    $('#turn-info').textContent=(t%90?'Quadrant '+['I','II','III','IV'][Math.floor(t/90)]:t%180?'Vertical axis':'Horizontal axis')+' · '+fixed(a/360)+' turns'
    graph.setAttribute('aria-label','Unit circle, '+reading+(showCoords?', '+$('#position').textContent:''))
    const bad=functions.filter((k,i)=>has(k)&&!Number.isFinite(vals[i]))
    const note=$('.orbit-note')
    note.hidden=!bad.length
    note.textContent=bad.join(' and ')+' undefined · tangent parallel to the '+(x?'y':'x')+'-axis'
    if(wave||(reference&&(presets.includes(t)||r<125)))pointLabel.hidden=true
    else if(showCoords)placeCoordinates(X(x),Y(y),markPositions)
    if(document.activeElement!==degrees)degrees.value=radians?pi(a):+a.toFixed(3)
    angle.setAttribute('aria-valuetext',label)
    angle.value=a-turn
  }
  function update(next,keepTurn=false,continuous=false){
    if(!Number.isFinite(next))return
    if(next!==a)field.classList.remove('angle-pulse')
    signalAngle(a,next,continuous)
    a=next
    if(!keepTurn)turn=360*Math.floor(a/360)
    $('.uc-practice [role=status]').textContent=''
    draw()
  }
  const countdown=$('#resume-time'),waitForPlay=$('#wait-play')
  let holdTimer=null
  function clearHold(){
    field.classList.remove('angle-pulse')
    clearInterval(holdTimer)
    holdTimer=null
    countdown.textContent=''
  }
  function holdAngle(){
    const until=performance.now()+holdSeconds*1000
    function refresh(){
      if(!graph.isConnected||panel.hidden){clearHold();return}
      const remaining=Math.ceil((until-performance.now())/1000)
      if(remaining<=0){
        clearHold()
        if(!waitForPlay.checked)run(false)
      }else{
        const message=(waitForPlay.checked?'Paused · ':'Resumes in ')+remaining+' s'+' · '
        if(countdown.textContent!==message)countdown.textContent=message
      }
    }
    holdTimer=setInterval(refresh,50)
    refresh()
  }
  function stop(){
    clearHold()
    cancelAnimationFrame(frame)
    frame=0;bend=null
    $('#play').textContent='Play'
  }
  // Exclude the current mark so Play always advances, including on negative turns.
  function nextSpecialAngle(){
    const base=360*(direction>0?Math.floor(a/360):Math.ceil(a/360)-1)
    const marks=direction>0?presets:[...presets].reverse()
    return base+marks.find(mark=>direction*(base+mark-a)>0)
  }
  function run(wrap){
    stop()
    let last=performance.now()
    $('#play').textContent='Pause'
    pulse?.cancel()
    if(wrap){bend=0;update(0)}
    function tick(now){
      if(!graph.isConnected||panel.hidden){soundOff();return stop()}
      const dt=Math.max(0,Math.min(100,now-last))*speed.value
      last=now
      if(wrap){
        bend=Math.min(1,bend+dt/2300)
        update(Math.max(0,(bend-.33)/.67)*180/Math.PI,false,true)
        if(bend===1){stop();draw();return}
      }else{
        const next=Math.round((a+direction*dt*.04)*1e6)/1e6
        if(has('autoPause')){
          const target=nextSpecialAngle()
          if(direction*(next-target)>=0){
            stop()
            update(target,false,true)
            holdAngle()
            return
          }
        }
        update(next,false,true)
      }
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  $('#play').onclick=()=>frame?stop():run(false)
  $('#bend').onclick=()=>run(true)
  speed.oninput=()=>$('#speed-value').textContent=speed.value+'×'
  angle.oninput=()=>{stop();dragAngle(turn+Number(angle.value),true)}
  angle.onkeydown=e=>{
    if(!has('exact')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    stop()
    const forward=e.key==='ArrowRight'||e.key==='ArrowUp'
    const target=forward?presets.find(v=>v>a-turn):[...presets].reverse().find(v=>v<a-turn)
    if(target!==undefined)update(turn+target,true)
  }
  degrees.onfocus=stop
  degrees.oninput=()=>degrees.setCustomValidity('')
  function readAngle(){
    const str=degrees.value.toLowerCase().replace(/\s/g,'').replace('−','-').replace('pi','π').replace(',','.')
    const parts=str.match(/^([+-]?)(\d+(?:\.\d*)?|\.\d+)?(π)?(?:\/(\d+(?:\.\d*)?))?$/)
    if(!parts||(!parts[2]&&!parts[3])||(!radians&&parts[3])||Number(parts[4])===0)return false
    const value=(parts[1]==='-'?-1:1)*Number(parts[2]||1)*(parts[3]?180:radians?180/Math.PI:1)/Number(parts[4]||1)
    if(!Number.isFinite(value))return false
    return value
  }
  degrees.onchange=()=>{
    const value=readAngle()
    if(value!==false){stop();update(value)}
  }
  degrees.onkeydown=e=>{
    if(e.key==='Enter'){
      if(readAngle()!==false)degrees.blur()
      else{degrees.setCustomValidity(degrees.title);degrees.reportValidity()}
    }
  }
  degrees.onblur=()=>{degrees.setCustomValidity('');draw()}
  for(const b of all('[data-unit]'))b.onclick=()=>{
    labelUnit=b.dataset.unit
    radians=labelUnit==='rad'
    sync()
    showMenu(true)
  }
  for(const b of all('[data-format]'))b.onclick=()=>{
    put('exact',b.dataset.format==='exact')
    sync()
    showMenu(true)
  }
  $('#arc-length').onchange=e=>{
    put('arc',e.target.checked)
    if(bend!==null)stop()
    sync()
    showMenu(false)
  }
  $('#coords').onchange=$('#marks').onchange=sync
  $('#reference').onchange=e=>{
    if(e.target.checked)$('#marks').checked=true
    sync()
    showMenu(false)
  }
  const panes=all('[data-pane]')
  const moved=new Set()
  function position(el,left,top){
    const box=el.offsetParent
    if(!box)return
    el.style.left=Math.max(0,Math.min(left,box.clientWidth-el.offsetWidth))+'px'
    el.style.top=Math.max(0,Math.min(top,box.clientHeight-el.offsetHeight))+'px'
  }
  function movable(el,handle){
    let start,dragged=false
    handle.onpointerdown=e=>{
      if(e.button!==0)return
      const b=el.getBoundingClientRect()
      start=[e.clientX,e.clientY,b.left,b.top]
      dragged=false
      handle.setPointerCapture(e.pointerId)
    }
    handle.onpointermove=e=>{
      if(!start)return
      const x=e.clientX-start[0],y=e.clientY-start[1]
      if(!dragged&&Math.hypot(x,y)<7)return
      moved.add(el);dragged=true
      el.classList.add('orbit-loose')
      const b=el.offsetParent.getBoundingClientRect()
      position(el,start[2]+x-b.left,start[3]+y-b.top)
      if(el.dataset.pane)draw()
    }
    handle.onlostpointercapture=()=>{start=null}
    handle.addEventListener('click',e=>{
      if(dragged&&e.detail){dragged=false;e.preventDefault();e.stopImmediatePropagation()}
    },true)
  }
  panes.forEach(p=>movable(p,p.querySelector('header')))
  function reset(){
    pulse?.cancel()
    waveStarts.clear()
    waitForPlay.checked=false;labelUnit='both'
    stop();soundOff();showMenu(false);state.clear();put('exact',true);focus=null;a=0;turn=0;direction=1;radians=false;zoom=1;dx=dy=0
    $('#reference').checked=true;$('#marks').checked=true;$('#coords').checked=true
    speed.value=1;speed.oninput()
    for(const el of moved){el.classList.remove('orbit-loose');el.style.left=el.style.top=''}
    moved.clear()
    $('.uc-practice [role=status]').textContent=''
    sync()
  }
  for(const b of actions){
    const k=b.dataset.tool
    movable(b,b)
    b.onclick=()=>{
      if(k==='reset')return reset()
      if(k==='reverse')direction*=-1
      else if(groups[k]||k==='labels')return openGroup(b)
      else if(k==='sound'){
        if(audio)soundOff()
        else enableSound()
      }else if(k==='autoPause'){
        put(k,!has(k))
        if(!has(k)&&holdTimer!==null)run(false)
      }else{
        put(k,!has(k))
      }
      sync()
      if(has(k)&&k==='guide')raisePane(k)
    }
  }
  function raisePane(k){
    const pane=$('[data-pane="'+k+'"]')
    panes.forEach(p=>p.style.zIndex=p===pane?5:4)
    if(moved.has(pane))position(pane,pane.offsetLeft,pane.offsetTop)
  }
  trig.forEach(b=>b.onclick=()=>selectFunction(b.dataset.fn))
  function magnify(factor){zoom=Math.max(.2,Math.min(15,zoom*factor));draw()}
  all('[data-zoom]').forEach(b=>b.onclick=()=>magnify(+b.dataset.zoom))
  $('#orbit-fit').onclick=()=>{zoom=1;dx=dy=0;draw()}
  let pointer=null
  function move(e){
    if(!pointer||pointer.id!==e.pointerId)return
    if(pointer.wave){
      if(!pointer.dragged&&Math.abs(e.clientX-pointer.x)<5)return
      pointer.dragged=true
      dragAngle(pointer.angle+(e.clientX-pointer.x)/waveScale)
      return
    }
    if(pointer.mark){
      if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<6)return
      pointer.mark=false
    }
    if(pointer.pan){
      dx=pointer.dx+e.clientX-pointer.x;dy=pointer.dy+e.clientY-pointer.y;draw()
    }else{
      const b=graph.getBoundingClientRect()
      const next=Math.atan2(cy-e.clientY+b.top,e.clientX-b.left-cx)*180/Math.PI
      const delta=mod(next-a+180)-180
      dragAngle(a+delta)
    }
  }
  graph.onpointerdown=e=>{
    if(e.button!==0||pointer)return
    stop()
    graph.setPointerCapture(e.pointerId)
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,pan:has('pan')||e.shiftKey}
    const tick=e.target.closest('[data-wave-tick]')
    if(!pointer.pan&&tick){
      pointer=null
      update(turn+Number(tick.dataset.waveTick),true)
      return
    }
    if(!pointer.pan&&e.target.hasAttribute('data-wave-drag')){
      pointer.wave=true;pointer.angle=a
      return
    }
    const mark=e.target.closest('[data-mark]')
    if(!pointer.pan&&mark){
      pointer.mark=true
      update(turn+Number(mark.dataset.mark),true)
    }else move(e)
  }
  graph.onpointerup=e=>{
    if(pointer?.wave&&!pointer.dragged&&pointer.id===e.pointerId){
      const offset=(pointer.x-graph.getBoundingClientRect().left-waveLeft)/waveScale
      const raw=mod(pointer.angle+(offset>traceLength+1?direction:-traceSign)*offset)
      const closest=nearestMark(raw)
      const target=has('exact')||Math.abs(raw-closest)*waveScale<=6?closest:Math.round(raw*10)/10
      update(turn+target,true)
    }
  }
  graph.onpointermove=move
  graph.onlostpointercapture=()=>pointer=null
  new ResizeObserver(()=>{
    if(!menu.hidden)showMenu(true)
    if(!graph.isConnected){clearHold();soundOff()}
    for(const el of moved)if(el.offsetWidth)position(el,el.offsetLeft,el.offsetTop)
    draw()
  }).observe(graph)
  $('#check').onclick=()=>{
    stop()
    $('.uc-practice [role=status]').textContent=Math.abs(mod(a)-150)<.05?'Correct! P = (−√3/2, 1/2).':'Try again. Look above the horizontal axis and left of the centre.'
  }
  const key='itus-unit-circle-completed'
  function complete(done){
    $('#done').setAttribute('aria-pressed',done)
    $('#done').textContent=done?'✓ Completed':'Mark complete'
  }
  try{complete(localStorage.getItem(key)==='true')}catch{}
  $('#done').onclick=()=>{
    const done=$('#done').getAttribute('aria-pressed')!=='true'
    complete(done)
    try{localStorage.setItem(key,String(done))}catch{}
  }
  reset()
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
      <button type="button" id="guide-toggle" aria-controls="triangle-guide" aria-expanded="false">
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
    displaySection(false)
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
  showGuide(false)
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
