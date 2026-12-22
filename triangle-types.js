function triangleTypes(panel,heading){
  const {triangleEditor,fmt}=triangleToolkit()
  const examples=[
    ['Equilateral',5,5,60,'All three sides are equal.'],
    ['Isosceles',5,5,44,'Two sides are equal.'],
    ['Scalene',6,4,68,'All three sides are different.'],
    ['Acute',5,4,70,'Every angle is less than 90°.'],
    ['Right',3,4,90,'One angle is exactly 90°.'],
    ['Obtuse',3,4,110,'One angle is greater than 90°.']
  ]
  const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI
  const sin=x=>Math.sin(rad(x))
  const equal=(x,y)=>Math.abs(x-y)<1e-8*Math.max(x,y)
  function example([title,a,b,C,desc],i){
    const u=b*Math.cos(rad(C)),v=b*sin(C),lo=Math.min(0,u)
    const k=Math.min(80/(Math.max(a,u)-lo),49/v)
    const x=50-(Math.max(a,u)+lo)*k/2,y=57
    const points=[[x,y],[x+a*k,y],[x+u*k,y-v*k]]
    const ink=['#51e0b9','#91baff','#c89aff','#ffc760','#ff8686','#ffa66a'][i]
    let details=''
    points.forEach(([px,py],j)=>{
      const [qx,qy]=points[(j+1)%3],[rx,ry]=points[(j+2)%3]
      if(i<3){
        const n=i===0?1:i===1?(j===1?1:2):j+1
        details+=`<g transform="translate(${(px+qx)/2} ${(py+qy)/2}) rotate(${deg(Math.atan2(qy-py,qx-px))})">`
        for(let t=0;t<n;t++)details+=`<path d="M${(t-(n-1)/2)*3} -4v8"/>`
        details+='</g>'
      }else if(i===3||j===0){
        const start=Math.atan2(qy-py,qx-px),end=Math.atan2(ry-py,rx-px)
        details+=i===4?`<path d="M${px+8} ${py}v-8h-8"/>`:`<path d="M${px+9*Math.cos(start)} ${py+9*Math.sin(start)} A9 9 0 0 0 ${px+9*Math.cos(end)} ${py+9*Math.sin(end)}"/>`
      }
    })
    return `<button data-type="${i}" title="${desc}"><svg viewBox="0 0 100 65" aria-hidden="true" stroke="${ink}" stroke-width="2" fill="none"><polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${ink}" fill-opacity=".13"/>${details}</svg>${title}</button>`
  }
  panel.innerHTML=heading+`<div class="uc pyth types">
    <div class="uc-box uc-split">
      <figure class="uc-screen">
        <svg id="type-graph" viewBox="0 0 480 370" role="img"></svg>
        <div class="angle-total">A + B + C = 180°<strong></strong></div>
        <small class="drag-hint">Drag any corner · Orange marks the longest side and largest angle</small>
        <div class="type-stats"><div>Longest side<strong></strong></div><div>Largest angle<strong></strong></div><div>Area<strong></strong></div><div>Perimeter<strong></strong></div></div>
      </figure>
      <div class="uc-info">
        <h3>By sides</h3><div class="type-samples">${examples.map(example).slice(0,3).join('')}</div>
        <p id="side-explain"></p>
        <h3>By angles</h3><div class="type-samples">${examples.map(example).slice(3).join('')}</div>
        <p id="angle-explain"></p>
        <div class="type-adjust" role="group" aria-label="Adjust triangle">
          <h3>Adjust triangle</h3>
          <div class="type-sliders"></div>
        </div>
      </div>
      <div class="type-solver">
        <label>Solving mode<select>
          <option value="SSA">SSA · Side, side, angle</option>
          <option value="SSS">SSS · Three sides</option>
          <option value="SAS">SAS · Side, angle, side</option>
          <option value="ASA">ASA · Angle, side, angle</option>
        </select></label>
        <div class="type-inputs"></div>
        <button class="primary" id="solve">Solve</button><button id="other" hidden>Other solution</button><button id="type-reset">Reset</button>
        <div role="status"></div>
      </div>
    </div>
  </div>`
  const root=panel.querySelector('.types')
  const $=s=>root.querySelector(s)
  const modes={SSA:'abA',SSS:'abc',SAS:'aCb',ASA:'AcB'}
  const mode=$('select'),message=$('[role=status]')
  const fields=()=>[...root.querySelectorAll('.type-inputs input')]
  const stats=[...root.querySelectorAll('.type-stats strong')]
  let current,alternate=null
  const cards=[...root.querySelectorAll('[data-type]')]
  function markMeasurement(key){
    root.classList.toggle('adjusting',!!key)
    root.querySelectorAll('[data-measure]').forEach(el=>{
      el.classList.toggle('adjusted',el.dataset.measure===key)
    })
  }
  const sliders=[...'aAbBcC'].map(key=>{
    const angle=key===key.toUpperCase()
    const label=document.createElement('label')
    label.dataset.measure=key
    const name=(angle?'Angle ':'Side ')+key
    label.innerHTML='<span>'+name+'</span><output></output><input type="range" aria-label="'+name+'">'
    $('.type-sliders').append(label)
    const input=label.querySelector('input')
    input.oninput=()=>{
      const sides=[current.a,current.b,current.c]
      const i='abc'.indexOf(key.toLowerCase())
      const u=sides[(i+1)%3],v=sides[(i+2)%3]
      const n=input.valueAsNumber
      // A changed angle keeps its two adjacent sides fixed.
      sides[i]=angle?Math.hypot(u-v*Math.cos(rad(n)),v*sin(n)):n
      const [a,b,c]=sides
      const cosine=(a*a+b*b-c*c)/(2*a*b)
      if(cosine>-1&&cosine<1)display(a,b,deg(Math.acos(cosine)),false,key)
    }
    return {input,angle,key,output:label.querySelector('output')}
  })
  function syncSliders(sides,rounded){
    for(const {input,angle,key,output} of sliders){
      const i='abc'.indexOf(key.toLowerCase())
      const u=sides[(i+1)%3],v=sides[(i+2)%3]
      const lower=Math.abs(u-v),upper=u+v
      // Leave the endpoints open so no side can flatten the triangle.
      const step=10**(Math.floor(Math.log10(Math.min(u,v)))-2)
      input.min=angle?1:Math.min(sides[i],(Math.floor(lower/step)+1)*step)
      input.max=angle?179:Math.max(sides[i],(Math.ceil(upper/step)-1)*step)
      input.step=angle?0.1:'any'
      input.value=current[key]
      output.textContent=angle?rounded[i]+'°':String(+sides[i].toPrecision(4))
      input.setAttribute('aria-valuetext',output.textContent)
    }
  }
  function highlight(group,index){
    if(cards[index].getAttribute('aria-pressed')==='true')return
    $(group?'#angle-explain':'#side-explain').textContent=examples[index][4]
    for(let i=group*3;i<group*3+3;i++)cards[i].setAttribute('aria-pressed',i===index)
  }
  // Distribute rounding tenths so the vertex labels always add to 180 degrees.
  function displayAngles(angles){
    const raw=angles.map(n=>n*10)
    const ticks=raw.map(Math.floor)
    const remaining=1800-ticks.reduce((a,b)=>a+b,0)
    const order=[0,1,2].sort((i,j)=>(raw[j]-ticks[j])-(raw[i]-ticks[i]))
    for(const i of order.slice(0,remaining))ticks[i]++
    return ticks.map(n=>n/10)
  }
  const draw=triangleEditor($('#type-graph'),[],v=>{
    if(Math.min(v.A,v.B,v.C)<1)return false
    display(v.a,v.b,v.C)
    return true
  },true)
  function fill(){
    for(const input of fields())input.value=+current[input.name].toFixed(9)
  }
  function configure(){
    $('.type-inputs').innerHTML=[...modes[mode.value]].map(key=>
      `<label>${key===key.toUpperCase()?'Angle '+key+' (°)':'Side '+key}<input type="number" step="any" min="0" name="${key}"></label>`).join('')
    fill()
    alternate=null
    $('#other').hidden=true
    message.textContent=''
  }
  function display(a,b,C,keepInputs=false,changed=null){
    const c=Math.hypot(a-b*Math.cos(rad(C)),b*sin(C))
    const A=deg(Math.atan2(a*sin(C),b-a*Math.cos(rad(C)))),B=180-C-A
    current={a,b,c,A,B,C}
    const sides=[a,b,c],angles=[A,B,C],max=Math.max(...sides),largest=Math.max(...angles)
    const same=sides.filter(s=>equal(s,max)).length
    const bySide=same===3?0:equal(a,b)||equal(b,c)||equal(a,c)?1:2
    const byAngle=equal(largest,90)?4:largest>90?5:3
    $('#type-graph').ariaLabel=examples[byAngle][0]+' '+examples[bySide][0].toLowerCase()+' triangle'
    const rounded=displayAngles(angles)
    syncSliders(sides,rounded)
    draw(a,b,C,false,{A:rounded[0],B:rounded[1],C:rounded[2]})
    markMeasurement(changed)
    $('.angle-total strong').textContent=rounded.join('° + ')+'° = 180°'
    highlight(0,bySide)
    highlight(1,byAngle)
    const tied=keys=>[...keys].filter((key,i)=>equal(sides[i],max)).join('=')
    stats[0].textContent=tied('abc')+'='+fmt(max)
    stats[1].textContent=tied('ABC')+'='+Math.max(...rounded)+'°'
    stats[2].textContent=fmt(a*b*sin(C)/2)+' units²'
    stats[3].textContent=fmt(a+b+c)+' units'
    if(!keepInputs){
      fill()
      message.textContent=''
      alternate=null
      $('#other').hidden=true
    }
  }
  function solve(){
    const [x,y,z]=fields().map(el=>el.valueAsNumber)
    const solutions=[]
    function add(a,b,C){
      if(a>0&&b>0&&C>0&&C<180&&Number.isFinite(a+b+C))solutions.push([a,b,C])
    }
    if([x,y,z].every(n=>n>0&&Number.isFinite(n))){
      if(mode.value==='SSS'&&x+y>z&&x+z>y&&y+z>x)add(x,y,deg(Math.acos((x*x+y*y-z*z)/(2*x*y))))
      if(mode.value==='SAS')add(x,z,y)
      if(mode.value==='ASA'&&x+z<180)add(y*sin(x)/sin(x+z),y*sin(z)/sin(x+z),180-x-z)
      if(mode.value==='SSA'&&z<180){
        const ratio=y*sin(z)/x
        if(ratio<=1+1e-10){
          const B=deg(Math.asin(Math.min(1,ratio)))
          if(180-z-B>1e-8)add(x,y,180-z-B)
          if(B-z>1e-8&&!equal(B,90))add(x,y,B-z)
        }
      }
    }
    $('#other').hidden=solutions.length!==2
    if(!solutions.length){
      message.textContent='No triangle fits these measurements. The last valid triangle is still shown.'
      return
    }
    let index=0
    function show(){
      display(...solutions[index],true)
      message.textContent=solutions.length===2?'Two triangles fit. Showing '+(index+1)+' of 2.':'One triangle fits these measurements.'
    }
    alternate=()=>{index=1-index;show()}
    show()
  }
  root.querySelectorAll('[data-type]').forEach((btn,i)=>btn.onclick=()=>display(...examples[i].slice(1,4)))
  mode.onchange=configure
  $('.type-inputs').onkeydown=e=>{if(e.key==='Enter')solve()}
  $('.type-inputs').oninput=()=>{message.textContent='Select Solve to update the triangle.';$('#other').hidden=true}
  $('#solve').onclick=solve
  $('#other').onclick=()=>alternate?.()
  function reset(){
    mode.value='SSA'
    display(3,4,150-deg(Math.asin(2/3)))
    configure()
  }
  $('#type-reset').onclick=reset
  addSimulationScreen($('.uc-split'),$('figure'))
  reset()
  specialTriangles(panel)
}
