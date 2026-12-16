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
    camera.position.set(0,8+depth*.83,9+depth*.55);camera.lookAt(0,0,0)
    function mesh(geo:T.BufferGeometry,color:T.ColorRepresentation,x:number,y:number,z:number,parent:T.Object3D=scene){
      const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color}));obj.position.set(x,y,z);parent.add(obj);return obj
    }
    const box=(w:number,h:number,d:number,c:number,x:number,y:number,z:number,parent:T.Object3D=scene)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent)
    if(duel){
      mesh(new T.CylinderGeometry(8,8.6,.75,12),0x45335c,0,-.65,0).scale.z=depth/9
      for(const x of [-5.7,5.7]){box(.35,3.8,.42,0x653a69,x,1.4,0);box(.58,.55,.62,0xffba55,x,3.45,0)}
    }else{
      box(140,.15,140,0x60a8bc,0,-3,0)
      for(let i=0;i<9;i++)mesh(new T.ConeGeometry(3+i%3,5+i%4,5),i%2?0x4a898a:0x639595,(i-4)*5,-1,-depth/2-7-i%2*2)
    }
    const rows=lanes.map((l,i)=>{
      const z=(i-(lanes.length-1)/2)*spacing,deck=new T.Group();deck.position.z=z;scene.add(deck)
      if(!duel)mesh(new T.CylinderGeometry(.3,1.1,2.6,6),0x63767b,0,-1.5,z)
      box(10.4,.28,1.24,duel?0x69426f:0x966d49,0,0,0,deck)
      const zone=box(2,.05,1.15,duel?0xffba42:0x57edbc,0,.17,0,deck)
      box(.07,.06,1.16,0xffffff,0,.03,0,zone)
      const player=live.current.players.find(p=>p.id===l.id)!,pawn=new T.Group();deck.add(pawn)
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
