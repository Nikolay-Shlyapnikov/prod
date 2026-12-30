const find = selector => document.querySelector(selector)
const photos = document.querySelectorAll('.slides img')
const cards = document.querySelectorAll('.grid button')
const modal = find('dialog')
const descriptions = [
  'Ленинградская область. Центр объединяет работу по выведению новых сортов растений и производству семян.',
  'Гвоздевка, Воронежская область. Агропромышленный комплекс для выращивания и переработки грибов.',
  'Посёлок имени Свердлова, Ленинградская область. Комплекс площадью 7 853 м² для обработки металла и сборки металлоконструкций. Для «ЭнтехМаш» бюро подготовило проектную и рабочую документацию.'
]
let index = 0
function shift(step) {
  index = (index + step + cards.length) % cards.length
  photos.forEach((photo,i) => photo.classList.toggle('active', i === index))
  find('#current').textContent = String(index + 1).padStart(2,'0')
  find('.track').style.setProperty('--progress', (index + 1) * 100 / cards.length + '%')
  find('#name').textContent = cards[index].textContent
}
function showProject(i) {
  find('dialog img').src = photos[i].src
  find('dialog img').alt = cards[i].querySelector('img').alt
  find('dialog h3').textContent = cards[i].textContent
  find('dialog p').textContent = descriptions[i]
  modal.showModal()
  modal.scrollTop = 0
}
cards.forEach((card,i) => card.onclick = () => showProject(i))
find('#name').onclick = () => showProject(index)
find('#prev').onclick = () => shift(-1)
find('#next').onclick = () => shift(1)
find('dialog button').onclick = () => modal.close()
modal.onclick = event => {
  if (event.target === modal && !modal.matches(':hover')) modal.close()
}
document.addEventListener('keydown', event => {
  if (modal.open || find('#home').getBoundingClientRect().bottom < 100) return
  if (event.key === 'ArrowLeft') shift(-1)
  if (event.key === 'ArrowRight') shift(1)
})
let start
find('#home').ontouchstart = e => { start = e.touches[0] }
find('#home').ontouchend = e => {
  const end = e.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) shift(dx < 0 ? 1 : -1)
}

const fields = find('.fields')
for(let i=0;i<16;i++){
  const y=188-i*10
  fields.insertAdjacentHTML('beforeend',
    `<path d="M0 200 C260 ${200-i*3} 270 ${y-40} 460 ${y} S640 ${y-70} 700 0"/>`)
}
const motion = find('#motion')
function setPaused(paused){
  document.body.classList.toggle('paused',paused)
  motion.textContent = paused ? '▷' : 'Ⅱ'
  motion.setAttribute('aria-label',paused ? 'Включить анимацию' : 'Остановить анимацию')
}
setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches)
motion.onclick = () => setPaused(!document.body.classList.contains('paused'))
