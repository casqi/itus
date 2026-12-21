const practice = document.querySelector('#practice')
const catalog = practice.querySelector('.catalog')
const subjects = catalog.querySelector('.subjects')
const years = catalog.querySelector('.years')
const session = practice.querySelector('.session')
const stage = session.querySelector('.stage')
const advance = session.querySelector('.advance')
const clock = session.querySelector('time')
const paperBack = session.querySelector('.paper-back')
paperBack.onclick = () => {
  if (answered && answered < questions.length) {
    if (!tick() || !confirm('Leave this test and discard your answers? Choose End test instead to save a partial score.') || !tick()) return
  }
  returnToTests()
}
const tests = [...(window.practiceYears || []), ...(window.quizBank || []).map(test => ({year:'2026', ...test}))]
const quick = {title:'Mixed practice', items:mixed, year:''}
const covers = {
  Mathematics:'mathematics', Chemistry:'chemistry', Biology:'biology', Physics:'physics'
}
const previous = new Map()
let current, questions, score, answered, deadline, interval

function showCovers(card,test) {
  const art = card.querySelector('.cover-art')
  const combined = test === quick
  card.classList.toggle('combined',combined)
  for (const name of combined ? Object.keys(covers) : [test.title]) {
    if (!covers[name]) continue
    const image = document.createElement('img')
    image.src = 'images/form4-' + covers[name] + '.png'
    image.alt = name + ' Form 4 student book'
    image.width = 465
    image.height = 659
    art.append(image)
  }
}

function choice(container, label, action) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = label
  button.onclick = action
  container.append(button)
  return button
}

let responses = new Map()
let retryOnly = false
let saveMessage = ''

const accountLink = document.querySelector('#student-link')
const params = new URLSearchParams(location.search)
let profile = {user:null,results:[]}
let owner = null
let saving = null
let pending = null

async function refreshProfile() {
  if (!/^https?:$/.test(location.protocol)) return
  try {
    const response = await fetch('/api/me',{cache:'no-store'})
    if (!response.ok) return
    const data = await response.json()
    if (!('user' in data)) return
    profile = data
    accountLink.textContent = data.user ? 'Dashboard · '+data.user.username+' →' : 'Student sign in →'
    renderHistory()
  } catch {}
}

async function syncResult(payload) {
  const message = stage.querySelector('.save-note')
  if(message) message.textContent = 'Saving score…'
  try {
    const response = await fetch('/api/results',{method:'POST',keepalive:true,
      headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
    const record = await response.json()
    if (!response.ok) throw Error(record.error)
    if (pending !== payload) return
    profile.results.unshift(record)
    pending = null
    saveMessage = 'Saved to your account.'
  } catch {
    if (pending !== payload) return
    saveMessage = 'Score not saved. Check your connection and sign in to the same account before retrying.'
  } finally {
    const note = stage.querySelector('.save-note')
    if (note && (pending===payload || !pending)) note.textContent = note.dataset.reason+' '+saveMessage
    if (pending===payload || !pending) {
      saving = null
      offerSave()
    }
  }
}

function offerSave() {
  const actions = stage.querySelector('.result-actions')
  if (!actions || !pending || saving || actions.querySelector('.resave')) return
  const button = choice(actions,'Retry saving',()=>{
    button.remove()
    saving = syncResult(pending)
  })
  button.className = 'resave'
}
function canLeave() {
  if (!pending) return true
  if (!confirm('Your score has not been saved yet. Leave this result anyway?')) return false
  pending = saving = null
  return true
}
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})
let ready = refreshProfile()
window.addEventListener('focus',()=>{if(session.hidden) ready = refreshProfile()})


function scoreKey(test) {
  return 'itus:practice:v1:' + JSON.stringify([test.title, test.year])
}

function records(test) {
  if (profile.user) return profile.results.filter(r => r.title===test.title && r.year===test.year)
  try {
    const list = JSON.parse(localStorage.getItem(scoreKey(test)) || '[]')
    return Array.isArray(list) ? list.filter(r => r && Number.isInteger(r.score) &&
      Number.isInteger(r.total) && r.total > 0 && Number.isFinite(r.at)) : []
  } catch {
    return []
  }
}

function saveResult() {
  if (saveMessage) return
  if (!responses.size) {
    saveMessage = 'No answers submitted. No score saved.'
    return
  }
  if (owner) {
    saveMessage = 'Saving score…'
    pending = {student:owner,attempt:crypto.randomUUID(),title:current.title,year:current.year,
      total:questions.length,retry:retryOnly,answers:Array.from(responses, ([i,answer])=>[current.items.indexOf(questions[i]),answer])}
    saving = syncResult(pending)
    return
  }
  const list = records(current)
  list.unshift({score, total:questions.length, at:Date.now(), retry:retryOnly, attempted:responses.size})
  try {
    localStorage.setItem(scoreKey(current), JSON.stringify(list))
    saveMessage = 'Saved in this browser.'
  } catch {
    saveMessage = 'Browser storage unavailable. This result could not be saved.'
  }
}

function updateHistory(selected,preview) {
  const list = records(selected)
  const full = list.filter(r => !r.retry)
  const outlet = preview.querySelector('.saved')
  outlet.replaceChildren()
  if (full.length) {
    const best = full.reduce((a,b) => a.score/a.total >= b.score/b.total ? a : b)
    outlet.textContent = 'Last ' + full[0].score + '/' + full[0].total + ' · Best ' + best.score + '/' + best.total
  }
  const history = preview.querySelector('.history')
  history.hidden = !list.length
  history.open = false
  history.querySelector('summary').textContent = selected.title + ' ' + selected.year + ' · Score history (' + list.length + ')'
  const rows = history.querySelector('ol')
  rows.replaceChildren()
  for (const r of list) {
    const row = document.createElement('li')
    const when = new Date(r.at).toLocaleString(undefined, {dateStyle:'medium',timeStyle:'short'})
    row.textContent = when + ' · ' + (r.retry ? 'Wrong answers' : 'Full test') +
      ' · ' + r.score + '/' + r.total + (r.attempted < r.total ? ' · ' + (r.total-r.attempted) + ' unanswered' : '')
    rows.append(row)
  }
}

function addReview(parent, question, selectedIndex, number, expanded) {
  const [, , answers, correct, why] = question
  const label = document.createElement('label')
  label.className = 'check-review'
  const check = document.createElement('input')
  check.type = 'checkbox'
  check.checked = expanded
  check.setAttribute('aria-label', (expanded ? 'Review answer to question ' : 'Check answer to question ') + number)
  label.append(check, expanded ? 'Review answer' : 'Check answer')
  const content = document.createElement('div')
  content.className = 'answer-detail'
  content.id = 'answer-detail-' + number
  check.setAttribute('aria-controls', content.id)
  const lines = ['Your answer: ' + answers[selectedIndex]]
  if (selectedIndex !== correct) lines.push('Correct answer: ' + answers[correct])
  lines.unshift(selectedIndex === correct ? 'Correct.' : 'Incorrect.')
  lines.push(why)
  for (const text of lines) {
    const line = document.createElement('p')
    line.textContent = text
    content.append(line)
  }
  content.hidden = !expanded
  check.onchange = () => { content.hidden = !check.checked }
  parent.append(label, content)
  return check
}

function finish(reason) {
  paperBack.hidden = true
  stopTimer()
  session.querySelector('.answered').hidden = true
  saveResult()
  accountLink.hidden = false
  const mistakes = questions.filter((q,i) => responses.has(i) && responses.get(i) !== q[3])
  const title = current.title + (current.year ? ' ' + current.year : '')
  stage.innerHTML = '<h3 tabindex="-1"></h3><div class="breakdown"></div><p class="save-note"></p><div class="result-actions"></div><h4>Answer review</h4><ol class="review-list"></ol>'
  stage.querySelector('h3').textContent = title + (retryOnly ? ' · Wrong answers' : '') + ' · Your score: ' + score + ' / ' + questions.length
  for (const [count, name] of [[score,'Correct'],[mistakes.length,'Wrong'],[questions.length-responses.size,'Unanswered']]) {
    const cell = document.createElement('div')
    const value = document.createElement('b')
    value.textContent = count
    cell.append(value, name)
    stage.querySelector('.breakdown').append(cell)
  }
  stage.querySelector('.save-note').dataset.reason = reason
  offerSave()
  stage.querySelector('.save-note').textContent = reason + ' ' + saveMessage
  const actions = stage.querySelector('.result-actions')
  if (mistakes.length) choice(actions, 'Retry wrong answers (' + mistakes.length + ')', () => start(current, mistakes))
  choice(actions, 'Retry full test', () => start(current)).className = 'exit'
  const list = stage.querySelector('.review-list')
  questions.forEach((q, i) => {
    const row = document.createElement('li')
    const state = document.createElement('strong')
    const prompt = document.createElement('p')
    const attempted = responses.has(i)
    state.textContent = 'Question ' + (i+1) + ' · ' + (!attempted ? 'Unanswered' : responses.get(i) === q[3] ? 'Correct' : 'Wrong')
    prompt.textContent = q[1]
    row.append(state, prompt)
    if (attempted) addReview(row, q, responses.get(i), i+1, true)
    list.append(row)
  })
  advance.hidden = true
  session.querySelector('.session-tools .exit').textContent = 'Choose another test'
  session.querySelector('.session-tools .exit').onclick = returnToTests
  stage.querySelector('h3').focus({preventScroll:true})
  practice.scrollIntoView({block:'start'})
}


const cards = new Map()
const template = catalog.querySelector('template')
const grid = catalog.querySelector('.test-builder')
const titles = [...new Set(tests.map(test => test.title))]
for (const title of [...titles,quick.title]) subjects.add(new Option(title,title))
for (const year of [...new Set(tests.map(test => test.year))].sort().reverse()) {
  years.add(new Option(year,year))
}
if ([...subjects.options].some(o=>o.value===params.get('subject'))) subjects.value=params.get('subject')
years.value = tests.find(test=>test.year===params.get('year'))?.year || '2025'
subjects.onchange = years.onchange = renderSelection

function renderHistory() {
  for (const [test, card] of cards) updateHistory(test,card)
}

function renderSelection() {
  years.disabled = subjects.value === quick.title
  cards.clear()
  grid.replaceChildren()
  for (const test of [...tests,quick]) {
    if (subjects.value && test.title !== subjects.value) continue
    if (test !== quick && years.value && years.value !== test.year) continue
    const card = template.content.firstElementChild.cloneNode(true)
    showCovers(card,test)
    card.querySelector('.edition').textContent = test.year ? 'Form 4 · ' + test.year + ' practice' : 'Form 4 · All subjects'
    card.querySelector('h3').textContent = test.title
    card.querySelector('.length').textContent = test.items.length + ' questions · ' + test.items.length + ' minutes'
    const button = card.querySelector('.launch')
    button.setAttribute('aria-label','Start ' + test.title + ' ' + test.year + ' practice')
    button.onclick = async () => {
      await ready
      if (session.hidden) start(test)
    }
    cards.set(test,card)
    grid.append(card)
  }
  renderHistory()
}
renderSelection()


function shuffled(items) {
  const order = items.slice()
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = order[i]
    order[i] = order[j]
    order[j] = temp
  }
  return order
}

function start(test, subset = null) {
  if (!canLeave()) return
  owner = profile.user?.id
  accountLink.hidden = true
  responses = new Map()
  retryOnly = subset !== null
  saveMessage = ''
  session.querySelector('.exit').onclick = () => {
    if (answered === questions.length) return finish('Test complete.')
    if (tick() && confirm('Submit with ' + (questions.length-answered) + ' unanswered?') && tick()) finish('Test submitted.')
  }
  advance.onclick = session.querySelector('.exit').onclick
  current = test
  questions = shuffled(subset || test.items)
  if (questions.length > 1 && previous.get(test) === questions[0]) questions.push(questions.shift())
  previous.set(test, questions[0])
  score = answered = 0
  catalog.hidden = true
  session.hidden = false
  paperBack.hidden = false
  clock.hidden = false
  session.querySelector('.exit').textContent = 'End test'
  deadline = Date.now() + questions.length * 60000
  interval = setInterval(tick, 250)
  tick()
  showPaper()
  practice.scrollIntoView({block:'start'})
}

function tick() {
  if (!deadline) return false
  const seconds = Math.ceil((deadline - Date.now()) / 1000)
  if (seconds <= 0) {
    finish('Time is up.')
    return false
  }
  const value = String(Math.floor(seconds / 60)).padStart(2,'0') + ':' + String(seconds % 60).padStart(2,'0')
  if (clock.textContent !== value) clock.textContent = value
  return true
}
document.addEventListener('visibilitychange', tick)

function showPaper() {
  stage.innerHTML = '<h3 tabindex="-1"></h3><p>Answer in any order. Your first choice is final. Tick Check answer to see the explanation.</p><ol class="exam-list"></ol>'
  stage.querySelector('h3').textContent = [current.title,current.year,retryOnly ? 'Wrong answers' : 'Practice'].filter(Boolean).join(' · ')
  const list = stage.querySelector('.exam-list')
  const count = session.querySelector('.answered')
  count.hidden = false
  count.textContent = '0 / ' + questions.length + ' answered'
  advance.hidden = false
  advance.textContent = 'Submit test'
  questions.forEach((question,i) => {
    const [subject,prompt,answers,correct] = question
    const row = document.createElement('li')
    row.innerHTML = '<fieldset><legend></legend><div class="options"></div></fieldset>'
    row.querySelector('legend').textContent = (i+1) + '. ' + (current === quick ? subject + ' · ' : '') + prompt
    const options = row.querySelector('.options')
    shuffled(answers.map((_,index)=>index)).forEach((index,j)=>{
      const button = choice(options,answers[index],()=>{
        if (!tick() || responses.has(i)) return
        responses.set(i,index)
        answered++
        if (index===correct) score++
        for (const item of options.children) item.disabled = true
        button.classList.add('chosen')
        button.setAttribute('aria-pressed','true')
        count.textContent = answered + ' / ' + questions.length + ' answered'
        const check = addReview(row,question,index,i+1,false)
        check.focus({preventScroll:true})
        if (answered === questions.length) {
          stopTimer()
          advance.textContent = 'See my score'
          session.querySelector('.session-tools .exit').textContent = 'See my score'
          saveResult()
        }
      })
      const letter = document.createElement('span')
      letter.textContent = 'ABCDEF'[j]
      button.prepend(letter)
    })
    list.append(row)
  })
  stage.querySelector('h3').focus({preventScroll:true})
}


function stopTimer() {
  clearInterval(interval)
  deadline = null
  clock.hidden = true
}

function returnToTests() {
  if (!canLeave()) return
  stopTimer()
  accountLink.hidden = false
  ready = refreshProfile()
  renderHistory()
  session.hidden = true
  catalog.hidden = false
  const returnButton = cards.get(current)?.querySelector('.launch') || subjects
  returnButton.focus({preventScroll:true})
  returnButton.scrollIntoView({block:'center'})
}
