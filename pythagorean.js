function triangleToolkit(){
  const colors=['#ff9148','#9eaaff','#51e0b9']
  const fmt=n=>String(+n.toFixed(3))
  const poly=(points,color,opacity=.32)=>`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`
  const label=(x,y,str,size=18)=>`<text x="${x}" y="${y}" fill="white" font-size="${size}" font-weight="800" dominant-baseline="middle" text-anchor="middle">${str}</text>`
  function triangleEditor(canvas,controls,change,classify=false){
    const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
    const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
    const corner=(p,q,r)=>{
      const x=q[0]-p[0],y=q[1]-p[1],u=r[0]-p[0],v=r[1]-p[1]
      return Math.atan2(Math.abs(x*v-y*u),x*u+y*v)*180/Math.PI
    }
    function faces(points){
      return points.map(([x,y],i)=>{
        const [u,v]=points[(i+1)%3],dx=y-v,dy=u-x
        return [[x,y],[u,v],[u+dx,v+dy],[x+dx,y+dy]]
      })
    }
    let points,scale,drag,signature,angleLabels
    for(const input of controls)input.step='any'
    const position=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.getScreenCTM().inverse())
    function snapVertex(candidate,i){
      // Project the moving corner onto nearby right-angle or equal-length positions.
      const [x,y]=candidate[(i+1)%3],[u,v]=candidate[(i+2)%3]
      const length=Math.hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length
      const px=candidate[i][0]-x,py=candidate[i][1]-y
      const along=px*dx+py*dy,height=px*dy-py*dx
      const half=length/2,tolerance=Math.min(6,length*.045)
      const options=[[half,length*Math.sqrt(3)/2],[half,half],[0,length],[length,length]]
      const near=([a,b])=>Math.hypot(a-along,b-height)<tolerance
      let match=options.find(near)
      if(!match){
        const targets=[[0,height],[length,height],[half,height]]
        for(const [center,r] of [[0,length],[length,length],[half,half]]){
          const k=r/Math.hypot(along-center,height)
          targets.push([center+(along-center)*k,height*k])
        }
        match=targets.find(near)
      }
      if(match)candidate[i]=[x+match[0]*dx+match[1]*dy,y+match[0]*dy-match[1]*dx]
    }
    canvas.onpointerdown=e=>{
      const handle=e.target.closest('[data-corner]')
      if(!handle||drag||e.button!==0)return
      e.preventDefault()
      const i=+handle.dataset.corner,p=position(e)
      drag={id:e.pointerId,i,x:p.x-points[i][0],y:p.y-points[i][1]}
      canvas.setPointerCapture(e.pointerId)
      canvas.classList.add('moving')
    }
    canvas.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const p=position(e),candidate=points.slice()
      candidate[drag.i]=[clamp(p.x-drag.x,22,458),clamp(p.y-drag.y,22,348)]
      if(classify)snapVertex(candidate,drag.i)
      const [C,B,A]=candidate
      // Keep the labelled vertices in their original order and avoid a flat triangle.
      if((B[0]-C[0])*(A[1]-C[1])>=(B[1]-C[1])*(A[0]-C[0]))return
      const values={a:distance(C,B)/scale,b:distance(C,A)/scale,c:distance(B,A)/scale,
        A:corner(A,B,C),B:corner(B,A,C),C:corner(C,A,B)}
      const previous=points
      points=candidate
      if(!change(values))points=previous
    }
    canvas.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return
      drag=null
      canvas.classList.remove('moving')
      if(withSquares)fit(true)
      paint()
    }
    let withSquares=false
    function fit(onlyIfClipped=false){
      const all=withSquares?faces(points).flat():points
      const bounds=[0,1].map(i=>all.map(p=>p[i]))
      const spans=bounds.map(v=>Math.max(...v)-Math.min(...v))
      const centers=bounds.map(v=>(Math.max(...v)+Math.min(...v))/2)
      const k=withSquares?Math.min(420/spans[0],314/spans[1]):Math.min(300/spans[0],230/spans[1])
      if(onlyIfClipped&&all.every(([x,y])=>x>=5&&x<=475&&y>=5&&y<=365))return
      scale*=k
      points=points.map(([x,y])=>[240+k*(x-centers[0]),185+k*(y-centers[1])])
    }
    function paint(){
      const names='CBA',sides='acb',ink=[colors[0],colors[2],colors[1]]
      const lengths=points.map((p,i)=>distance(p,points[(i+1)%3]))
      const longest=Math.max(...lengths)
      const matches=(a,b)=>Math.abs(a-b)<1e-8*longest
      if(classify)lengths.forEach((len,i)=>ink[i]=matches(len,longest)?'#ff8b42':'#91caff')
      const blocked=points.map(([x,y])=>[x,y,17,17])
      let html='',tags='',handles=''
      // Search near the vertex or edge first, then move outward for narrow triangles.
      function tag(x,y,dir,txt,color,r){
        const w=txt.length*5.3+8,h=14
        for(let d=r;d<450;d+=13){
          for(const delta of [0,.55,-.55,1.1,-1.1,1.57,-1.57,2.2,-2.2,Math.PI]){
            const u=clamp(x+d*Math.cos(dir+delta),w+3,477-w)
            const v=clamp(y+d*Math.sin(dir+delta),h+3,367-h)
            if(blocked.some(([cx,cy,cw,ch])=>Math.abs(cx-u)<w+cw+2&&Math.abs(cy-v)<h+ch+2))continue
            blocked.push([u,v,w,h])
            if(Math.hypot(u-x,v-y)>49)tags+=`<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-dasharray="3 3"/>`
            tags+=`<g class="measure" data-measure="${txt[0]}"><rect x="${u-w}" y="${v-h}" width="${2*w}" height="28" rx="7" fill="#09061bf2"/><text x="${u}" y="${v+1}" fill="${color}" font-size="18" text-anchor="middle" dominant-baseline="middle" font-weight="800">${txt}</text></g>`
            return
          }
        }
      }
      if(withSquares)faces(points).forEach((face,i)=>{
        html+=poly(face,ink[i])
        const [x,y]=face[0],[u,v]=face[2]
        if(distance(face[0],face[1])>34){
          html+=label((x+u)/2,(y+v)/2,sides[i]+'²',17)
          blocked.push([(x+u)/2,(y+v)/2,12,10])
        }
      })
      html+=poly(points,'#788bff',.16)
      points.forEach(([x,y],i)=>{
        const q=points[(i+1)%3],p=points[(i+2)%3],origin=points[i]
        const angle=corner(origin,q,p)
        const start=Math.atan2(q[1]-y,q[0]-x),end=start-angle*Math.PI/180
        const radius=Math.min(24,distance(origin,q)/4,distance(origin,p)/4)
        const dx=radius*Math.cos(start),dy=radius*Math.sin(start)
        const ex=radius*Math.cos(end),ey=radius*Math.sin(end)
        const angleColor=classify?ink[(i+1)%3]:'white'
        if(classify){
          const len=lengths[i]
          const ticks=lengths.filter(n=>matches(n,len)).length
          if(ticks>1&&len>30){
            const midX=(x+q[0])/2,midY=(y+q[1])/2
            html+=`<g transform="translate(${midX} ${midY}) rotate(${start*180/Math.PI})" stroke="white" stroke-width="3"><path d="M-4 -7v14 M4 -7v14"/></g>`
          }
        }
        const arc=Math.abs(angle-90)<.0001?`l${dx} ${dy} l${ex} ${ey} l${-dx} ${-dy}`:
          `m${dx} ${dy} A${radius} ${radius} 0 0 0 ${x+ex} ${y+ey}`
        html+=`<path data-measure="${sides[i]}" d="M${x} ${y}L${q[0]} ${q[1]}" stroke="${ink[i]}" stroke-width="4"/><path data-measure="${names[i]}" d="M${x} ${y}${arc}" stroke="${angleColor}" fill="none" stroke-width="1.7"/>`
        tag(x,y,(start+end)/2+Math.PI,`${names[i]}=${angleLabels?.[names[i]] ?? +angle.toFixed(1)}°`,angleColor,46)
        handles+=`<g data-measure="${names[i]}" data-corner="${i}"><circle cx="${x}" cy="${y}" r="9" fill="${classify?angleColor:'#ff6600'}" stroke="white" stroke-width="3"/><circle cx="${x}" cy="${y}" r="21" fill="transparent"/></g>`
      })
      points.forEach(([x,y],i)=>{
        const [u,v]=points[(i+1)%3]
        tag((x+u)/2,(y+v)/2,Math.atan2(v-y,u-x)+Math.PI/2,`${sides[i]}=${fmt(distance(points[i],[u,v])/scale)}`,ink[i],22)
      })
      canvas.innerHTML=html+`<g pointer-events="none">${tags}</g>`+handles
      canvas.setAttribute('aria-label',Array.from(canvas.querySelectorAll('.measure')).map(el=>el.textContent).join(', '))
    }
    return (a,b,theta,squares=false,labels)=>{
      angleLabels=labels
      const key=[a,b,theta].join('/')
      if(!drag){
        if(key!==signature){
          const t=theta*Math.PI/180
          points=[[0,0],[a,0],[b*Math.cos(t),-b*Math.sin(t)]]
          scale=1
          withSquares=squares
          fit()
        }else if(squares!==withSquares){withSquares=squares;fit()}
      }
      signature=key
      paint()
    }
  }

  return {triangleEditor,fmt,poly,label}
}

function pythagorean(panel,heading){
  panel.innerHTML=heading+`<div class="uc pyth">
    <div class="lab-switch"><button aria-pressed="true">Triangle</button><button aria-pressed="false">Rearrangement proof</button></div>
    <div class="uc-box uc-split">
      <figure class="uc-screen"><svg id="proof" viewBox="0 0 480 370" role="img" aria-label="Squares on the three sides of the triangle"></svg>
      <figcaption class="pyth-live">
        <strong id="pyth-test"></strong>
        <span id="pyth-method"></span>
        <span id="pyth-work"></span>
        <strong id="pyth-result"></strong>
      </figcaption><small id="drag-hint" class="drag-hint">Drag any orange corner</small>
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
        <small class="drag-hint">Drag any orange corner</small><figcaption id="rule-values" aria-live="polite"></figcaption>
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
  const {triangleEditor,fmt,poly,label}=triangleToolkit()
  let proof=false,frame=0,showSquares=false
  const validSides=({a,b,C})=>a>=.999999&&a<=16.000001&&b>=.999999&&b<=16.000001&&C>=35&&C<=145
  const mainView=triangleEditor(svg,[aInput,bInput,angle],values=>{
    if(!validSides(values))return false
    aInput.value=fmt(values.a)
    bInput.value=fmt(values.b)
    angle.value=fmt(values.C)
    draw()
    return true
  })

  function rulesLab(){
    const box=$('#rules-lab')
    const controls=[...box.querySelectorAll('input')]
    const [sideA,sideB,opposite,knownAngle,included]=controls
    let sine=false
    const radians=x=>x*Math.PI/180
    const sin=x=>Math.sin(radians(x))
    const ruleView=triangleEditor($('#rule-triangle'),controls,values=>{
      if(sine){
        if(values.C<35||values.C>145||values.c<1||values.c>24||values.A<5||values.B<5)return false
        knownAngle.max=175-values.C
        knownAngle.value=fmt(values.A)
        opposite.value=fmt(values.c)
      }else{
        if(!validSides(values))return false
        sideA.value=fmt(values.a)
        sideB.value=fmt(values.b)
      }
      included.value=fmt(values.C)
      render()
      return true
    })
    function render(){
      const C=+included.value
      knownAngle.max=fmt(175-C)
      const A=+knownAngle.value,B=180-A-C
      const a=sine?opposite.value*sin(A)/sin(C):+sideA.value
      const b=sine?opposite.value*sin(B)/sin(C):+sideB.value
      const c=sine?+opposite.value:Math.sqrt(a*a+b*b-2*a*b*Math.cos(radians(C)))
      for(const el of controls)el.previousElementSibling.value=fmt(+el.value)+(el===included||el===knownAngle?'°':'')
      ruleView(a,b,C)
      if(sine){
        if(validSides({a,b,C})){
          sideA.value=fmt(a)
          sideB.value=fmt(b)
        }
      }else{
        const angleA=Math.atan2(a*sin(C),b-a*Math.cos(radians(C)))*180/Math.PI
        if(angleA>=5&&180-C-angleA>=5&&c>=1&&c<=24){
          knownAngle.value=fmt(angleA)
          opposite.value=fmt(c)
        }
      }
      $('#rule-values').textContent=`a ≈ ${fmt(a)} · b ≈ ${fmt(b)} · c ≈ ${fmt(c)}`
      $('#rule-method').textContent=sine?'Use a known side and its opposite angle, plus another angle, to find a missing side.':'Use two sides and the angle between them to find the opposite side.'
      $('#rule-formula').textContent=sine?`a = c sin A / sin C\n${c} × sin ${A}° / sin ${C}° ≈ ${fmt(a)}\nB = 180° − ${A}° − ${C}° = ${fmt(B)}°`:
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

  function slide(a,b,f){
    const s=332,A=a*s/(a+b),B=s-A
    const pieces=[[[0,0],[A,0],[0,B]],[[s,0],[s,A],[A,0]],[[s,s],[B,s],[s,A]],[[0,s],[0,B],[B,s]]]
    const delta=[[0,0],[0,B],[-B,-A],[A,0]]
    return '<g transform="translate(74 19)"><rect width="332" height="332" fill="#4031c7" stroke="white" stroke-width="2"/>'+
      pieces.map((p,i)=>poly(p.map(([x,y])=>[x+f*delta[i][0],y+f*delta[i][1]]),['#ff9148','#51e0b9','#ffb677','#84efcf'][i],.95)).join('')+
      (f===0?label(166,166,'c² ≈ '+fmt(a*a+b*b)):f===1?label(A/2,B+A/2,'a²',Math.min(22,A*.6))+label(A+B/2,B/2,'b²',Math.min(22,B*.6)):'')+'</g>'
  }
  function draw(){
    const a=+aInput.value,b=+bInput.value,t=proof?90:+angle.value,c2=t===90?a*a+b*b:a*a+b*b-2*a*b*Math.cos(t*Math.PI/180)
    for(const el of [aInput,bInput,angle,move,speed])el.previousElementSibling.value=fmt(+el.value)+(el===angle?'°':el===move?'%':el===speed?'×':'')
    if(proof)svg.innerHTML=slide(a,b,move.value/100)
    else mainView(a,b,t,showSquares)
    $('#squares').hidden=proof
    $('#squares').textContent=showSquares?'Hide squares':'Show squares'
    $('#squares').setAttribute('aria-pressed',showSquares)
    $('#drag-hint').hidden=proof
const sum=a*a+b*b,c=Math.sqrt(c2)
    const right=t===90
    const exact=Number.isInteger(a)&&Number.isInteger(b)
    const relation=right?'=':t<90?'<':'>'
    const numeric=right
      ? `c² = ${a}² + ${b}² ${exact?'=':'≈'} ${fmt(sum)}`
      : `c² = ${a}² + ${b}² − 2 × ${a} × ${b} × cos ${t}°`
    $('#pyth-test').textContent=`C = ${t}° · c² ${relation} a² + b²`
    $('#pyth-method').textContent=right?'Pythagorean theorem':'Cosine rule · c² = a² + b² − 2ab cos C'
    $('#pyth-work').textContent=numeric
    $('#pyth-result').textContent=right&&exact
      ? `c = √${fmt(sum)} ${Number.isInteger(c)?'=':'≈'} ${fmt(c)}`
      : `c² ≈ ${fmt(c2)} · c ≈ ${fmt(c)}`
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
