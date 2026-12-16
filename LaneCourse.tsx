import {useCallback,useRef} from 'react'
import * as T from 'three'
import {cityWisp} from './citySportArt'
import GameStage from './GameStage'
import type {LaneState} from './lanes'

export default function LaneCourse({golf,state}:{golf:boolean;state:LaneState}){
  const latest=useRef(state);latest.current=state
  const setup=useCallback((scene:T.Scene,camera:T.PerspectiveCamera)=>{
    scene.background=new T.Color(golf?0xa8dcd8:0x292847);scene.fog=new T.FogExp2(scene.background,golf?.018:.035);scene.userData.indoor=!golf
    camera.position.set(golf?5:1.8,golf?6.4:3.2,golf?11.8:9.2);camera.lookAt(0,0,-.6)
    function mesh(geo:T.BufferGeometry,color:number,x:number,y:number,z:number){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.64}));m.position.set(x,y,z);scene.add(m);return m}
    function box(w:number,h:number,d:number,c:number,x:number,y:number,z:number){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
    box(90,.5,80,golf?0x739f65:0x30264a,0,-.74,-10)
    if(golf){
      mesh(new T.SphereGeometry(13,24,14),0x56aaba,0,-2,-15).scale.set(3,.3,1.3)
      mesh(new T.SphereGeometry(9,22,12),0x3d92a7,12,-2,-8).scale.set(2,.25,1.1)
      box(5.4,.32,13.7,0x688b54,0,-.28,0)
      for(const [x,z,r,c] of [[-2.7,4,1.3,0xb8a47d],[2.8,2,1.5,0xa99b82],[-2.3,-4,1.2,0x9c967f],[2.6,-5,1.3,0xb7a17d]] as const)mesh(new T.IcosahedronGeometry(r,1),c,x,.05,z)
      box(.58,.09,12.6,0xb8a47d,-2.97,-.08,0);box(.58,.09,12.6,0xb8a47d,2.97,-.08,0)
      for(let i=0;i<60;i++){const side=i%2?-1:1,z=5.8-Math.floor(i/2)*.39,x=side*(3.5+(i%3)*.38);mesh(new T.CylinderGeometry(.018,.024,.22,5),0x467c50,x,.04,z).rotation.z=(i%5-2)*.12;const f=mesh(new T.IcosahedronGeometry(.09,1),[0xf2a0a0,0xffe18a,0xe2d4fa,0xf4f0d7][i%4],x,.17,z);f.scale.set(1,.55,1)}
      for(let i=0;i<7;i++){const x=i%2?-5.1:5.1,z=4-i*1.8;mesh(new T.IcosahedronGeometry(1.05+i%2*.35,1),i%2?0x8b9b86:0xa69678,x,.1,z);for(let j=0;j<3;j++)mesh(new T.IcosahedronGeometry(.19,1),[0xf19e9c,0xffda83,0xe5d8f2][j],x+(j-1)*.24,.67,z)}
      for(const x of [-1.2,1.2]){mesh(new T.CylinderGeometry(.04,.06,3.3,7),0x72513f,x,.9,-6);const vine=mesh(new T.CylinderGeometry(.018,.018,11,5),0x487b4d,x,.7,0);vine.rotation.x=Math.PI/2;for(let j=0;j<9;j++){const leaf=mesh(new T.IcosahedronGeometry(.12,0),j%2?0x57905e:0x75a66b,x+(j%3-.9)*.16,.35+(j%4)*.16,-4.5+j*.9);leaf.scale.set(1,.48,.65)}}
    }else{
      box(5.7,.42,13.5,0x80583e,0,-.25,0);box(7.4,.38,14.5,0x49352f,0,-.52,0)
      
      for(const z of [-6.95])box(7.3,.7,.25,0x604333,0,.15,z)
      box(11,5.4,.3,0x77513f,0,2.3,-7.4);for(const x of [-5.5,5.5])box(.18,4.9,16,0x604333,x,2.2,-.4)
      for(const x of [-4.1,4.1]){box(.64,.2,5.6,0xad7e52,x,.44,-1.4);box(.08,.45,5.6,0x976b50,x+Math.sign(x)*.32,.72,-1.4);for(const z of [-3.4,.6])box(.48,.4,.14,0x644535,x,.2,z);for(let i=0;i<4;i++){const w=cityWisp([0xe9829e,0x94c9d4,0xeac37a,0xb7a1df][i]);w.scale.setScalar(.64);w.position.set(x,.54,-3.5+i*1.4);w.rotation.y=-Math.sign(x);scene.add(w)}}
      for(const z of [-5.7,-1.8,2.1,5.8]){box(7,.13,.14,0x513c32,0,4.2,z);box(.12,2.8,.13,0x604333,-3.4,1.55,z);box(.12,2.8,.13,0x604333,3.4,1.55,z)}
      for(const x of [-3,3])for(const z of [-5,0,5]){box(.12,.48,.12,0x654637,x,2.55,z);const shade=mesh(new T.SphereGeometry(.16,12,8),0xffd18b,x,2.25,z);shade.material=new T.MeshStandardMaterial({color:0xffd18b,emissive:0xffa94e,emissiveIntensity:2});const light=new T.PointLight(0xffbd72,9,6,2);light.position.set(x*.85,3.1,z);scene.add(light)}
    }
    for(let i=0;i<10;i++)box(.54,.08,13.1,golf?(i%2?0x76a962:0x6d9d59):(i%2?0x916242:0x9c6d49),(i-4.5)*.54,-.015,0)
    for(const x of [-2.84,2.84]){box(.19,.28,13.5,golf?0xc1ad82:0x654765,x,.08,0);if(!golf)box(.07,.04,13.4,0xd6b174,x,.24,0)}
    for(let i=0;i<14;i++){const x=(i%2?-1:1)*(4.6+i%3),z=6.4-i*1.24;if(golf){mesh(new T.CylinderGeometry(.14,.21,1.5,7),0x855e47,x,.3,z);mesh(new T.IcosahedronGeometry(1.2,0),i%3?0x336853:0x488d74,x,1.6,z)}}
    if(golf){for(let i=0;i<10;i++)mesh(new T.ConeGeometry(4+i%4,5+i%3,5),0x649a90,(i-4.5)*5,1,-15-(i%3)*2)}else for(let i=0;i<5;i++)box(11,.2,.22,0x513c32,0,5,-6+i*2.4)
    if(golf)for(const [x,c] of [[-3.65,0xff887d],[3.6,0xbc9aff]]){const fan=cityWisp(c);fan.position.set(x,.16,-1.4);fan.rotation.y=-Math.sign(x)*.65;scene.add(fan)}
    const ball=mesh(new T.SphereGeometry(golf?.19:.32,24,16),golf?0xffffdf:0xd2ad72,0,.23,5.7)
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
