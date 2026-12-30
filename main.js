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
  if(paused)find('h1').getAnimations({subtree:true}).forEach(animation=>animation.finish())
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
let scale, frame, last, target, previousTime, trail, pixels, strength = 0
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
  for(const canvas of [relief,reveal,foliage]){
    canvas.width=w*scale
    canvas.height=h*scale
  }
  drawVine(relief,false,w,h)
  drawVine(foliage,true,w,h)
  brush.width=Math.ceil(w/3)
  brush.height=Math.ceil(h/3)
  pixels=brush.getContext('2d').createImageData(brush.width,brush.height)
  trail=new Float32Array(brush.width*brush.height)
  target=last=null
  strength=0
}
layout()
window.addEventListener('resize',layout)
const mask=brush.getContext('2d')
const display=reveal.getContext('2d')

// Keep intensity independent of pointer event frequency and overlapping strokes.
// A continuous polar outline, with each ripple drifting at its own speed.
const outline=new Float32Array(257)
const turn=Math.PI*2
function stroke(from,to,baseRadius,now){
  const phase=now*.001
  for(let i=0;i<256;i++){
    const a=turn*i/256
    outline[i]=1+.16*Math.sin(2*a+phase*.91)
      +.13*Math.sin(3*a-phase*1.17+.8)
      +.09*Math.sin(5*a+phase*1.36+2)
      +.055*Math.cos(8*a-phase*.78)
  }
  outline[256]=outline[0]
  const radius=baseRadius*1.45
  const w=brush.width,h=brush.height
  const dx=to.x-from.x,dy=to.y-from.y
  const length2=dx*dx+dy*dy
  const left=Math.max(0,Math.floor(Math.min(from.x,to.x)-radius))
  const right=Math.min(w,Math.ceil(Math.max(from.x,to.x)+radius))
  const top=Math.max(0,Math.floor(Math.min(from.y,to.y)-radius))
  const bottom=Math.min(h,Math.ceil(Math.max(from.y,to.y)+radius))
  for(let y=top;y<bottom;y++){
    for(let x=left;x<right;x++){
      const u=x-from.x,v=y-from.y
      const t=length2 ? Math.max(0,Math.min(1,(u*dx+v*dy)/length2)) : 0
      const px=u-t*dx,py=v-t*dy
      const dist2=px*px+py*py
      if(dist2>=radius*radius)continue
      const angle=(Math.atan2(py,px)/turn+.5)*256
      const j=Math.min(255,Math.floor(angle))
      const wave=outline[j]+(outline[j+1]-outline[j])*(angle-j)
      // Let the perimeter flow while keeping the centre stable.
      const blend=Math.min(1,dist2*9/(baseRadius*baseRadius))
      const localRadius=baseRadius*(1+(wave-1)*blend)
      const d2=dist2/(localRadius*localRadius)
      if(d2>=1)continue
      const k=y*w+x
      trail[k]=Math.max(trail[k],strength*(1-d2)**4)
    }
  }
}

function fade(now){
  frame=null
  const dt=Math.max(0,now-previousTime)
  previousTime=now
  const decay=Math.exp(-dt/360)
  let peak=0
  for(let i=0;i<trail.length;i++){
    trail[i]*=decay
    if(trail[i]>peak)peak=trail[i]
  }
  if(target){
    const ease=1-Math.exp(-dt/42)
    strength+= (1-strength)*(1-Math.exp(-dt/75))
    const next={x:last.x+(target.x-last.x)*ease,y:last.y+(target.y-last.y)*ease}
    stroke(last,next,Math.min(175,garden.clientWidth*.23)/3,now)
    last=next
  }
  const bytes=pixels.data
  for(let i=0;i<trail.length;i++){
    const alpha=Math.round(255*trail[i])
    bytes[i*4+3]=alpha
  }
  mask.putImageData(pixels,0,0)
  display.globalCompositeOperation='copy'
  display.drawImage(foliage,0,0)
  display.globalCompositeOperation='destination-in'
  display.drawImage(brush,0,0,reveal.width,reveal.height)
  if(target || peak>.001)
    frame=requestAnimationFrame(fade)
}

function startFrame(){
  if(frame)return
  previousTime=performance.now()
  frame=requestAnimationFrame(fade)
}
function paint(event){
  if(document.body.classList.contains('paused'))return
  const rect=garden.getBoundingClientRect()
  target={x:(event.clientX-rect.left)*brush.width/rect.width,
          y:(event.clientY-rect.top)*brush.height/rect.height}
  if(!last)last=target
  startFrame()
}
function leaveGarden(){
  target=last=null
  strength=0
  startFrame()
}
const home=find('#home')
home.addEventListener('pointermove',paint)
home.addEventListener('pointerdown',paint)
home.addEventListener('pointerleave',leaveGarden)
home.addEventListener('pointercancel',leaveGarden)
home.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')leaveGarden()})
window.addEventListener('blur',leaveGarden)
motion.addEventListener('click',leaveGarden)
