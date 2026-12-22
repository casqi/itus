function unitCircle(panel,heading){
  const steps=[
    ['Tilt a unit rod','Start with a rod one unit long. Raise its tip and watch the height grow as the horizontal distance shrinks.',35],
    ['Read the horizontal distance','The orange segment is cosine. A horizontal rod reaches 1. Stand it upright and the horizontal reach becomes 0.',60],
    ['Read the height','The violet segment is sine. At 30° the tip is half a unit above the ground. Try 90° to reach the greatest height.',30],
    ['Trace the circle','Rotate the rod around its fixed end. Its length stays 1, so the tip traces a unit circle. Its position is (cos θ, sin θ).',45],
    ['Cross the axes','The left half has negative cosine. Below the centre, sine is negative. Turn the radius into each quadrant and compare the signs.',135],
    ['Connect the triangle to the circle','The squared lengths of the two legs add up to the squared radius. This gives sin²θ + cos²θ = 1 at every angle.',225],
    ['Follow a full turn','At 360° the tip returns to its starting point. Open the explorer to see how its height and horizontal position repeat as waves.',315]
  ]
  const presets=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330]
  const rad=a=>a*Math.PI/180
  const fixed=n=>Math.abs(n)<.00005?'0.0000':n.toFixed(4)
  const ratio=(x,y)=>Math.abs(y)<1e-9?'Undefined':fixed(x/y)
  const pi=a=>{
    const gcd=(x,y)=>y?gcd(y,x%y):x
    const d=gcd(a,180)
    return !a?'0':(a/d===1?'':a/d)+'π'+(d===180?'':'/'+180/d)
  }
  const orange='#ff9148',purple='#af95ff',mint='#4be1bb',red='#ff5252'
  const line=(x,y,X,Y,c,w=2)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const text=(x,y,s,c='white',size=15)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${size}" font-weight="700">${s}</text>`
  const arc=(x,y,r,a)=>`<path d="M${x+r} ${y} A${r} ${r} 0 ${a>180?1:0} 0 ${x+r*Math.cos(rad(Math.min(a,359.99)))} ${y-r*Math.sin(rad(Math.min(a,359.99)))}" fill="none" stroke="${mint}" stroke-width="3"/>`
  panel.innerHTML=heading+`<div class="uc">
    <div class="uc-actions"><span>Beginner</span><button id="explain">Watch explanation</button><button id="tour">Take the tour · 6 steps</button><button id="expand">Full screen</button></div>
    <section class="uc-box" id="guide">
      <header><div><small>Learn in 7 steps</small><h2>How does a circle give us sine and cosine?</h2></div><button id="skip">Explore freely ↓</button></header>
      <div class="uc-split"><div class="uc-screen"><svg id="demo" viewBox="0 0 500 315" aria-label="Rotating unit radius"></svg>
        <div class="uc-row"><button id="animate">Play</button><input id="tilt" aria-label="Lesson angle" type="range" min="0" max="90"><output id="tilt-value"></output></div>
        <div class="uc-row"><label for="lesson-speed">Speed</label><input id="lesson-speed" type="range" min="0.25" max="3" step="0.25" value="1"><output id="lesson-rate" for="lesson-speed">1×</output></div></div>
        <div class="uc-info"><div id="segments"></div><small id="step"></small><div aria-live="polite"><h3 id="title"></h3><p id="story"></p></div>
        <div class="uc-row"><button id="prev">Back</button><button class="primary" id="next">Next →</button></div></div>
      </div>
    </section>
    <section id="free" tabindex="-1"><h2>Explore freely</h2><p>Drag the point or move along the waves to change the angle.</p>
      <div id="tip" hidden><p></p><button id="advance"></button><button id="dismiss">Close</button></div>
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
  const tilt=$('#tilt'),angle=$('#angle'),speed=$('#speed')
  const lessonSpeed=$('#lesson-speed')
  lessonSpeed.oninput=()=>$('#lesson-rate').textContent=lessonSpeed.value+'×'
  let step=0,radians=false,frame=0,direction=1
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    $('#animate').textContent=$('#play').textContent='Play'
  }
  function animate(input,button){
    const playing=button.textContent==='Pause'
    stop()
    if(playing)return
    button.textContent='Pause'
    let last=performance.now(),v=+input.value
    function tick(now){
      if(!input.isConnected||panel.hidden)return
      v+=Math.min(100,now-last)*.045*(input===tilt?direction*lessonSpeed.value:+speed.value)
      last=now
      if(input===tilt&&step<3){
        if(v>=90||v<0){direction*=-1;v=Math.max(0,Math.min(90,v))}
      }else v=(v+360)%360
      if(+input.value!==Math.round(v)){input.value=Math.round(v);input===tilt?demo():draw()}
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  function demo(){
    const a=+tilt.value,c=Math.cos(rad(a)),s=Math.sin(rad(a))
    $('#tilt-value').textContent=a+'°'
    if(step>=3){$('#demo').setAttribute('viewBox','0 0 420 370');$('#demo').innerHTML=diagram(a,true,true);return}
    $('#demo').setAttribute('viewBox','0 0 500 315')
    const x=80+212*c,y=250-212*s
    const triangle=a>0&&a<90
    const corner=Math.min(13,(x-80)/2,(250-y)/2)
    const rightAngle=triangle?line(x-corner,250,x-corner,250-corner,'white')+
      line(x-corner,250-corner,x,250-corner,'white'):''
    const tipArc=triangle?arc(0,0,Math.min(30,(250-y)*.6),90-a):''
    $('#demo').innerHTML=line(25,250,470,250,'#707080')+
      arc(80,250,Math.min(43,Math.max(0,x-80)*.7),a)+rightAngle+
      `<g transform="translate(${x} ${y}) rotate(90) scale(1 -1)">${tipArc}</g>`+
      line(80,250,x,250,orange,5)+line(x,250,x,y,purple,5)+line(80,250,x,y,red,5)+
      dot(80,250,5,'white')+dot(x,y,7,red)+
      text(54+92*c,230-106*s,'1',red,19)+
      text(398,39,'Angle θ = '+a+'°',mint,19)+
      text(398,68,'90° − θ = '+(90-a)+'°',mint,17)+
      text(398,105,'Length = 1',red,17)+
      text(398,165,'Height · sin θ',purple,17)+text(398,193,s.toFixed(2),purple,22)+
      text(Math.max(101,(80+x)/2),286,'Across · cos θ = '+c.toFixed(2),orange,17)
  }
  function show(n){
    stop();step=n;direction=1
    const [title,story,a]=steps[n]
    $('#segments').innerHTML=steps.map((_,i)=>`<i class="${i<=n?'lit':''}"></i>`).join('')
    $('#step').textContent=`Step ${n+1} of 7`
    $('#title').textContent=title
    $('#story').textContent=story
    $('#prev').disabled=!n
    $('#next').textContent=n===6?'Explore ↓':'Next →'
    tilt.max=n<3?90:360
    tilt.value=a
    demo()
  }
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
  function set(input,v){stop();input.value=v;input===angle?draw():demo()}
  function drag(id,input,fn){
    const svg=$(id)
    function move(e){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
      set(input,Math.round(fn(p)))
    }
    svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);move(e)}
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))move(e)}
  }
  const turn=p=>(Math.atan2(185-p.y,p.x-210)*180/Math.PI+360)%360
  drag('#circle',angle,turn)
  drag('#waves',angle,p=>p.x-30)
  drag('#demo',tilt,p=>step<3?Math.atan2(250-p.y,p.x-80)*180/Math.PI:turn(p))
  function units(){
    $('#units').textContent=radians?'Use degrees':'Use radians'
    $('#presets').innerHTML=presets.map(a=>`<button data-angle="${a}">${radians?pi(a):a+'°'}</button>`).join('')
    draw()
  }
  async function explore(){
    const intro=$('#guide .uc-split')
    if(document.fullscreenElement===intro||intro.classList.contains('sim-overlay'))await intro.querySelector('.sim-expand').onclick()
    stop();$('#free').focus({preventScroll:true});$('#free').scrollIntoView()}
  tilt.oninput=()=>set(tilt,tilt.value)
  angle.oninput=()=>set(angle,angle.value)
  speed.oninput=()=>$('#speed-value').textContent=speed.value+'×'
  for(const id of ['marks','coords','six'])$('#'+id).onchange=draw
  on('presets',e=>{if(e.target.dataset.angle)set(angle,e.target.dataset.angle)})
  on('units',()=>{radians=!radians;units()})
  on('animate',()=>animate(tilt,$('#animate')))
  on('play',()=>animate(angle,$('#play')))
  on('skip',explore)
  on('next',()=>step===6?explore():show(step+1))
  on('prev',()=>show(step-1))
  on('explain',()=>{show(0);$('#guide').scrollIntoView();animate(tilt,$('#animate'))})
  on('reset',()=>{
    stop();radians=false;angle.value=30;speed.value=1;speed.oninput()
    $('#coords').checked=$('#marks').checked=true;$('#six').checked=false;units()
  })
  on('check',()=>{stop();$('[role=status]').textContent=+angle.value===150?'Correct! The coordinates are (−√3/2, 1/2).':'Try again. Look above the horizontal axis and left of the centre.'})
  const tour=[['#angle','Slide to set the angle.'],['#units','Switch between degrees and radians.'],['#presets','Jump to an exact angle.'],['#play','Play the rotation and adjust its speed.'],['#circle','Drag the point around the circle.'],['#six','Show the three reciprocal functions.']]
  let current=-1
  function tip(n){
    $('.uc-highlight')?.classList.remove('uc-highlight')
    current=n
    $('#tip').hidden=!tour[n]
    if(!tour[n])return
    const [id,msg]=tour[n]
    $(id).classList.add('uc-highlight')
    $('#tip p').textContent=`${n+1}/6 · ${msg}`
    $('#advance').textContent=n===5?'Finish':'Next'
    explore()
  }
  on('tour',()=>tip(0));on('advance',()=>tip(current+1));on('dismiss',()=>tip(-1))
  on('expand',async()=>{
    const root=$('.uc')
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(!root.classList.contains('uc-wide')&&root.requestFullscreen){
      try{await root.requestFullscreen();return}catch{}
    }
    root.classList.toggle('uc-wide')
    $('#expand').textContent=root.classList.contains('uc-wide')?'Exit full screen':'Full screen'
  })
  $('.uc').onfullscreenchange=()=>$('#expand').textContent=document.fullscreenElement?'Exit full screen':'Full screen'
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
  show(0);units()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animate(tilt,$('#animate'))
}
