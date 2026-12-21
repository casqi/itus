const questions = [
  ['Mathematics', 'Solve 2ˣ = 32. What is x?', ['4','5','16'], 1, 'Multiplying five factors of 2 gives 32, so x = 5.'],
  ['Physics', 'A 12 V battery is connected across a 4 Ω resistor. What current flows through it?', ['3 A','8 A','48 A'], 0, 'By Ohm’s law, I = V / R = 12 / 4 = 3 A.'],
  ['Chemistry', 'Which change increases the rate of reaction between marble and dilute acid without changing the mass of marble?', ['Cool the acid','Dilute the acid','Crush the marble'], 2, 'Crushing the marble exposes more surface area to the acid, so collisions occur more often.'],
  ['Biology', 'Two parents have genotype Aa for one gene. What is the probability that a child inherits aa?', ['50%','25%','75%'], 1, 'Each parent passes on a with probability ½. The probability of both passing on a is ½ × ½ = ¼.'],
  ['Mathematics', 'A pole casts a 6 m shadow. The angle of elevation of the sun is 45°. How tall is the pole on level ground?', ['3 m','12 m','6 m'], 2, 'Height = 6 × tan(45°). Since tan(45°) = 1, the height is 6 m.'],
  ['Physics', 'A wave has a frequency of 50 Hz and a wavelength of 2 m. What is its speed?', ['100 m/s','25 m/s','52 m/s'], 0, 'Speed equals frequency times wavelength, so 50 × 2 = 100 m/s.'],
  ['Chemistry', 'A solution changes from pH 4 to pH 2. How does its hydrogen ion concentration change?', ['It doubles','It increases 100 times','It decreases 100 times'], 1, 'Each one-unit drop in pH increases the hydrogen ion concentration tenfold. Two units give 10 × 10 = 100.'],
  ['Biology', 'Which blood vessel carries oxygenated blood from the lungs to the heart?', ['Pulmonary artery','Vena cava','Pulmonary vein'], 2, 'Pulmonary veins return oxygenated blood to the left atrium. The pulmonary artery carries blood in the opposite direction.']
]

const practice = document.querySelector('#practice')
const stage = practice.querySelector('.stage')
const advance = practice.querySelector('button')
let step = -1
let score = 0

function showQuestion() {
  const [subject, prompt, answers, correct, why] = questions[step]
  stage.innerHTML = `<strong>${subject} · ${step + 1} of ${questions.length}</strong>
    <h3 tabindex="-1">${prompt}</h3><div class="answers"></div><p role="status"></p>`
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
  step++
  if (step < questions.length) return showQuestion()
  stage.innerHTML = `<h3 tabindex="-1">Your score: ${score} / ${questions.length}</h3><p>Review the topics you found difficult, then try again.</p>`
  stage.querySelector('h3').focus({preventScroll:true})
  advance.textContent = 'Try again'
  step = -1
  score = 0
}
