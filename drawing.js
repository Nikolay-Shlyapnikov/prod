// Axonometric study. Coordinates are in metres.
function drawWarehouse(mode){
  const plan=mode===2, frame=mode===1
  const ink='#373731',paper='#f6f4eb',orange='#ec5728',light='#e8e5da',dark='#857f73'
  let out=''
  const stages=[]
  function stage(delay,x,y,duration=650){
    if(stages.length)out+='</g>'
    stages.push({delay,x,y,duration})
    out+='<g>'
  }
  const point=([x,y,z=0])=>plan?[188+x*8.6,508-y*8.6]:[337+7.5*x-6*y,480-2.95*x-3.3*y-9*z]
  const pts=arr=>arr.map(p=>point(p).map(v=>v.toFixed(1)).join(',')).join(' ')
  function line(a,b,w=.85,color=ink,dash=''){
    out+='<polyline points="'+pts([a,b])+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
  }
  function face(p,fill=paper,w=1){
    out+='<polygon points="'+pts(p)+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="'+w+'"/>'
  }
  const floor=(x,y,w,d,h,fill)=>face([[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]],fill)
  const front=(x,y,w,z,h,fill)=>face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],fill)
  const side=(x,y,d,z,h,fill)=>face([[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h]],fill)
  function box(x,y,w,d,z,h,fill){
    side(x,y,d,z,h,fill)
    front(x,y,w,z,h,fill)
    floor(x,y,w,d,z+h,paper)
  }
  function note(p,text,dx,dy){
    stage(plan?850:frame?1050:1790,0,9,430)
    const [x,y]=point(p)
    out+=`<path d="M${x} ${y} q${dx*.18} ${dy*.84} ${dx} ${dy}" stroke="${orange}" stroke-width="1.6" fill="none"/><circle cx="${x}" cy="${y}" r="4" fill="${orange}"/><text x="${x+dx}" y="${y+dy+(dy>0?34:-12)}" text-anchor="middle">${text}</text>`
  }
  function dimension(a,b,label){
    line(a,b,.8)
    for(const [x,y] of [a,b])line([x-.7,y-.7],[x+.7,y+.7],2)
    const [x,y]=point(a),[u,v]=point(b)
    out+=`<text class="dim" transform="translate(${(x+u)/2} ${(y+v)/2}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})" y="-6" text-anchor="middle">${label}</text>`
  }
  stage(0,0,18)
  for(let x=0;x<=72;x+=12)line([x,plan?-11:-26],[x,plan?39:50],.55,dark,'13 4 2 4')
  for(let y=0;y<=36;y+=12)line([-14,y],[82,y],.55,dark,'13 4 2 4')
  dimension([0,-9],[72,-9],'72 000')
  dimension([-7,36],[-7,0],'36 000')
  stage(90,0,38)
  floor(0,0,72,36,0,light)
  for(let i=0;i<36;i++)line([i*2,0],[i*2,36],.45,dark)
  for(let i=0;i<18;i++)line([0,i*2],[72,i*2],.45,dark)
  if(plan){
    for(let i=0;i<8;i++){
      stage(180+i*65,0,-55)
      const x=4+i*8.6
      floor(x,8,4,25,0,paper)
      for(let j=0;j<10;j++){
        line([x,8+j*2.5],[x+4,10.5+j*2.5],.65)
        line([x+4,8+j*2.5],[x,10.5+j*2.5],.65)
      }
    }
    stage(520,0,18)
    for(let i=0;i<6;i++)for(let offset of [3,7.5])floor(offset+i*12,-1,3.5,2,0,orange)
    for(let x=0;x<=72;x+=12)for(let y=0;y<=36;y+=18)floor(x-.4,y-.4,.8,.8,0,ink)
    note([47,26],'Стеллажи',75,-129)
    note([53,0],'Доковые ворота',129,53)
  }else{
    for(const x of [0,72]){
      for(let y of [0,36])line([x,y,-3],[x,y,18],.65,dark,'7 3')
    }
    if(frame){
      for(let x=72;x>=0;x-=6){
        stage(140+(72-x)*8,0,-85)
        for(let y of [36,18,0])box(x-.18,y-.18,.36,.36,0,12,ink)
        for(let y=0;y<36;y+=2)line([x,y,12],[x,y+2,14],1.45)
        for(let z of [12,14])line([x,0,z],[x,36,z],2)
      }
      stage(640,0,-95)
      for(let y=0;y<=36;y+=3)line([0,y,14],[72,y,14],1.6)
      for(let x of [0,60]){
        line([x,0,0],[x+12,0,12],2,orange)
        line([x+12,0,0],[x,0,12],2,orange)
      }
      note([60,23,14],'Фермы покрытия',10,-65)
      note([0,18,6],'Колонны',-114,76)
    }else{
      stage(310,-104,-57)
      side(0,0,36,0,14,'#bdb9ac')
      side(0,0,36,10,2.4,orange)
      for(let y=0;y<36;y+=.45)line([0,y,0],[0,y,14],y%3<.45?.85:.35)
      stage(460,99,54)
      front(0,0,72,0,14,paper)
      front(0,0,72,10,2.4,orange)
      for(let x=0;x<72;x+=.5)line([x,0,0],[x,0,14],x%6===0?1:.32,dark)
      for(let i=0;i<6;i++){
        stage(540+(5-i)*65,38,21,490)
        const x=i*12
        front(x+1,0,10,7,1.6,ink)
        for(let j=0;j<8;j++)line([x+2+j*1.25,0,7],[x+2+j*1.25,0,8.6],.8,paper)
        for(let j of [3,7.5]){
          front(x+j,0,3.5,0,4.7,ink)
          front(x+j+.38,0,2.74,.8,3.45,dark)
          for(let k=1;k<4;k+=.37)line([x+j+.38,0,k],[x+j+3.12,0,k],.48,paper)
          floor(x+j,-.35,3.5,.35,4.8,ink)
        }
      }
      stage(790,0,-135,830)
      floor(0,0,72,36,14,paper)
      for(let y=0;y<36;y+=.75)line([0,y,14],[72,y,14],.45,dark)
      for(let x=0;x<=72;x+=6)line([x,0,14],[x,36,14],.62)
      for(let y of [6,17,28])for(let x=4;x<70;x+=12){
        stage(1090+(70-x)*3+y*4,0,-85,590)
        box(x,y,6,2,14,.32,dark)
        for(let k=1;k<6;k++)line([x+k,y,14.32],[x+k,y+2,14.32],.6)
      }
      stage(910,-72,-40)
      box(-3,4,3,14,0,7,paper)
      for(let z of [1,4]){
        side(-3,4,14,z,2,ink)
        for(let y=4;y<18;y+=1)line([-3,y,z],[-3,y,z+2],.85,paper)
      }
      for(let x of [15,43.5]){
        stage(x===15?1240:1430,100,55,810)
        floor(x-1,-18,4,18,0,'#ccc7bb')
        for(let y of [-14,-11,-4])box(x,y,2.65,.85,0,1,ink)
        box(x,-12,2.65,11,.95,3.2,paper)
        box(x,-15,2.65,2.7,.85,2.6,orange)
        front(x,-15,2.65,2,1.15,ink)
        side(x,-15,1.6,2,1.15,ink)
      }
      note([49,28,14.4],'Зенитные фонари',-33,-75)
      note([34,0,4],'Зона погрузки',113,110)
    }
  }
  const svg=document.querySelector('#drawing')
  const speed=svg.childElementCount ? .55 : 1
  svg.innerHTML=out+'</g>'
  svg.setAttribute('aria-label',['Фасады склада','Несущий каркас склада','План склада'][mode])
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  stages.forEach(({delay,x,y,duration},i)=>{
    svg.children[i].animate([
      {transform:'translate('+x+'px,'+y+'px)',opacity:0},
      {opacity:1,offset:.55},
      {transform:'translate(0,0)',opacity:1}
    ],{delay:delay*speed,duration:duration*speed,fill:'backwards',easing:'cubic-bezier(.22,.68,.19,1)'})
  })
}
drawWarehouse(0)
