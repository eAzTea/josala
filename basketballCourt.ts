import * as T from 'three'
import {cityWisp} from './citySportArt'
import type {BasketState} from './basketball'

export function setupCourt(scene:T.Scene,camera:T.PerspectiveCamera,state:()=>BasketState){
  scene.background=new T.Color(0x141c39)
  const box=(x:number,y:number,z:number)=>new T.BoxGeometry(x,y,z),sphere=(r:number)=>new T.SphereGeometry(r,20,16)
  function mesh(geometry:T.BufferGeometry,color:number,x:number,y:number,z:number,parent:T.Object3D=scene){
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);parent.add(m);return m
  }
  const grass=mesh(box(42,.36,40),0x438857,-2,-.36,-3);grass.receiveShadow=true
  const pathColor=0xc09875,metal=0x354b51
  mesh(box(2.1,.06,32),pathColor,-7.2,-.16,-3)
  mesh(box(28,.06,1.9),pathColor,-.4,-.15,-8.1)
  mesh(box(2.7,.08,1.95),pathColor,-7,-.13,2.5)
  mesh(box(11.6,.16,13.6),0x888d85,0,-.11,0)
  mesh(box(11,.15,13),0x287b79,0,-.08,0).receiveShadow=true
  mesh(box(4.9,.012,5.8),0x438d84,0,.009,-3.1)
  function arc(z:number,r:number){
    const paint=mesh(new T.RingGeometry(r-.025,r+.025,96,1,0,Math.PI),0xffedcb,0,.032,z)
    paint.rotation.x=Math.PI/2;paint.material.side=T.DoubleSide
  }
  arc(-4.9,4.8);arc(-.2,1.8)
  const bark=new T.CylinderGeometry(.18,.27,2.6,8),leaf=new T.IcosahedronGeometry(1,1)
  for(const [x,z,h,c] of [[-10,6,1.4,0x3b925f],[-10,-.8,1.75,0x548e49],[-10,-6.2,1.45,0x369477],[-10,-11.4,1.7,0x578d4d],[-5.7,-10.7,1.5,0x499f78],[.2,-12,1.65,0x408c62],[6,-10.9,1.45,0x58975f],[10,-8.8,1.5,0x429377]]){
    mesh(bark,0x78513c,x,1.1,z);mesh(leaf,c,x,2.4+h*.45,z).scale.set(h,h*1.14,h)
    mesh(leaf,c,x-h*.66,2.5,z+.3).scale.setScalar(h*.68)
    mesh(leaf,c,x+.7*h,2.72,z-.25).scale.setScalar(h*.71)
  }
  for(const z of [-2.4,4.9]){
    for(const dz of [-.79,.79])mesh(box(.54,.47,.12),metal,-6.1,.08,z+dz)
    for(const x of [-6.27,-6.05,-5.83])mesh(box(.18,.10,2.25),0xb47147,x,.36,z)
    for(const dz of [-.79,.79])mesh(box(.1,.6,.1),metal,-6.38,.55,z+dz)
    for(const y of [.65,.89])mesh(box(.13,.17,2.25),0xb47147,-6.36,y,z)
  }
  const wire:number[]=[]
  function fence(x:number,z:number,dx:number,dz:number,length:number){
    const point=(u:number,y:number)=>[x+dx*u,y,z+dz*u],height=1.55
    for(let i=0;i<=Math.ceil(length/2);i++){const u=length*i/Math.ceil(length/2);mesh(box(.085,height,.085),metal,x+dx*u,height/2-.08,z+dz*u)}
    mesh(box(dx?length:.06,.07,dz?length:.06),metal,x+dx*length/2,height-.07,z+dz*length/2)
    for(let u=-height;u<length;u+=.39){const lo=Math.max(0,-u),hi=Math.min(height,length-u);for(const flip of [false,true])wire.push(...point(u+lo,(flip?height-lo:lo)-.07),...point(u+hi,(flip?height-hi:hi)-.07))}
  }
  fence(-5.65,-6.6,1,0,11.3);fence(-5.65,-6.6,0,1,8.1);fence(-5.65,3.5,0,1,3)
  const gate=mesh(box(1.65,1.34,.07),metal,-6.42,.63,1.72);gate.material.wireframe=true;gate.rotation.y=.24
  const lattice=new T.BufferGeometry();lattice.setAttribute('position',new T.Float32BufferAttribute(wire,3));scene.add(new T.LineSegments(lattice,new T.LineBasicMaterial({color:0x617775,transparent:true,opacity:.65})))
  for(const [x,z] of [[-7.9,-4.9],[-7.9,5.5],[4.4,-8.7]]){
    mesh(new T.CylinderGeometry(.065,.12,3.15,8),metal,x,1.4,z)
    mesh(new T.CylinderGeometry(.19,.27,.42,6),0xffdf94,x,3.13,z).material.emissive.setHex(0xffb85e)
    mesh(new T.ConeGeometry(.34,.27,6),metal,x,3.47,z)
    const glow=new T.PointLight(0xffc879,11,5);glow.position.set(x,3.04,z);scene.add(glow)
  }
  for(const x of [-4.9,4.9])mesh(box(.06,.02,12),0xffedcb,x,.02,0)
  for(const z of [-6,6])mesh(box(9.8,.02,.06),0xffedcb,0,.02,z)
  for(const x of [-2.45,2.45])mesh(box(.05,.02,5.8),0xffedcb,x,.02,-3.1)
  mesh(box(4.9,.02,.05),0xffedcb,0,.02,-.2)

  mesh(box(.16,3.35,.16),metal,0,1.675,-6.28)
  mesh(box(.15,.16,1),metal,0,3.26,-5.8)
  mesh(box(1.8,1.05,.08),0xd9e9dc,0,3.425,-5.315)
  for(const y of [3.05,3.5])mesh(box(.59,.045,.01),0xd75035,0,y,-5.27)
  for(const x of [-.2725,.2725])mesh(box(.045,.45,.01),0xd75035,x,3.275,-5.27)
  mesh(box(.14,.04,.16),0xe95428,0,3.035,-5.2)
  const rim=mesh(new T.TorusGeometry(.235,.01,10,64),0xff5924,0,3.05,-4.9);rim.rotation.x=Math.PI/2
  const cords:T.Vector3[]=[]
  for(let i=0;i<12;i++)for(const dir of [-1,1])for(let j=0;j<5;j++){
    for(const k of [j,j+1]){
      const a=(i+dir*k*.5)*Math.PI/6,r=.235-.019*Math.min(k,4)
      cords.push(new T.Vector3(r*Math.cos(a),-.08*k,r*Math.sin(a)))
    }
  }
  const net=new T.LineSegments(new T.BufferGeometry().setFromPoints(cords),new T.LineBasicMaterial({color:0xfff8de}))
  net.position.copy(rim.position);scene.add(net)
  const player=new T.Group();scene.add(player);player.position.z=-.2
  const wisp=cityWisp(0x7fffd5);wisp.scale.set(1.15,1.55,1.1);wisp.rotation.y=Math.PI-.32;player.add(wisp)
  const arms=wisp.hands
  arms.forEach((arm,i)=>{player.add(arm);arm.position.set(i?.15:-.15,1.44,-.38);arm.scale.set(.093,.12,.1)})
  const ball=mesh(sphere(.12),0xf78b3d,0,1.54,-.63)
  for(const angle of [0,Math.PI/2])mesh(new T.TorusGeometry(.12,.003,6,40),0x412c28,0,0,0,ball).rotation.y=angle
  mesh(new T.TorusGeometry(.12,.003,6,40),0x412c28,0,0,0,ball).rotation.x=Math.PI/2
  camera.fov=39;camera.updateProjectionMatrix()
  const start=new T.Vector3(),apex=new T.Vector3(),end=new T.Vector3(),curve=new T.QuadraticBezierCurve3(start,apex,end)
  const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffdf94}));scene.add(line);line.visible=false
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let previous='',since=0
  return (seconds:number)=>{
    const s=state(),id=s.lastPlayer,turn=id?s.turns[id]:null,shot=s.release,key=`${id}:${turn?.shots}`,hit=!!turn?.last
    if(key!==previous){previous=key;since=seconds
      if(shot&&turn){player.position.z=shot.points===3?2.1:-.2;start.set(0,1.54,player.position.z-.43)
        const dx=shot.aim-50,dz=50-shot.power
        end.set(dx*(hit?.004:.045),3.05,-4.9+dz*(hit?.004:.045));apex.set(end.x*.45,6.25+(shot.power-50)*.018,(start.z+end.z)/2)
        line.geometry.dispose();line.geometry=new T.BufferGeometry().setFromPoints(curve.getPoints(48));line.visible=true
      }
    }
    const t=reduced.matches?1.5:Math.min(1.5,Math.max(0,seconds-since)),intro=reduced.matches?1:Math.min(1,seconds/1.2)
    camera.position.set(4.6+(1-intro),3.25+(1-intro),8.1);camera.lookAt(0,2.05,-1.55)
    if(!shot)return
    curve.getPoint(Math.min(1,t),ball.position);ball.rotation.x=t*7
    if(t>1){const drop=(t-1)*2;ball.position.y-=2.4*drop*drop;if(!hit)ball.position.z+=drop*.9}
    net.scale.y=hit&&t>1?1+.22*Math.sin((t-1)*Math.PI*2):1
    rim.rotation.z=!hit&&t>1?.08*Math.sin((t-1)*Math.PI*4):0
    const reach=Math.sin(Math.min(1,t*1.6)*Math.PI)
    for(const arm of arms){arm.position.y=1.44+.29*reach;arm.position.z=-.38-.16*reach}
  }
}
