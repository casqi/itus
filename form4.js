function addSimulationScreen(root,stage){
  const button=document.createElement('button')
  button.type='button'
  button.className='sim-expand'
  root.classList.add('sim-view')
  stage.classList.add('sim-stage')
  stage.append(button)
  function sync(){
    const active=document.fullscreenElement===root||root.classList.contains('sim-overlay')
    button.title=active?'Exit full screen':'Full screen'
    button.setAttribute('aria-label',button.title)
    const path=active?'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'
    button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
    if(active)root.scrollTop=0
  }
  button.onclick=async()=>{
    if(document.fullscreenElement===root){await document.exitFullscreen();return}
    if(!root.classList.contains('sim-overlay')&&root.requestFullscreen){
      try{await root.requestFullscreen();return}catch{}
    }
    root.classList.toggle('sim-overlay')
    sync()
  }
  root.addEventListener('fullscreenchange',sync)
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root.classList.contains('sim-overlay')){
      root.classList.remove('sim-overlay')
      sync()
    }
  })
  sync()
}

function mathMenu(panel,labs,unit,lesson) {
  const chapters=[
    ['Analytic Trigonometry',11,[0,1,2,3,4,5],[13,12,6,7,8,9]],
    ['Complex Numbers',55,[]],
    ['Probability',96,[]],
    ['Statistics',150,[]],
    ['Limits and Continuity',186,[]],
    ['Differentiation',211,[10]],
    ['Integration',258,[11]]
  ]
  const root='#grade-12/math'
  const header=(url,back,title)=>{
    setLabBack(url,back)
    return `<h1 tabindex="-1">${title}</h1>`
  }
  const chapterArt=['trigonometry','complex-plane','dice-probability','normal-distribution','limits','tangent','integral']
  const activityArt=['angle-difference','sine-sum','double-angle','half-angle','sine','cosine',
    'unit-circle','trig-graphs','angle-sum','waveforms','tangent','area','pythagorean','triangle-types']
  function card(code,title,detail,url,image){
    const body=`<img src="images/math-${image}.png" alt="" class="math-art"><small>${code}</small><strong>${title}</strong><span>${detail}</span>`
    return url ? `<a href="${url}">${body}<b aria-hidden="true">→</b></a>` : `<div>${body}<em>Coming Soon</em></div>`
  }
  if(!unit){
    panel.innerHTML=header('#grade-12','Grade 12','Math Lab')+
      `<div class="math-grid">${chapters.map(([title,page,items],i)=>
        card('Unit 0'+(i+1),title,'Page '+page,items.length?root+'/'+(i+1):null,chapterArt[i])).join('')}</div>`
    return
  }
  const [name,page,items,tools=[]]=chapters[unit-1]
  const base=root+'/'+unit
  // Preserve the original URLs for the four trigonometry tools.
  const all=items.concat([...tools].sort((a,b)=>a-b))
  const displayNumber=index=>items.length+tools.indexOf(index)+1
  const code=n=>n<=items.length?`Lesson ${unit}.${n}`:`Tool ${n-items.length}`
  if(lesson && lesson<=all.length){
    const index=all[lesson-1]
    return {index,heading:header(base,'lessons',labs[index][0])+
      `<p class="math-context">${name} · ${code(items.includes(index)?lesson:displayNumber(index))}${index>=12?" · Beginner":""}</p>`}
  }
  const cards=(list,offset)=>list.map((index,i)=>{
    const n=offset+i+1
    return card(code(n),labs[index][0],offset?'Open tool':'Open simulation',base+'/'+(all.indexOf(index)+1),activityArt[index])
  }).join('')
  panel.innerHTML=header(root,'Math chapters',`Chapter ${unit} · ${name}`)+
    `<p class="math-context">${unit===1?'Pages 11–54':'Page '+page} · ${items.length===1?'1 activity':items.length+' lessons'}</p>
    `+
    (tools.length?`<h2 class="math-extra">Tools</h2><div class="math-grid math-tools">${cards(tools,items.length)}</div><h2 class="math-extra">Lessons</h2>`:'')+
    `<div class="math-grid">${cards(items,0)}</div>`
}

function openLab(subject,unit,lesson) {
  const panel = document.querySelector('#experiment')
  const orange = '#ff6600', blue = '#92a4ff'
  const line = (x,y,u,v,c=blue) => `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="3"/>`
  const label = (x,y,s,c='white') => `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="16" font-weight="700">${s}</text>`
  const dot = (x,y) => `<circle cx="${x}" cy="${y}" r="6" fill="${orange}" stroke="white"/>`
  const curve = (x,y) => `<polyline fill="none" stroke="${blue}" stroke-width="3" points="${Array.from({length:201},(_,i)=>x(i/200)+','+y(i/200)).join(' ')}"/>`
  const axes = x => line(x,20,x,210,'#707099')+line(20,195,380,195,'#707099')
  const bases = ['A','T','G','C']
  const experiments = {
    math: [
      ['Tangent slope','Move along y = x². Find the point where the tangent has slope −4.',
        [['Position x',-3,3,0.5,1]], x => [
          axes(200)+curve(t=>40+320*t,t=>195-10*(8*t-4)**2)+
          line(40,195+10*(8*x+x*x),360,195-10*(8*x-x*x),orange)+dot(200+40*x,195-10*x*x)+label(200,238,'x = '+x),
          `Point (${x}, ${x*x}) · Slope ${2*x}`, 'The derivative of x² is 2x. Its sign tells you whether the curve rises or falls.',x===-2]],
      ['Area under a line','Shade exactly 16 square units under y = 2x, starting at zero.',
        [['Upper limit b',0,6,0.5,2]], b=>[
          axes(40)+`<polygon points="40,195 ${40+b*50},195 ${40+b*50},${195-27*b}" fill="${orange}" opacity=".65"/>`+
          line(40,195,340,33)+dot(40+b*50,195-27*b)+label(40+b*50,222,'b = '+b)+label(156,65,'y = 2x'),
          `Height ${2*b} · Area ${b*b}`, 'The integral from 0 to b equals the area of a triangle, ½ × b × 2b = b².',b===4]]
    ],
    physics: [
      ['Wave speed','Set a frequency of 3 Hz and find the wavelength that gives a speed of 12 m/s.',
        [['Frequency (Hz)',1,6,1,2],['Wavelength (m)',1,6,1,3]], (f,w)=>[
          line(20,125,380,125,'#707099')+curve(t=>20+360*t,t=>125-56*Math.sin(2*Math.PI*t*10/w))+
          line(20,48,20+36*w,48,orange)+dot(20,48)+dot(20+36*w,48)+label(20+18*w,30,w+' m')+label(200,222,'Distance 0–10 m'),
          `Wave speed ${f*w} m/s`, 'Speed = frequency × wavelength. This snapshot shows the distance covered by one cycle.',f*w===12&&f===3]],
      ['Mirror reflection','Make the angle between the incoming and reflected rays 120°.',
        [['Incidence (°)',0,80,5,30]], a=>{
          const x=165*Math.sin(a*Math.PI/180), y=201-165*Math.cos(a*Math.PI/180)
          return [line(20,202,380,202,'white')+line(200,30,200,201,'#707099')+
            line(200-x,y,200,201,orange)+line(200,201,200+x,y)+dot(200-x,y)+label(200,23,'Normal')+label(200,232,'Plane mirror'),
            `Reflection ${a}° · Between rays ${2*a}°`, 'The angles of incidence and reflection are equal. Both are measured from the normal.',a===60]
        }]
    ],
    chemistry: [
      ['Alkane chains','Build a straight-chain alkane with 12 hydrogen atoms.',
        [['Carbon atoms',1,6,1,3]], n=>{
          let svg=''
          for(let i=0;i<n;i++){
            const x=200+(i-(n-1)/2)*56
            svg+=label(x,130,'C','#ffa66a')+line(x,109,x,80)+line(x,140,x,169)+label(x,71,'H')+label(x,190,'H')
            if(i) svg+=line(x-43,124,x-13,124)
            else svg+=label(x-39,130,'H')+line(x-29,124,x-13,124)
            if(i===n-1) svg+=line(x+13,124,x+29,124)+label(x+39,130,'H')
          }
          return [svg,['Methane','Ethane','Propane','Butane','Pentane','Hexane'][n-1]+' · C'+(n===1?'':n)+'H'+(2*n+2),
            'Every carbon forms four single bonds. An open alkane chain follows CₙH₂ₙ₊₂.',n===5]
        }],
      ['Reaction rate','Start at 80 mmol/L. Leave 20 mmol/L after 6 minutes.',
        [['Initial concentration (mmol/L)',20,100,10,60],['Half-life (min)',1,6,1,2]], (c,h)=>{
          const amount=t=>c*2**(-t/h)
          return [axes(40)+curve(t=>40+320*t,t=>195-1.6*amount(12*t))+line(200,195,200,195-1.6*amount(6),orange)+dot(200,195-1.6*amount(6))+label(40,218,'0')+label(200,218,'6 min')+label(360,218,'12')+label(255,30,'Concentration (mmol/L)'),
            `After 6 min · ${amount(6).toFixed(2)} mmol/L`, 'In this first-order model, each half-life reduces the remaining concentration by half.',c===80&&h===3]
        }]
    ],
    biology: [
      ['Inheritance','Find a cross with a 25% chance of the recessive trait (aa).',
        [['Parent 1',['AA','Aa','aa']],['Parent 2',['AA','Aa','aa']]], (a,b)=>{
          let svg='', count=0
          for(let i=0;i<2;i++){
            svg+=label(165+i*86,41,a[i])+label(82,98+i*80,b[i])
            for(let j=0;j<2;j++){
              const pair=[a[j],b[i]].sort().join('')
              if(pair==='aa') count++
              svg+=`<rect x="${125+j*86}" y="${55+i*80}" width="80" height="74" rx="9" fill="${pair==='aa'?orange:'#4031c7'}"/>`+label(165+j*86,98+i*80,pair,pair==='aa'?'black':'white')
            }
          }
          return [svg,`Recessive ${25*count}% · Dominant ${100-25*count}%`, 'Each parent contributes one allele at random. Each square has a one-in-four chance under complete dominance.',count===1]
        }],
      ['DNA to RNA','Change the DNA template to produce the mRNA start codon AUG.',
        [['Base 1',bases],['Base 2',bases],['Base 3',bases]], (...dna)=>{
          const rna=dna.map(b=>({A:'U',T:'A',G:'C',C:'G'})[b]).join('')
          return [label(200,34,'DNA template')+label(200,225,'Messenger RNA')+label(60,90,'3′')+label(340,90,'5′')+label(60,170,'5′')+label(340,170,'3′')+
            dna.map((b,i)=>label(125+75*i,90,b,'#ffa66a')+line(125+75*i,101,125+75*i,144)+label(125+75*i,170,rna[i])).join(''),
            `mRNA 5′–${rna}–3′`, 'RNA is complementary to the DNA template. A pairs with U, T with A, G with C and C with G.',rna==='AUG']
        }]
    ]
  }
  if (!Object.hasOwn(experiments,subject)) return false
  const math=subject==='math'
  const labs=math ? [...trigonometry({line,label,dot,orange,blue}),...experiments.math,['Pythagorean Theorem'],['Types of Triangles']] : experiments[subject]
  const selection=math && mathMenu(panel,labs,unit,lesson)
  if(math && !selection) return true
  if(math && selection.index===13){
    triangleTypes(panel,selection.heading)
    return true
  }
  if(math && selection.index===12){
    pythagorean(panel,selection.heading)
    return true
  }
  if(math && selection.index===6){
    unitCircle(panel,selection.heading)
    return true
  }
  if(!math) setLabBack('#grade-12','Grade 12')
  const header=math ? selection.heading : `<h1 tabindex="-1">${subject[0].toUpperCase()+subject.slice(1)} Lab</h1>
    <div class="lab-switch">${labs.map(([name])=>`<button>${name}</button>`).join('')}</div>`
  panel.innerHTML=header+`
    <div class="lab-bench"><figure><svg viewBox="0 0 400 250" aria-hidden="true"></svg><figcaption aria-live="polite"></figcaption></figure>
    <div class="lab-controls"><h2>Try it yourself</h2><p></p><div class="lab-fields"></div>
    <button class="lab-check">Check result</button> <button class="lab-reset">Reset</button>
    <div role="status"></div></div></div><p class="lab-note"></p>`
  const get=s=>panel.querySelector(s)
  addSimulationScreen(get('.lab-bench'),get('figure'))
  const buttons=[...panel.querySelectorAll('.lab-switch button')]
  function start(index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
    const [,task,controls,model,setup]=labs[index]
    get('p').textContent=task
    const fields=get('.lab-fields')
    fields.innerHTML=controls.map(([title,min,max,step,value])=>`<label>${title} ${
      Array.isArray(min)?`<select>${min.map(v=>`<option>${v}</option>`).join('')}</select>`:
      `<output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}">`}</label>`).join('')
    setup?.(fields)
    function update(){
      const values=[...fields.querySelectorAll('input,select')].map(el=>{
        if(el.tagName==='SELECT') return el.value
        el.previousElementSibling.value=el.value
        return el.valueAsNumber
      })
      const [svg,result,explanation,pass]=model(...values)
      get('svg').innerHTML=svg
      get('figcaption').textContent=result
      get('.lab-note').textContent=explanation
      const status=get('[role=status]')
      status.textContent=''
      get('.lab-check').onclick=()=>status.textContent=pass?'Correct! Try another experiment.':'Try again. Compare your reading with the target.'
    }
    fields.oninput=update
    get('.lab-reset').onclick=()=>start(index)
    update()
  }
  buttons.forEach((b,i)=>b.onclick=()=>start(i))
  start(math ? selection.index : 0)
  return true
}
