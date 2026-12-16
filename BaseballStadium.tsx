import {useCallback,useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {cityWisp} from './citySportArt'
import GameStage from './GameStage'
import type {BaseballState} from './baseball'
import {flightMs} from './baseballSensor'

export default function BaseballStadium({s}:{s:BaseballState}){
  const frame=useRef({s,at:performance.now()}),[contact,setContact]=useState(false)
  if(frame.current.s!==s)frame.current={s,at:performance.now()}
  useEffect(()=>{setContact(false);if(!s.ball)return;const timer=setTimeout(()=>setContact(true),Math.max(0,flightMs[s.ball.speed]-s.elapsed-150));return ()=>clearTimeout(timer)},[s.pitch,s.ball?.speed,s.elapsed])
  const setup=useCallback((scene:T.Scene,camera:T.PerspectiveCamera)=>{
    scene.background=new T.Color(0x172544);scene.fog=new T.FogExp2(0x172544,.023)
    const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,18,12),tube=new T.CylinderGeometry(1,1,1,16),materials=new Map<number,T.MeshStandardMaterial>()
    function mesh(geo:T.BufferGeometry,color:number,x:number,y:number,z:number,w:number,h:number,d:number,parent:T.Object3D=scene){let m=materials.get(color);if(!m){m=new T.MeshStandardMaterial({color});materials.set(color,m)}const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
    mesh(box,0x306b4c,0,-.2,0,48,.32,50);const diamond=mesh(box,0xc48256,0,0,-1,8,.08,8);diamond.rotation.y=Math.PI/4
    const grass=mesh(box,0x45865b,0,.05,-1,6,.04,6);grass.rotation.y=Math.PI/4
    for(const [x,z] of [[0,4.65],[5.65,-1],[-5.65,-1],[0,-6.65]])mesh(box,0xfff3cf,x,.09,z,.42,.08,.42).rotation.y=Math.PI/4
    mesh(tube,0xb67a53,0,.12,-2.4,1.25,.2,1.25)
    for(let row=0;row<4;row++)for(let col=-4;col<=4;col++){const a=col*.24,r=14+row*.7;mesh(box,row%2?0x485d83:0x866659,Math.sin(a)*r,row*.6,-Math.cos(a)*r,3.55,.6,1).rotation.y=-a}
    for(const x of [-9,9]){mesh(tube,0x707d82,x,3.5,-9,.13,7,.13);mesh(box,0xffdc92,x,7,-9,2.2,.65,.45);const lamp=new T.PointLight(0xffcf84,100,28);lamp.position.set(x,6.8,-8);scene.add(lamp)}
    function player(x:number,z:number,face:number){const body=new T.Group();scene.add(body);body.position.set(x,0,z);body.rotation.y=face
      const ghost=cityWisp(x===0?0x7fffd5:0xff887d);ghost.scale.setScalar(1.8);body.add(ghost)
      const shirt=mesh(tube,0x00b9bb,0,1.66,0,.4,.13,.35,body);mesh(box,0x261a4b,0,1.62,.27,.5,.06,.31,body)
      const arm=new T.Group();body.add(arm);arm.position.set(.55,1.03,0);return {shirt,arm}}
    const pitcher=player(0,-2.4,0),batter=player(-.86,4.5,.8);mesh(tube,0xe8b373,.09,-.78,.12,.085,1.3,.085,batter.arm).rotation.z=.4
    const ball=mesh(orb,0xfff5da,0,1,-2.4,.14,.14,.14),ring=mesh(new T.TorusGeometry(.44,.035,8,40),0xffc83c,0,1.08,4.55,1,1,1)
    const still=matchMedia('(prefers-reduced-motion: reduce)'),intro=performance.now();let resultPitch=-1,resultAt=-Infinity
    return ()=>{const {s,at}=frame.current,now=performance.now(),quiet=still.matches||document.documentElement.classList.contains('still'),age=(now-at+s.elapsed)/1000
      if(resultPitch!==s.pitch){resultPitch=s.pitch;resultAt=now}const after=(now-resultAt)/1000
      const cameraIntro=quiet?0:Math.max(0,1-(now-intro)/900);camera.position.set(1.7+cameraIntro*2,3.6+cameraIntro,9.4+cameraIntro*2);camera.lookAt(0,1,-.8)
      pitcher.shirt.material=materials.get(s.pitch%2?0x00b9bb:0xc48256)!;batter.shirt.material=materials.get(s.pitch%2?0xc48256:0x00b9bb)!
      const t=s.ball?Math.min(1,age*1000/flightMs[s.ball.speed]):0
      pitcher.arm.rotation.x=s.ball&&!quiet?-1.5*Math.max(0,1-t*3):0;batter.arm.rotation.z=s.last?.swung&&!s.ball&&after<.48&&!quiet?-1.9*Math.sin(Math.PI*after/.48):-.28
      ball.visible=!!s.ball||!!s.last?.hit&&after<.9;ring.visible=!!s.ball
      if(s.ball){ball.position.set(quiet?0:Math.sin(t*Math.PI)*s.ball.curve*1.5,quiet?1.08:1.48-.4*t+.45*Math.sin(t*Math.PI),quiet?4.55:-2.4+6.95*t);if(quiet)ball.visible=Math.abs(age*1000-flightMs[s.ball.speed])<170}
      else if(s.last?.hit){ball.position.set(after*3,1.08+after*6,4.55-after*14);if(quiet)ball.visible=false}
    }
  },[])
  return <div className="bb-stadium"><GameStage label="Baseballstadion mit Werfer, Schlagperson und Zielring" setup={setup}/><strong role="status">{s.ball?contact?'Jetzt schlagen!':'Ball unterwegs':s.last?s.last.hit?'Homerun!':'Strike!':'Flutlicht-Duell'}</strong></div>
}
