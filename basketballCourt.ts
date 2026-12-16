import * as T from 'three'
import {cityWisp} from './citySportArt'
import type {BasketState} from './basketball'

export function setupCourt(scene:T.Scene,camera:T.PerspectiveCamera,state:()=>BasketState){
  scene.background=new T.Color(0x141c39)
  const box=(x:number,y:number,z:number)=>new T.BoxGeometry(x,y,z),sphere=(r:number)=>new T.SphereGeometry(r,20,16)
  function mesh(geometry:T.BufferGeometry,color:number,x:number,y:number,z:number,parent:T.Object3D=scene){
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);parent.add(m);return m
  }
  scene.add(new T.HemisphereLight(0xdaf1ff,0xe3ae82,1.8))
  const light=new T.DirectionalLight(0xffebc4,2.6);light.position.set(-4,9,4);scene.add(light)
  mesh(box(11,.15,13),0x287b79,0,-.08,0)
  for(const x of [-4.9,4.9])mesh(box(.06,.02,12),0xffedcb,x,.02,0)
  for(const z of [-6,0,6])mesh(box(9.8,.02,.06),0xffedcb,0,.02,z)
  for(const x of [-1.5,1.5])mesh(box(.05,.02,4.4),0xffedcb,x,.02,-3.8)
  mesh(box(3,.02,.05),0xffedcb,0,.02,-1.6)
  for(const x of [-5.6,5.6]){mesh(box(.12,5.4,.12),0x526e87,x,2.7,-5.5);mesh(box(1.3,.32,.25),0xfdeeb8,x,5.4,-5.5)}
  mesh(box(.18,3.5,.18),0x87aab0,0,1.75,-5.6);mesh(box(1.9,1.05,.12),0xd9e9dc,0,3.46,-5.43)
  const rim=mesh(new T.TorusGeometry(.47,.055,10,48),0xff7138,0,3.05,-4.9);rim.rotation.x=Math.PI/2
  const net=new T.Mesh(new T.CylinderGeometry(.46,.26,.58,12,2,true),new T.MeshBasicMaterial({color:0xefecdb,wireframe:true}));net.position.set(0,2.75,-4.9);scene.add(net)
  const player=new T.Group();scene.add(player);player.position.z=2
  const wisp=cityWisp(0x7fffd5);wisp.scale.setScalar(1.65);wisp.rotation.y=.8;player.add(wisp)
  const arms=[-.54,.54].map(x=>mesh(sphere(.12),0x7fffd5,x,1.05,-.22,player))
  const ball=mesh(sphere(.22),0xf78b3d,0,1.8,1.7);for(const angle of [0,Math.PI/2])mesh(new T.TorusGeometry(.22,.009,6,32),0x412c28,0,0,0,ball).rotation.y=angle
  const start=new T.Vector3(),apex=new T.Vector3(),end=new T.Vector3(),curve=new T.QuadraticBezierCurve3(start,apex,end)
  const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffdf94}));scene.add(line);line.visible=false
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let previous='',since=0
  return (seconds:number)=>{
    const s=state(),id=s.lastPlayer,turn=id?s.turns[id]:null,shot=s.release,key=`${id}:${turn?.shots}`,hit=!!turn?.last
    if(key!==previous){previous=key;since=seconds
      if(shot&&turn){player.position.z=shot.points===3?4.2:2;start.set(0,1.8,player.position.z-.28)
        const dx=shot.aim-50,dz=50-shot.power
        end.set(dx*(hit?.008:.055),3.05,-4.9+dz*(hit?.008:.065));apex.set(end.x*.45,6.5+(shot.power-50)*.025,(start.z+end.z)/2)
        line.geometry.dispose();line.geometry=new T.BufferGeometry().setFromPoints(curve.getPoints(48));line.visible=true
      }
    }
    const t=reduced.matches?1.5:Math.min(1.5,Math.max(0,seconds-since)),intro=reduced.matches?1:Math.min(1,seconds/1.2)
    camera.position.set(9.4+(1-intro)*2,5.6+(1-intro),8.2);camera.lookAt(0,1.8,-.6)
    if(!shot)return
    curve.getPoint(Math.min(1,t),ball.position);ball.rotation.x=t*7
    if(t>1){const drop=(t-1)*2;ball.position.y-=2.4*drop*drop;if(!hit)ball.position.z+=drop*.9}
    net.scale.y=hit&&t>1?1+.22*Math.sin((t-1)*Math.PI*2):1
    rim.rotation.z=!hit&&t>1?.08*Math.sin((t-1)*Math.PI*4):0
    for(const arm of arms)arm.rotation.x=-.65-1.5*Math.sin(Math.min(1,t)*Math.PI)
  }
}
