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
const stage = practice.querySelector('.stage')
const advance = practice.querySelector('button')
const picker = practice.querySelector('.test-picker')
const select = picker.querySelector('select')
const tests = window.quizBank || []
tests.forEach(({title, items}, index) => {
  select.add(new Option(title + ' (' + items.length + ')', String(index)))
})
picker.hidden = !tests.length
let questions = mixed
let step = -1
let score = 0

function showQuestion() {
  const [subject, prompt, answers, correct, why] = questions[step]
  stage.innerHTML = `<strong></strong>
    <h3 tabindex="-1"></h3><div class="answers"></div><p role="status"></p>`
  stage.querySelector('strong').textContent = subject + ' · ' + (step + 1) + ' of ' + questions.length
  stage.querySelector('h3').textContent = prompt
  advance.hidden = true
  const choices = stage.querySelector('.answers')
  answers.forEach((answer, index) => {
    const option = document.createElement('button')
    option.textContent = answer
    choices.append(option)
    option.onclick = () => {
      const success = correct === index
      if (success) score++
      for (const button of choices.children) button.disabled = true
      choices.children[correct].classList.add('solution')
      stage.querySelector('p').textContent = (success ? 'Correct. ' : 'Correct answer: ' + answers[correct] + '. ') + why
      advance.textContent = step === questions.length - 1 ? 'See my score' : 'Next question'
      advance.hidden = false
      advance.focus({preventScroll:true})
    }
  })
  stage.querySelector('h3').focus({preventScroll:true})
}

advance.onclick = () => {
  if (step === -1) {
    questions = select.value === '' ? mixed : tests[Number(select.value)].items
    picker.hidden = true
  }
  step++
  if (step < questions.length) return showQuestion()
  stage.innerHTML = `<h3 tabindex="-1">Your score: ${score} / ${questions.length}</h3><p>Review the topics you found difficult, then try again.</p>`
  stage.querySelector('h3').focus({preventScroll:true})
  picker.hidden = !tests.length
  advance.textContent = 'Try again'
  step = -1
  score = 0
}
