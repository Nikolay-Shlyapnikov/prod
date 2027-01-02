const stage=document.querySelector('#maquette')
const poster=stage.querySelector('img')
const decisions=[
  'Разделяем входы для сотрудников и подъезды к грузовым воротам.',
  'Оставляем между рядами оборудования сквозной проход от погрузочных ворот к рабочим местам.',
  'Ориентируем остекление фонарей на север, чтобы получить рассеянный свет в глубине цеха.'
]
let changeView
function showDesign(index){
  document.querySelector('#decision').textContent=decisions[index]
  if(changeView)changeView(index)
  else poster.src='assets/view'+index+'.png'
}
function buildModel(T){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,280)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const sun=new T.DirectionalLight(0xfffaf0,1.91)
  sun.position.set(-32,49,22)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:132})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00015
  sun.shadow.normalBias=.026
  scene.add(sun,new T.HemisphereLight(0xfafaff,0xd1c9bd,1.42))
  const cube=new T.BoxGeometry(),crown=new T.IcosahedronGeometry(1,1)
  const batches=new Map(), dummy=new T.Object3D()
  const white=0xffffff, plaster=0xeeeae3,glass=0xa7a8a5
  function piece(x,y,z,w,h,d,color=white,angle=0,geometry=cube){
    const key=color+'-'+geometry.id
    if(!batches.has(key))batches.set(key,{geometry,color,poses:[]})
    dummy.position.set(x,y,z)
    dummy.scale.set(w,h,d)
    dummy.rotation.set(angle,0,0)
    dummy.updateMatrix()
    batches.get(key).poses.push(dummy.matrix.clone())
  }
  const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.16}))
  ground.rotation.x=-Math.PI/2
  ground.position.y=-1
  ground.receiveShadow=true
  scene.add(ground)
  const tex=document.createElement('canvas')
  tex.width=tex.height=128
  const ctx=tex.getContext('2d')
  for(let i=0;i<32;i++){
    ctx.fillStyle='rgba(25,19,10,.045)'
    ctx.fillRect(i,i,128-2*i,128-2*i)
  }
  const shade=new T.CanvasTexture(tex)
  function shadow(x,y,z,w,d,opacity){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,opacity,depthWrite:false}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,y,z)
    scene.add(mesh)
  }
  shadow(1,-.98,1,53,37,.28)
  piece(0,-.55,0,44,.85,30,plaster)
  piece(0,-.06,0,43.85,.12,29.85,white)
  piece(0,.024,0,43,.05,29,0xe6e5e1)
  shadow(0,.06,0,39,24,.29)
  // Yard, entrance court and separate pedestrian path
  piece(0,.105,-1,35,.11,21,plaster)
  piece(-10,.12,12,10,.14,5.6)
  for(let j=0;j<7;j++)piece(-10,.2,9.9+j*.7,6,.05,.64)
  for(let i=0;i<5;i++){
    piece(5+i*2.7,.07,12,.06,.02,3.8,white)
    piece(5+i*2.7,.07,-13,.06,.02,2.8,white)
  }
  // Daylit hall
  piece(2,.22,-2,28,.2,16,0xd1cfca)
  for(let x of [-12,16]){
    piece(x,3.25,-2,.26,6,16)
    for(let i=0;i<62;i++)piece(x+Math.sign(x)*.16,3.25,-9.9+i*.26,.11,6,.075)
  }
  for(let z of [-10,6]){
    piece(2,3.25,z,28,6,.24)
    for(let i=0;i<114;i++)piece(-12+i*.246,3.25,z+.145,.077,6,.12)
    for(let i=0;i<5;i++){
      const x=1+i*3.1
      piece(x,1.67,z+.25,2.35,2.86,.14,glass)
      for(let j=0;j<10;j++)piece(x,.44+j*.26,z+.34,2.12,.21,.08,0xd7d5ce)
    }
    piece(7,3.36,z+.83,16,.16,1.8)
    piece(2,5.28,z+.23,28,.68,.09,glass)
    for(let x=-12;x<=16;x++)piece(x,5.28,z+.3,.09,.7,.14)
  }
  for(let j=0;j<4;j++){
    const z=-8+j*4
    piece(2,7,z,28.5,.19,4.31,white,.38)
    piece(2,6.32,z+1.93,28.5,.12,.17,glass)
    for(let k=0;k<24;k++)piece(-12+k*1.21,7.1,z,.045,.075,4.28,plaster,.38)
    piece(2,7,z-2,28,1.55,.14,glass)
    for(let x=-12;x<=16;x++)piece(x,7,z-2,.09,1.62,.25)
    for(const x of [-12,16]){
      for(let k=0;k<32;k++){
        const h=1.56-k*.048
        piece(x,6.21+h/2,z-1.94+k*.125,.26,h,.126)
      }
    }
    for(let x of [-7,6]){
      piece(x,1.03,z,7,1.4,1.8,plaster)
      for(let i=-3;i<=3;i++)piece(x+i,1.82,z,.89,.24,1.5)
    }
  }
  // Office wing with deep fins and recessed glazing
  for(let level=0;level<3;level++){
    const y=.32+level*2.07
    piece(-8,y,6,14,.26,6.6)
    for(let x of [-14.45,-1.55])piece(x,y+1,6,.1,1.87,5.9,glass)
    piece(-8,y+1,8.68,13,1.85,.1,glass)
    for(let j=0;j<=26;j++)piece(-14.65+j*.51,y+1,9,.096,2,.61)
    for(let z=3;z<9;z+=.52)piece(-14.74,y+1,z,.5,2,.11)
    for(let j=0;j<4;j++)piece(-13+j*3,y+1,5.6,.15,2,5.7)
  }
  piece(-8,6.55,6,14,.32,6.6)
  piece(-8,6.72,6,13.55,.055,6.16,plaster)
  piece(-10,2.49,10,5.4,.16,2.5)
  for(let x of [-12.5,-7.5])piece(x,1.3,11,.12,2.38,.12)
  // Clusters of white model trees
  for(const [x,z,r] of [[-19,9,1.5],[-18,6,1.1],[-19,3,1.2],[-19,-7,1.6],[-17,-9,1],[-15,12,1.2],[-4,12,1.3],[-1,12,1],[19,10,1.2],[19,6,1.5],[19,-8,1.3],[18,-11,1]]){
    piece(x,r,z,.12,2*r,.12,plaster)
    for(let k=0;k<9;k++)piece(x+Math.sin(k*7)*r*.49,r*(2+.45*Math.sin(k*2)),z+Math.cos(k*7)*r*.5,r*.57,r*.74,r*.56,white,k,crown)
    shadow(x,.057,z,4,4,.28)
  }
  for(const {geometry,color,poses} of batches.values()){
    const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color,roughness:1,flatShading:true}),poses.length)
    poses.forEach((m,i)=>mesh.setMatrixAt(i,m))
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  const route=new T.Group()
  const highlight=new T.MeshBasicMaterial({color:0xb96c47,transparent:true})
  for(const [x,z,w,d] of [[-.5,-1.7,.17,14.6],[-4,-2,7,.17],[3,-6,7,.17],[1.75,5.55,4.5,.17],[4,6.45,.17,1.8]]){
    const path=new T.Mesh(cube,highlight)
    path.position.set(x,.36,z)
    path.scale.set(w,.05,d)
    route.add(path)
  }
  scene.add(route)
  renderer.shadowMap.autoUpdate=false
  renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),10)]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const views=[[-.72,.49,60,10],[0,1.49,67,2.12],[2.59,.55,55,10]]
  let goal=views[0].slice(), pose=reduced.matches?goal.slice():[-1.02,.72,63,10]
  let frame,last=0,previousCut
  function animate(now){
    const dt=Math.min(.06,(now-last)/1000)
    last=now
    let moving=false
    pose=pose.map((v,i)=>{
      if(reduced.matches||Math.abs(v-goal[i])<.0005)return goal[i]
      moving=true
      return v+(goal[i]-v)*(1-Math.exp(-dt*(drag && i<2 ? 19 : 4.2)))
    })
    const [angle,pitch,span,height]=pose
    const aspect=stage.clientWidth/stage.clientHeight
    const w=Math.max(span,aspect*span*.63)
    const section=(10-height)/7.88
    const offset=window.innerWidth>760 ? -w*.115*section : 0
    route.visible=section>.86
    highlight.opacity=Math.max(0,(section-.86)/.14)
    sun.shadow.intensity=1-.94*section
    Object.assign(camera,{left:offset-w/2,right:offset+w/2,top:w/aspect/2,bottom:-w/aspect/2})
    camera.position.set(100*Math.sin(angle)*Math.cos(pitch),2+100*Math.sin(pitch),100*Math.cos(angle)*Math.cos(pitch))
    camera.lookAt(0,2,0)
    camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate=previousCut===undefined
    previousCut=height
    renderer.clippingPlanes[0].constant=height
    renderer.render(scene,camera)
    poster.hidden=true
    frame=moving?requestAnimationFrame(animate):null
  }
  function wake(){if(!frame)frame=requestAnimationFrame(animate)}
  let drag, resting=goal.slice(0,2)
  changeView=i=>{
    goal=views[i].slice()
    goal[0]+=Math.round((pose[0]-goal[0])/(2*Math.PI))*2*Math.PI
    resting=goal.slice(0,2)
    wake()
  }
  stage.append(renderer.domElement)
  new ResizeObserver(()=>{
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
    renderer.setSize(stage.clientWidth,stage.clientHeight,false)
    wake()
  }).observe(stage)
  const tilt=value=>Math.max(.09,Math.min(1.56,value))
  const home=document.querySelector('#home')
  function hover(e){
    if(reduced.matches || e.pointerType!=='mouse')return [0,0]
    const rect=home.getBoundingClientRect()
    return [(.5-(e.clientX-rect.left)/rect.width)*.28,
            ((e.clientY-rect.top)/rect.height-.5)*.14]
  }
  stage.onpointerdown=e=>{
    if(drag || e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:pose[0],pitch:pose[1]}
    goal[0]=pose[0]
    goal[1]=pose[1]
    stage.setPointerCapture(e.pointerId)
  }
  home.addEventListener('pointermove',e=>{
    if(drag){
      if(e.pointerId!==drag.id)return
      goal[0]=drag.angle-(e.clientX-drag.x)*Math.PI*2/stage.clientWidth
      goal[1]=tilt(drag.pitch+(e.clientY-drag.y)*2/stage.clientHeight)
    }else{
      if(e.pointerType!=='mouse'||e.buttons||reduced.matches)return
      const [x,y]=hover(e)
      goal[0]=resting[0]+x
      goal[1]=tilt(resting[1]+y)
    }
    wake()
  })
  function release(e){
    if(!drag||drag.id!==e.pointerId)return
    drag=null
    const [x,y]=hover(e)
    resting=[goal[0]-x,tilt(goal[1]-y)]
    wake()
  }
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
  home.addEventListener('pointerleave',()=>{
    if(drag)return
    ;[goal[0],goal[1]]=resting
    wake()
  })
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    poster.hidden=false
    renderer.domElement.hidden=true
    changeView=null
    showDesign([...document.querySelectorAll('.modes button')].findIndex(b=>b.ariaPressed==='true'))
  })

}
try{buildModel(THREE)}catch(error){console.warn(error)}


