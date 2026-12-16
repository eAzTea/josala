import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {MutableRefObject} from 'react'
import {cityWisp} from './citySportArt'
import {colors} from './shared'
import {netVenue} from './netVenue'
import type {SportState} from './sport'

// Model units are metres. The ball and the bat meet at the same world-space contact point.
const length=2.74,width=1.525,top=.76,netHeight=.1525,r=.02,contactX=1.53,contactY=.98
export function tableMatch(state:MutableRefObject<SportState>,players:{color:number}[]){
  return (scene:T.Scene,camera:T.PerspectiveCamera)=>{
    netVenue(scene,'pingpong');camera.fov=32;camera.position.set(.65,2.18,5.1);camera.lookAt(0,.84,0);camera.updateProjectionMatrix()
    const sun=scene.children.find(o=>o instanceof T.DirectionalLight)
    if(sun instanceof T.DirectionalLight){Object.assign(sun.shadow.camera,{left:-3.8,right:3.8,top:3.8,bottom:-3.8});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.006}
    const mat=(color:number,roughness=.62,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),rubber=mat(0x23344c),steel=mat(0x394655,.38,.55),brass=mat(0xc3a16d,.4,.5),wood=mat(0xbb9069),white=mat(0xf7efda),surface=mat(0x11666d,.74)
    function mesh(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,parent:T.Object3D=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
    function slab(w:number,h:number,d:number,m:T.Material,x:number,y:number,z:number){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
    function rail(a:number[],b:number[],radius:number){const v=new T.Vector3(...a),w=new T.Vector3(...b),delta=w.clone().sub(v),mid=v.lerp(w,.5);const o=mesh(new T.CylinderGeometry(radius,radius,delta.length(),8),steel,mid.x,mid.y,mid.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())}
    for(const sign of [-1,1]){
      mesh(new RoundedBoxGeometry(length/2-.002,.027,width,2,.0035),surface,sign*length/4,top-.0135,0)
      for(const z of [-.69,.69]){slab(1.23,.054,.027,steel,sign*.68,.694,z);rail([sign*.38,.67,z],[sign*1.03,.13,z*.86],.018);rail([sign*1.08,.68,z],[sign*.49,.13,z*.86],.021);for(const x of [.49,1.03]){const wheel=mesh(new T.CylinderGeometry(.045,.045,.029,16),rubber,sign*x,.045,z*.86);wheel.rotation.x=Math.PI/2;mesh(new T.SphereGeometry(.013,8,6),brass,sign*x,.045,z*.89)}}
      rail([sign*.75,.42,-.68],[sign*.75,.42,.68],.018)
    }
    for(const z of [-1,1])slab(length,.001,.02,white,0,top+.0005,z*(width/2-.01));for(const x of [-1,1])slab(.02,.001,width,white,x*(length/2-.01),top+.0005,0);slab(length,.0015,.003,white,0,top+.001,0)
    const span=width/2+.1525,points:number[]=[];for(const z of [-span,span]){slab(.024,.20,.024,steel,0,top+.056,z);slab(.062,.026,.18,rubber,0,.738,z-Math.sign(z)*.078);mesh(new T.CylinderGeometry(.018,.018,.013,12),brass,0,top+netHeight,z)}
    for(let z=-span;z<span;z+=.016)points.push(0,top+.005,z,0,top+netHeight,z);for(let y=0;y<netHeight;y+=.016)points.push(0,top+y,-span,0,top+y,span)
    const net=new T.BufferGeometry();net.setAttribute('position',new T.Float32BufferAttribute(points,3));scene.add(new T.LineSegments(net,new T.LineBasicMaterial({color:0x263847,transparent:true,opacity:.79})));slab(.008,.012,span*2,white,0,top+netHeight-.006,0)
    // A satin maple block floor, with staggered joints and deterministic grain, repeats as one texture.
    const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d')!;for(let row=0;row<16;row++){for(let j=-1;j<4;j++){const x=j*192+(row%3)*64,y=row*32;ctx.fillStyle=['#a86e53','#b57e60','#b27b5e','#bc8865'][(row*7+j+9)%4];ctx.fillRect(x,y,191,31);ctx.fillStyle='#80574240';for(let k=0;k<4;k++)ctx.fillRect(x+12+(k*23+row*3)%60,y+3+k*7,62+(row+k)%30,1)}}const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(5,3);const floor=mesh(new T.PlaneGeometry(18,13),new T.MeshStandardMaterial({map,roughness:.57}),0,-.002,0);floor.rotation.x=-Math.PI/2
    const figures=players.map((p,i)=>{const side=i?1:-1,body=cityWisp(colors[p.color]);body.scale.set(.91,1.15,.88);body.rotation.y=-side*1.13;scene.add(body);const paddle=new T.Group();scene.add(paddle);const paddleFace=new T.Shape();paddleFace.absellipse(0,.018,.078,.092,0,Math.PI*2,false,0);const blade=mesh(new T.ExtrudeGeometry(paddleFace,{depth:.005,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.001,bevelThickness:.001}),wood,0,0,-.0025,paddle);for(const s of [-1,1]){mesh(new T.ShapeGeometry(paddleFace,32),s===1?mat(i?0x33324c:0xc14950):rubber,0,0,s*.0045,paddle).material.side=T.DoubleSide}const grip=mesh(new RoundedBoxGeometry(.032,.105,.023,2,.007),wood,0,-.104,0,paddle);grip.rotation.z=.04;const hand=body.hands[i?0:1];paddle.add(hand);hand.position.set(0,-.116,-.02);hand.scale.set(.065,.056,.075);blade.name='Laminierter Schläger';paddle.rotation.y=-side*Math.PI/2;return {body,paddle,side}})
    const ball=mesh(new T.SphereGeometry(r,20,14),mat(0xffab32,.58),0,0,0);ball.name='40-mm-Ball';let turn=-1,progress=-1,received=0,start=0
    // Batch static scene furniture without losing its material or texture.
    const batches=new Map<T.Material,T.Mesh[]>();for(const o of [...scene.children])if(o instanceof T.Mesh&&o!==ball&&!Array.isArray(o.material)){const list=batches.get(o.material)??[];list.push(o);batches.set(o.material,list)}for(const [m,parts] of batches){if(parts.length<2)continue;const gs=parts.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)});const combined=mergeGeometries(gs);if(combined){scene.add(new T.Mesh(combined,m));for(const o of parts){scene.remove(o);o.geometry.dispose()}}gs.forEach(g=>g.dispose())}
    return (now:number)=>{const s=state.current,live=s.phase==='flight',to=s.side?1:-1;if(s.turn!==turn||s.progress!==progress){if(s.turn!==turn)start=now;received=now;turn=s.turn;progress=s.progress}const t=live?Math.min(1,s.progress+Math.min(.1,now-received)*1000/s.duration):0,z0=.62*s.origin,z1=.62*s.aim,serve=s.rally===0
      const hit=(a:number,b:number,t:number,h:number)=>T.MathUtils.lerp(a,b,t)+4*h*t*(1-t),deck=top+r
      let y:number;if(serve&&t<.24)y=hit(contactY,deck,t/.24,.065);else if(t<.72){const u=serve?(t-.24)/.48:t/.72;y=hit(serve?deck:contactY,deck,u,.34)}else y=hit(deck,contactY,(t-.72)/.28,.065)
      ball.visible=live||s.phase==='serve';ball.position.set(live?to*contactX*(2*t-1):to*contactX,live?y:contactY,live?T.MathUtils.lerp(z0,z1,t):0)
      for(const {body,paddle,side} of figures){const receiver=side===to,z=live?(receiver?T.MathUtils.lerp(0,z1,Math.min(1,t*1.6)):z0):0,swing=live&&!receiver?Math.max(0,1-(now-start)/.24):0;body.position.set(side*(contactX+.31),.015,z+.22*side);paddle.position.set(side*(contactX+.025-.10*Math.sin(swing*Math.PI)),contactY-.018,z);paddle.rotation.y=-side*(1.13+.44*Math.sin(swing*Math.PI));paddle.rotation.z=side*(.21+swing*.45)}
    }
  }
}
