const find = selector => document.querySelector(selector)
const photos = document.querySelectorAll('.slides img')
const cards = document.querySelectorAll('.grid button')
const modal = find('dialog')
const descriptions = [
  'Круглый витраж освещает центральный пролёт цеха. Медные трубы огибают арочные окна и подчёркивают высоту главного зала.',
  'Под сводами терминала сходятся железнодорожные пути. Над платформами видна причальная башня для грузовых дирижаблей.',
  'За стеклянными галереями вдоль канала расположен главный зал обсерватории. Его медный купол возвышается над крышами лабораторий.'
]
let index = 0
function shift(step) {
  const previous = photos[index]
  index = (index + step + cards.length) % cards.length
  photos.forEach((photo,i) => photo.classList.toggle('active', i === index))
  find('#needle').style.transform = 'rotate(' + (index * 85 - 85) + 'deg)'
  if (!paused) {
    photos.forEach(photo => photo.getAnimations().forEach(a => a.cancel()))
    photos[index].animate([{clipPath:'inset(0 50%)'},{clipPath:'inset(0 0)'}],{duration:880,easing:'cubic-bezier(.72,0,.2,1)'})
    previous.animate([{opacity:1},{opacity:1}],880)
  }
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

const motion = find('#motion')
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
function updateMotion(){
  if (paused) photos.forEach(photo => photo.getAnimations().forEach(a => a.cancel()))
  document.body.classList.toggle('paused',paused)
  motion.textContent = paused ? '▷' : 'Ⅱ'
  motion.setAttribute('aria-label',paused ? 'Включить анимацию' : 'Остановить анимацию')
}
updateMotion()
motion.onclick = () => { paused = !paused; updateMotion() }

function gear(x,y,teeth,duration){
  const r = teeth * 1.65
  const points = []
  for(let i=0;i<teeth;i++){
    for(const [offset,height] of [[0,-2],[.14,2],[.55,2],[.69,-2]]){
      const angle = (i+offset)*Math.PI*2/teeth
      points.push([Math.cos(angle)*(r+height),Math.sin(angle)*(r+height)])
    }
  }
  const spokes = Array.from({length:6},(_,i)=>'<path d="M0 0V-'+(r-5)+'" stroke-width="3" stroke="#d19b54" transform="rotate('+60*i+')"/>').join('')
  find('#gears').insertAdjacentHTML('beforeend',`
    <g transform="translate(${x} ${y})"><g style="animation:spin ${Math.abs(duration)}s linear infinite ${duration<0?'reverse':'normal'}">
    <polygon points="${points.join(' ')}" fill="url(#metal)" stroke="#ffdf9a" stroke-width=".45"/>
    <circle r="${r-6}" fill="#0b2525" stroke="#60391f"/>
    ${spokes}<circle r="6" fill="url(#metal)"/><circle r="2" fill="#182427"/></g></g>`)
}
gear(38,39,20,28)
gear(88,26,12,-16.8)
gear(78,64,8,-11.2)
for(let i=-12;i<=12;i++){
  const major = i%4===0
  find('#dial').insertAdjacentHTML('beforeend',
    `<path d="M0 -39V-${major?30:35}" transform="rotate(${i*10})" stroke="#f4cb86" stroke-width="${major?2:1}"/>`)
}
for(let i=0;i<44;i++){
  const spark = document.createElement('span')
  spark.style.cssText = `left:${Math.random()*100}%;animation-duration:${6+Math.random()*11}s;animation-delay:-${Math.random()*17}s`
  find('.embers').append(spark)
}


