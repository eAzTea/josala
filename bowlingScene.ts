import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rack} from './bowling'

export type LanePose={pins:number[];aim:number;shot:{start:number;duration:number;remaining:number[]}|null}
export function bowlingScene(state:{current:LanePose}){
  return (scene:T.Scene,camera:T.PerspectiveCamera)=>{
    scene.userData.indoor=true
    scene.background=new T.Color(0x181131)
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    const width=1.054,pitch=1.62,release=9.145,radius=.108
    const pinZ=(i:number)=>-release-.264*(i<4?3:i<7?2:i<9?1:0)
    // One rack column spans 20 input units; keep the outermost targets in the gutters.
    const laneX=(aim:number)=>T.MathUtils.clamp((aim-50)*.01524,-.64,.64)
    camera.fov=36
    camera.updateProjectionMatrix()
    const cube=new T.BoxGeometry()
    const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:number,lit=false)=>{
      const mesh=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color}))
      mesh.scale.set(w,h,d)
      mesh.position.set(x,y,z);scene.add(mesh);return mesh
    }
    const navy=0x171633,teal=0x43eee2,coral=0xff526b
    box(9,.3,26,0,-.38,1,navy)
    box(9,4,.4,0,1.8,-11,0x352352)
    box(9,.2,25,0,3.8,1,0x353357).material.transparent=true
    for(const z of [-9,-6,-3,0,3,6,9]){
      box(9,.08,.14,0,3.6,z,navy)
      for(const x of [-2.6,0,2.6])box(1.7,.04,.32,x,3.54,z,0xffefd0,true)
    }
    for(const side of [-1,1]){
      box(.2,4,26,side*4.4,1.8,1,0x413962)
      for(const y of [.65,.8,2.8])box(.04,.05,24,side*4.28,y,1,y===.65?coral:teal,true)
    }
    const wood=document.createElement('canvas');wood.width=512;wood.height=1024
    const brush=wood.getContext('2d')!
    for(let i=0;i<16;i++){
      for(let y=-i*83%257;y<1024;y+=257){
        brush.fillStyle=['#c87e41','#dfa159','#d69754','#e9b06d'][(i+Math.floor(y/257)+4)%4]
        brush.fillRect(i*32,y,32,257)
        brush.fillStyle='#5b281225';brush.fillRect(i*32,y,1,257);brush.fillRect(i*32,y,32,1)
        for(let j=1;j<16;j++)brush.fillRect(i*32+j*2,y+Math.sin(i+j)*90,1,25+j*11)
      }
    }
    brush.fillStyle='#592f29'
    for(let i=-3;i<=3;i++){
      const x=256+i*60,y=770+Math.abs(i)*8
      brush.beginPath();brush.moveTo(x,y);brush.lineTo(x-7,y+20);brush.lineTo(x+7,y+20);brush.fill()
    }
    const maple=new T.CanvasTexture(wood);maple.colorSpace=T.SRGBColorSpace;maple.anisotropy=4
    const deck=new T.MeshStandardMaterial({map:maple,roughness:.27})
    const gutter=new T.CylinderGeometry(.118,.118,19.5,16,1,true,-Math.PI/2,Math.PI)
    const metal=new T.MeshStandardMaterial({color:0x636381,side:T.DoubleSide,metalness:.35,roughness:.28})
    const boards:{ctx:CanvasRenderingContext2D;display:T.CanvasTexture}[]=[]
    const chevrons=mergeGeometries([-1,1].flatMap(side=>[0,1,2].map(i=>
      new T.BoxGeometry(.065,.34,.03).rotateZ(side*.5).translate(side*(.29+i*.14),0,0))))
    for(const x of [-pitch,0,pitch]){
      const accent=x?coral:teal
      const floor=new T.Mesh(cube,deck);floor.scale.set(width,.14,19.5);floor.position.set(x,-.07,release-9.75);scene.add(floor)
      box(pitch,.14,4,x,-.07,release+2,0xd19352)
      box(width,.003,.035,x,.002,release,navy)
      for(const side of [-1,1]){
        const channel=new T.Mesh(gutter,metal);channel.rotation.x=Math.PI/2;channel.position.set(x+side*(width/2+.118),0,release-9.75);scene.add(channel)
        box(.04,.045,19.5,x+side*.785,.005,release-9.75,accent,true)
        box(.12,1.45,2,x+side*.73,.7,-9.6,navy)
      }
      box(1.5,1.2,.1,x,.6,-10.45,0x09091d)
      box(1.61,.64,2,x,1.19,-9.6,0x553988)
      box(1.58,.04,.04,x,1.48,-8.58,accent,true)
      box(1.35,.04,.06,x,.86,-8.65,0xfff6d7,true)
      const trim=new T.Mesh(chevrons,new T.MeshBasicMaterial({color:accent,toneMapped:false}))
      trim.position.set(x,1.18,-8.58);scene.add(trim)
      box(.05,1.3,.05,x,3.04,-6,navy)
      box(1.46,.46,.08,x,2.23,-6,navy)
      const panel=document.createElement('canvas');panel.width=512;panel.height=144
      const ctx=panel.getContext('2d')!
      ctx.fillStyle='#101028';ctx.fillRect(0,0,512,144)
      ctx.fillStyle=x?'#ff7086':'#36ffec';ctx.font='bold 76px Arial';ctx.fillText('0'+(boards.length+1),12,101)
      const display=new T.CanvasTexture(panel);display.colorSpace=T.SRGBColorSpace
      boards.push({ctx,display})
      const screen=new T.Mesh(new T.PlaneGeometry(1.4,.4),new T.MeshBasicMaterial({map:display,toneMapped:false}))
      screen.position.set(x,2.23,-5.95);scene.add(screen)
    }
    const gold=[-.0762,.0762].map(x=>box(.061,.003,.6,x,.004,-7.95,0xffde30,true))
    const line=box(.012,.003,17.8,0,.008,.2,0x18ffff,true)
    const profile=[[0,0],[.18,0],[.24,.2],[.23,.39],[.105,.75],[.105,.93],[.15,1.06],[.13,1.16],[.08,1.22],[0,1.24]]
    const pin=new T.Mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),20),new T.MeshStandardMaterial({color:0xfffafa,roughness:.3}))
    pin.scale.set(.253,.381/1.24,.253)
    const bands=mergeGeometries([.79,.89].map(y=>new T.CylinderGeometry(.11,.11,.065,16).translate(0,y,0)))
    const stripes=new T.Mesh(bands,new T.MeshBasicMaterial({color:0xe21b3a}))
    pin.add(stripes)
    const pins=rack.map(()=>{const p=pin.clone();scene.add(p);return p})
    for(const part of [pin,stripes]){
      const neighbors=new T.InstancedMesh(part.geometry,part.material,2*rack.length)
      for(const [lane,x] of [-pitch,pitch].entries())rack.forEach((v,i)=>{
        pin.position.set(x+laneX(v),0,pinZ(i));pin.updateMatrix()
        neighbors.setMatrixAt(lane*rack.length+i,pin.matrix)
      })
      scene.add(neighbors)
    }
    for(const side of [-1,1]){
      const x=side*3.4
      box(1.7,.22,6,x,-.11,9,navy)
      box(.6,.4,2,x,.2,9,0x64183d)
      box(.14,.6,2,x+side*.27,.65,9,0xce3453).rotation.z=side*-.14
      for(const dz of [-.65,0,.65])box(.55,.12,.63,x,.41,9+dz,0xff6377)
    }
    const ball=new T.Mesh(new T.SphereGeometry(radius,32,24),new T.MeshStandardMaterial({color:0x8036fa,roughness:.18}))
    scene.add(ball)
    for(const [x,y] of [[-.025,.035],[.025,.035],[0,-.025]]){
      const hole=new T.Mesh(new T.SphereGeometry(.014,10,8),new T.MeshBasicMaterial({color:0x120a2e}))
      hole.position.set(x,y,Math.sqrt(.104**2-x*x-y*y));ball.add(hole)
    }
    const hood=new T.Mesh(new T.CylinderGeometry(.19,.19,.52,20,1,false,-Math.PI/2,Math.PI),metal)
    hood.position.set(.81,.25,9.54);hood.rotation.x=-Math.PI/2;scene.add(hood)
    box(.38,.25,.52,.81,.125,9.54,navy)
    const opening=new T.Mesh(new T.CircleGeometry(.14,24),new T.MeshBasicMaterial({color:0x080920}))
    opening.position.set(.81,.25,9.81);scene.add(opening)
    for(const x of [.73,.89])box(.025,.04,1,x,.16,10.3,0xa6bbd4)
    for(const [i,color] of [0x12b79f,0xff5044,0xffb412].entries()){
      const spare=ball.clone();spare.material=ball.material.clone();spare.material.color.setHex(color)
      spare.position.set(.81,.25,9.94+i*.23);spare.rotation.y=i*.6-.8;scene.add(spare)
    }
    let shown:number[]|undefined
    return ()=>{
      const {pins:standing,aim,shot}=state.current
      const t=shot?Math.min(1,(performance.now()-shot.start)/shot.duration):0
      const travel=Math.min(19.5,t*24)
      const follow=reduced.matches?(shot?1:0):T.MathUtils.smoothstep(t,0,.76)
      camera.position.set(0,1.32-.46*follow,13.05-17.75*follow)
      camera.lookAt(0,.27,-.8-8.5*follow)
      const current=shot&&t>=.94?shot.remaining:standing
      if(shown!==current){
        boards.forEach(({ctx,display},i)=>{
          if(i!==1&&shown)return
          const layout=i===1?current:rack
          const count=layout.filter(Boolean).length
          ctx.fillStyle='#101028';ctx.fillRect(120,0,392,144)
          ctx.fillStyle='#ffda76';ctx.font='bold 44px Arial';ctx.fillText('PINS',135,56)
          ctx.font='bold 62px Arial';ctx.fillText(String(count),150,121)
          layout.forEach((v,j)=>{if(v){ctx.beginPath();ctx.arc(383+(v-50)*2.7,22+32*(j<4?0:j<7?1:j<9?2:3),12,0,Math.PI*2);ctx.fill()}})
          display.needsUpdate=true
        })
        shown=current
      }
      ball.position.set(laneX(aim),radius-(Math.abs(laneX(aim))>width/2?.095:0),release-travel)
      ball.rotation.x=-travel/radius
      ball.visible=travel<19.5
      line.visible=!shot;line.position.x=ball.position.x
      for(const mark of gold)mark.visible=standing.every(Boolean)
      pins.forEach((p,i)=>{
        const z=pinZ(i),side=rack[i]<aim?-1:1
        const fall=shot&&!shot.remaining[i]?T.MathUtils.clamp((t*24-release+z+.16)/3.2,0,1):0
        p.visible=!!standing[i]&&fall<1
        p.position.set(laneX(rack[i])+side*.22*fall,.09*Math.sin(Math.PI*fall),z-fall*.45)
        p.rotation.set(-fall*1.45,0,-side*fall*.8)
      })
    }
  }
}
