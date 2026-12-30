const find = selector => document.querySelector(selector)
const photos = document.querySelectorAll('.slides img')
const cards = document.querySelectorAll('.grid button')
const modal = find('dialog')
const descriptions = [
  'Остеклённая галерея проходит вдоль всего корпуса. Над входом второй этаж выступает вперёд и образует навес, а оранжевая рама выделяет въезд в цех.',
  'Модуль фасада задан шириной погрузочного поста. Над каждой парой ворот расположен общий козырёк, под которым размещены светильники.',
  'Кирпичные корпуса образуют тихий внутренний двор. Окна высотой в этаж открывают вид из лабораторий на берёзовую рощу.'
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
