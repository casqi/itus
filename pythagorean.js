function pythagorean(panel,heading){
  panel.innerHTML=heading+`<div class="uc pyth">
    <div class="lab-switch"><button aria-pressed="true">Triangle</button><button aria-pressed="false">Rearrangement proof</button></div>
    <div class="uc-box uc-split">
      <figure class="uc-screen"><svg id="proof" viewBox="0 0 480 370" role="img" aria-label="Squares on the three sides of the triangle"></svg>
      <figcaption></figcaption>
      <button id="squares" class="primary" aria-pressed="false" aria-controls="proof">Show squares</button></figure>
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
     <section><h3>When it doesn’t apply</h3><p>When angle C between a and b differs from 90°, a² + b² no longer equals c². Choose the cosine or sine rule according to the sides and angles you know.</p></section>
    </div>
    <h2 class="rules-heading">Sine and cosine rules</h2>
    <p>Try 120° and compare it with 90°. Both rules work for acute, right and obtuse triangles.</p>
    <div class="uc-box uc-split" id="rules-lab">
      <figure class="uc-screen" id="rule-figure">
        <svg id="rule-triangle" viewBox="0 0 480 370" role="img" aria-label="Triangle ABC with each side opposite its matching angle"></svg>
        <figcaption id="rule-values" aria-live="polite"></figcaption>
      </figure>
      <div class="uc-info">
        <div class="uc-options"><button id="cos-mode">Cosine rule</button><button id="sin-mode">Sine rule</button></div>
        <p id="rule-method"></p>
        <label>Side a <output></output><input type="range" min="1" max="16" value="3"></label>
        <label>Side b <output></output><input type="range" min="1" max="16" value="4"></label>
        <label>Side c <output></output><input type="range" min="1" max="24" value="10"></label>
        <label>Angle A <output></output><input type="range" min="5" max="140" value="30"></label>
        <label>Angle C <output></output><input type="range" min="35" max="145" value="120"></label>
        <div class="uc-options"><button data-degrees="60">60°</button><button data-degrees="90">90°</button><button data-degrees="120">120°</button></div>
        <div id="rule-formula"></div><p id="rule-why"></p>
        <div class="uc-options"><button id="compare">Use triangle above</button><button id="rules-reset">Reset</button></div>
      </div>
    </div></div>`
  const $=s=>panel.querySelector(s)
  const svg=$('#proof'),aInput=$('#side-a'),bInput=$('#side-b'),angle=$('#included'),move=$('#move'),speed=$('#proof-speed'),play=$('#run')
  const tabs=[...panel.querySelectorAll('.lab-switch button')]
  const colors=['#ff9148','#9eaaff','#51e0b9']
  const fmt=n=>String(+n.toFixed(3))
  const poly=(points,color,opacity=.32)=>`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`
  const label=(x,y,str,size=18)=>`<text x="${x}" y="${y}" fill="white" font-size="${size}" font-weight="800" dominant-baseline="middle" text-anchor="middle">${str}</text>`
  let proof=false,frame=0,showSquares=false
  function triangleView(a,b,C){
    const t=C*Math.PI/180
    const u=b*Math.cos(t),v=b*Math.sin(t)
    const left=Math.min(0,u),right=Math.max(a,u)
    const scale=Math.min(338/(right-left),220/v)
    const x=240-scale*(left+right)/2,y=185+scale*v/2
    const pts=[[x,y],[x+scale*a,y],[x+scale*u,y-scale*v]]
    const r=Math.min(25,scale*Math.min(a,b)*.26)
    const arc=C===90?`v-${r} h-${r}`:`A${r} ${r} 0 0 0 ${x+r*Math.cos(t)} ${y-r*Math.sin(t)}`
    let html=poly(pts,'#788bff',.18)+`<path d="M${x+r} ${y} ${arc}" stroke="white" fill="none" stroke-width="2"/>`
    pts.forEach(([px,py],i)=>{
      const [qx,qy]=pts[(i+1)%3],dx=qx-px,dy=qy-py,len=Math.hypot(dx,dy)
      html+=`<path d="M${px} ${py}L${qx} ${qy}" stroke="${colors[[0,2,1][i]]}" stroke-width="4" stroke-linecap="round"/>`
      html+=label((px+qx)/2-19*dy/len,(py+qy)/2+19*dx/len,'acb'[i],18)
    })
    return html+label(x-18,y+22,'C')+label(pts[1][0]+18,y+22,'B')+label(pts[2][0],pts[2][1]-24,'A')+label(240,345,`∠C = ${C}°`,21)
  }

function rulesLab(){
    const box=$('#rules-lab')
    const controls=[...box.querySelectorAll('input')]
    const [sideA,sideB,opposite,knownAngle,included]=controls
    let sine=false
    const radians=x=>x*Math.PI/180
    const sin=x=>Math.sin(radians(x))
    function render(){
      const C=+included.value
      knownAngle.max=180-C-5
      const A=+knownAngle.value,B=180-A-C
      const a=sine?opposite.value*sin(A)/sin(C):+sideA.value
      const b=sine?opposite.value*sin(B)/sin(C):+sideB.value
      const c=sine?+opposite.value:Math.sqrt(a*a+b*b-2*a*b*Math.cos(radians(C)))
      for(const el of controls)el.previousElementSibling.value=el.value+(el===included||el===knownAngle?'°':'')
      $('#rule-triangle').innerHTML=triangleView(a,b,C)
      $('#rule-values').textContent=`a ≈ ${fmt(a)} · b ≈ ${fmt(b)} · c ≈ ${fmt(c)}`
      $('#rule-method').textContent=sine?'Use a known side and its opposite angle, plus another angle, to find a missing side.':'Use two sides and the angle between them to find the opposite side.'
      $('#rule-formula').textContent=sine?`a = c sin A / sin C\n${c} × sin ${A}° / sin ${C}° ≈ ${fmt(a)}\nB = 180° − ${A}° − ${C}° = ${B}°`:
        `c² = a² + b² − 2ab cos C\n${a}² + ${b}² − 2 × ${a} × ${b} × cos ${C}° ≈ ${fmt(c*c)}\nc ≈ ${fmt(c)}`
      $('#rule-why').textContent=C===90?'At 90°, cos C is zero. The cosine rule reduces to a² + b² = c².':C>90?'Above 90°, cos C is negative. The square on c is larger than a² + b².':'Below 90°, cos C is positive. The square on c is smaller than a² + b².'
    }
    function select(next){
      sine=next
      $('#cos-mode').setAttribute('aria-pressed',!sine)
      $('#sin-mode').setAttribute('aria-pressed',sine)
      sideA.parentElement.hidden=sideB.parentElement.hidden=sine
      knownAngle.parentElement.hidden=opposite.parentElement.hidden=!sine
      render()
    }
    $('#sin-mode').onclick=()=>select(true)
    $('#cos-mode').onclick=()=>select(false)
    for(const el of controls)el.oninput=render
    box.querySelectorAll('[data-degrees]').forEach(button=>button.onclick=()=>{
      included.value=button.dataset.degrees
      render()
    })
    $('#compare').onclick=()=>{
      sideA.value=aInput.value
      sideB.value=bInput.value
      included.value=proof?90:angle.value
      select(false)
    }
    $('#rules-reset').onclick=()=>{
      knownAngle.max=140
      controls.forEach(el=>el.value=el.defaultValue)
      select(false)
    }
    addSimulationScreen(box,$('#rule-figure'))
    select(false)
  }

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
    svg.innerHTML=proof?slide(a,b,move.value/100):showSquares?squares(a,b,t):triangleView(a,b,t)
    $('#squares').hidden=proof
    $('#squares').textContent=showSquares?'Hide squares':'Show squares'
    $('#squares').setAttribute('aria-pressed',showSquares)
    if(!proof)svg.setAttribute('aria-label',showSquares?'Squares on each side of triangle ABC':'Triangle ABC')
    $('figcaption').textContent=!proof&&!showSquares?`a = ${a} · b = ${b} · c ${Number.isInteger(Math.sqrt(c2))?'=':'≈'} ${fmt(Math.sqrt(c2))}`:'a² + b² = '+a*a+' + '+b*b+' = '+(a*a+b*b)+'   ·   c² = '+fmt(c2)+'   ·   c '+(Number.isInteger(Math.sqrt(c2))?'= ':'≈ ')+fmt(Math.sqrt(c2))
    $('#verdict').textContent=proof?'The four triangles keep their shape. Compare the uncovered area at 0% and 100%. It changes from one square to two, with the same total area.':t===90?'Right angle · The two smaller areas add up exactly to c².':t<90?'Below 90°, c² is smaller than a² + b². Try the cosine rule below.':'Above 90°, c² is greater than a² + b². Use the cosine rule for these two sides and their included angle.'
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
  $('#squares').onclick=()=>{showSquares=!showSquares;draw()}
  $('#right').onclick=()=>{angle.value=90;draw()}
  $('#restore').onclick=()=>{showSquares=false;aInput.value=3;bInput.value=4;angle.value=90;move.value=0;speed.value=1;mode(false)}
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
  rulesLab()
}
