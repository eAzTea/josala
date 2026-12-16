import * as T from 'three'
import {rack} from './bowling'

export type LanePose={pins:number[];aim:number;shot:{start:number;duration:number;remaining:number[]}|null}
export function bowlingScene(state:{current:LanePose}){
  return (scene:T.Scene,camera:T.PerspectiveCamera)=>{
    scene.background=new T.Color(0x181131)
    camera.position.set(0,5.6,12)
    camera.lookAt(0,0.4,0)
    camera.fov=46
    camera.updateProjectionMatrix()
    const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:number,lit=false)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}))
      mesh.position.set(x,y,z);scene.add(mesh);return mesh
    }
    box(28,.3,26,0,-.35,0,0x201932)
    box(28,9,.4,0,4,-10,0x29184b)
    for(let i=0;i<16;i++)box(.374,.2,20,(i-7.5)*.375,-.1,0,[0xc67743,0xd38b4d,0xe9ac63][i%3])
    for(const side of [-1,1]){
      box(.14,.2,20,side*3.55,0,0,0x3ff9ea,true)
      box(6,.2,20,side*7,-.12,0,0x85504b)
      for(let i=0;i<4;i++)box(.12,5,.1,side*(3.5+i*2),2.5,-9.7,i%2?0xfa418d:0x38eede,true).rotation.z=-side*.47
    }
    const gold=[-.3,.3].map(x=>box(.3,.01,1.8,x,.009,-2,0xffde30,true))
    const line=box(.06,.01,12,0,.02,0,0x18ffff,true)
    const profile=[[0,0],[.18,0],[.24,.2],[.23,.39],[.105,.75],[.105,.93],[.15,1.06],[.13,1.16],[.08,1.22],[0,1.24]]
    const pin=new T.Mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),20),new T.MeshStandardMaterial({color:0xfffafa,roughness:.3}))
    for(const y of [.79,.89]){
      const band=new T.Mesh(new T.CylinderGeometry(.11,.11,.065,16),new T.MeshBasicMaterial({color:0xe21b3a}))
      band.position.y=y;pin.add(band)
    }
    const pins=rack.map(()=>{const p=pin.clone();scene.add(p);return p})
    const ball=new T.Mesh(new T.SphereGeometry(.42,32,24),new T.MeshStandardMaterial({color:0x8036fa,roughness:.18}))
    scene.add(ball)
    for(const [x,y] of [[-.11,.14],[.11,.14],[0,-.07]]){
      const hole=new T.Mesh(new T.SphereGeometry(.057,10,8),new T.MeshBasicMaterial({color:0x120a2e}))
      hole.position.set(x,y,Math.sqrt(.405**2-x*x-y*y));ball.add(hole)
    }
    return ()=>{
      const {pins:standing,aim,shot}=state.current
      const t=shot?Math.min(1,(performance.now()-shot.start)/shot.duration):0
      const travel=Math.min(16,t*22)
      ball.position.set((aim-50)*.06,.42,6-travel)
      ball.rotation.x=-travel/.42
      ball.visible=travel<16
      line.visible=!shot;line.position.x=ball.position.x
      for(const mark of gold)mark.visible=standing.every(Boolean)
      pins.forEach((p,i)=>{
        const z=-8+(i<4?0:i<7?1:i<9?2:3),side=rack[i]<aim?-1:1
        const fall=shot&&!shot.remaining[i]?T.MathUtils.clamp((t*22-6+z+.6)/6,0,1):0
        p.visible=!!standing[i]&&fall<1
        p.position.set((rack[i]-50)*.06+side*fall,.22*Math.sin(Math.PI*fall),z-fall*1.5)
        p.rotation.set(-fall*1.45,0,-side*fall*.8)
      })
    }
  }
}
