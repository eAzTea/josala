import {useCallback,useRef} from 'react'
import * as T from 'three'
import GameStage from './GameStage'
import type {MotionView} from './motion'
import {colors,type Player} from './shared'

export default function MotionStage({state,duel,players}:{state:MotionView;duel:boolean;players:Player[]}){
  const live=useRef({state,players});live.current={state,players}
  const setup=useCallback((scene:T.Scene,camera:T.PerspectiveCamera)=>{
    const {lanes}=live.current.state,spacing=1.55,depth=Math.max(4,lanes.length*spacing)
    scene.background=new T.Color(duel?0x201632:0x9bdcde)
    camera.position.set(0,5.9+depth*.84,8.2+depth*.45);camera.lookAt(0,.45,-.7)
    function mesh(geo:T.BufferGeometry,color:T.ColorRepresentation,x:number,y:number,z:number,parent:T.Object3D=scene){
      const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color}));obj.position.set(x,y,z);parent.add(obj);return obj
    }
    const box=(w:number,h:number,d:number,c:number,x:number,y:number,z:number,parent:T.Object3D=scene)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent)
    const back=-depth/2-1.5
    if(duel){
      scene.fog=new T.FogExp2(0x302046,.032)
      mesh(new T.CylinderGeometry(8,8.6,.75,12),0x45335c,0,-.65,0).scale.z=(depth+2)/12
      for(let i=0;i<3;i++){
        box(16+i,.55,1.1,0x503366,0,.15+i*.52,back-i*.92)
        box(16+i,.07,.12,0xa76ca8,0,.46+i*.52,back-i*.92+.48)
      }
      for(const x of [-6.2,0,6.2]){
        const y=1.9,z=back-2.5,col=x?0x9752c4:0x65ceef
        mesh(new T.TorusGeometry(2.65,.21,8,24,Math.PI),col,x,y,z)
        for(const dx of [-2.65,2.65])box(.42,2.2,.45,0x5b4377,x+dx,.8,z)
        const crystal=mesh(new T.OctahedronGeometry(.72),col,x,y+1.4,z);crystal.scale.y=1.75;crystal.material.emissive.setHex(col).multiplyScalar(.4)
      }
      for(const x of [-6.1,6.1]){
        const col=x<0?0x32d8ff:0xff62b8
        for(const z of [back+.4,depth/2-.5]){
          mesh(new T.CylinderGeometry(.55,.75,.55,6),0x5b3969,x,-.05,z)
          const lamp=mesh(new T.OctahedronGeometry(.55),col,x,.82,z);lamp.scale.y=1.8;lamp.material.emissive.setHex(col).multiplyScalar(.65)
        }
        const light=new T.PointLight(col,55,18);light.position.set(x,3,0);scene.add(light)
      }
    }else{
      box(140,.15,140,0x3f99aa,0,-1.6,0)
      for(let i=0;i<9;i++)mesh(new T.ConeGeometry(3+i%3,5+i%4,5),i%2?0x4a898a:0x639595,(i-4)*5,-1,back-9-i%2*2)
      for(const x of [-5.75,5.75]){
        box(.95,.34,depth+1.1,0xbc8a53,x,0,0)
        for(let z=-depth/2;z<=depth/2;z+=2){
          mesh(new T.CylinderGeometry(.13,.15,2.2,8),0x79543c,x,.02,z)
          mesh(new T.TorusGeometry(.27,.11,6,12),0x283f49,x,-.28,z+.5)
        }
      }
      const lx=4.6,lz=back-1.7
      mesh(new T.CylinderGeometry(1.3,1.7,.7,8),0x667b72,lx,-1.05,lz)
      for(let i=0;i<4;i++)mesh(new T.CylinderGeometry(.57-i*.06,.63-i*.06,.88,12),i%2?0xce5744:0xffe9c3,lx,-.26+i*.88,lz)
      const beacon=mesh(new T.CylinderGeometry(.49,.49,.62,8),0xffd564,lx,3.13,lz);beacon.material.emissive.setHex(0xffa845)
      mesh(new T.ConeGeometry(.76,.62,8),0xa34338,lx,3.72,lz)
      const boat=new T.Group();boat.position.set(-3,-1.27,back-2);boat.rotation.y=-.22;scene.add(boat)
      mesh(new T.SphereGeometry(1,12,8),0x25546b,0,0,0,boat).scale.set(2,.5,.75)
      box(.08,3.6,.08,0x876744,0,1.85,0,boat)
      const sail=new T.Shape();sail.moveTo(-.1,.55);sail.lineTo(-1.6,.58);sail.lineTo(-.1,3.55);sail.closePath()
      mesh(new T.ExtrudeGeometry(sail,{depth:.05,bevelEnabled:false}),0xffdf9d,0,0,0,boat)
    }
    const rows=lanes.map((l,i)=>{
      const z=(i-(lanes.length-1)/2)*spacing,deck=new T.Group();deck.position.z=z;scene.add(deck)
      if(!duel)mesh(new T.CylinderGeometry(.3,1.1,2.6,6),0x63767b,0,-1.5,z)
      box(10.4,.28,1.24,duel?0x69426f:0x966d49,0,0,0,deck)
      const zone=box(2,.05,1.15,duel?0xffba42:0x57edbc,0,.17,0,deck)
      box(.07,.06,1.16,0xffffff,0,.03,0,zone)
      const player=live.current.players.find(p=>p.id===l.id)!,pawn=new T.Group();pawn.name=`participant-${l.id}`;deck.add(pawn)
      const body=mesh(new T.SphereGeometry(.38,16,12),colors[player.color],0,.59,0,pawn);body.scale.y=1.18
      for(const x of [-.13,.13])mesh(new T.SphereGeometry(.055,8,6),0x211c34,x,.67,.34,pawn)
      return {pawn,deck,zone,body}
    })
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    return ()=>{const {state}=live.current;rows.forEach(({pawn,deck,zone,body},i)=>{
      const l=state.lanes[i];pawn.position.x=l.x*5;zone.position.x=state.target*5
      deck.rotation.z=duel||reduced.matches?0:-.095*l.x+.04*state.wind
      body.material.emissive.setHex(l.scoring?0x356748:0)
    })}
  },[duel])
  return <GameStage label={duel?'Lichtduell in der Kristallarena':'Balance auf den Kippstegen der Windbucht'} setup={setup}/>
}
