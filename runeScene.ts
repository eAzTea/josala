import * as THREE from 'three'
import type {SwordState} from './sword'

export function runeScene(scene:THREE.Scene,camera:THREE.PerspectiveCamera,state:()=>SwordState,reduced:()=>boolean){
  scene.background=new THREE.Color(0x13142d)
  camera.position.set(0,5.8,9);camera.lookAt(0,.7,0)
  function mesh(shape:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
    const m=new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);scene.add(m);return m
  }
  mesh(new THREE.CylinderGeometry(3.6,3.25,.6,12),0x53577c,0,-.3,0)
  mesh(new THREE.ConeGeometry(3.22,2.6,12),0x30354e,0,-1.85,0).rotation.z=Math.PI
  for(let i=0;i<7;i++){
    const a=Math.PI*i/6,x=3.25*Math.cos(a),z=-3.25*Math.sin(a)
    mesh(new THREE.CylinderGeometry(.12,.19,1.1,6),0x8d82aa,x,.55,z)
    mesh(new THREE.OctahedronGeometry(.22),0x8be3ef,x,1.28,z)
  }
  const constellations=[0,1].map(side=>{
    const x=side?1.5:-1.5,color=side?0xffcd85:0x79eddf
    mesh(new THREE.CylinderGeometry(.9,1,.28,8),color,x,.14,0)
    const halo=mesh(new THREE.TorusGeometry(.64,.05,8,32),color,x,1.25,0)
    const glyph=[mesh(new THREE.IcosahedronGeometry(.4),0xffc857,x,1.25,0),mesh(new THREE.TorusGeometry(.33,.1,8,24,Math.PI*1.6),0xc2adff,x,1.25,0),mesh(new THREE.OctahedronGeometry(.45),0x80fae6,x,1.25,0)]
    glyph[2].scale.set(.75,1.25,.75)
    const marks=Array.from({length:5},(_,i)=>mesh(new THREE.OctahedronGeometry(.13),color,x+(i-2)*.28,.25,1.25))
    return {glyph,marks,halo}
  })
  let turn=0,start=0
  return (seconds:number)=>{
    const s=state();if(turn!==s.turn){turn=s.turn;start=seconds}
    const progress=reduced()?1:Math.min(1,Math.max(0,(seconds-start)*1.8))
    constellations.forEach(({glyph,marks,halo},side)=>{
      glyph.forEach((g,i)=>{g.visible=s.last[side]===i;g.position.y=.65+.6*progress;g.rotation.y=.45*(1-progress)})
      marks.forEach((m,i)=>{m.visible=i<s.scores[side]})
      halo.scale.setScalar((s.finished&&s.scores[side]>=s.scores[1-side]?1.35:1)+.15*Math.sin(Math.PI*progress))
    })
  }
}
