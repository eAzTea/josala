import {useEffect,useRef,useState} from 'react'
import type {GameProps} from './party'
import type {SportState} from './sport'
import {Ghost} from './Art'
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
      const {act,s,active}=current.current;if(hit&&active)act(s.turn)
    }
    const timer=setInterval(()=>{if(!document.hidden&&performance.now()-last>3500){setMode('choose');setError('Kein Gyroskopsignal. Sensor erneut starten oder Touch wählen.')}},500)
    window.addEventListener('devicemotion',read);return ()=>{clearInterval(timer);window.removeEventListener('devicemotion',read)}
  },[mode,run])
  const ready=mode==='touch'||(mode==='sensor'&&cal==='ready')
  return <div><p role="status">{error||(mode==='sensor'?cal==='table'?'Display nach oben flach auf den Tisch legen. Eine Sekunde ruhig lassen.':cal==='trial'?'Handy aufnehmen, kurz ruhig halten, locker probeschwingen und wieder ruhig halten.':'Schwung erkannt · Controller kalibriert':mode==='touch'?'Touch-Steuerung aktiv.':available?'Wähle deine Steuerung.':'Bewegung braucht HTTPS und ein Handy mit Gyroskop. Touch ist verfügbar.')}</p>
    {ready&&(s.phase==='setup'?<button disabled={s.ready.includes(id)} onClick={()=>act('ready')}>{s.ready.includes(id)?'Bereit · warte auf Gegenüber':'Spielbereit'}</button>:mode==='touch'?<button disabled={!active} onClick={()=>act(s.turn)}>{active?action:'Warten …'}</button>:<strong>{active?action:'Blick zum Spielfeld'}</strong>)}
    {available&&<button className="alt" onClick={enable}>{mode==='sensor'?'Neu kalibrieren':'Bewegung aktivieren'}</button>}
    {mode!=='touch'&&<button className="alt" onClick={()=>{attempt.current++;setError('');setMode('touch')}}>Touch verwenden</button>}
    {mode==='sensor'&&<small>Handy festhalten. Eine kleine Bewegung aus dem Handgelenk reicht.</small>}</div>
}
export default function SportView({id,data,game,players,act}:GameProps){
  const s=data as SportState,volley=game==='volley',badminton=game==='badminton',table=game==='pingpong',name=players[s.side].name,live=s.phase==='set'||s.phase==='flight',action=badminton?(s.progress<.75?'Smash':'Clear'):s.phase==='set'?'Schmettern':volley?'Annehmen':'Zurückschlagen'
  if(id!=='display')return s.phase==='end'?<p>Spiel beendet · Ergebnis auf dem Hauptbildschirm</p>:<Controller {...{act,id,s,action}} active={live&&players[s.side].id===id}/>
  const t=s.progress,side=s.side?1:-1,travel=Math.min(1,t/(badminton?.65:volley?.64:.74)),x=s.phase==='set'?50+side*32:50+side*(2*travel-1)*32
  const arc=badminton?Math.sin(Math.PI*t)*(s.duration===1100?.45:1):s.phase==='set'||volley?Math.sin(Math.PI*travel):t<.68?Math.sin(Math.PI*t/.68):.32*Math.sin(Math.PI*Math.min(1,(t-.68)/.22))
  const title=s.phase==='setup'?`${s.ready.length}/2 Controller bereit`:s.phase==='intro'?`${Math.max(1,3-Math.floor(t*3))}`:s.phase==='end'?`${name} gewinnt!`:s.phase==='point'?`Punkt für ${name}`:`${name} · ${s.contact?action+'!':s.phase==='set'?'Ball gestellt':badminton?'Federball kommt':'Ball kommt'}`
  return <section className={`sp-arena ${badminton?'sp-badminton':volley?'sp-beach':table?'sp-table':'sp-court'}`} data-phase={s.phase}>
    <div className="sp-score"><span>{players[0].name}</span><b>{s.scores[0]} : {s.scores[1]}</b><span>{players[1].name}</span></div>
    <div className="sp-frame"><div className="sp-world" aria-hidden="true">
      <div className="sp-orb"/><svg className="sp-land" viewBox="0 0 800 300" preserveAspectRatio="none">
      {volley?<><path fill="#45677f" d="M0 157Q150 135 300 156T600 155T800 152V240H0Z"/><path stroke="#ffe5c3" opacity=".65" fill="none" d="M0 172q120-12 240 0t240 0t360 0"/><path fill="#30304f" d="M50 188q13-55 5-92-27 5-40 31 1-35 33-41-23-9-43 1 15-27 47-12-9-22-23-26 24-2 32 25 25-23 52-9-22 1-42 18 35-6 47 21-24-13-51-9 12 42 0 93Z"/></>:<><path fill="#39356d" d="M0 150V88l40 20 28-62 29 60 49-25 45 65 60-43 24 20 57-49 51 56 39-23 60 30 65-58 42 50 40-24 35 20 43-71 32 59 61-19v70Z"/><path fill="#211d49" d="M0 183v-44q70-36 140 0t140 0t140 0t140 0t140 0t140 0v50Z"/></>}
      {table?<g><path d="M160 207v59m480-59v59" stroke="#c0cce0" strokeWidth="13"/><path d="M155 171h490l45 48H110Z" fill="#187ea0" stroke="#e3fff9" strokeWidth="4"/><path d="M135 195h530" stroke="#cdf7ff"/><path d="M399 150l3 1v66l-3-1Z" fill="#fff"/></g>:<><path fill={volley?'#dd9c70':'#25827e'} d="M0 179Q400 161 800 179V300H0Z"/><path stroke="#fff2c7" strokeWidth="2" fill="none" d="M70 188H730L798 283H2ZM400 188V283M38 232H762"/>
      <path fill="#211735" opacity=".5" stroke="#fff" d="M396 205v-52l8 4v52Z"/></>}</svg>
      {players.map((p,i)=>{const stroke=s.stroke?.side===i?s.stroke:null,win=(s.phase==='end'||s.phase==='point')&&i===s.side
        return <div className={`sp-lane sp-p${i}`} key={p.id}><div className="sp-entry"><div className={win?'sp-cheer':''}><div key={stroke?.turn??-1} className={`sp-athlete ${stroke?'sp-'+stroke.move:''}`}><Ghost player={p} size={100}/>
          {!volley&&<svg className="sp-racket" viewBox="0 0 40 64"><path stroke="#ffd585" strokeWidth="6" d="m7 58 13-25"/><ellipse cx="25" cy="22" rx="11" ry="16" transform="rotate(22 25 22)" fill={table?'#eb614e':'#c8ffff70'} stroke="#fcf7cb" strokeWidth="3"/></svg>}
          {stroke&&<i className={`sp-impact ${stroke.hit?'':'sp-miss'}`}>{stroke.hit?(badminton?(stroke.move==='smash'?'Smash!':'Clear!'):'✦'):'Zu früh'}</i>}</div></div></div></div>})}
      {live&&<i className={`sp-ball ${s.contact?'sp-hot':''}`} style={{transform:badminton?`translate(-50%,-50%) rotate(${side*(-85+55*t)}deg)`:undefined,left:`${x}%`,top:`${(volley?58:66)-arc*(volley?44:34)}%`}}/>}
    </div><div key={s.phase==='intro'?title:badminton&&s.phase==='point'?s.turn:s.phase} className={`sp-call ${live?'sp-live':''}`}>{!live&&<small>{badminton?'FEDERFLUG-HALLE':volley?'MONDSCHEINSTRAND':table?'TISCHTENNIS':'IRRLICHT-ARENA'}</small>}{title}</div></div>
    <small>{table?'Kurzsatz bis 7 · zwei Punkte Vorsprung':'Erster auf 5 Punkte'} · {s.rally} Ballkontakte</small></section>
}
