import {useEffect,useRef,useState} from 'react'

type MotionAPI = typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>}
export function IslandMotion(){
  const [active,setActive]=useState(false),[status,setStatus]=useState('Touch aktiv')
  const attempt=useRef(0)
  const available=window.isSecureContext && !!window.DeviceMotionEvent
  async function enable(){
    const n=++attempt.current
    try{
      const permission=(window.DeviceMotionEvent as MotionAPI).requestPermission
      if(permission && await permission.call(window.DeviceMotionEvent)!=='granted')throw Error()
      if(n===attempt.current){setActive(true);setStatus('Handy kurz ruhig halten …')}
    }catch{if(n===attempt.current)setStatus('Kein Sensorzugriff. Alle Aktionen sind per Touch spielbar.')}
  }
  useEffect(()=>()=>{attempt.current++},[])
  useEffect(()=>{
    if(!active)return
    let count=0,ox=0,oy=0,oz=0,last=0,shaken=0
    const timeout=window.setTimeout(()=>{if(count<10){setActive(false);setStatus('Kein stabiles Sensorsignal. Touch ist aktiv.')}},4500)
    function read(e:DeviceMotionEvent){
      const g=e.accelerationIncludingGravity
      if(!g||g.x===null||g.y===null||g.z===null||![g.x,g.y,g.z].every(Number.isFinite))return
      if(count<10){
        if(count&&Math.hypot(g.x-ox/count,g.y-oy/count,g.z-oz/count)>2){count=0;ox=oy=oz=0}
        ox+=g.x;oy+=g.y;oz+=g.z;count++
        if(count===10)setStatus('Kalibriert · Schütteln und Neigen aktiv')
        return
      }
      const now=performance.now(),a=e.acceleration
      const strength=a&&a.x!==null&&a.y!==null&&a.z!==null?Math.hypot(a.x,a.y,a.z):Math.abs(Math.hypot(g.x,g.y,g.z)-Math.hypot(ox,oy,oz)/count)
      if(strength>8)shaken=now
      else if(shaken&&now-shaken>=500){shaken=0;if(!document.hidden)window.dispatchEvent(new Event('islandshake'))}
      if(now-last>=150&&!document.hidden){last=now;const clamp=(v:number)=>Math.max(-1,Math.min(1,v/6));window.dispatchEvent(new CustomEvent('islandtilt',{detail:{x:clamp(g.x-ox/count),y:clamp(g.y-oy/count)}}))}
    }
    window.addEventListener('devicemotion',read)
    return ()=>{clearTimeout(timeout);window.removeEventListener('devicemotion',read)}
  },[active])
  return <details className="island-sensor"><summary>Steuerung · {active?'Sensor + Touch':'Touch'}</summary><p role="status">{available?status:'Touch aktiv. Sensorsteuerung benötigt HTTPS und ein kompatibles Handy.'}</p>{available&&<button className="alt" onClick={()=>{if(active){setActive(false);setStatus('Touch aktiv')}else void enable()}}>{active?'Nur Touch verwenden':'Sensor aktivieren und kalibrieren'}</button>}</details>
}
