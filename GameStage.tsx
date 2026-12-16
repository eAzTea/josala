import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import {cityPanorama} from './citySportArt'
import './sport-stage.css'

type Props={label:string;setup:(scene:THREE.Scene,camera:THREE.PerspectiveCamera)=>(seconds:number)=>void}
export default function GameStage({label,setup}:Props){
  const canvas=useRef<HTMLCanvasElement>(null),[failed,fail]=useState(false)
  useEffect(()=>{
    const el=canvas.current!
    let renderer:THREE.WebGLRenderer
    try{renderer=new THREE.WebGLRenderer({canvas:el,antialias:true})}catch(error){console.warn('3D-Anzeige nicht verfügbar',error);fail(true);return}
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.05,300)
        scene.add(new THREE.HemisphereLight(0xfff2dc,0x748ead,1.55))
    const sun=new THREE.DirectionalLight(0xffe6bf,2.1);sun.position.set(-5,10,5);scene.add(sun)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.toneMapping=THREE.ACESFilmicToneMapping
    const draw=setup(scene,camera),start=performance.now()
    const sky=cityPanorama();scene.background=sky
    const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
    resize();const observer=new ResizeObserver(resize);observer.observe(el)
    renderer.setAnimationLoop(()=>{if(!document.hidden){draw((performance.now()-start)/1000);renderer.render(scene,camera)}})
    return ()=>{renderer.setAnimationLoop(null);observer.disconnect();const resources=new Set<THREE.BufferGeometry|THREE.Material|THREE.Texture>();scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Line||obj instanceof THREE.Points){resources.add(obj.geometry);for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){resources.add(m);for(const value of Object.values(m))if(value instanceof THREE.Texture)resources.add(value)}}});resources.forEach(r=>r.dispose());sky.dispose();renderer.dispose();renderer.forceContextLoss()}
  },[setup])
  return <><canvas className="gc-sport-world" ref={canvas} aria-label={label} role="img" style={{display:failed?'none':'block',width:'100%',aspectRatio:'16 / 9',borderRadius:'1rem'}}/>{failed&&<p role="status">3D-Anzeige nicht verfügbar. Bitte WebGL im Bildschirm-Browser aktivieren.</p>}</>
}
