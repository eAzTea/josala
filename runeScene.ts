import * as THREE from 'three'
import type {SwordState} from './sword'

export function runeScene(scene:THREE.Scene,camera:THREE.PerspectiveCamera,state:()=>SwordState,reduced:()=>boolean){
  scene.background=new THREE.Color(0x13142d)
  camera.position.set(0,3.7,9);camera.lookAt(0,1.65,-.8)
  function mesh(shape:THREE.BufferGeometry,color:number,x:number,y:number,z:number){
    const m=new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color,flatShading:true}));m.position.set(x,y,z);scene.add(m);return m
  }
  const brass=0xc7944c,slate=0x33344f
  const box=(w:number,h:number,d:number,color:number,x:number,y:number,z:number)=>mesh(new THREE.BoxGeometry(w,h,d),color,x,y,z)
  const ring=(r:number,t:number,color:number,x:number,y:number,z:number)=>mesh(new THREE.TorusGeometry(r,t,8,64),color,x,y,z)
  // Front is cut away like a theatre set; the gallery stays behind the playing area.
  mesh(new THREE.CylinderGeometry(6.5,6.5,.45,48),slate,0,-.3,-1.6)
  mesh(new THREE.CylinderGeometry(3.3,3.42,.16,48),0x484965,0,-.08,0)
  for(const r of [2.7,3.15,4.65])ring(r,.019,brass,0,.012,0).rotation.x=Math.PI/2
  const wall=mesh(new THREE.CylinderGeometry(6,6,5.5,48,1,true,Math.PI/2,Math.PI),slate,0,2.55,-1.5)
  wall.material.side=THREE.DoubleSide
  for(let i=0;i<9;i++){
    const a=Math.PI*i/8,x=5.8*Math.cos(a),z=-1.5-5.8*Math.sin(a)
    mesh(new THREE.CylinderGeometry(.19,.27,3.25,8),0x696680,x,1.55,z)
    for(const y of [.15,2.98])mesh(new THREE.CylinderGeometry(.32,.32,.18,8),brass,x,y,z)
    if(i===8)continue
    const mid=a+Math.PI/16,mx=5.78*Math.cos(mid),mz=-1.5-5.78*Math.sin(mid)
    const arch=mesh(new THREE.TorusGeometry(1.12,.11,8,24,Math.PI),0x9b91ad,mx,3.04,mz);arch.rotation.y=Math.PI/2+mid
    for(const j of [-1,0,1]){
      const offset=j*.47,h=j===0?2.35:1.85
      const glass=box(.42,h,.08,j===0?0x38849b:0x634389,mx-offset*Math.sin(mid),1.55+h/2,mz-offset*Math.cos(mid));glass.rotation.y=Math.PI/2+mid;glass.material.emissive.setHex(j===0?0x153445:0x27173c)
    }
  }
  // Brass meridians span the rear half of an open observatory dome.
  for(const a of [0,.55,1.1,1.65,2.2,2.75,Math.PI]){
    const rib=mesh(new THREE.TorusGeometry(5.9,.075,8,40,Math.PI/2),brass,0,4.13,-1.5);rib.rotation.y=a;rib.scale.y=.56
  }
  box(2.2,.22,1.7,0x807490,0,.1,-3.2);mesh(new THREE.CylinderGeometry(.27,.56,1.18,8),slate,0,.78,-3.2)
  for(const [r,rx,ry] of [[1.24,.15,0],[1.13,.8,.7],[1.02,-.65,-.8]]){
    const band=ring(r,.062,brass,0,2.48,-3.2);band.rotation.set(rx,ry,.3);band.material.metalness=.48;band.material.roughness=.34
  }
  const core=mesh(new THREE.IcosahedronGeometry(.39,1),0xffc777,0,2.48,-3.2);core.material.emissive.setHex(0xa95a19)
  const glow=new THREE.PointLight(0xffba67,15,8);glow.position.set(0,2.8,-2.5);scene.add(glow)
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
