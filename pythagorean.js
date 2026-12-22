function pythagorean(panel,heading){
  panel.innerHTML=heading+`<div class="uc pyth">
    <div class="lab-switch"><button aria-pressed="true">Squares on sides</button><button aria-pressed="false">Rearrangement proof</button></div>
    <div class="uc-box uc-split">
      <figure class="uc-screen"><svg id="proof" viewBox="0 0 480 370" role="img" aria-label="Squares on the three sides of the triangle"></svg>
      <figcaption></figcaption></figure>
      <div class="uc-info">
        <h3>Choose a triangle</h3>
        <div class="uc-options">${['3,4,5','5,12,13','8,15,17'].map(t=>`<button data-sides="${t}">${t.replaceAll(',',' · ')}</button>`).join('')}</div>
        <label>Side a <output></output><input type="range" id="side-a" min="1" max="16" value="3"></label>
        <label>Side b <output></output><input type="range" id="side-b" min="1" max="16" value="4"></label>
        <label>Angle between a and b <output></output><input type="range" id="included" min="35" max="145" value="90"></label>
        <label hidden>Rearrangement <output></output><input type="range" id="move" min="0" max="100" value="0"></label>
        <div class="uc-options"><button class="primary" id="run">Play proof</button><button id="right">Set 90°</button><button id="restore">Reset</button></div>
        <label hidden>Speed <output>1×</output><input type="range" id="proof-speed" min=".25" max="3" step=".25" value="1"></label>
        <p id="verdict" aria-live="polite"></p>
      </div>
    </div>
    <div class="pyth-notes">
     <section><h3>Definition</h3><p>In a right triangle, the two shorter sides meet at 90°. The square on the opposite side, the hypotenuse, has the same area as the other two squares combined. So a² + b² = c².</p></section>
     <section><h3>Where it works</h3><p>Find a diagonal across a rectangular classroom. If its length is 4 m and its width is 3 m, the diagonal is √(4² + 3²) = 5 m.</p></section>
     <section><h3>When it doesn’t apply</h3><p>If the angle θ between a and b is not 90°, use the cosine rule. Then c² = a² + b² − 2ab cos θ. Try 60° and 120° to see the difference.</p></section>
    </div></div>`
  const $=s=>panel.querySelector(s)
  const svg=$('#proof'),aInput=$('#side-a'),bInput=$('#side-b'),angle=$('#included'),move=$('#move'),speed=$('#proof-speed'),play=$('#run')
  const tabs=[...panel.querySelectorAll('.lab-switch button')]
  const colors=['#ff9148','#9eaaff','#51e0b9']
  const fmt=n=>String(+n.toFixed(3))
  const poly=(points,color,opacity=.32)=>`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`
  const label=(x,y,str,size=18)=>`<text x="${x}" y="${y}" fill="white" font-size="${size}" font-weight="800" dominant-baseline="middle" text-anchor="middle">${str}</text>`
  let proof=false,frame=0
  function squares(a,b,theta){
    const t=theta*Math.PI/180
    const tri=[[0,0],[a,0],[b*Math.cos(t),-b*Math.sin(t)]]
    const faces=[[0,1],[2,0],[1,2]].map(([i,j])=>{
      const [x,y]=tri[i],[u,v]=tri[j],dx=y-v,dy=u-x
      return [tri[i],tri[j],[u+dx,v+dy],[x+dx,y+dy]]
    })
    const bounds=[0,1].map(i=>faces.flat().map(p=>p[i]))
    const spans=bounds.map(v=>Math.max(...v)-Math.min(...v))
    const k=Math.min(444/spans[0],336/spans[1])
    const map=p=>p.map((n,i)=>(i?185:240)+k*(n-Math.min(...bounds[i])-spans[i]/2))
    let html=faces.map((face,i)=>{
      const points=face.map(map)
      const [x,y]=points[0],[u,v]=points[2]
      const size=Math.min(22,Math.hypot(x-u,y-v)*.36)
      return poly(points,colors[i])+label((x+u)/2,(y+v)/2,['a²','b²','c²'][i],size)
    }).join('')+poly(tri.map(map),'white',.1)
    const [x,y]=map(tri[0]),r=Math.min(19,k*Math.min(a,b)*.3)
    return html+`<path d="M${x+r} ${y} ${theta===90?'v-'+r+' h-'+r:'A'+r+' '+r+' 0 0 0 '+(x+r*Math.cos(t))+' '+(y-r*Math.sin(t))}" stroke="white" fill="none" stroke-width="2"/>`
  }
  function slide(a,b,f){
    const s=332,A=a*s/(a+b),B=s-A
    const pieces=[[[0,0],[A,0],[0,B]],[[s,0],[s,A],[A,0]],[[s,s],[B,s],[s,A]],[[0,s],[0,B],[B,s]]]
    const delta=[[0,0],[0,B],[-B,-A],[A,0]]
    return '<g transform="translate(74 19)"><rect width="332" height="332" fill="#4031c7" stroke="white" stroke-width="2"/>'+
      pieces.map((p,i)=>poly(p.map(([x,y])=>[x+f*delta[i][0],y+f*delta[i][1]]),['#ff9148','#51e0b9','#ffb677','#84efcf'][i],.95)).join('')+
      (f===0?label(166,166,'c² = '+(a*a+b*b)):f===1?label(A/2,B+A/2,'a²',Math.min(22,A*.6))+label(A+B/2,B/2,'b²',Math.min(22,B*.6)):'')+'</g>'
  }
  function draw(){
    const a=+aInput.value,b=+bInput.value,t=proof?90:+angle.value,c2=t===90?a*a+b*b:a*a+b*b-2*a*b*Math.cos(t*Math.PI/180)
    for(const el of [aInput,bInput,angle,move,speed])el.previousElementSibling.value=el.value+(el===angle?'°':el===move?'%':el===speed?'×':'')
    svg.innerHTML=proof?slide(a,b,move.value/100):squares(a,b,t)
    $('figcaption').textContent='a² + b² = '+a*a+' + '+b*b+' = '+(a*a+b*b)+'   ·   c² = '+fmt(c2)+'   ·   c '+(Number.isInteger(Math.sqrt(c2))?'= ':'≈ ')+fmt(Math.sqrt(c2))
    $('#verdict').textContent=proof?'The four triangles keep their shape. Compare the uncovered area at 0% and 100%. It changes from one square to two, with the same total area.':t===90?'Right angle · The two smaller areas add up exactly to c².':t<90?'Acute angle · c² is smaller than a² + b².':'Obtuse angle · c² is greater than a² + b².'
  }
  function stop(){cancelAnimationFrame(frame);frame=0;play.textContent='Play proof'}
  function mode(next){
    stop();proof=next
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===Number(proof)))
    angle.parentElement.hidden=$('#right').hidden=proof
    move.parentElement.hidden=speed.parentElement.hidden=!proof
    svg.setAttribute('aria-label',proof?'Four matching triangles rearranged inside a square':'Squares on the three sides of the triangle')
    draw()
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>mode(Boolean(i)))
  panel.querySelectorAll('[data-sides]').forEach(btn=>btn.onclick=()=>{
    stop();[aInput.value,bInput.value]=btn.dataset.sides.split(',')
    angle.value=90;move.value=0;draw()
  })
  for(const el of [aInput,bInput,angle,move,speed])el.oninput=()=>{if(el!==speed)stop();draw()}
  $('#right').onclick=()=>{angle.value=90;draw()}
  $('#restore').onclick=()=>{aInput.value=3;bInput.value=4;angle.value=90;move.value=0;speed.value=1;mode(false)}
  play.onclick=()=>{
    if(frame){stop();return}
    mode(true)
    let progress=+move.value===100?0:+move.value,last=performance.now()
    play.textContent='Pause'
    function tick(now){
      if(panel.hidden||!svg.isConnected){stop();return}
      progress+=Math.min(100,now-last)*speed.value/40
      last=now
      move.value=Math.round(progress);draw()
      if(progress>=100)stop()
      else frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  addSimulationScreen($('.uc-split'),$('figure'))
  mode(false)
}
