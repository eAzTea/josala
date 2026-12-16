import * as T from 'three'

// The same plum outlines, scalloped hem, blush and gold spark as the lobby Wisp in Art.tsx.
export function cityWisp(color:T.ColorRepresentation){
  const group=new T.Group(),ink=0x261a4b
  const sphere=new T.SphereGeometry(1,24,16),materials=new Map<T.ColorRepresentation,T.MeshStandardMaterial>()
  function blob(c:T.ColorRepresentation,x:number,y:number,z:number,w:number,h:number,d:number){let m=materials.get(c);if(!m){m=new T.MeshStandardMaterial({color:c,roughness:.4});materials.set(c,m)}const o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o}
  blob(color,0,.55,0,.44,.47,.36)
  for(let i=-1;i<=1;i++)blob(color,i*.26,.23,0,.18,.18,.27)
  const hands=[-1,1].map(k=>blob(color,k*.44,.43,0,.14,.1,.12))
  for(const k of [-1,1]){blob(ink,k*.15,.64,.315,.045,.064,.033);blob(0xfffaf2,k*.15-.012,.66,.344,.013,.016,.01);blob(0xf58a9d,k*.245,.53,.297,.052,.022,.022)}
  blob(ink,0,.49,.349,.052,.026,.019);blob(0xfff4ef,-.16,.85,.217,.083,.026,.022).rotation.z=.5
  const star=new T.Mesh(new T.OctahedronGeometry(.095),new T.MeshBasicMaterial({color:0xffdf76}));star.scale.set(.55,1,.55);star.position.set(.41,.98,0);group.add(star);return Object.assign(group,{hands})
}

// Panoramic pixel texture, generated locally from City's own dusk palette and window silhouettes.
export function cityPanorama(){
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=768
  const ctx=canvas.getContext('2d')!;const w=canvas.width,h=canvas.height
  const sky=ctx.createLinearGradient(0,0,0,h);for(const [p,c] of [[0,'#191442'],[.33,'#533684'],[.48,'#cb619c'],[.55,'#ff997e'],[.60,'#ffda92'],[.69,'#614b9b'],[1,'#252358']] as const)sky.addColorStop(p,c);ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  for(let i=0;i<200;i++){const x=(i*773)%w,y=(i*137)%330;ctx.fillStyle=i%4?'#c1a5d7':'#fff2cd';ctx.fillRect(x,y,i%4?1:2,i%4?1:2)}
  const halo=ctx.createRadialGradient(555,375,4,555,375,95);halo.addColorStop(0,'#fff6bc');halo.addColorStop(1,'#ffcf9700');ctx.fillStyle=halo;ctx.fillRect(460,280,190,190);ctx.fillStyle='#ffedb1';ctx.beginPath();ctx.arc(555,375,26,0,2*Math.PI);ctx.fill()
  for(let layer=0;layer<2;layer++){let x=-8;for(let i=0;x<w;i++){const bw=15+((i*11+layer*7)%30),y=402+layer*24+Math.round(Math.sin(i*1.9)*16);ctx.fillStyle=layer?'#34275b':'#775486';ctx.fillRect(x,y,bw,768-y);ctx.beginPath();ctx.moveTo(x-1,y);ctx.lineTo(x+bw*.5,y-(i%3?5:18));ctx.lineTo(x+bw+1,y);ctx.fill();for(let j=0;j<4;j++)for(let k=3;k<bw-2;k+=7){if((i+j+k)%4===0)continue;ctx.fillStyle=(i+j)%4?'#e9ab91':'#ffe2a1';ctx.fillRect(x+k,y+6+j*9,2,4)}x+=bw+3}}
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.mapping=T.EquirectangularReflectionMapping;return texture
}
