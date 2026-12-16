import {useCallback,useEffect,useRef,useState} from 'react'
import type {GameProps} from './party'
import {SHOTS,windowFor,dragShot,type BasketState} from './basketball'
import './lanes.css'
import './basketball.css'
import * as THREE from 'three'
import GameStage from './GameStage'
import {setupCourt} from './basketballCourt'
import {racketSensor} from './racketSensor'

function MotionShot({release}:{release:()=>void}){
  const [enabled,enable]=useState(false),[note,setNote]=useState(''),[phase,setPhase]=useState('table')
  const current=useRef(release),request=useRef(0);current.current=release
  useEffect(()=>()=>{request.current++},[])
  async function start(){
    const token=++request.current
    const api=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>}
    try{if(api.requestPermission&&await api.requestPermission()!=='granted')throw Error()}
    catch{if(token===request.current)setNote('Kein Sensorzugriff. Der Wurfknopf bleibt verfügbar.');return}
    if(token===request.current){setPhase('table');setNote('');enable(true)}
  }
  useEffect(()=>{if(!enabled)return
    const sample=racketSensor();let last=performance.now()
    function read(e:DeviceMotionEvent){const g=e.accelerationIncludingGravity,r=e.rotationRate
      if(document.hidden||!g||!r)return
      const gravity=[g.x,g.y,g.z],rotation=[r.alpha,r.beta,r.gamma]
      const valid=(v:(number|null)[]):v is number[]=>v.every(n=>typeof n==='number'&&Number.isFinite(n))
      if(!valid(gravity)||!valid(rotation))return
      last=performance.now();const {phase,hit}=sample(last,gravity,rotation);setPhase(phase);if(hit)current.current()
    }
    const timer=setInterval(()=>{if(!document.hidden&&performance.now()-last>3500){setNote('Kein Gyroskopsignal. Nutze den Wurfknopf oder starte den Sensor erneut.');enable(false)}},500)
    window.addEventListener('devicemotion',read);return ()=>{clearInterval(timer);window.removeEventListener('devicemotion',read)}
  },[enabled])
  return <><small>Handy festhalten, nicht werfen. Der Wurfknopf funktioniert auch ohne Sensor.</small>
    {window.isSecureContext&&window.DeviceMotionEvent&&<button className="alt" onClick={enabled?()=>{enable(false);setNote('Touch-Steuerung aktiv.')}:start}>{enabled?'Nur Touch verwenden':'Bewegungswurf aktivieren'}</button>}
    <p role="status">{enabled?(phase==='table'?'Kalibrieren: Display nach oben flach auflegen und eine Sekunde ruhig lassen.':phase==='trial'?'Aufnehmen, kurz ruhig halten, das Handgelenk kurz kippen und wieder ruhig halten.':'Bereit: Im Zielfenster das Handgelenk kurz kippen.'):note}</p></>
}
function Court({state,name}:{state:BasketState;name?:string}){
  const current=useRef(state);current.current=state
  const setup=useCallback((scene:THREE.Scene,camera:THREE.PerspectiveCamera)=>setupCourt(scene,camera,()=>current.current),[])
  const t=state.lastPlayer?state.turns[state.lastPlayer]:null
  return <figure className="korb-court"><GameStage label="Flutlichtplatz mit Spieler, Basketball und Korb" setup={setup}/><figcaption key={`${state.lastPlayer}-${t?.shots}`} className={t?'korb-call':'korb-intro'}>{t?`${name}: ${t.last?`Korb! +${t.last}`:'Daneben!'}`:'Korbnacht'}</figcaption></figure>
}
function Pad({shoot,points}:{shoot:(aim:number,power:number)=>void;points:2|3}){
  const start=useRef<{id:number;x:number;y:number}|null>(null),[readout,show]=useState('Nach oben wischen')
  function measure(e:React.PointerEvent<HTMLDivElement>){const p=start.current;if(!p||p.id!==e.pointerId)return null
    const box=e.currentTarget.getBoundingClientRect();return dragShot((e.clientX-p.x)/box.width,(p.y-e.clientY)/box.height)
  }
  return <><p>Von unten gerade nach oben wischen und loslassen. Eine halbe Pad-Höhe ergibt Zielkraft 50. Seitlich wischen lenkt den Ball.</p>
    <div className="korb-pad" onPointerDown={e=>{if(start.current||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);start.current={id:e.pointerId,x:e.clientX,y:e.clientY};show('Zielen …')}} onPointerMove={e=>{const s=measure(e);if(s)show(`${s.aim} mit Kraft ${s.power}`)}} onPointerUp={e=>{const s=measure(e);if(!s)return;start.current=null;if(s.power<8){show('Zu kurz – weiter nach oben wischen');return}show('Nach oben wischen');shoot(s.aim,s.power)}} onLostPointerCapture={e=>{if(start.current?.id===e.pointerId){start.current=null;show('Nach oben wischen')}}}>
    <b>{points===2?'Zweier':'Dreier'} ↑</b><span>{readout}</span></div></>
}
function Shot({shoot}:{shoot:(points:2|3,aim:number,power?:number)=>void}){
  const [aim,setAim]=useState(0),[points,setPoints]=useState<2|3>(2)
  useEffect(()=>{const start=performance.now(),timer=setInterval(()=>setAim(100-Math.abs(100-Math.floor((performance.now()-start)/12)%200)),30);return ()=>clearInterval(timer)},[])
  const width=windowFor(points)
  return <><MotionShot release={()=>shoot(points,aim)}/><button className="alt" aria-pressed={points===3} onClick={()=>setPoints(points===2?3:2)}>Dreier versuchen</button>
    <Pad points={points} shoot={(aim,power)=>shoot(points,aim,power)}/>
    <p>Alternativ per Knopf oder Sensor auf die Mitte zielen: {50-width} bis {50+width} trifft.</p>
    <div className="lane-meter" aria-hidden="true"><i style={{left:'50%',width:`${2*width}%`}}/><b style={{left:`${aim}%`}}/></div>
    <button onClick={()=>shoot(points,aim)}>{points===2?'Zweier':'Dreier'} werfen ({aim})</button></>
}
export default function BasketballView({players,id,data,act}:GameProps){
  const {turns,closed,lastPlayer}=data as BasketState,t=turns[id],ranking=[...players].sort((a,b)=>turns[b.id].score-turns[a.id].score)
  const who=players.find(p=>p.id===lastPlayer)
  return <section><h3>{closed?'Schlusspfiff':'Korbnacht'}</h3>{id==='display'&&<Court state={data as BasketState} name={who?.name}/>}
    {t&&t.last!==null&&<p role="status">{t.last?`Treffer! +${t.last}`:'Daneben!'}</p>}
    {t&&!closed&&(t.shots<SHOTS?<><p>Wurf {t.shots+1} von {SHOTS}</p><Shot shoot={(points,aim,power=50)=>act({shot:t.shots,points,aim,power})}/></>:<p>Alle Würfe gespielt. Die anderen werfen noch.</p>)}
    <ol>{ranking.map(p=><li key={p.id}>{p.name}: {turns[p.id].score} Punkte</li>)}</ol>
    {closed&&<strong className="korb-result">Gewonnen: {ranking.filter(p=>turns[p.id].score===turns[ranking[0].id].score).map(p=>p.name).join(' & ')}</strong>}
    {id==='host'&&!closed&&<button className="alt" onClick={()=>{if(confirm('Partie für alle vorzeitig beenden?'))act('close')}}>Partie beenden</button>}
  </section>
}
