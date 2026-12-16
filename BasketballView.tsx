import {useEffect,useRef,useState} from 'react'
import type {GameProps} from './party'
import {SHOTS,windowFor,type BasketState,type BasketTurn} from './basketball'
import './lanes.css'
import './basketball.css'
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
function Court({turn,name}:{turn?:BasketTurn;name?:string}){
  const hit=!!turn?.last,shot=!!turn?.shots,path=hit?'M48 112 Q149 -48 251 66 Q253 83 254 98':'M48 112 Q140 -35 238 64 Q215 38 193 112'
  return <figure className="korb-court"><svg viewBox="0 0 320 145" role="img" aria-label="Flutlichtplatz mit Korb auf der rechten Seite">
    <rect width="320" height="145" fill="#171e40"/><circle cx="72" cy="25" r="13" fill="#ffe0aa"/><path d="M0 82V54h22V42h17v28h29V50h22v14h27V46h33v21h24V38h23v27h34V54h21v17h31V45h37v40Z" fill="#37416a"/>
    <path d="M0 83h320v62H0Z" fill="#196b70"/><path d="M-12 138 34 88h246l50 50Zm220 0-13-27h76l20 27m-83-26q37-25 63 0" fill="none" stroke="#bde5cc" strokeWidth="2"/>
    <path d="M277 104V39h-5v23" fill="none" stroke="#9be9e1" strokeWidth="4"/><path d="M263 31h9v34h-9z" fill="#e4f7e6"/>
    {shot&&<path d={path} fill="none" stroke="#ffdba1" strokeDasharray="3 4" opacity=".8"/>}
    <g key={turn?.shots} className={shot?(hit?'korb-hit':'korb-miss'):''}>
      <path className="korb-net" d="m238 66 5 15h15l6-15m-22 4 10 11m9-11-10 11" fill="none" stroke="#fff6df" strokeWidth="2"/>
      <ellipse className="korb-rim" cx="251" cy="65" rx="14" ry="3" fill="none" stroke="#ff864c" strokeWidth="3"/>
      <g className={shot?'korb-ball':''} style={shot?{offsetPath:`path('${path}')`}:undefined} transform={shot?undefined:'translate(48 112)'}><circle r="6" fill="#ffad56" stroke="#542e3d"/><path d="M-5 0H5M0-5v10" stroke="#542e3d"/></g>
    </g></svg><figcaption key={`${name}-${turn?.shots}`} className={shot?'korb-call':'korb-intro'}>{shot?`${name} · ${hit?`Korb! +${turn?.last}`:'Daneben!'}`:'Flutlicht an · Willkommen zur Korbnacht'}</figcaption></figure>
}
function Shot({shoot}:{shoot:(points:2|3,aim:number)=>void}){
  const [aim,setAim]=useState(0),[points,setPoints]=useState<2|3>(2)
  useEffect(()=>{const start=performance.now(),timer=setInterval(()=>setAim(100-Math.abs(100-Math.floor((performance.now()-start)/12)%200)),30);return ()=>clearInterval(timer)},[])
  const width=windowFor(points)
  return <><MotionShot release={()=>shoot(points,aim)}/><button className="alt" aria-pressed={points===3} onClick={()=>setPoints(points===2?3:2)}>Dreier versuchen</button>
    <p>Ziele auf die Mitte: {50-width} bis {50+width} trifft.</p>
    <div className="lane-meter" aria-hidden="true"><i style={{left:'50%',width:`${2*width}%`}}/><b style={{left:`${aim}%`}}/></div>
    <button onClick={()=>shoot(points,aim)}>{points===2?'Zweier':'Dreier'} werfen · {aim}</button></>
}
export default function BasketballView({players,id,data,act}:GameProps){
  const {turns,closed,lastPlayer}=data as BasketState,t=turns[id],ranking=[...players].sort((a,b)=>turns[b.id].score-turns[a.id].score)
  const shooter=t?id:lastPlayer,who=players.find(p=>p.id===shooter)
  return <section><h3>{closed?'Schlusspfiff':'Korbnacht'}</h3><Court key={shooter??'intro'} turn={shooter?turns[shooter]:undefined} name={who?.name}/>
    {t&&t.last!==null&&<p role="status">{t.last?`Treffer! +${t.last}`:'Daneben!'} · Gesamt: {t.score}</p>}
    {t&&!closed&&(t.shots<SHOTS?<><p>Wurf {t.shots+1} von {SHOTS}</p><Shot shoot={(points,aim)=>act({shot:t.shots,points,aim})}/></>:<p>Alle Würfe gespielt. Die anderen werfen noch.</p>)}
    <ol>{ranking.map(p=><li key={p.id}>{p.name}: {turns[p.id].score} Punkte · {turns[p.id].shots}/{SHOTS} Würfe</li>)}</ol>
    {closed&&<strong className="korb-result">Gewonnen: {ranking.filter(p=>turns[p.id].score===turns[ranking[0].id].score).map(p=>p.name).join(' & ')}</strong>}
    {id==='host'&&!closed&&<button className="alt" onClick={()=>{if(confirm('Partie für alle vorzeitig beenden?'))act('close')}}>Partie beenden</button>}
  </section>
}
