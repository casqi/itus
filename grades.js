const grades = document.getElementById('grades')
const panels = [...document.querySelectorAll('.grade-panel')]
const homeTitle = document.title
let previousGrade

function setLabBack(url,destination) {
  const arrow = document.getElementById('lab-back')
  arrow.href = url
  arrow.setAttribute('aria-label','Back to ' + destination)
}

function showGrade() {
  const route = location.hash.match(/^#grade-12\/([a-z]+)(?:\/([167])(?:\/(1[012]|[1-9]))?)?$/)
  const active = route && (route[1]==='math'||!route[2]) && openLab(route[1],Number(route[2]),Number(route[3]))
    ? document.getElementById('experiment')
    : panels.find(panel => panel.id.startsWith('grade-') && '#' + panel.id === location.hash)
  if (!active) setLabBack('index.html','home')
  else if (!route) setLabBack('#grades','all grades')
  grades.hidden = Boolean(active)
  for (const panel of panels) {
    panel.hidden = panel !== active
  }
  if (active) {
    previousGrade = grades.querySelector('[href="#' + (route ? 'grade-12' : active.id) + '"]')
    const heading = active.querySelector('h1')
    document.title = heading.textContent + ' | ITUS TAABSII Labs'
    window.scrollTo({top:0,behavior:'instant'})
    heading.focus({preventScroll:true})
  } else {
    document.title = homeTitle
    if (previousGrade) {
      previousGrade.focus({preventScroll:true})
      previousGrade.scrollIntoView({block:'center',behavior:'instant'})
    }
  }
}

window.addEventListener('hashchange', showGrade)
showGrade()
