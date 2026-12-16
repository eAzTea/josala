import {tableMatch} from './TableMatch'
import {useEffect,useMemo,useRef,useState} from 'react'
import GameStage from './GameStage'
import {netSportSetup} from './NetSportScene'
import type {GameProps} from './party'
import type {SportState} from './sport'

import './sport.css'
import {racketSensor} from './racketSensor'

function Controller({act,id,s,action,active}:{act:GameProps['act'];id:string;s:SportState;action:string;active:boolean}){
  const [mode,setMode]=useState<'choose'|'sensor'|'touch'>('choose'),[cal,setCal]=useState<'table'|'trial'|'ready'>('table'),[error,setError]=useState(''),[run,restart]=useState(0)
  const attempt=useRef(0),current=useRef({act,s,active});current.current={act,s,active}
  const available=window.isSecureContext&&!!window.DeviceMotionEvent
  useEffect(()=>()=>{attempt.current++},[])
  async function enable(){const token=++attempt.current
    try{const api=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>}
      if(api.requestPermission&&await api.requestPermission()!=='granted')throw Error()
      if(token===attempt.current){setError('');setCal('table');setMode('sensor');restart(v=>v+1)}
    }catch{if(token===attempt.current)setError('Kein Sensorzugriff. Du kannst per Touch spielen.')}
  }
  useEffect(()=>{if(mode!=='sensor')return
    const sample=racketSensor();let last=performance.now()
    function read(e:DeviceMotionEvent){const g=e.accelerationIncludingGravity,r=e.rotationRate
      if(document.hidden||!g||!r)return
      const gravity=[g.x,g.y,g.z],rotation=[r.alpha,r.beta,r.gamma]
      const valid=(v:(number|null)[]):v is number[]=>v.every(n=>typeof n==='number'&&Number.isFinite(n))
      if(!valid(gravity)||!valid(rotation))return
      last=performance.now();const {phase,hit}=sample(last,gravity,rotation);setCal(phase)
      const {act,s,active}=current.current;if(hit&&active)act({turn:s.turn,aim:Math.max(-1,Math.min(1,rotation[1]/150))})
    }
    const timer=setInterval(()=>{if(!document.hidden&&performance.now()-last>3500){setMode('choose');setError('Kein Gyroskopsignal. Sensor erneut starten oder Touch wählen.')}},500)
    window.addEventListener('devicemotion',read);return ()=>{clearInterval(timer);window.removeEventListener('devicemotion',read)}
  },[mode,run])
  const ready=mode==='touch'||(mode==='sensor'&&cal==='ready')
  const finger=useRef<{x:number;y:number;turn:number;pointer:number}|null>(null)
  const [touch,setTouch]=useState<{x:number;y:number}|null>(null)
  const label=s.phase==='serve'?'Aufschlagen':action
  return <div><p role="status">{error||(mode==='sensor'?cal==='table'?'Display nach oben flach auf den Tisch legen. Eine Sekunde ruhig lassen.':cal==='trial'?'Handy aufnehmen, kurz ruhig halten, locker probeschwingen und wieder ruhig halten.':'Controller kalibriert':mode==='touch'?'Touch-Steuerung aktiv.':available?'Wähle deine Steuerung.':'Bewegung braucht HTTPS und ein Handy mit Gyroskop. Touch ist verfügbar.')}</p>
    {ready&&(s.phase==='setup'?<button disabled={s.ready.includes(id)} onClick={()=>act('ready')}>{s.ready.includes(id)?'Warte auf Gegenüber':'Spielbereit'}</button>:mode==='touch'?<button className="sp-pad" disabled={!active} onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;finger.current={x:e.clientX,y:e.clientY,pointer:e.pointerId,turn:s.turn};e.currentTarget.setPointerCapture(e.pointerId);setTouch({x:0,y:0})}} onPointerMove={e=>{const f=finger.current;if(f&&f.pointer===e.pointerId)setTouch({x:e.clientX-f.x,y:e.clientY-f.y})}} onPointerCancel={()=>{finger.current=null;setTouch(null)}} onPointerUp={e=>{const f=finger.current;finger.current=null;setTouch(null);if(!f||f.pointer!==e.pointerId||f.turn!==s.turn)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;if(Math.hypot(dx,dy)>=18)act({turn:s.turn,aim:Math.max(-1,Math.min(1,dx/(e.currentTarget.clientWidth*.35)))})}} onClick={e=>{if(e.detail===0)act({turn:s.turn,aim:0})}}><small>{active?'DEIN ZUG':'GEGENSEITE AM ZUG'}</small><b>{active?label:'Bereithalten'}</b><span>{active?(touch?('Ziel: '+(touch.x < -15?'links':touch.x>15?'rechts':'Mitte')):'Zum Schlag wischen, seitlich zielen'):'Blick zur Arena'}</span></button>:<strong>{active?action:'Blick zum Spielfeld'}</strong>)}
    {available&&<button className="alt" onClick={enable}>{mode==='sensor'?'Neu kalibrieren':'Bewegung aktivieren'}</button>}
    {mode!=='touch'&&<button className="alt" onClick={()=>{attempt.current++;setError('');setMode('touch')}}>Touch verwenden</button>}
    {mode==='sensor'&&<small>Handy festhalten. Eine kleine Bewegung aus dem Handgelenk reicht.</small>}</div>
}
export default function SportView({id,data,game,players,act}:GameProps){
  const s=data as SportState,volley=game==='volley',badminton=game==='badminton',table=game==='pingpong',name=players[s.side].name,live=s.phase==='set'||s.phase==='flight'||s.phase==='serve',action=badminton?(s.progress<.75?'Smash':'Clear'):s.phase==='set'?'Schmettern':volley?'Annehmen':'Zurückschlagen'
  const stateRef=useRef(s);stateRef.current=s
  const c0=players[0].color,c1=players[1].color
  const setup=useMemo(()=>game==='pingpong'?tableMatch(stateRef,[{color:c0},{color:c1}]):netSportSetup(game,stateRef,[{color:c0},{color:c1}]),[game,c0,c1])
  if(id!=='display')return s.phase==='end'?<p>Ergebnis auf dem Hauptbildschirm</p>:<Controller {...{act,id,s,action}} active={live&&players[s.side].id===id}/>
  const t=s.progress
  const title=s.phase==='setup'?`${s.ready.length}/2 Controller bereit`:s.phase==='serve'?`${name} schlägt auf`:s.phase==='intro'?`${Math.max(1,3-Math.floor(t*3))}`:s.phase==='end'?`${name} gewinnt!`:s.phase==='point'?`Punkt für ${name}`:`${name}: ${s.contact?action+'!':s.phase==='set'?'Ball gestellt':badminton?'Federball kommt':'Ball kommt'}`
  return <section className={`sp-arena ${badminton?'sp-badminton':volley?'sp-beach':table?'sp-table':'sp-court'}`} data-phase={s.phase}>
    <div className="sp-score"><span>{players[0].name}</span><b>{s.scores[0]} : {s.scores[1]}</b><span>{players[1].name}</span></div>
    <GameStage label={name+' – '+game} setup={setup}/><h3 role="status" className="net-call">{title}</h3></section>
}
