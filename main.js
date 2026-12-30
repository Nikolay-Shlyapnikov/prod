const find = selector => document.querySelector(selector)
const photos = document.querySelectorAll('.slides img')
const cards = document.querySelectorAll('.grid button')
const modal = find('dialog')
const descriptions = [
  'Московская область. Вместимость хранилища составляет 9 600 тонн. Бюро подготовило проектную и рабочую документацию и сопровождало экспертизу.',
  'Ленинградская область. Для центра площадью 4 800 м² бюро разработало проектную и рабочую документацию и сопровождало экспертизу.',
  'Санкт-Петербург. Бюро разработало проектную документацию для хранилища овощей с холодильным оборудованием. Площадь здания составляет 6 200 м².'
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

const motion = find('#motion')
function setPaused(paused){
  document.body.classList.toggle('paused',paused)
  motion.textContent = paused ? '▷' : 'Ⅱ'
  motion.setAttribute('aria-label',paused ? 'Включить анимацию' : 'Остановить анимацию')
}
setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches)
motion.onclick = () => setPaused(!document.body.classList.contains('paused'))

// Two identical botanical layers. A fading brush reveals the green layer.
const garden = find('#garden')
const [relief, reveal] = garden.querySelectorAll('canvas')
const foliage = document.createElement('canvas')
const brush = document.createElement('canvas')
let scale, frame, last, lastMove, hover
function drawVine(canvas, green, width, height){
  const c = canvas.getContext('2d')
  const mobile = width <= 760
  const size = Math.min(width/(mobile?720:1350),height/(mobile?1390:870))
  c.scale(scale,scale)
  c.translate(width*(mobile?.51:.765),height*(mobile?.32:.475))
  c.scale(size,size)
  function stem(path, thickness){
    const line = new Path2D(path)
    c.lineCap='round'
    c.strokeStyle=green?'#53662b':'#b4b8aa'
    c.lineWidth=thickness
    c.stroke(line)
    c.save()
    c.translate(-1,-1.4)
    c.lineWidth=thickness*.52
    c.strokeStyle=green?'#a1af56':'#fffff6'
    c.stroke(line)
    c.restore()
  }
  function leaf(x,y,angle,length,bend){
    c.save()
    c.translate(x,y)
    c.rotate(angle*Math.PI/180)
    c.scale(length/160,length/160)
    const center=t=>bend*Math.sin(t*Math.PI)*.8+12*Math.sin(t*6.28)
    const breadth=t=>44*Math.sin(Math.PI*t**.8)**.92*(1+.035*Math.sin(t*54))
    c.shadowColor='#18261430'
    c.shadowOffsetY=5*scale*size
    c.shadowBlur=9*scale*size
    for(const side of [-1,1]){
      const shape = new Path2D()
      for(let j=0;j<=100;j++){
        const t=j/100
        shape.lineTo(t*160,center(t)+side*breadth(t))
      }
      for(let j=100;j>=0;j--)shape.lineTo(j*1.6,center(j/100))
      shape.closePath()
      const light=c.createLinearGradient(15,-60,92,55)
      const palette=green?(side<0?['#c4cd72','#719742','#264f27']:['#839e43','#385d29','#89a64b']):
        (side<0?['#ffffff','#f6f7ee','#bfc4b6']:['#dadfd1','#bfc6b6','#f8faef'])
      palette.forEach((v,i)=>light.addColorStop(i/2,v))
      c.fillStyle=light
      c.fill(shape)
      c.save()
      c.clip(shape)
      c.shadowColor='transparent'
      for(let j=1;j<12;j++){
        const t=j/13, u=Math.min(1,t+.22)
        c.beginPath()
        c.moveTo(t*160,center(t))
        c.quadraticCurveTo(t*160+24,center(t)+side*8,u*160,center(u)+side*breadth(u))
        c.strokeStyle=green?'#dce59370':'#ffffff98'
        c.lineWidth=1.1
        c.stroke()
      }
      c.restore()
    }
    c.shadowColor='transparent'
    c.beginPath()
    for(let i=0;i<100;i++)c.lineTo(i*1.6,center(i/100))
    c.lineWidth=2
    c.strokeStyle=green?'#bbca72':'#f9faf3'
    c.stroke()
    c.restore()
  }
  stem('M420 280 C160 270 255 40 55 38 S-110 -136 -207 -185 Q-285 -235 -391 -170',7)
  stem('M175 89 C230 -62 35 -140 130 -255 Q174 -307 266 -284',5)
  stem('M18 37 Q-70 39 -102 149 T-265 213',4)
  stem('M-100 -21 Q-169 -82 -253 -36 C-341 12 -373 -86 -306 -93 C-253 -98 -280 -44 -304 -62',3)
  stem('M-101 144 C-66 223 73 175 62 258 C54 316 -25 277 8 246 Q28 229 34 251',3)
  stem('M163 -33 C230 -126 300 -54 290 -145 C280 -212 201 -167 231 -134 Q245 -121 256 -141',3)
  stem('M-137 -117 Q-84 -253 11 -229 C83 -210 37 -142 -3 -173 Q-20 -197 4 -201',3)
  ;[
    [297,243,-67,185,-20],[238,177,150,149,10],[202,126,37,177,-26],
    [176,79,115,133,14],[157,-57,-33,122,16],[115,-128,-145,147,8],
    [104,-187,-49,154,22],[140,-264,-115,84,8],[240,-287,13,97,5],
    [69,39,-68,173,23],[42,38,53,162,-14],[-36,15,-133,154,21],
    [-78,94,5,120,-16],[-116,179,73,125,-14],[-179,221,158,138,20],
    [-143,-56,-156,120,11],[-211,-56,146,137,-9],[-151,-140,-84,147,22],
    [-199,-181,-135,107,-12],[-298,-207,160,119,15],[-366,-182,130,74,7]
  ].forEach(args=>leaf(...args))
}
function layout(){
  const {clientWidth:w,clientHeight:h}=garden
  scale=Math.min(2,devicePixelRatio,2100/w)
  for(const canvas of [relief,reveal,foliage,brush]){
    canvas.width=w*scale
    canvas.height=h*scale
  }
  drawVine(relief,false,w,h)
  drawVine(foliage,true,w,h)
  hover=false; last=null
}
layout()
window.addEventListener('resize',layout)
const mask=brush.getContext('2d')
const display=reveal.getContext('2d')
function fade(now){
  const paused=document.body.classList.contains('paused')
  if(paused || (!hover && now-lastMove>2600)){
    display.clearRect(0,0,reveal.width,reveal.height)
    mask.clearRect(0,0,brush.width,brush.height)
    frame=last=null
    return
  }
  mask.globalCompositeOperation='destination-out'
  mask.fillStyle='rgba(0,0,0,'+(1-Math.exp(-Math.max(0,now-frameTime)/500))+')'
  mask.fillRect(0,0,brush.width,brush.height)
  if(hover && last && now-lastMove>450){
    mask.clearRect(0,0,brush.width,brush.height)
    stamp(last.x,last.y,brushRadius())
  }
  display.globalCompositeOperation='copy'
  display.drawImage(foliage,0,0)
  display.globalCompositeOperation='destination-in'
  display.drawImage(brush,0,0)
  frameTime=now
  frame=hover && now-lastMove>450 ? null : requestAnimationFrame(fade)
}
let frameTime=0
function brushRadius(){
  return Math.min(175, garden.clientWidth * .23) * scale
}
function stamp(a,b,radius){
  mask.globalCompositeOperation='source-over'
  const g=mask.createRadialGradient(a,b,0,a,b,radius)
  g.addColorStop(0,'#000')
  g.addColorStop(.18,'#000e')
  g.addColorStop(.35,'#0009')
  g.addColorStop(.52,'#0004')
  g.addColorStop(.7,'#0001')
  g.addColorStop(.85,'rgba(0,0,0,.012)')
  g.addColorStop(1,'#0000')
  mask.fillStyle=g
  mask.fillRect(a-radius,b-radius,2*radius,2*radius)
}
function paint(event){
  hover=event.pointerType==='mouse'
  if(document.body.classList.contains('paused'))return
  const rect=garden.getBoundingClientRect()
  const x=(event.clientX-rect.left)*scale,y=(event.clientY-rect.top)*scale
  const radius=brushRadius()
  const now=performance.now()
  if(!last || now-lastMove>150)last={x,y}
  const distance=Math.hypot(x-last.x,y-last.y)
  if(distance && distance<radius*.09 && now-lastMove<80)return
  const steps=Math.ceil(distance/(radius*.22))||1
  mask.globalCompositeOperation='source-over'
  for(let i=1;i<=steps;i++){
    const a=last.x+(x-last.x)*i/steps,b=last.y+(y-last.y)*i/steps
    stamp(a,b,radius)
  }
  last={x,y}
  lastMove=now
  if(!frame){frameTime=now;frame=requestAnimationFrame(fade)}
}
find('#home').addEventListener('pointermove',paint)
find('#home').addEventListener('pointerdown',paint)

function leaveGarden(){
  hover=false
  if(last && !frame){
    lastMove=frameTime=performance.now()
    frame=requestAnimationFrame(fade)
  }
}
find('#home').addEventListener('pointerleave',leaveGarden)
motion.addEventListener('click',leaveGarden)
