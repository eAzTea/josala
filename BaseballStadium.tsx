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
    function painted(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex}
    const turf=painted(128,128,c=>{c.fillStyle='#36784f';c.fillRect(0,0,128,128);c.fillStyle='#46885d';c.fillRect(0,0,128,64);for(let i=0;i<800;i++){c.fillStyle=i%2?'#d7e58b26':'#173f2726';c.fillRect(i*79%127,i*53%123,1,3)}})
    turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(7,7)
    mesh(box,0xffffff,0,-.2,0,48,.32,50).material.map=turf
    const clay=painted(128,128,c=>{c.fillStyle='#c48256';c.fillRect(0,0,128,128);for(let i=0;i<1800;i++){c.fillStyle=i%3?'#71492e44':'#ffe2ad66';c.fillRect(i*59%127,Math.floor(i*i*.31)%128,1,1)}})
    const diamond=mesh(box,0xfefefe,0,0,-1,8,.08,8);diamond.material.map=clay;diamond.rotation.y=Math.PI/4
    const grass=mesh(box,0x45865b,0,.05,-1,6,.04,6);grass.rotation.y=Math.PI/4
    for(const [x,z] of [[0,4.65],[5.65,-1],[-5.65,-1],[0,-6.65]])mesh(box,0xfff3cf,x,.09,z,.42,.08,.42).rotation.y=Math.PI/4
    for(const side of [-1,1]){mesh(box,0xfff3cf,side*4.3,.09,.35,.065,.018,12.15).rotation.y=-side*Math.PI/4
      for(const x of [.68,1.4])mesh(box,0xfff3cf,side*x,.075,4.45,.042,.018,1.55)
      for(const z of [3.7,5.2])mesh(box,0xfff3cf,side*1.04,.075,z,.76,.018,.042)}
    mesh(tube,0xb67a53,0,.12,-2.4,1.25,.2,1.25);mesh(box,0xfff3cf,0,.23,-2.47,.55,.04,.17)
    // Side shelters stay outside both foul lines, with their open bench facing the diamond.
    for(const side of [-1,1]){const dug=new T.Group();dug.position.set(side*6.7,0,-2.6);dug.rotation.y=-side*.8;scene.add(dug)
      mesh(box,0x855b4a,0,.07,0,4.8,.14,1.55,dug);mesh(box,0x315255,0,.8,-.67,4.8,1.55,.12,dug)
      for(const x of [-2.25,0,2.25])mesh(box,0x815540,x,.87,.65,.14,1.74,.14,dug)
      mesh(box,0xae564b,0,1.8,0,5.1,.19,1.9,dug).rotation.x=.08;mesh(box,0xecbd89,0,.54,-.23,4.45,.14,.53,dug);mesh(box,0xc58a60,0,.87,-.47,4.45,.22,.1,dug)}
    const net=painted(32,32,c=>{c.strokeStyle='#729391';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(32,32);c.moveTo(0,32);c.lineTo(32,0);c.stroke()});net.wrapS=net.wrapT=T.RepeatWrapping;net.repeat.set(9,5)
    const wire=new T.MeshBasicMaterial({map:net,transparent:true,side:T.DoubleSide,depthWrite:false}),panel=new T.PlaneGeometry(3.72,2.25)
    for(let i=-3;i<=3;i++){const a=i*.29,x=Math.sin(a)*12.6,z=-Math.cos(a)*12.6;const f=new T.Mesh(panel,wire);f.position.set(x,1.35,z);f.rotation.y=-a;scene.add(f);mesh(box,0x345d57,x,.22,z,3.74,.42,.14).rotation.y=-a;mesh(tube,0x738782,x-1.82*Math.cos(a),1.26,z-1.82*Math.sin(a),.055,2.5,.055)}
    // A timber grandstand with stepped benches, striped awning and a hand-painted sign.
    for(let row=0;row<4;row++)mesh(box,row%2?0x97684d:0xb9805f,-4,.32+row*.45,-13.3-row*.65,8.5,.28,.67)
    for(const x of [-8,-4,0])mesh(box,0x68483d,x,2.35,-15.3,.2,4.7,.21)
    for(let i=0;i<11;i++)mesh(box,i%2?0xffc992:0xac4e49,-8.25+i*.85,4.42,-14.45,.86,.19,3.3).rotation.x=-.13
    const sign=painted(768,288,c=>{c.fillStyle='#1b3735';c.fillRect(0,0,768,288);c.strokeStyle='#f7c68c';c.lineWidth=9;c.strokeRect(8,8,752,272);c.textAlign='center';c.fillStyle='#ffe2ab';c.font='bold 57px Georgia';c.fillText('ABENDLIGA',384,85);c.fillStyle='#97c0a2';c.fillRect(45,109,678,3);c.font='bold 32px sans-serif';c.fillText('HEIM    ·    GAST',384,166);c.font='bold 44px Georgia';c.fillText('FLUTLICHTPARK',384,238)})
    for(const x of [1.6,5.4])mesh(box,0x644b39,x,1.85,-11,.19,3.7,.24)
    mesh(box,0x815540,3.5,3.35,-11.06,5.1,2.02,.28);const board=new T.Mesh(new T.PlaneGeometry(4.92,1.85),new T.MeshBasicMaterial({map:sign}));board.position.set(3.5,3.35,-10.91);scene.add(board)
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
      pitcher.shirt.material=materials.get(s.pitch%2?0x00b9bb:0xae564b)!;batter.shirt.material=materials.get(s.pitch%2?0xae564b:0x00b9bb)!
      const t=s.ball?Math.min(1,age*1000/flightMs[s.ball.speed]):0
      pitcher.arm.rotation.x=s.ball&&!quiet?-1.5*Math.max(0,1-t*3):0;batter.arm.rotation.z=s.last?.swung&&!s.ball&&after<.48&&!quiet?-1.9*Math.sin(Math.PI*after/.48):-.28
      ball.visible=!!s.ball||!!s.last?.hit&&after<.9;ring.visible=!!s.ball
      if(s.ball){ball.position.set(quiet?0:Math.sin(t*Math.PI)*s.ball.curve*1.5,quiet?1.08:1.48-.4*t+.45*Math.sin(t*Math.PI),quiet?4.55:-2.4+6.95*t);if(quiet)ball.visible=Math.abs(age*1000-flightMs[s.ball.speed])<170}
      else if(s.last?.hit){ball.position.set(after*3,1.08+after*6,4.55-after*14);if(quiet)ball.visible=false}
    }
  },[])
  return <div className="bb-stadium"><GameStage label="Baseballstadion mit Werfer, Schlagperson und Zielring" setup={setup}/><strong role="status">{s.ball?contact?'Jetzt schlagen!':'Ball unterwegs':s.last?s.last.hit?'Homerun!':'Strike!':'Flutlicht-Duell'}</strong></div>
}
