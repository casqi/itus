function angleControls(panel,input,button,speed,draw,bounce=false){
  let frame=0,direction=1
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    button.textContent='Play'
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
    <h2>Special Right Triangles</h2>
    <p>Drag the red point or choose an angle. With a hypotenuse of 1, the height equals sin θ and the base equals cos θ.</p>
      <div class="uc-split"><div class="uc-screen">
        <div class="special-presets">
          <button data-special="30">30°</button><button data-special="45">45°</button><button data-special="60">60°</button>
        </div>
        <div id="special-values"></div>
        <svg id="demo" viewBox="0 0 500 315" aria-label="Right triangle with a unit hypotenuse"></svg>
        <div class="uc-row"><button id="animate">Play</button><input id="tilt" aria-label="Triangle angle" type="range" min="0" max="90"><output id="tilt-value"></output></div>
        <div class="uc-row"><label for="lesson-speed">Speed</label><input id="lesson-speed" type="range" min="0.25" max="3" step="0.25" value="1"><output id="lesson-rate" for="lesson-speed">1×</output></div></div>
    </div></div>`
  panel.append(section)
  const $=s=>section.querySelector(s)
  const tilt=$('#tilt')
  const presets=section.querySelectorAll('[data-special]')
  const exact={30:['1/2','√3/2'],45:['√2/2','√2/2'],60:['√3/2','1/2']}
  const {rad,orange,purple,mint,red,line,dot,text,arc}=angleGraphics()
  const lessonSpeed=$('#lesson-speed')
  lessonSpeed.oninput=()=>$('#lesson-rate').textContent=lessonSpeed.value+'×'
  function demo(){
    const a=+tilt.value,c=Math.cos(rad(a)),s=Math.sin(rad(a))
    $('#tilt-value').textContent=a+'°'
    presets.forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.special===a))
    $('#special-values').textContent=exact[a]
      ? `sin ${a}° = ${exact[a][0]}  ·  cos ${a}° = ${exact[a][1]}`
      : `sin ${a}° ≈ ${s.toFixed(3)}  ·  cos ${a}° ≈ ${c.toFixed(3)}`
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
  const {drag,set}=angleControls(panel,tilt,$('#animate'),lessonSpeed,demo,true)
  drag($('#demo'),p=>Math.atan2(250-p.y,p.x-80)*180/Math.PI)
  presets.forEach(btn=>btn.onclick=()=>set(btn.dataset.special))
  addSimulationScreen($('.uc-split'),$('.uc-screen'))
  set(60)
}
