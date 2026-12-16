import * as T from 'three'
import type {MutableRefObject} from 'react'
import {netVenue} from './netVenue'
import {cityWisp} from './citySportArt'
import {colors} from './shared'
import type {GameId} from './party'
import type {SportState} from './sport'

export function netSportSetup(game:GameId,state:MutableRefObject<SportState>,players:{color:number}[]){
  return (scene:T.Scene,camera:T.PerspectiveCamera)=>{
    const table=game==='pingpong',sand=game==='volley',feather=game==='badminton',half=table?2.35:4,base=table?.91:0,netH=table?.32:sand||feather?1.85:.85,wide=table?1.35:2.65
    netVenue(scene,game)
    camera.position.set(table?3.2:5,table?2.62:3.9,table?6:9.2);camera.lookAt(0,table?.95:1,0)
    const mats=new Map<number,T.MeshStandardMaterial>()
    function mesh(g:T.BufferGeometry,c:number,x:number,y:number,z:number,parent:T.Object3D=scene){let m=mats.get(c);if(!m){m=new T.MeshStandardMaterial({color:c,roughness:.58});mats.set(c,m)}const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
    const box=(w:number,h:number,d:number,c:number,x:number,y:number,z:number,parent:T.Object3D=scene)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent)
    const surface=table?0x27898c:sand?0xe8b083:feather?0x418884:0x52896e
    box(17,.34,11,0x4e385d,0,-.28,0);box(14,.14,9,table?0x825776:surface,0,-.1,0)
    if(table){box(half*2,.15,wide*2,surface,0,base-.075,0);for(const x of [-1.8,1.8])for(const z of [-1,1]){box(.12,.88,.12,0x33294e,x,.4,z);box(.35,.1,.28,0xde986e,x,.03,z)}}
    for(const z of [-wide,wide,0])box(2*half,.018,.032,0xffebc0,0,base+.012,z)
    for(const x of [-half,half])box(.032,.018,wide*2,0xffebc0,x,base+.012,0)
    const bottom=base+(sand||feather?.92:.035),top=base+netH
    for(const z of [-wide-.08,wide+.08])box(.065,top-base+.1,.065,0xe5b779,0,(top+base)/2,z)
    const points:number[]=[];for(let z=-wide;z<=wide+.001;z+=.12)points.push(0,bottom,z,0,top,z);for(let y=bottom;y<=top+.001;y+=.1)points.push(0,y,-wide,0,y,wide)
    const grid=new T.BufferGeometry();grid.setAttribute('position',new T.Float32BufferAttribute(points,3));scene.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:0x5a416a})));box(.045,.05,wide*2+.2,0xffe3a1,0,top,0)
    // Raised spectator galleries and lanterns repeat the station architecture of the city.
    for(let j=0;j<2;j++){box(11,.38,1.1,j?0x795886:0x523963,0,.19+j*.36,-3.55-j*.85);box(11,.05,.08,0xefb479,0,.39+j*.36,-3.02-j*.85)}
    for(let i=0;i<6;i++){const z=-3.6-(i%2)*.8,x=(i-2.5)*1.65;const fan=cityWisp(colors[(i*3+1)%colors.length]);fan.scale.setScalar(.55);fan.position.set(x,.38+(i%2)*.35,z);scene.add(fan)}
    for(const x of [-5.7,5.7]){box(.18,3.7,.18,0x533656,x,1.8,-2.7);mesh(new T.OctahedronGeometry(.45),0xffd78a,x,3.65,-2.7);box(.58,.09,.58,0x62415d,x,3.95,-2.7)}
    const edge=half+.38,athletes=players.map((p,i)=>{const body=cityWisp(colors[p.color]);body.position.set(i?edge:-edge,0,0);body.rotation.y=i?-.9:.9;body.scale.setScalar(table?1.25:1.5);scene.add(body);const tool=new T.Group();body.add(tool);tool.position.set(.43,.53,.13);if(!sand){box(.09,.33,.075,0xba8055,0,.13,0,tool);if(table){const blade=mesh(new T.CylinderGeometry(.22,.22,.055,28),i?0x514165:0xfe746f,0,.49,0,tool);blade.rotation.x=Math.PI/2;blade.scale.x=.84}else{const rim=mesh(new T.TorusGeometry(.24,.035,8,32),0xffcf81,0,.55,0,tool);rim.scale.y=1.3;for(const v of [-.12,0,.12]){box(.011,.45,.013,0xffe9c9,v,.55,0,tool);box(.34,.011,.013,0xffe9c9,0,.55+v,0,tool)}}}return {body,tool}})
    const ball=mesh(new T.SphereGeometry(table?.085:sand?.22:.12,20,16),sand?0xffd567:0xfff0c7,0,1,0)
    if(feather){const skirt=mesh(new T.ConeGeometry(.16,.32,12,1,true),0xffe1d6,0,.2,0,ball);skirt.rotation.z=Math.PI}
    const shadow=mesh(new T.CircleGeometry(table?.11:.18,16),0x5a6864,0,base+.024,0);shadow.rotation.x=-Math.PI/2
    let lastTurn=-1,stamp=0,received=0,lastProgress=-1
    return (now:number)=>{const s=state.current,live=s.phase==='flight'||s.phase==='set',to=s.side?edge:-edge,from=s.phase==='set'?to:-to
      if(lastTurn!==s.turn||lastProgress!==s.progress){received=now;lastProgress=s.progress;if(lastTurn!==s.turn){stamp=now;lastTurn=s.turn}}
      const t=live?Math.min(1,s.progress+Math.min(.1,now-received)*1000/s.duration):0
      ball.visible=shadow.visible=live||s.phase==='serve';const z=(s.origin??0)*(1-t)+(s.aim??0)*t
      const bounce=t<.68?Math.sin(Math.PI*t/.68):Math.sin(Math.PI*(t-.68)/.64)
      ball.position.set(live?T.MathUtils.lerp(from,to,t):to*.87,live?(table||game==='tennis'?base+.12+Math.max(0,bounce)*(t<.68?.88:.55)+Math.max(0,1-t/.68)*.48:1.2+Math.sin(Math.PI*t)*(feather&&s.stroke?.move==='smash'?1.1:2.05)):table?1.18:.95,live?z:0)
      if(feather)ball.rotation.z=(to>0?1:-1)*(.9+t);shadow.position.set(ball.position.x,table&&Math.abs(ball.position.x)>half?.018:base+.028,ball.position.z)
      athletes.forEach(({body,tool},i)=>{const hit=s.stroke?.side===i&&live?Math.max(0,1-(now-stamp)/.35):0;tool.rotation.z=-.4+hit*1.7;body.position.z=live?(i===s.side?(s.aim??0)*t:(s.origin??0)*(1-t)):0})
    }
  }
}
