function trigonometry({line,label,dot,orange,blue}) {
  const rad = degrees => degrees*Math.PI/180
  const sin = a => Math.sin(rad(a))
  const cos = a => Math.cos(rad(a))
  const fmt = x => Number.isFinite(x) ? String(+x.toFixed(3)) : 'undefined'
  const ratio = (a,b) => Math.abs(b)<1e-9 ? NaN : a/b
  const angle = ['Angle θ (°)',0,360,1,40]
  const grid = '#4c4879'
  const axes = (scale,limit) => {
    let svg=''
    for(let i=-limit;i<=limit;i++){
      const y=120-i*scale
      svg+=line(42,y,374,y,i?grid:blue)+label(23,y+5,i)
    }
    for(let i=0;i<=4;i++){
      const x=42+83*i
      svg+=line(x,23,x,217,grid)+label(x,239,i*90+'°')
    }
    return svg
  }
  function plot(fn,scale,color,thin=false){
    let path='', pen=false
    for(let a=0;a<=360;a++){
      const y=120-scale*fn(a)
      if(!Number.isFinite(y)||y<16||y>221){pen=false;continue}
      path+=(pen?'L':'M')+(42+a*332/360).toFixed(2)+' '+y.toFixed(2)
      pen=true
    }
    return `<path d="${path}" fill="none" stroke="${color}" stroke-width="${thin?2:3.5}" opacity="${thin ? .75 : 1}"/>`
  }
  const circle = a => {
    const x=125+90*cos(a), y=125-90*sin(a)
    return `<circle cx="125" cy="125" r="90" fill="#4031c730" stroke="${blue}" stroke-width="2"/>`+
      line(20,125,230,125,grid)+line(125,19,125,231,grid)+
      label(125,16,'90°')+label(125,246,'270°')+
      line(125,125,x,125)+line(x,125,x,y,orange)+line(125,125,x,y,'white')+
      (a?`<path d="M151 125 A26 26 0 ${a>180?1:0} 0 ${125+26*cos(Math.min(a,359.99))} ${125-26*sin(Math.min(a,359.99))}" fill="none" stroke="${orange}" stroke-width="3"/>`:'')+
      dot(x,y)
  }
  const first=['Angle A (°)',0,360,1,60]
  const second=['Angle B (°)',0,180,1,30]
  const sign=['Operation',['Sum','Difference']]
  const names=['Cosine sum and difference identities','Sine and tangent sum and difference identities','Double-angle identities','Half-angle identities','Trigonometric Equations I','Trigonometric Equations II']
  function compare(t,formula,l,r,pass,note){
    const result=v=>Number.isFinite(v)?fmt(v):'undefined'
    return [circle((t%360+360)%360)+label(311,48,fmt(t)+'°')+
      label(311,88,'Left side',blue)+label(311,115,result(l))+label(311,161,'Right side','#ffa66a')+label(311,188,result(r)),
      formula,Number.isFinite(r)&&Number.isFinite(l)?note:'One side is undefined here. Check for division by zero before using this identity.',pass]
  }
  const tan=t=>ratio(sin(t),cos(t))
  function combine(fn,op,a,b){
    const d=op==='Sum'?1:-1, t=a+d*b, s=d===1?'+':'−'
    const note='Compare both sides as A and B change. The circle marks the combined angle.'
    if(fn==='Cosine') return compare(t,`cos(A ${s} B) = cos A cos B ${d===1?'−':'+'} sin A sin B`,cos(t),cos(a)*cos(b)-d*sin(a)*sin(b),d===1&&t===90,note)
    if(fn==='Sine') return compare(t,`sin(A ${s} B) = sin A cos B ${s} cos A sin B`,sin(t),sin(a)*cos(b)+d*cos(a)*sin(b),false,note)
    return compare(t,`tan(A ${s} B) = (tan A ${s} tan B) / (1 ${d===1?'−':'+'} tan A tan B)`,tan(t),ratio(tan(a)+d*tan(b),1-d*tan(a)*tan(b)),d===-1&&t===45&&Number.isFinite(tan(a))&&Number.isFinite(tan(b)),note)
  }
  const target=['Target',-1,1,0.5,0]
  function equation(fn,a,v,quadratic){
    const base=fn==='Sine'?sin:cos
    const f=x=>quadratic?2*base(x)**2-1:base(x)
    const x=42+a*332/360,y=120-85*v
    const solutions=Array.from({length:360},(_,i)=>i).filter(t=>Math.abs(f(t)-v)<1e-8)
    const expr=(quadratic?'2 ':'')+fn.slice(0,3).toLowerCase()+(quadratic?'²θ − 1':' θ')
    return [axes(85,1)+plot(f,85,blue)+line(42,y,374,y,orange)+line(x,24,x,216,'#ffffff99')+dot(x,120-85*f(a)),
      `${expr} = ${v}  ·  At ${a}° the left side is ${fmt(f(a))}`,
      'Find intersections with the orange line for 0° ≤ θ < 360°. '+(quadratic?'Isolate the square, then consider both positive and negative roots. ':'Use symmetry to find another solution. ')+`This setting has ${solutions.length} solutions.`,
      quadratic?fn==='Cosine'&&v===0&&a===135:fn==='Sine'&&v===0.5&&a===150]
  }
  const functions=['Function',['Sine','Cosine']]
  const theta=['Angle θ (°)',0,359,1,40]
  const lessons = [
    [names[0],'Choose Sum and make A + B equal 90°. Watch what happens to the cosine.',[sign,first,['Angle B (°)',0,180,1,15]],(op,a,b)=>combine('Cosine',op,a,b)],
    [names[1],'Choose Tangent and Difference. Make A − B equal 45° with both tangents defined.',[['Function',['Sine','Tangent']],sign,first,second],combine],
    [names[2],'Choose Sine. Find the smallest positive A where sin(2A) = 1.',[['Function',['Sine','Cosine','Tangent']],first],(fn,a)=>{
      const [formula,l,r]=fn==='Sine'?['sin(2A) = 2 sin A cos A',sin(2*a),2*sin(a)*cos(a)]:fn==='Cosine'?['cos(2A) = cos²A − sin²A',cos(2*a),cos(a)**2-sin(a)**2]:['tan(2A) = 2 tan A / (1 − tan²A)',tan(2*a),ratio(2*tan(a),1-tan(a)**2)]
      return compare(2*a,formula,l,r,fn==='Sine'&&a===45,'Set B equal to A in a sum identity. The point now moves twice as far around the circle.')
    }],
    [names[3],'Choose Cosine and make cos(A/2) equal −0.5.',[functions,first],(fn,a)=>{
      const sine=fn==='Sine',sgn=!sine&&a>180?-1:1
      return compare(a/2,sine?'sin(A/2) = √((1 − cos A) / 2)':`cos(A/2) = ${sgn<0?'−':''}√((1 + cos A) / 2)`,sine?sin(a/2):cos(a/2),sgn*Math.sqrt((1+(sine?-1:1)*cos(a))/2),!sine&&a===240,'Choose the root sign from the quadrant of A/2. In this range sine is nonnegative and cosine becomes negative beyond 90°.')
    }],
    [names[4],'Set the sine target to 0.5. Find the solution in quadrant II.',[functions,target,theta],(fn,v,a)=>equation(fn,a,v,false)],
    [names[5],'Choose Cosine and target 0. Solve 2 cos²θ − 1 = 0 in quadrant II.',[functions,target,theta],(fn,v,a)=>equation(fn,a,v,true)]
  ]
  const identities=['Pythagorean','Angle sum','Angle difference','Double angle','Half angle']
  return [
    ...lessons,
    ['Unit circle','Drag the orange point or move the slider. Find the angle in quadrant II where sin θ = 0.5.',
      [angle],a=>{
        const s=sin(a),c=cos(a)
        const values=[s,c,ratio(s,c),ratio(1,s),ratio(1,c),ratio(c,s)]
        const names=['sin','cos','tan','csc','sec','cot']
        return [circle(a)+values.map((v,i)=>label(312,43+33*i,names[i]+'  '+fmt(v),[orange,blue][i])).join(''),
          `θ = ${a}° · (${fmt(c)}, ${fmt(s)})`,
          'The horizontal coordinate is cos θ and the vertical coordinate is sin θ. Tangent is their ratio, sin θ / cos θ. The three reciprocal functions are undefined when their denominators are zero.',a===150]
      }],
    ['Trig graphs','Choose cosine. Set the amplitude to 2 and find the first positive angle where the graph crosses zero.',
      [['Function',['Sine','Cosine','Tangent']],['Vertical scale',1,3,1,1],angle],(name,k,a)=>{
        const f=t=>k*(name==='Sine'?sin(t):name==='Cosine'?cos(t):ratio(sin(t),cos(t)))
        const y=120-30*f(a), x=42+a*332/360
        let svg=axes(30,3)
        if(name==='Tangent') svg+='<path d="M125 20V218 M291 20V218" stroke="white" stroke-dasharray="4 5"/>'
        svg+=plot(f,30,orange)+line(x,21,x,218,'#ffffff80')
        if(y>=16&&y<=221) svg+=dot(x,y)
        return [svg,`${k} × ${name.slice(0,3).toLowerCase()}(${a}°) = ${fmt(f(a))}`,
          name==='Tangent'?'Tangent repeats every 180°. Dashed lines mark angles where cosine is zero and tangent is undefined.':'Sine and cosine repeat every 360°. Scaling changes the peak height while the zeros stay in place.',
          name==='Cosine'&&k===2&&a===90]
      }],
    ['Identities','Choose Double angle. Find the smallest positive θ for which sin(2θ) equals 1.',
      [['Identity',identities],angle,['Second angle β (°)',0,180,1,30]],(name,a,b)=>{
        const [formula,left,right,t]=[
          ['sin²θ + cos²θ = 1',sin(a)**2+cos(a)**2,1,a],
          ['sin(θ + β) = sin θ cos β + cos θ sin β',sin(a+b),sin(a)*cos(b)+cos(a)*sin(b),a+b],
          ['sin(θ − β) = sin θ cos β − cos θ sin β',sin(a-b),sin(a)*cos(b)-cos(a)*sin(b),a-b],
          ['sin(2θ) = 2 sin θ cos θ',sin(2*a),2*sin(a)*cos(a),2*a],
          ['sin²(θ/2) = (1 − cos θ) / 2',sin(a/2)**2,(1-cos(a))/2,a/2]
        ][identities.indexOf(name)]
        const theta=(t%360+360)%360
        return [circle(theta)+label(312,50,`Angle ${fmt(t)}°`)+label(312,96,'Left side',blue)+label(312,121,fmt(left))+label(312,163,'Right side',orange)+label(312,188,fmt(right)),
          formula,'Compare both sides as you change θ. The circle shows the resulting angle. Values are rounded to three decimal places.',name==='Double angle'&&a===45]
      }, fields=>{
        const select=fields.querySelector('select')
        const toggle=()=>fields.lastElementChild.hidden=!select.value.startsWith('Angle')
        select.onchange=toggle
        toggle()
      }],
    ['Wave functions','Cancel the two waves completely. Match their frequencies, then adjust the phase offset.',
      [['Harmonic n',1,5,1,2],['Phase φ (°)',0,360,5,0]],(n,p)=>{
        const second=x=>sin(n*x+p), sum=x=>sin(x)+second(x)
        return [axes(45,2)+plot(sin,45,blue,true)+plot(second,45,'white',true)+plot(sum,45,orange),
          `sin x + sin(${n===1?'':n}x + ${p}°)`,
          'The blue wave is the fundamental. The white wave completes n cycles in 360°. Orange shows their sum. Equal waves half a cycle apart cancel everywhere.',n===1&&p===180]
      }]
  ]
}
