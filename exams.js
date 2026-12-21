const practice = document.querySelector('#practice')
const catalog = practice.querySelector('.catalog')
const subjects = catalog.querySelector('.subjects')
const years = catalog.querySelector('.years')
const preview = catalog.querySelector('.preview')
const launch = catalog.querySelector('.launch')
const session = practice.querySelector('.session')
const stage = session.querySelector('.stage')
const advance = session.querySelector('.advance')
const clock = session.querySelector('time')
const tests = [...(window.practiceYears || []), ...(window.quizBank || []).map(test => ({year:'2026', ...test}))]
const quick = {title:'Mixed practice', items:mixed, year:''}
const icons = {
  Mathematics:'M4 5h6M7 2v6M15 5h6M4 15l6 6m0-6-6 6M15 16h6m-6 4h6',
  Physics:'M21 12c0 6-18 6-18 0s18-6 18 0M12 3c6 0 6 18 0 18s-6-18 0-18M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  Chemistry:'M8 3h8M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  Biology:'M4 3c0 9 16 9 16 18M20 3C20 12 4 12 4 21M6 5h12M8 9h8M8 15h8M6 19h12'
}
let selected = tests.find(t => t.title === 'Mathematics' && t.year === '2025') || tests[0]
const previous = new Map()
let current, questions, step, score, answered, deadline, interval

function icon(title) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', icons[title] || 'M4 4h16v16H4zM8 9h8M8 14h6')
  svg.append(path)
  return svg
}

function choice(container, label, action) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = label
  button.onclick = action
  container.append(button)
  return button
}

let responses = []
let retryOnly = false
let saveMessage = ''

const accountLink = document.querySelector('#student-link')
const params = new URLSearchParams(location.search)
selected = tests.find(t=>t.title===params.get('subject') && t.year===params.get('year')) || selected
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
  if (!responses.length) {
    saveMessage = 'No answers submitted. No score saved.'
    return
  }
  if (owner) {
    saveMessage = 'Saving score…'
    pending = {student:owner,attempt:crypto.randomUUID(),title:current.title,year:current.year,
      total:questions.length,retry:retryOnly,answers:responses.map((answer,i)=>[current.items.indexOf(questions[i]),answer])}
    saving = syncResult(pending)
    return
  }
  const list = records(current)
  list.unshift({score, total:questions.length, at:Date.now(), retry:retryOnly, attempted:responses.length})
  try {
    localStorage.setItem(scoreKey(current), JSON.stringify(list))
    saveMessage = 'Saved in this browser.'
  } catch {
    saveMessage = 'Browser storage unavailable. This result could not be saved.'
  }
}

function renderHistory() {
  const list = records(selected)
  const full = list.filter(r => !r.retry)
  const outlet = preview.querySelector('.saved')
  outlet.replaceChildren()
  if (full.length) {
    const best = full.reduce((a,b) => a.score/a.total >= b.score/b.total ? a : b)
    outlet.textContent = 'Last ' + full[0].score + '/' + full[0].total + ' · Best ' + best.score + '/' + best.total
  }
  const history = catalog.querySelector('.history')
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
  check.setAttribute('aria-label', 'Review answer to question ' + number)
  label.append(check, 'Review answer')
  const content = document.createElement('div')
  content.className = 'answer-detail'
  content.id = 'answer-detail-' + number
  check.setAttribute('aria-controls', content.id)
  const lines = ['Your answer: ' + answers[selectedIndex]]
  if (selectedIndex !== correct) lines.push('Correct answer: ' + answers[correct])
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
  stopTimer()
  saveResult()
  accountLink.hidden = false
  const mistakes = questions.filter((q,i) => i < responses.length && responses[i] !== q[3])
  const title = current.title + (current.year ? ' ' + current.year : '')
  stage.innerHTML = '<h3 tabindex="-1"></h3><div class="breakdown"></div><p class="save-note"></p><div class="result-actions"></div><h4>Answer review</h4><ol class="review-list"></ol>'
  stage.querySelector('h3').textContent = title + (retryOnly ? ' · Wrong answers' : '') + ' · Your score: ' + score + ' / ' + questions.length
  for (const [count, name] of [[score,'Correct'],[mistakes.length,'Wrong'],[questions.length-responses.length,'Unanswered']]) {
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
    const attempted = i < responses.length
    state.textContent = 'Question ' + (i+1) + ' · ' + (!attempted ? 'Unanswered' : responses[i] === q[3] ? 'Correct' : 'Wrong')
    prompt.textContent = q[1]
    row.append(state, prompt)
    if (attempted) addReview(row, q, responses[i], i+1, true)
    list.append(row)
  })
  advance.hidden = true
  session.querySelector('.session-tools .exit').textContent = 'Choose another test'
  session.querySelector('.session-tools .exit').onclick = returnToTests
  stage.querySelector('h3').focus({preventScroll:true})
  practice.scrollIntoView({block:'start'})
}


function renderSelection() {
  renderHistory()
  for (const button of subjects.children) {
    button.setAttribute('aria-pressed', String(button.textContent === selected.title))
  }
  for (const button of years.children) {
    const available = tests.some(t => t.title === selected.title && t.year === button.textContent)
    button.disabled = !available
    button.setAttribute('aria-pressed', String(button.textContent === selected.year))
  }
  preview.querySelector('.preview-mark').replaceChildren(icon(selected.title))
  preview.querySelector('h3').textContent = selected.title
  preview.querySelector('.edition').textContent = 'Form 4 · ' + selected.year + ' practice'
  preview.querySelector('.length').textContent = selected.items.length + ' questions · ' + selected.items.length + ' minutes'
  launch.setAttribute('aria-label', 'Start ' + selected.title + ' ' + selected.year + ' practice')
}

for (const title of new Set(tests.map(t => t.title))) {
  const button = choice(subjects, title, () => {
    const matching = tests.filter(t => t.title === title)
    selected = matching.find(t => t.year === selected.year) || matching[matching.length - 1]
    renderSelection()
  })
  button.prepend(icon(title))
}
for (const year of [...new Set(tests.map(t => t.year))].sort()) {
  choice(years, year, () => {
    selected = tests.find(t => t.title === selected.title && t.year === year)
    renderSelection()
  })
}
launch.onclick = async () => { await ready; if (session.hidden) start(selected) }
catalog.querySelector('.quick').onclick = async () => { await ready; if (session.hidden) start(quick) }
if (params.get('subject') === quick.title) {
  const button = catalog.querySelector('.quick')
  button.focus()
  button.classList.add('recommended')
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
  responses = []
  retryOnly = subset !== null
  saveMessage = ''
  session.querySelector('.exit').onclick = () => {
    if (answered === questions.length || confirm('End this test and see your score?')) finish('Test ended.')
  }
  advance.onclick = () => {
    if (answered === questions.length) return finish('Test complete.')
    if (!tick()) return
    step++
    showQuestion()
  }
  current = test
  questions = shuffled(subset || test.items)
  if (questions.length > 1 && previous.get(test) === questions[0]) questions.push(questions.shift())
  previous.set(test, questions[0])
  step = score = answered = 0
  catalog.hidden = true
  session.hidden = false
  clock.hidden = false
  session.querySelector('.exit').textContent = 'End test'
  deadline = Date.now() + questions.length * 60000
  interval = setInterval(tick, 250)
  tick()
  showQuestion()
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

function showQuestion() {
  const [subject, prompt, answers, correct, why] = questions[step]
  stage.innerHTML = '<strong></strong><h3 tabindex="-1"></h3><div class="answers"></div><p role="status"></p>'
  stage.querySelector('strong').textContent = subject + (current.year ? ' ' + current.year : '') + ' · ' + (step + 1) + ' of ' + questions.length
  stage.querySelector('h3').textContent = prompt
  advance.hidden = true
  const choices = stage.querySelector('.answers')
  for (const index of shuffled(answers.map((_, i) => i))) {
    const option = document.createElement('button')
    option.type = 'button'
    option.textContent = answers[index]
    choices.append(option)
    option.onclick = () => {
      if (!tick() || answered > step) return
      responses.push(index)
      answered++
      if (index === correct) score++
      for (const button of choices.children) button.disabled = true
      option.classList.add('picked')
      stage.querySelector('p').textContent = index === correct ? 'Correct.' : 'Incorrect.'
      const check = addReview(stage, questions[step], index, step + 1, false)
      advance.textContent = answered === questions.length ? 'See my score' : 'Next question'
      advance.hidden = false
      if (answered === questions.length) {
        stopTimer()
        saveResult()
      }
      check.focus({preventScroll:true})
    }
  }
  stage.querySelector('h3').focus({preventScroll:true})
}

function stopTimer() {
  clearInterval(interval)
  deadline = null
  clock.hidden = true
}

function returnToTests() {
  if (!canLeave()) return
  ready = refreshProfile()
  renderHistory()
  session.hidden = true
  catalog.hidden = false
  const returnButton = (current === quick ? catalog.querySelector('.quick') : launch)
  returnButton.focus({preventScroll:true})
  practice.scrollIntoView({block:'start'})
}
