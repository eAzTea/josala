import {useCallback,useRef} from 'react'
import * as T from 'three'
import {cityWisp} from './citySportArt'
import GameStage from './GameStage'
import type {LaneState} from './lanes'

export default function LaneCourse({golf,state}:{golf:boolean;state:LaneState}){
  const latest=useRef(state);latest.current=state
  const setup=useCallback((scene:T.Scene,camera:T.PerspectiveCamera)=>{
    scene.background=new T.Color(golf?0xa8dcd8:0x292847);scene.fog=new T.FogExp2(scene.background,.022)
    camera.position.set(5,6.4,11.8);camera.lookAt(0,0,-.6)
    function mesh(geo:T.BufferGeometry,color:number,x:number,y:number,z:number){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.64}));m.position.set(x,y,z);scene.add(m);return m}
    function box(w:number,h:number,d:number,c:number,x:number,y:number,z:number){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
    box(90,.5,80,golf?0x509573:0x324260,0,-.74,-10)
    box(5.7,.42,13.5,golf?0x497c68:0xa57556,0,-.25,0)
    for(let i=0;i<10;i++)box(.54,.08,13.1,golf?(i%2?0x67ac71:0x60a66b):(i%2?0xe3b17d:0xd59f72),(i-4.5)*.54,-.015,0)
    for(const x of [-2.84,2.84]){box(.19,.28,13.5,golf?0xc1ad82:0x654765,x,.08,0);if(!golf)box(.07,.04,13.4,0x4de2d2,x,.24,0)}
    for(let i=0;i<14;i++){const x=(i%2?-1:1)*(4.6+i%3),z=6.4-i*1.24;if(golf){mesh(new T.CylinderGeometry(.14,.21,1.5,7),0x855e47,x,.3,z);mesh(new T.IcosahedronGeometry(1.2,0),i%3?0x336853:0x488d74,x,1.6,z)}else{box(.15,4.8,.14,0x736988,x,1.8,z);box(.1,3.9,.1,0xf7b9a2,x-.09,1.8,z)}}
    for(let i=0;i<10;i++)mesh(new T.ConeGeometry(4+i%4,5+i%3,5),golf?0x649a90:0x47456a,(i-4.5)*5,1,-15-(i%3)*2)
    for(const [x,c] of [[-3.65,0xff887d],[3.6,0xbc9aff]]){const fan=cityWisp(c);fan.position.set(x,.16,-1.4);fan.rotation.y=-Math.sign(x)*.65;scene.add(fan)}
    const ball=mesh(new T.SphereGeometry(golf?.19:.32,24,16),golf?0xffffdf:0x815be5,0,.23,5.7)
    const shadow=mesh(new T.CircleGeometry(golf?.25:.39,24),golf?0x50875e:0xa27965,0,.035,5.7);shadow.rotation.x=-Math.PI/2;shadow.scale.y=.7
    const marker=new T.Group();scene.add(marker)
    if(golf){const hole=mesh(new T.CylinderGeometry(.28,.28,.04,24),0x243f3c,0,.035,0),pole=mesh(new T.CylinderGeometry(.035,.035,1.5,10),0xfff1cb,.24,.79,0),flag=mesh(new T.ConeGeometry(.26,.66,3),0xf48664,.53,1.38,0);flag.rotation.z=-Math.PI/2;marker.add(hole,pole,flag)}
    const pins:T.Mesh[]=[]
    if(!golf){const shape=new T.LatheGeometry([[.12,0],[.17,.09],[.16,.29],[.07,.48],[.065,.57],[.1,.65],[.08,.74],[0,.78]].map(([r,h])=>new T.Vector2(r,h)),14);for(let lane=0;lane<5;lane++)for(let j=0;j<4;j++){const pin=mesh(shape,0xfff2d7,lane-2,.04,-3.85-j*.57);const stripe=new T.Mesh(new T.CylinderGeometry(.084,.074,.07,12),new T.MeshStandardMaterial({color:0xc45246}));stripe.position.y=.57;pin.add(stripe);pins.push(pin)}}
    let serial=-1,started=0
    return (now:number)=>{const s=latest.current,a=s.shot;if((a?.serial??0)!==serial){serial=a?.serial??0;started=now}
      const t=a?Math.min(1,(now-started)/.9):0,travel=1-(1-t)**2
      marker.position.z=5.7-s.target*.115
      ball.position.set(golf?0:(a?(a.value-2)*travel:0),golf?.23:.36,5.7-(a?(golf?a.value*.115:10.7)*travel:0));ball.rotation.x=-12*travel;shadow.position.x=ball.position.x;shadow.position.z=ball.position.z
      pins.forEach((p,i)=>{const lane=Math.floor(i/4),row=i%4,old=a?.before[lane]??s.pins[lane],left=a?.after[lane]??old,fall=row>=left?Math.max(0,Math.min(1,(t-.61-row*.04)*5)):0;p.visible=row<old&&fall<1;p.rotation.x=-fall*1.4})
    }
  },[golf]);return <GameStage label={golf?'Dreidimensionales Küstengrün':'Dreidimensionale Kegelgasse'} setup={setup}/>
}
