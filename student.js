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
function dashboard({user,results}) {
  $('logout').hidden = $('dashboard').hidden = false
  $('name').textContent = 'Welcome, ' + user.username
  const subjects = [...new Set(['Mathematics','Chemistry','Biology','Physics','Mixed practice',...results.map(r=>r.title)])]
  subjects.forEach(title=>$('subject').add(new Option(title,title)))
  for (let y=2026;y>=2015;y--) $('year').add(new Option(String(y),String(y)))
  function render() {
    for(const id of ['progress','topics','attempts','stats']) $(id).replaceChildren()
    const subject = $('subject').value
    $('year').disabled = subject === 'Mixed practice'
    if ($('year').disabled) $('year').value = ''
    const year = $('year').value
    const matching = results.filter(r=>(!subject||r.title===subject)&&(!year||r.year===year))
    const grouped = new Map(), topics = new Map()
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
      for(const t of r.topics){
        const row=topics.get(t.name)||{name:t.name,correct:0,attempted:0}
        row.correct+=t.correct
        row.attempted+=t.attempted
        topics.set(t.name,row)
      }
      const date = new Date(r.at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
      line('attempts',title+' Â· '+r.score+'/'+r.total,date+' Â· '+(r.retry?'Wrong-answer retry':'Full test')+' Â· '+(r.total-r.attempted)+' unanswered')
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
    const weak=[...topics.values()].filter(t=>t.correct/t.attempted<0.7)
      .sort((a,b)=>a.correct/a.attempted-b.correct/b.attempted||b.attempted-a.attempted)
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
  if ($('dashboard').hidden) return
  try {
    const state = await api('me')
    if (!state.user || $('name').textContent !== 'Welcome, ' + state.user.username) location.reload()
  } catch {}
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
api('me').then(data=>{
  $('notice').textContent=''
  if(data.user)dashboard(data)
  else $('auth').hidden=false
}).catch(()=>report(Error('Start the student server and open http://127.0.0.1:4178/student.html to sign in.')))
