import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {GameId} from './party'

// Bake the fixed scenery by material; moving rackets and the live ball stay independent.
export function netVenue(scene:T.Scene,game:GameId){
  const pieces=new Map<number,T.BufferGeometry[]>(),v=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4()
  function shape(g:T.BufferGeometry,c:number,x:number,y:number,z:number,rx=0,ry=0,rz=0){g.applyMatrix4(m.compose(v.set(x,y,z),q.setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));const list=pieces.get(c)??[];list.push(g);pieces.set(c,list)}
  const box=(w:number,h:number,d:number,c:number,x:number,y:number,z:number,rz=0)=>shape(new T.BoxGeometry(w,h,d),c,x,y,z,0,0,rz)
  function rod(a:number[],b:number[],r:number,c:number){const from=new T.Vector3(...a),to=new T.Vector3(...b),axis=to.clone().sub(from),mid=from.lerp(to,.5),g=new T.CylinderGeometry(r,r,axis.length(),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));shape(g,c,mid.x,mid.y,mid.z)}
  function plaque(text:string,w:number,h:number,x:number,y:number,z:number,bg:string){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;const ctx=canvas.getContext('2d')!;ctx.fillStyle=bg;ctx.fillRect(0,0,768,144);ctx.strokeStyle='#f8d397';ctx.lineWidth=4;ctx.strokeRect(9,9,750,126);ctx.fillStyle='#ffe9bd';ctx.textAlign='center';ctx.font='bold 58px system-ui';ctx.fillText(text,384,95,718);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.8}));o.position.set(x,y,z);scene.add(o)}
  function bench(x:number,z:number){for(const dx of [-.85,.85])box(.14,.51,.53,0x394359,x+dx,.25,z);for(const dz of [-.17,.04,.25])box(2.3,.09,.15,0xbb805e,x,.54,z+dz);box(2.3,.25,.12,0x98604f,x,.85,z-.2)}
  if(game==='pingpong'||game==='badminton'){
    const gym=game==='pingpong',back=-5.8;scene.userData.indoor=true;scene.background=new T.Color(gym?0x61516e:0x314c5d)
    box(20,.15,17,0xab785a,0,-.21,0);box(20,6,.22,gym?0xd9b49d:0x819da2,0,2.84,back);box(.25,6,14,0xb49894,-8.6,2.84,.8)
    box(18,1.65,.15,gym?0x447977:0x374f63,0,.72,back+.18);box(18,.13,.18,0xffdfad,0,1.62,back+.26)
    for(let i=0;i<6;i++){const x=-7.3+i*2.8;box(2.24,1.55,.13,0x57465c,x,3.46,back+.17);box(2.04,1.37,.15,gym?0xafe1e1:0xb9cce7,x,3.46,back+.26);box(.08,1.42,.18,0x807186,x,3.46,back+.34);box(2.1,.07,.18,0x807186,x,3.45,back+.34);box(.2,5.8,.38,0x785361,x-1.27,2.75,back+.24)}
    for(const z of [-5.3,-2.3,.7,3.7]){box(18,.16,.13,0x675066,0,5.7,z);for(let x=-8;x<8;x+=2)rod([x,5.7,z],[x+1,6.2,z],.055,0x795d72);box(16,.12,.16,0x7b5869,0,6.2,z);box(2.8,.1,.42,0x453e52,-3.5,5.42,z);box(2.6,.05,.36,0xffe6ae,-3.5,5.35,z)}
    box(19,.15,11,0x877982,0,6.65,-1.5)
    if(gym){for(let i=0;i<10;i++){const x=-6.8+i*.23;box(.1,2,.1,0xd59c68,x,1.03,back+.45)}for(let i=0;i<8;i++)box(2.35,.08,.11,0xe8b985,-5.75,.35+i*.22,back+.56);for(const x of [3.6,6.2])bench(x,-4.55);plaque('IRRLICHT  /  TISCH 01',4.2,.82,-.7,2.12,back+.45,'#305454');for(const x of [-5.7,5.4]){box(.1,.95,.17,0x4c405b,x,.46,1);box(1.9,.71,.1,0x394b75,x,.53,1);box(1.92,.055,.12,0xffd98b,x,.9,1)}}
    else{plaque('FEDERFLUG  ·  DEPOT 8',4.7,.84,0,2.18,back+.48,'#364960');for(const x of [-6.7,5.7]){box(2.2,2.15,.22,0x486477,x,1.05,back+.47);for(let j=0;j<4;j++){box(.43,1.86,.16,j%2?0x809da4:0x69858c,x-.78+j*.52,1.03,back+.65);box(.12,.05,.07,0xffdf91,x-.8+j*.52,1.07,back+.77)}}bench(4.8,-4.35)}
  }else if(game==='tennis'){
    box(30,.22,24,0x85976b,0,-.3,-1);for(const x of [-7.5,7.5])box(.19,.04,10,0xedc7a2,x,-.15,0)
    for(let i=0;i<=10;i++){const x=-8+i*1.6;rod([x,0,-5],[x,2.35,-5],.045,0x31555a);if(i<10){for(let j=0;j<5;j++){const a=x+j*.32;rod([a,0,-5],[a+.32,1,-5],.012,0x678a82);rod([a,1,-5],[a+.32,0,-5],.012,0x678a82)}}}box(16,.065,.065,0x426763,0,2.34,-5)
    box(8.6,2.7,3.4,0xe2b391,-1.6,1.2,-8);box(9.5,.25,4.6,0x5c455e,-1.6,2.68,-7.8);for(let i=0;i<3;i++){box(1.7,1.25,.08,0x486071,-4.5+i*2.8,1.43,-6.25);box(.055,1.25,.1,0xffdfa8,-4.5+i*2.8,1.43,-6.18)}plaque('CLUBHAUS',3.5,.56,-1.5,2.2,-6.17,'#445757');bench(-5.7,-3.9);bench(5.7,-3.9)
    for(let i=0;i<8;i++){const x=-10+i*2.8,z=-11+(i%2)*1.3;rod([x,-.3,z],[x,2.6,z],.19,0x765749);shape(new T.IcosahedronGeometry(1.8,1),i%2?0x526f59:0x406652,x,3.2,z)}
  }else{
    box(60,.25,60,0x7db7b2,0,-.55,-20);box(24,.21,13,0xe7bc92,0,-.23,-1);for(let i=0;i<18;i++)box(.36,.09,1.8,0xbf866b,-6.8+i*.43,-.06,-5.55)
    for(const x of [-6,5.9]){const z=-4.9;rod([x,0,z],[x+.4,3.8,z],.16,0x97694f);for(let i=0;i<8;i++){const a=i*Math.PI/4;const g=new T.SphereGeometry(1,12,8);g.scale(1.13,.16,.34);g.rotateZ(-.2);g.rotateY(a);shape(g,i%2?0x53846e:0x3f7464,x+.4+Math.cos(a)*.8,3.78,z-Math.sin(a)*.8)}}
    for(const x of [-4.25,3.7]){rod([x,0,-4.9],[x,1.62,-4.9],.045,0xbb8467);shape(new T.ConeGeometry(.98,.42,12),x<0?0xf29874:0x70b3ab,x,1.8,-4.9);bench(x,-5.15)}
    box(2.3,1.9,1.7,0x74a69c,-6.9,.9,-3.8);box(2.7,.16,2.1,0xfcce94,-6.9,1.94,-3.8);plaque('STRANDWACHE',2.1,.45,-6.9,1.42,-2.92,'#466a6a')
  }
  for(const [color,list] of pieces){const mesh=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({color,roughness:.78}));scene.add(mesh);for(const geo of list)geo.dispose()}
}
