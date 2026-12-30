const projects=[
  ['Склад готовой продукции','Шушары, Санкт-Петербург','1 496','Склады','Проектная и рабочая документация',['Фасад','Общий вид']],
  ['Цех металлообработки','Отрадное','1 455','Производство','Проектная документация для ООО «НТТ-ИК»',['Фасад','Общий вид','План этажа']],
  ['Производственный комплекс','Посёлок имени Свердлова','7 853','Производство','Проектная и рабочая документация для ООО НПФ «ЭнтехМаш», прохождение экспертизы',['Общий вид','Разрез']],
  ['Административно-бытовой корпус','Посёлок имени Свердлова','1 040','АБК','Проектная и рабочая документация для ООО ПК «Мигма»',['Фасад','План 01','План 02']],
  ['Административно-бытовое здание','Отрадное','1 105','АБК','Проектная и рабочая документация для АО «ГЕСЕР», получение разрешения на строительство',['Фасад','Вечерний вид','План этажа']]
]
const $=s=>document.querySelector(s)
const album=$('#album'), modal=$('dialog')
function selectButton(button){
  for(const item of button.parentElement.children)item.setAttribute('aria-pressed',item===button)
}
function render(type){
  album.replaceChildren()
  projects.forEach(([title,city,area,category],i)=>{
    if(type!=='Все' && type!==category)return
    const card=document.createElement('button')
    card.innerHTML=`<span class="photo"><img loading="lazy" src="assets/${i}-0.webp" alt=""></span><b>${title}</b><span>${city}</span><span>${area} м²</span><i>↗</i>`
    card.onclick=()=>openProject(i)
    album.append(card)
  })
}
for(const type of ['Все',...new Set(projects.map(p=>p[3]))]){
  const button=document.createElement('button')
  button.textContent=type
  button.setAttribute('aria-pressed',type==='Все')
  button.onclick=()=>{selectButton(button);render(type)}
  $('#filters').append(button)
}
render('Все')
document.querySelectorAll('.views button').forEach((button,i)=>{
  button.onclick=()=>{selectButton(button);album.classList.toggle('list',i===1)}
})
document.querySelectorAll('.modes button').forEach((button,i)=>{
  button.onclick=()=>{selectButton(button);drawWarehouse(i)}
})
function openProject(i){
  const [title,city,area,,scope,images]=projects[i]
  let current=0
  function page(step){
    current=(current+step+images.length)%images.length
    $('#sheet').src=`assets/${i}-${current}.webp`
    $('#sheet').alt=title+'. '+images[current]
    $('.pager span').textContent=images[current]+'   /   '+(current+1)+' из '+images.length
  }
  $('h3').textContent=title
  $('dialog p').textContent=city+' · '+area+' м²'
  $('dialog p:last-child').textContent=scope
  $('.pager button').onclick=()=>page(-1)
  $('.pager button:last-child').onclick=()=>page(1)
  modal.onkeydown=e=>{
    if(e.key==='ArrowRight')page(1)
    if(e.key==='ArrowLeft')page(-1)
  }
  page(0)
  modal.showModal()
  modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal && !modal.matches(':hover'))modal.close()}

// Animate only the answer so the heading stays clickable during a reversal.
document.querySelectorAll('details').forEach(section=>{
  const summary=section.querySelector('summary')
  const answer=section.querySelector('.answer')
  let animation
  summary.addEventListener('click',event=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    event.preventDefault()
    if(animation){
      section.classList.toggle('closing')
      animation.reverse()
      return
    }
    const opening=!section.open
    section.classList.toggle('closing',!opening)
    section.open=true
    const frames=[
      {height:'0px',opacity:0,paddingTop:'0px'},
      {height:answer.offsetHeight+'px',opacity:1,paddingTop:'16px'}
    ]
    answer.style.overflow='hidden'
    animation=answer.animate(opening?frames:frames.reverse(),{
      duration:410,easing:'cubic-bezier(.4,0,.2,1)'
    })
    animation.onfinish=()=>{
      section.open=animation.playbackRate>0 ? opening : !opening
      section.classList.remove('closing')
      answer.style.overflow=''
      animation=null
    }
  })
})
