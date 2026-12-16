import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {GameProps} from './party'
import type {BaseballState} from './baseball'
import {baseballSensor,flightMs,speedNames,type BallSpeed} from './baseballSensor'
import './baseball.css'

const curveName=(v:number)=>v<0?'Linkskurve':v>0?'Rechtskurve':'Gerade'
function Controller({s,id,act}:{s:BaseballState;id:string;act:GameProps['act']}){
  const [mode,modeTo]=useState<'choose'|'motion'|'touch'>('choose'),[phase,setPhase]=useState('table'),[error,setError]=useState(''),[speed,setSpeed]=useState<BallSpeed>('normal')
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
    {ready&&(bat?!s.armed?<button onClick={()=>act({pitch:s.pitch,action:'ready'})}>Bereit zum Schlagen</button>:s.ball?mode==='touch'?<button onClick={()=>act({pitch:s.pitch,action:'swing'})}>Schlagen</button>:<strong>Schwinge, wenn der Ball den Ring erreicht!</strong>:<p>Warte auf den Wurf.</p>:!s.armed?<p>Warte auf Schlagbereitschaft.</p>:!s.ball?mode==='motion'?<p>Gerade halten oder seitlich neigen (ab 20°: Kurve). Kurz ruhig halten, dann locker werfen. Drehen beim Wurf verändert die Kurve; ein schnellerer Schwung beschleunigt den Ball.</p>:<><label>Tempo <select value={speed} onChange={e=>setSpeed(e.target.value as BallSpeed)}>{(Object.keys(speedNames) as BallSpeed[]).map(k=><option key={k} value={k}>{speedNames[k]}</option>)}</select></label><div className="bb-zones">{([-1,0,1] as const).map(curve=><button key={curve} onClick={()=>act({pitch:s.pitch,action:'throw',speed,curve})}>{curveName(curve)}</button>)}</div></>:<p>Ball unterwegs.</p>)}
  </>
}
function Stadium({s}:{s:BaseballState}){
  const [contact,setContact]=useState(false),speed=s.ball?.speed
  useEffect(()=>{setContact(false);if(!speed)return;const timer=setTimeout(()=>setContact(true),Math.max(0,flightMs[speed]-s.elapsed-150));return ()=>clearTimeout(timer)},[s.pitch,speed,s.elapsed])
  return <div className="bb-flight" style={s.ball?{'--bend':`${s.ball.curve*30}%`,'--time':`${flightMs[s.ball.speed]}ms`,'--delay':`${-s.elapsed}ms`} as CSSProperties:undefined}>
    <svg aria-hidden="true" viewBox="0 0 400 150" preserveAspectRatio="none"><path fill="#172c50" d="M0 0h400v50H0z"/><path fill="#497869" d="M0 30q200 45 400 0v120H0z"/><path fill="#ae7555" d="m200 141-98-56 98-41 98 41z"/><path fill="#33816b" d="m200 125-70-40 70-30 70 30z"/><path stroke="#ffdf8b" strokeWidth="4" d="M18 42V12h26m338 30V12h-26"/><path stroke="white" fill="none" d="m5 48 195 93 195-93"/></svg>
    <i/>{s.ball?<><span className="bb-arm" aria-hidden="true"/><b aria-hidden="true">&#9918;</b><em>{contact?'Jetzt schlagen!':'Ball unterwegs'}</em></>:s.last?<em className="bb-result" key={s.pitch}>{s.last.hit?'Homerun!':'Strike!'}</em>:<em className="bb-intro">Flutlicht-Duell</em>}
    {!s.ball&&s.last?.hit&&<span key={'hit'+s.pitch} className="bb-hit" aria-hidden="true">&#9918;</span>}
  </div>
}
export default function BaseballView({players,data,id,act}:GameProps){
  const s=data as BaseballState,end=s.pitch===6,[a,b]=players,name=(key:string)=>players.find(p=>p.id===key)?.name
  return <section className="bb-field"><h3>{end?'Endstand':`Wurf ${s.pitch+1} von 6 · ${name(s.batter)} am Schlag`}</h3><p>{a.name} {s.runs[a.id]} : {s.runs[b.id]} {b.name}</p>
    {s.last&&<p role="status">{s.last.hit?`Homerun für ${name(s.last.batter)}!`:'Strike!'} · {speedNames[s.last.ball.speed]} · {curveName(s.last.ball.curve)}</p>}
    <Stadium s={s}/>{s.ball&&<strong>{speedNames[s.ball.speed]} · {curveName(s.ball.curve)}</strong>}
    {end?<strong>{s.runs[a.id]===s.runs[b.id]?'Unentschieden!':`${s.runs[a.id]>s.runs[b.id]?a.name:b.name} gewinnt!`}</strong>:id==='display'?<p>{s.ball?'Ball im Flug':s.armed?'Bereit für den Wurf':'Schlagperson macht sich bereit'}</p>:<Controller s={s} id={id} act={act}/>}
  </section>
}
