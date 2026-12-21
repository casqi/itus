import {matchingResults,topicStats,weakTopics,target} from './progress.js'
const $ = id => document.getElementById(id)
const form = document.querySelector('form')
let registering = false
try { document.body.classList.toggle('white',localStorage.getItem('lab-theme')==='white') } catch {}

async function api(path,body) {
  const response = await fetch('/api/'+path,body ? {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  } : {cache:'no-store'})
  const data = await response.json()
  if (!response.ok) throw Error(data.error)
  return data
}
function report(error) {
  $('notice').textContent = error.message
  $('notice').scrollIntoView()
}
$('switch').onclick = () => {
  registering = !registering
  $('auth').querySelector('h1').textContent = registering ? 'Create account' : 'Sign in'
  form.querySelector('button').textContent = registering ? 'Create account' : 'Sign in'
  form.elements.password.autocomplete = registering ? 'new-password' : 'current-password'
  $('switch').textContent = registering ? 'Already registered? Sign in' : 'Create a student account'
  $('hint').hidden = !registering
  $('notice').textContent = ''
}
form.onsubmit = async event => {
  event.preventDefault()
  const button = form.querySelector('button')
  button.disabled = true
  try {
    await api(registering?'register':'login',Object.fromEntries(new FormData(form)))
    form.reset()
    location.reload()
  } catch (error) {report(error)} finally {button.disabled=false}
}
$('logout').onclick = async () => {
  try { await api('logout',{}); location.reload() } catch(error){report(error)}
}
function node(parent,tag,text) {
  const element = document.createElement(tag)
  element.textContent = text
  parent.append(element)
  return element
}
function line(id,title,detail) {
  const row = node($(id),'div','')
  row.className = 'row'
  node(row,'b',title)
  node(row,'small',detail)
  return row
}
const percent = (a,b) => b ? Math.round(100*a/b)+'%' : 'â€”'
let lastDrafts = []
function dashboard({user,results,drafts=[]}) {
  lastDrafts = drafts
  $('paused').hidden = !drafts.length
  for (const draft of drafts) {
    const seconds = Math.ceil(draft.remaining/1000)
    const time = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    const row = line('paused-list',[draft.title,draft.year,draft.retry?'Retry':''].filter(Boolean).join(' '),
      draft.answered+'/'+draft.total+' answered · '+time+' left · '+new Date(draft.at).toLocaleString())
    const link = node(row,'a','Resume exam →')
    link.href = 'resources.html?resume='+encodeURIComponent(draft.attempt)+'#practice'
  }
  $('logout').hidden = $('dashboard').hidden = false
  $('name').textContent = 'Welcome, ' + user.username
  const subjects = [...new Set(['Mathematics','Chemistry','Biology','Physics','Mixed practice',...results.filter(r=>!r.revision).map(r=>r.title)])]
  subjects.forEach(title=>$('subject').add(new Option(title,title)))
  for (let y=2026;y>=2015;y--) $('year').add(new Option(String(y),String(y)))
  const panel = $('revision')
  const launch = $('practise')
  const next = $('next')
  const finish = $('finish')
  const back = $('back')
  let round, before, payload

  function showChanges(container, initial, final, names) {
    $(container).replaceChildren()
    for (const name of names) {
      const a=initial.get(name), b=final.get(name)
      if (!a || !b) continue
      const oldRate = a.correct/a.attempted
      const newRate = b.correct/b.attempted
      const delta = Math.round((newRate-oldRate)*1000)/10
      const change = (delta>0?'+':'')+delta+' pp'
      const progress = line(container,name,percent(a.correct,a.attempted)+' → '+percent(b.correct,b.attempted)+
        ' ('+change+') · '+b.correct+'/'+b.attempted+' correct overall')
      if (oldRate<target && newRate>=target) node(progress,'b','Reached 70%').className='milestone'
    }
  }

  function ask() {
    const i = payload.answers.length
    const item = round[i]
    const [,prompt,choices,correct,why] = item.question
    $('position').textContent = 'Question '+(i+1)+' of '+round.length+' · '+item.name
    $('prompt').textContent = prompt
    $('answers').replaceChildren()
    $('feedback').textContent=''
    next.hidden = true
    finish.hidden = i===0
    const indices = choices.map((_,k)=>k)
    while(indices.length) {
      const index = indices.splice(Math.floor(Math.random()*indices.length),1)[0]
      const button = node($('answers'),'button',choices[index])
      button.onclick=()=>{
        if (payload.answers.length!==i) return
        payload.answers.push([item.title,item.year,item.id,index])
        for (const option of $('answers').children) option.disabled=true
        button.className='chosen'
        $('feedback').textContent=(index===correct?'Correct. ':'Correct answer: '+choices[correct]+'. ')+why
        finish.hidden = payload.answers.length===round.length
        next.textContent=finish.hidden?'Save and see improvement':'Next question'
        next.hidden=false
        next.focus({preventScroll:true})
      }
    }
    $('prompt').focus({preventScroll:true})
  }

  async function saveRound() {
    next.disabled=finish.disabled=back.disabled=true
    try {
      const result = await api('revision-score',payload)
      results.unshift(result)
      render()
      const after=topicStats(matchingResults(results,payload.subject,payload.year))
      $('revision-status').textContent='Saved to your account'
      $('position').textContent='Practice complete'
      $('prompt').textContent='Your score: '+result.score+' / '+result.total
      $('feedback').textContent='Your overall accuracy before and after this round. Changes are shown in percentage points (pp).'
      $('answers').replaceChildren()
      showChanges('changes',before,after,new Set(result.topics.map(t=>t.name)))
      next.hidden=finish.hidden=true
      back.textContent='Back to dashboard'
      payload=null
      $('prompt').focus({preventScroll:true})
    } catch(error) {
      $('revision-status').textContent='Not saved. '+error.message
      finish.hidden=true
      next.hidden=false
      next.textContent='Retry saving'
      next.onclick=saveRound
    } finally {
      next.disabled=finish.disabled=back.disabled=false
    }
  }

  launch.onclick=async()=>{
    launch.disabled=true
    $('notice').textContent=''
    const subject=$('subject').value, year=$('year').value
    $('subject').disabled=$('year').disabled=true
    try {
      const data=await api('revision',{subject,year,student:user.id})
      if(!data.questions.length) return location.reload()
      before=topicStats(matchingResults(results,subject,year))
      round=data.questions
      payload={subject,year,student:user.id,answers:[],attempt:crypto.randomUUID()}
      $('changes').replaceChildren()
      $('revision-status').textContent=''
      back.textContent='Cancel'
      next.onclick=()=>payload.answers.length===round.length?saveRound():ask()
      finish.onclick=saveRound
      $('dashboard').hidden=true
      panel.hidden=false
      ask()
      panel.scrollIntoView({block:'start'})
    } catch(error) {report(error)}
    finally {
      $('subject').disabled=false
      $('year').disabled=subject==='Mixed practice'
      launch.disabled=false
    }
  }
  back.onclick=()=>{
    if(payload?.answers.length && !confirm('Discard this round without saving?'))return
    panel.hidden=true
    $('dashboard').hidden=false
    $('revision-heading').focus()
  }

  function render() {
    for(const id of ['progress','topics','attempts','stats']) $(id).replaceChildren()
    const subject = $('subject').value
    $('year').disabled = subject === 'Mixed practice'
    if ($('year').disabled) $('year').value = ''
    const year = $('year').value
    const matching = matchingResults(results,subject,year)
    const grouped = new Map(), topics = topicStats(matching)
    let total=0, correct=0
    for (const r of matching) {
      const title = (r.title+' '+r.year).trim()
      if(!r.retry){
        const group = grouped.get(title)||[]
        group.push(r)
        grouped.set(title,group)
        correct+=r.score
        total+=r.total
      }
      const date = new Date(r.at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
      line('attempts',title+' Â· '+r.score+'/'+r.total,date+' Â· '+(r.revision?'Weak topics':r.retry?'Wrong-answer retry':'Full test')+' Â· '+(r.total-r.attempted)+' unanswered')
    }
    for(const [title,rows] of grouped){
      const last=rows[0], first=rows[rows.length-1]
      const best=rows.reduce((a,b)=>a.score/a.total>b.score/b.total?a:b)
      const change=Math.round(100*(last.score/last.total-first.score/first.total))
      const trend=rows.length>1?' Â· '+(change>0?'+':'')+change+' percentage points since first test':''
      const row=line('progress',title,'Latest '+last.score+'/'+last.total+' Â· Best '+best.score+'/'+best.total+trend)
      const bar=node(row,'progress','')
      bar.max=last.total
      bar.value=last.score
      bar.setAttribute('aria-label',title+' latest score')
      const link=node(row,'a','Practise again â†’')
      link.href='resources.html?subject='+encodeURIComponent(last.title)+'&year='+last.year+'#practice'
    }
    const weak=weakTopics(topics)
    launch.hidden=!weak.length
    const recent=matching.findIndex(r=>r.revision)
    $('recent').hidden=recent<0
    if(recent>=0) {
      const earlier=topicStats(matching.slice(recent+1))
      const later=topicStats(matching.slice(recent))
      showChanges('recent-changes',earlier,later,new Set(matching[recent].topics.map(t=>t.name)))
    }
    for(const t of weak)line('topics',t.name,t.correct+' of '+t.attempted+' correct Â· '+percent(t.correct,t.attempted))
    for(const [label,value] of [['Attempts',matching.length],['Full-test score',percent(correct,total)],['To revise',weak.length]]) {
      const block=node($('stats'),'div','')
      node(block,'b',value)
      node(block,'span',label)
    }
    if(!matching.length)line('attempts','No scores yet','Take a test or change the filters to see your results.')
    if(!grouped.size)line('progress','No full tests yet','Your progress will appear after your first test.')
    if(!weak.length)line('topics',topics.size?'All attempted topics are at 70% or above.':'No topic results yet.','')
  }
  $('subject').onchange=$('year').onchange=render
  render()
}
window.addEventListener('focus',async ()=>{
  if ($('dashboard').hidden && $('revision').hidden) return
  try {
    const state = await api('me')
    if (!state.user || $('name').textContent !== 'Welcome, ' + state.user.username || JSON.stringify(state.drafts)!==JSON.stringify(lastDrafts)) location.reload()
  } catch {}
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
api('me').then(data=>{
  $('notice').textContent=''
  if(data.user)dashboard(data)
  else $('auth').hidden=false
}).catch(()=>report(Error('Start the student server and open http://127.0.0.1:4178/student.html to sign in.')))
