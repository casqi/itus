const mixed = [
  ["Mathematics", "What is the modulus of 3 − 4i?", ["1", "5", "7"], 1, "The modulus is √(3² + 4²) = √25 = 5."],
  ["Physics", "A coil turns 50 times each second in a two-pole AC generator. What is the output frequency?", ["50 Hz", "25 Hz", "100 Hz"], 0, "One full rotation in a two-pole generator produces one complete cycle, giving 50 cycles per second."],
  ["Chemistry", "Which change speeds up the reaction between marble and dilute acid without changing the mass of marble?", ["Cool the acid", "Dilute the acid", "Crush the marble"], 2, "Crushing the marble exposes more surface area to the acid, so collisions occur more often."],
  ["Biology", "Two parents have genotype Aa for one gene. What is the probability that a child inherits aa?", ["50%", "25%", "75%"], 1, "Each parent passes on a with probability ½. The probability of both passing on a is ½ × ½ = ¼."],
  ["Mathematics", "If f(x) = 2x² + 3x, what is f′(1)?", ["5", "4", "7"], 2, "Differentiate to get 4x + 3. Substituting 1 gives 7."],
  ["Physics", "A wave has a frequency of 50 Hz and a wavelength of 2 m. What is its speed?", ["100 m/s", "25 m/s", "52 m/s"], 0, "Speed equals frequency times wavelength, so 50 × 2 = 100 m/s."],
  ["Chemistry", "What happens when a catalyst is added to a reversible reaction at equilibrium?", ["Only the forward reaction speeds up", "Both reactions speed up equally", "The equilibrium shifts to the reactants"], 1, "A catalyst speeds up both directions without changing the equilibrium composition."],
  ["Biology", "Which part of the eye adjusts the size of the pupil?", ["Retina", "Lens", "Iris"], 2, "Muscles in the iris adjust the pupil diameter to regulate how much light enters the eye."]
]

const practice = document.querySelector('#practice')
const catalog = practice.querySelector('.catalog')
const filters = catalog.querySelectorAll('select')
const grid = catalog.querySelector('.test-covers')
const session = practice.querySelector('.session')
const stage = session.querySelector('.stage')
const advance = session.querySelector('.advance')
const clock = session.querySelector('time')
const tests = [...(window.quizBank || []).map(test => ({year:'2026', ...test})),
  {title:'Mixed practice', items:mixed, year:''}]
const previous = new Map()
let current, questions, step, score, answered, deadline, interval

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

function displayTests() {
  grid.replaceChildren()
  tests.forEach((test, i) => {
    if (filters[1].value && test.year !== filters[1].value) return
    if (filters[2].value && filters[2].value !== String(i)) return
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'cover'
    card.innerHTML = '<span class="paper"><small>Somalia · Form 4</small><b></b><span class="seal"></span><small></small></span><span class="caption"></span>'
    card.querySelector('b').textContent = test.title
    card.querySelector('.seal').textContent = test.items.length + ' Q'
    card.querySelector('small:last-child').textContent = test.items.length + ' minutes'
    card.querySelector('.caption').textContent = test.year ? 'Practice · ' + test.year : 'Try It Now'
    card.onclick = () => start(test)
    grid.append(card)
  })
}

for (const year of new Set(tests.map(t => t.year).filter(Boolean))) filters[1].add(new Option(year, year))
tests.forEach((t,i) => filters[2].add(new Option(t.title + ' (' + t.items.length + ')', String(i))))
filters[1].onchange = () => {
  if (filters[1].value && filters[2].value && tests[filters[2].value].year !== filters[1].value) filters[2].value = ''
  displayTests()
}
filters[2].onchange = () => {
  if (filters[2].value && !tests[filters[2].value].year) filters[1].value = ''
  displayTests()
}
displayTests()

function start(test) {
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
  questions = shuffled(test.items)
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
  stage.querySelector('strong').textContent = subject + ' · ' + (step + 1) + ' of ' + questions.length
  stage.querySelector('h3').textContent = prompt
  advance.hidden = true
  const choices = stage.querySelector('.answers')
  for (const index of shuffled(answers.map((_, i) => i))) {
    const option = document.createElement('button')
    option.type = 'button'
    option.textContent = answers[index]
    if (index === correct) option.dataset.solution = 'true'
    choices.append(option)
    option.onclick = () => {
      if (!tick() || answered > step) return
      answered++
      if (index === correct) score++
      for (const button of choices.children) button.disabled = true
      choices.querySelector('[data-solution]').classList.add('solution')
      stage.querySelector('p').textContent = (index === correct ? 'Correct. ' : 'Correct answer: ' + answers[correct] + '. ') + why
      advance.textContent = answered === questions.length ? 'See my score' : 'Next question'
      advance.hidden = false
      if (answered === questions.length) stopTimer()
      advance.focus({preventScroll:true})
    }
  }
  stage.querySelector('h3').focus({preventScroll:true})
}

function stopTimer() {
  clearInterval(interval)
  deadline = null
  clock.hidden = true
}

function finish(reason) {
  stopTimer()
  stage.innerHTML = '<h3 tabindex="-1"></h3><p></p>'
  stage.querySelector('h3').textContent = current.title + ' · Your score: ' + score + ' / ' + questions.length
  stage.querySelector('p').textContent = reason + ' ' + (answered - score) + ' incorrect · ' + (questions.length - answered) + ' unanswered'
  advance.textContent = 'Try again'
  advance.hidden = false
  session.querySelector('.exit').textContent = 'Choose another test'
  session.querySelector('.exit').onclick = returnToTests
  advance.onclick = () => start(current)
  stage.querySelector('h3').focus()
}

function returnToTests() {
  session.hidden = true
  catalog.hidden = false
  filters[2].focus({preventScroll:true})
  practice.scrollIntoView({block:'start'})
}
