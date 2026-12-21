const grades = document.getElementById('grades')
const panels = [...document.querySelectorAll('.grade-panel')]
const homeTitle = document.title
let previousGrade

function showGrade() {
  const active = panels.find(panel => '#' + panel.id === location.hash)
  grades.hidden = Boolean(active)
  for (const panel of panels) {
    panel.hidden = panel !== active
    const frame = panel.querySelector('iframe')
    if (panel === active) frame.src = frame.dataset.src
    else frame.removeAttribute('src')
  }
  if (active) {
    previousGrade = grades.querySelector('[href="#' + active.id + '"]')
    const heading = active.querySelector('h1')
    document.title = heading.textContent + ' | Itus Itaabsii Virtual Lab'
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
