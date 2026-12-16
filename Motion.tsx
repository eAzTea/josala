import MotionStage from './MotionStage'
import {tiltDelta} from './tiltDelta'
import {useEffect, useRef, useState} from 'react'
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
  function move(e:React.PointerEvent<HTMLDivElement>){
    const {left,width}=e.currentTarget.getBoundingClientRect()
    if(width)touch(Math.max(-1,Math.min(1,2*(e.clientX-left)/width-1)))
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
      if(token===request.current) setMessage('Kein Zugriff – nutze das Touchpad.')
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
        setMessage('Kalibriert')
      }
      axis.current = Math.max(-1,Math.min(1,tiltDelta(tilt,origin.current)*gain/2500))
    }
    function reset(){ origin.current = null; axis.current = null }
    const timer = setInterval(()=>{
      if(Date.now()-last>2200) touch(0,'Kein Sensorsignal – nutze das Touchpad.')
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
    <div className="mo-pad" role="slider" tabIndex={0} aria-label={game==='duel'?'Position wählen':'Gegensteuern'} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(level*100)}
      onPointerDown={e=>{if(e.isPrimary){e.currentTarget.setPointerCapture(e.pointerId);move(e)}}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)}}
      onPointerUp={e=>{if(e.isPrimary){if(game==='balance')touch(0);else move(e)}}} onPointerCancel={e=>{if(e.isPrimary)touch(0)}}
      onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End',' '].includes(e.key)){e.preventDefault();touch(e.key==='Home'?-1:e.key==='End'?1:e.key===' '?0:Math.max(-1,Math.min(1,level+(e.key==='ArrowRight'?.1:-.1))))}}}>
      <span>← {game==='duel'?'Zur Position ziehen':'Zum Gegensteuern ziehen'} →</span><i style={{left:position(level)}}/>
    </div>
    {available && (sensor ? <>
      <button onClick={()=>{origin.current=null;setMessage('Gerät ruhig halten …')}}>Neu kalibrieren</button>
      <button onClick={()=>touch(0)}>Nur Touch</button>
      <label>Empfindlichkeit: {gain} %<input type="range" min={50} max={200} step={10} value={gain} onChange={e=>setGain(e.target.valueAsNumber)}/></label>
    </> : <button onClick={enable}>Neigung aktivieren</button>)}
    <div role="status">{available ? message || 'Optional: Gerät gerade halten und aktivieren.' : window.isSecureContext ? 'Kein Sensor verfügbar. Touch ist aktiv.' : 'Neigung braucht HTTPS. Touch ist aktiv.'}</div>
  </div>
}

const position = (x:number)=>`${50+x*50}%`
export default function Motion({id,players,data,act,game}:GameProps){
  const {lanes,practice,seconds,target,wind} = data as MotionView
  const mine = lanes.find(l=>l.id===id)
  const duel = game==='duel', end = seconds===0
  const ordered = [...lanes].sort((a,b)=>end ? b.points-a.points : Number(b===mine)-Number(a===mine))
  const visible = !end && mine && !duel ? [mine] : ordered
  if(id!=='display') return <section className={`mo-game mo-controller ${duel?'mo-duel':'mo-balance'}`}>
    <div className="mo-clock">{end?ordered[0]?.points===ordered[1]?.points?'Gleichstand!':'Endstand':<>{practice?'Start in':'Spielzeit'} <strong key={seconds}>{seconds} s</strong></>}</div>
    {mine?<>
      {end?<div className="mo-controller-results">{ordered.map((lane,index)=><div key={lane.id} className={lane===mine?'mo-controller-self':''}><span>{index+1}. {players.find(p=>p.id===lane.id)?.name}</span><b>{lane.points} Punkte</b></div>)}</div>:<>
        <div className="mo-controller-card"><b>{mine.points} Punkte</b><span>{duel?'Ziehe den Regler zum Licht. Wer im Zielfeld näher dran ist, punktet.':'Halte deinen Geist in der Lichtzone. Steuere mit dem Finger gegen den Wind.'}</span>{mine.scoring&&<strong role="status">Du bist im Zielfeld!</strong>}</div>
        <Controls act={act} game={game}/>
      </>}
    </>:<p>Du schaust zu. Die Runde läuft auf dem Bildschirm.</p>}
  </section>
  return <div className={`mo-game ${duel?'mo-duel':'mo-balance'} ${visible.length>6?'mo-many':''}`}>
    <div className="mo-clock">{end ? ordered[0].points===ordered[1].points ? 'Gleichstand!' : 'Endstand' : <>{practice?'Start in':'Spielzeit'} <strong key={seconds}>{seconds} s</strong></>}</div>
    {!end && <div>{duel?'Folge dem Licht! Im Zielfeld punktet, wer näher am Strich ist.':'Halte deinen Geist in der wandernden Lichtzone. Steuere gegen den Wind!'}
      {!duel && <b className="mo-wind">Wind {wind<0?'←':'→'} {Math.round(Math.abs(wind)*100)} %</b>}
    </div>}
    {!mine && id!=='display' && <b>Du schaust zu.</b>}
    {id==='display'&&<MotionStage state={data as MotionView} duel={duel} players={players}/>} 
    <div className={`mo-lanes ${duel&&lanes.length===2?'mo-pair':''}`}>
      {visible.map(lane=>{
        const player = players.find(p=>p.id===lane.id)!
        const winner = end && lane.points===ordered[0].points
        return <div key={lane.id} className={`mo-lane ${lane===mine?'mo-self':''} ${winner?'mo-win':''}`}>
          <div className="mo-label">{end && <><Ghost player={player} size={36}/>{winner?'★':`${ordered.findIndex(l=>l.points===lane.points)+1}.`}</>}
            <span>{player.name}{lane===mine?' (du)':''}</span>
            <b>{!end && lane.scoring?'＋ ':''}{lane.points} P.</b>
          </div>
          {!end && mine && <div className={`mo-world ${lane.scoring?'mo-lit':''}`} aria-hidden="true">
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
