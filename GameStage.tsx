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
    scene.add(new THREE.HemisphereLight(0xfff2dc,0x85758c,1.05))
    const sun=new THREE.DirectionalLight(0xffe6bf,2.1);sun.position.set(-6,11,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:45});sun.shadow.normalBias=.035;scene.add(sun);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.toneMapping=THREE.ACESFilmicToneMapping
    const draw=setup(scene,camera),start=performance.now()
    const sky=scene.userData.indoor?null:cityPanorama();if(sky)scene.background=sky
    scene.traverse(o=>{if(o instanceof THREE.Mesh){o.receiveShadow=true;o.castShadow=!o.material.transparent}})
    const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
    resize();const observer=new ResizeObserver(resize);observer.observe(el)
    renderer.setAnimationLoop(()=>{if(!document.hidden){draw((performance.now()-start)/1000);renderer.render(scene,camera)}})
    return ()=>{renderer.setAnimationLoop(null);observer.disconnect();const resources=new Set<THREE.BufferGeometry|THREE.Material|THREE.Texture>();scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Line||obj instanceof THREE.Points){resources.add(obj.geometry);for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){resources.add(m);for(const value of Object.values(m))if(value instanceof THREE.Texture)resources.add(value)}}});resources.forEach(r=>r.dispose());sky?.dispose();renderer.dispose();renderer.forceContextLoss()}
  },[setup])
  return <><canvas className="gc-sport-world" ref={canvas} aria-label={label} role="img" style={{display:failed?'none':'block',width:'100%',aspectRatio:'16 / 9',borderRadius:'1rem'}}/>{failed&&<p role="status">3D-Anzeige nicht verfügbar. Bitte WebGL im Bildschirm-Browser aktivieren.</p>}</>
}
