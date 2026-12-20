const menu = document.querySelector('#menu')
const toggle = document.querySelector('#toggle')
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
  location.href = 'mailto:ceo@cemastea.ac.ke?subject=' + encodeURIComponent(data.subject) + '&body=' + encodeURIComponent(body)
}
