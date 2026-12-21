const themeButton = document.querySelector('#theme')
const violetSheet = document.querySelector('#violet')
function applyTheme(violet) {
  violetSheet.media = violet ? 'all' : 'not all'
  document.documentElement.classList.toggle('white', !violet)
  themeButton.setAttribute('aria-checked', String(violet))
  themeButton.title = violet ? 'Switch to original white' : 'Switch to violet'
}
let initialTheme = true
try { initialTheme = localStorage.getItem('lab-theme') !== 'white' } catch {}
applyTheme(initialTheme)
themeButton.onclick = () => {
  const violet = themeButton.getAttribute('aria-checked') !== 'true'
  applyTheme(violet)
  try { localStorage.setItem('lab-theme', violet ? 'violet' : 'white') } catch {}
}

const menu = document.querySelector('#menu')
const toggle = document.querySelector('#toggle')
const pageLink = menu.querySelector('[aria-current]')
function updateMenuLocation() {
  const section = [...menu.querySelectorAll('a')].find(link => link.hash && link.href === location.href)
  pageLink.removeAttribute('aria-current')
  menu.querySelector('[aria-current="location"]')?.removeAttribute('aria-current')
  if (section) section.setAttribute('aria-current', 'location')
  else pageLink.setAttribute('aria-current', 'page')
}
updateMenuLocation()
window.addEventListener('hashchange', updateMenuLocation)
menu.addEventListener('click', event => {
  if (event.target.closest('a') && menu.classList.contains('open')) toggle.click()
})
toggle.onclick = () => toggle.setAttribute('aria-expanded', menu.classList.toggle('open'))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) toggle.click()
})

const slides = [...document.querySelectorAll('.campus')]
if (slides.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    if (document.hidden || slides.some(slide => slide.matches(':focus-within, :has(a:hover)'))) return
    slides.forEach(slide => slide.hidden = !slide.hidden)
  }, 12000)
}

const search = document.querySelector('#search')
if (search) search.oninput = () => {
  const query = search.value.trim().toLowerCase()
  let count = 0
  document.querySelectorAll('[data-resource], details').forEach(row => {
    row.hidden = !row.textContent.toLowerCase().replace(/\s+/g, ' ').includes(query)
    if (!row.hidden) count++
  })
  document.querySelector('#matches').textContent = query ? count + ' found' : ''
}

const form = document.querySelector('form')
if (form) form.onsubmit = event => {
  event.preventDefault()
  const data = Object.fromEntries(new FormData(form))
  const body = [data.message, '', data.firstName + ' ' + data.lastName, data.institution, data.email].join('\n')
  location.href = 'mailto:?subject=' + encodeURIComponent(data.subject) + '&body=' + encodeURIComponent(body)
}

// Account navigation is available on the local student server.
if (['127.0.0.1','localhost'].includes(location.hostname) && location.port === '4178') {
  const account = document.querySelector('.partners a')
  account.textContent = 'Student account'
  account.href = 'student.html'
  const mobile = account.cloneNode(true)
  mobile.className = 'account-mobile'
  menu.append(mobile)
}
