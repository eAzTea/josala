import {tiltDelta} from './tiltDelta'
﻿import {useEffect, useRef, useState} from 'react'
import type {GameProps} from './party'
import type {MotionView} from './motion'
import {Ghost} from './Art'
import './motion.css'

function Controls({act,game}:Pick<GameProps,'act'|'game'>){
  const send = useRef(act)
  useEffect(()=>{ send.current = act },[act])
  const axis = useRef<number|null>(null)
  const [level,setLevel] = useState(0)
  const [gain,setGain] = useState(100)
  const [sensor,setSensor] = useState(false)
  const [message,setMessage] = useState('')
  const origin = useRef<number|null>(null)
  const request = useRef(0)
  const available = window.isSecureContext && !!window.DeviceOrientationEvent
  useEffect(()=>{
    const timer = setInterval(()=>{
      if(axis.current!==null && !document.hidden){
        setLevel(axis.current)
        send.current(axis.current)
      }
    },100)
    return ()=>{clearInterval(timer); request.current++}
  },[])
  function touch(value:number,reason=''){
    request.current++
    setSensor(false)
    setMessage(reason)
    axis.current = value
    setLevel(value)
  }
  async function enable(){
    const token = ++request.current
    const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}
    try {
      if(api.requestPermission && await api.requestPermission()!=='granted') throw Error()
      if(token!==request.current) return
      origin.current = null
      setSensor(true)
      setMessage('Gerät ruhig halten …')
    } catch {
      if(token===request.current) setMessage('Kein Zugriff – nutze den Regler.')
    }
  }
  useEffect(()=>{
    if(!sensor) return
    let last = Date.now(), previousAngle:number|undefined
    function read({beta,gamma}:DeviceOrientationEvent){
      const angle = screen.orientation?.angle ?? window.orientation ?? 0
      const raw = angle%180 ? beta : gamma
      if(raw===null || !Number.isFinite(raw)) return
      last = Date.now()
      const tilt = raw * ([-90,180,270].includes(angle) ? -1 : 1)
      if(origin.current===null || previousAngle!==angle){
        previousAngle = angle
        origin.current = tilt
        setMessage('Kalibriert · nach links oder rechts neigen')
      }
      axis.current = Math.max(-1,Math.min(1,tiltDelta(tilt,origin.current)*gain/2500))
    }
    function reset(){ origin.current = null; axis.current = null }
    const timer = setInterval(()=>{
      if(Date.now()-last>2200) touch(0,'Kein Sensorsignal – nutze den Regler.')
    },300)
    window.addEventListener('deviceorientation',read)
    window.addEventListener('orientationchange',reset)
    return ()=>{
      clearInterval(timer)
      window.removeEventListener('deviceorientation',read)
      window.removeEventListener('orientationchange',reset)
    }
  },[sensor,gain])
  return <div className="mo-controls">
    <label>← {game==='duel'?'Position wählen':'Gegensteuern'} →
      <input type="range" min={-100} max={100} value={Math.round(level*100)}
        onPointerDown={()=>touch(level)} onChange={e=>touch(e.target.valueAsNumber/100)}
        onPointerCancel={()=>touch(0)}/>
    </label>
    {game==='balance' && <button type="button" onClick={()=>touch(0)}>Regler zentrieren</button>}
    {available && (sensor ? <>
      <button onClick={()=>{origin.current=null;setMessage('Gerät ruhig halten …')}}>Neu kalibrieren</button>
      <button onClick={()=>touch(0)}>Nur Touch</button>
      <label>Empfindlichkeit · {gain} %<input type="range" min={50} max={200} step={10} value={gain} onChange={e=>setGain(e.target.valueAsNumber)}/></label>
    </> : <button onClick={enable}>Neigung aktivieren</button>)}
    <div role="status">{available ? message || 'Optional: Gerät gerade halten und aktivieren.' : window.isSecureContext ? 'Touch aktiv · kein Sensor verfügbar' : 'Touch aktiv · Neigung braucht HTTPS'}</div>
  </div>
}

const position = (x:number)=>`${50+x*50}%`
export default function Motion({id,players,data,act,game}:GameProps){
  const {lanes,practice,seconds,target,wind} = data as MotionView
  const mine = lanes.find(l=>l.id===id)
  const duel = game==='duel', end = seconds===0
  const ordered = [...lanes].sort((a,b)=>end ? b.points-a.points : Number(b===mine)-Number(a===mine))
  const visible = !end && mine && !duel ? [mine] : ordered
  return <div className={`mo-game ${duel?'mo-duel':'mo-balance'} ${visible.length>6?'mo-many':''}`}>
    <div className="mo-clock">{end ? ordered[0].points===ordered[1].points ? 'Gleichstand!' : 'Endstand' : <>{practice?'Training · Start in':'Spielzeit'} <strong key={seconds}>{seconds} s</strong></>}</div>
    {!end && <div>{duel?'Folge dem Licht! Im Zielfeld punktet, wer näher am Strich ist.':'Halte deinen Geist in der wandernden Lichtzone. Steuere gegen den Wind!'}
      {!duel && <b className="mo-wind">Wind {wind<0?'←':'→'} {Math.round(Math.abs(wind)*100)} %</b>}
    </div>}
    {!mine && id!=='display' && <b>Du schaust zu · Bei Revanche wechselt das Paar.</b>}
    <div className={`mo-lanes ${duel&&lanes.length===2?'mo-pair':''}`}>
      {visible.map(lane=>{
        const player = players.find(p=>p.id===lane.id)!
        const winner = end && lane.points===ordered[0].points
        return <div key={lane.id} className={`mo-lane ${lane===mine?'mo-self':''} ${winner?'mo-win':''}`}>
          <div className="mo-label">{end && <><Ghost player={player} size={36}/>{winner?'★':`${ordered.findIndex(l=>l.points===lane.points)+1}.`}</>}
            <span>{player.name}{lane===mine?' · Du':''}</span>
            <b>{!end && lane.scoring?'＋ ':''}{lane.points} P.</b>
          </div>
          {!end && <div className={`mo-world ${lane.scoring?'mo-lit':''}`} aria-hidden="true">
            {duel ? <div className="mo-grid"/> : <div className="mo-gust" style={{animationDirection:wind<0?'reverse':'normal',opacity:Math.abs(wind)+.15}}/>}
            <div className="mo-track">
              <div className="mo-target" style={{left:position(target)}}/>
              <div className="mo-ghost" style={{left:position(lane.x)}}><Ghost player={player} size={64}/></div>
            </div>
          </div>}
        </div>
      })}
    </div>
    {mine && !end && <Controls act={act} game={game}/>}
  </div>
}
