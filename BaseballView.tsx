import {useEffect,useRef,useState} from 'react'
import type {GameProps} from './party'
import type {BaseballState} from './baseball'
import {baseballSensor,speedNames} from './baseballSensor'
import BaseballPad from './BaseballPad'
import Stadium from './BaseballStadium'
import './baseball.css'

const curveName=(v:number)=>v<0?'Linkskurve':v>0?'Rechtskurve':'Gerade'
function Controller({s,id,act}:{s:BaseballState;id:string;act:GameProps['act']}){
  const [mode,modeTo]=useState<'choose'|'motion'|'touch'>('choose'),[phase,setPhase]=useState('table'),[error,setError]=useState('')
  const permission=useRef(0),current=useRef({s,id,act});current.current={s,id,act}
  const available=window.isSecureContext&&!!window.DeviceMotionEvent,bat=id===s.batter
  useEffect(()=>()=>{permission.current++},[])
  async function enable(){const token=++permission.current
    try{const api=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>};if(api.requestPermission&&await api.requestPermission()!=='granted')throw Error();if(token===permission.current){setError('');setPhase('table');modeTo('motion')}}catch{if(token===permission.current)setError('Bewegung nicht freigegeben. Erneut versuchen oder Touch wählen.')}
  }
  useEffect(()=>{if(mode!=='motion')return
    const sample=baseballSensor();let last=performance.now(),gesturePitch=-1
    function read(e:DeviceMotionEvent){const g=e.accelerationIncludingGravity,r=e.rotationRate,a=e.acceleration
      if(document.hidden||!g||!r)return
      const gravity=[g.x,g.y,g.z],rotation=[r.alpha,r.beta,r.gamma],valid=(v:(number|null)[]):v is number[]=>v.every(n=>typeof n==='number'&&Number.isFinite(n))
      if(!valid(gravity)||!valid(rotation))return
      last=performance.now();const {phase,ball, onset}=sample(last,gravity,rotation,Math.hypot(a?.x??0,a?.y??0,a?.z??0));setPhase(phase)
      const {s,id,act}=current.current,bat=s.batter===id,active=s.armed&&(bat?!!s.ball:!s.ball)
      if(onset){gesturePitch=active?s.pitch:-1;if(bat&&active)act({pitch:s.pitch,action:'swing'})}
      if(ball&&!bat&&active&&gesturePitch===s.pitch)act({pitch:s.pitch,action:'throw',...ball})
    }
    const timer=setInterval(()=>{if(!document.hidden&&performance.now()-last>3500){modeTo('choose');setError('Keine verwertbaren Sensordaten. Erneut versuchen oder Touch wählen.')}},500)
    window.addEventListener('devicemotion',read);return ()=>{clearInterval(timer);window.removeEventListener('devicemotion',read)}
  },[mode])
  const ready=mode==='touch'||mode==='motion'&&phase==='ready'
  return <><p role="status">{error||(mode==='motion'?phase==='table'?'Display nach oben flach auf den Tisch legen und eine Sekunde ruhen lassen.':phase==='trial'?'Handy aufnehmen, ruhig halten, locker probeschwingen und in neutraler Spielhaltung wieder ruhig halten.':'Bewegung aktiv. Handy festhalten, nicht loslassen.':mode==='choose'?(available?'Das Handy ist dein Controller.':'Sensoren benötigen HTTPS und ein kompatibles Handy.'):'Touch-Ersatz aktiv.')}</p>
    {mode!=='motion'&&available&&<button onClick={enable}>Bewegung aktivieren</button>}
    {mode!=='touch'&&<button className="alt" onClick={()=>{permission.current++;setError('');modeTo('touch')}}>Mit Touch spielen</button>}
    {ready&&(bat?!s.armed?<button onClick={()=>act({pitch:s.pitch,action:'ready'})}>Bereit zum Schlagen</button>:s.ball?mode==='touch'?<BaseballPad key={s.pitch} pitch={s.pitch} bat act={act}/>:<strong>Schwinge, wenn der Ball den Ring erreicht!</strong>:<p>Warte auf den Wurf.</p>:!s.armed?<p>Warte auf Schlagbereitschaft.</p>:!s.ball?mode==='motion'?<p>Gerade halten oder seitlich neigen (ab 20°: Kurve). Kurz ruhig halten, dann locker werfen. Drehen beim Wurf verändert die Kurve; ein schnellerer Schwung beschleunigt den Ball.</p>:<BaseballPad key={s.pitch} pitch={s.pitch} bat={false} act={act}/>:<p>Ball unterwegs.</p>)}
  </>
}
export default function BaseballView({players,data,id,act}:GameProps){
  const s=data as BaseballState,end=s.pitch===6,[a,b]=players,name=(key:string)=>players.find(p=>p.id===key)?.name
  return <section className="bb-field"><h3>{end?'Endstand':`${name(s.batter)} am Schlag`}</h3><p>{a.name} {s.runs[a.id]} : {s.runs[b.id]} {b.name}</p>
    {s.last&&<p role="status">{s.last.hit?`Homerun für ${name(s.last.batter)}!`:'Strike!'}</p>}
    <Stadium s={s}/>{s.ball&&<strong>{curveName(s.ball.curve)} ({speedNames[s.ball.speed]})</strong>}
    {end?<strong>{s.runs[a.id]===s.runs[b.id]?'Unentschieden!':`${s.runs[a.id]>s.runs[b.id]?a.name:b.name} gewinnt!`}</strong>:id==='display'?<p>{s.ball?'Ball im Flug':s.armed?'Bereit für den Wurf':'Schlagperson macht sich bereit'}</p>:<Controller s={s} id={id} act={act}/>}
  </section>
}
