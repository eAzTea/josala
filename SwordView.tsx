import {useCallback,useEffect,useRef,useState} from 'react'
import {runeTilt} from './runeTilt'
import {runes,type SwordState} from './sword'
import type {GameProps} from './party'
import GameStage from './GameStage'
import type {PerspectiveCamera,Scene} from 'three'
import {runeScene} from './runeScene'
import {swipeRune} from './swipeRune'
import './sword.css'

const icons=['☀','☾','✦']
function RuneControls({turn,locked,act}:Pick<SwordState,'turn'|'locked'>&Pick<GameProps,'act'>){
  const [mode,setMode]=useState<'off'|'permission'|'calibrate'|'ready'|'failed'>('off')
  const current=useRef({turn,locked,act}),attempt=useRef(0)
  useEffect(()=>{current.current={turn,locked,act}},[turn,locked,act])
  useEffect(()=>()=>{attempt.current++},[])
  const gesture=useRef<{id:number;x:number;y:number;turn:number}|null>(null)
  const active=mode==='calibrate'||mode==='ready'
  async function enable(){
    const n=++attempt.current
    const api=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>}
    setMode('permission')
    try{const allowed=!api.requestPermission||await api.requestPermission()==='granted';if(n===attempt.current)setMode(allowed?'calibrate':'failed')}
    catch{if(n===attempt.current)setMode('failed')}
  }
  useEffect(()=>{
    if(!active)return
    let read=runeTilt(),submitted=0,ready=false,previousAngle:number|undefined
    const fail=()=>{if(!ready)setMode('failed')}
    let timeout=window.setTimeout(fail,5500)
    function motion(e:DeviceMotionEvent){
      const g=e.accelerationIncludingGravity
      if(!g||g.x===null||g.y===null)return
      const angle=(window.screen.orientation?.angle??window.orientation??0)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle)
      if(previousAngle!==undefined&&angle!==previousAngle){read=runeTilt();ready=false;setMode('calibrate');clearTimeout(timeout);timeout=window.setTimeout(fail,5500)}
      previousAngle=angle
      const {turn,locked,act}=current.current
      const result=read(g.x*cos-g.y*sin,g.x*sin+g.y*cos,performance.now(),!locked&&!document.hidden&&turn!==submitted)
      if(result.ready&&!ready){ready=true;setMode('ready')}
      if(result.pick>=0){submitted=turn;act({turn,rune:result.pick})}
    }
    window.addEventListener('devicemotion',motion)
    return ()=>{clearTimeout(timeout);window.removeEventListener('devicemotion',motion)}
  },[active])
  const available=window.isSecureContext&&!!window.DeviceMotionEvent
  return <><p role="status">{locked?'Deine Rune ist versiegelt.':'Wähle eine Rune für deine virtuelle Klinge.'}</p>
    <div className="rk-pad" aria-label="Wischfeld" onPointerDown={e=>{
      if(locked||!e.isPrimary||e.button!==0)return
      e.currentTarget.setPointerCapture(e.pointerId);gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,turn}
    }} onLostPointerCapture={()=>{gesture.current=null}} onPointerCancel={()=>{gesture.current=null}} onPointerUp={e=>{
      const g=gesture.current;if(!g||e.pointerId!==g.id)return
      gesture.current=null;const rune=swipeRune(e.clientX-g.x,e.clientY-g.y)
      if(rune>=0&&!locked&&g.turn===turn)act({turn,rune})
    }}><strong>{locked?'Versiegelt':'Runen zeichnen'}</strong><span>← Sonne<br/>↕ Mond<br/>→ Stern</span><small>Hier wischen oder unten tippen</small></div>
    <div className="rk-choices">{runes.map((r,rune)=><button key={r} disabled={locked} onClick={()=>act({turn,rune})}><b aria-hidden="true">{icons[rune]}</b>{r}</button>)}</div>
    <p role="status">{mode==='calibrate'?'Halte das Handy kurz ruhig in einer bequemen, leicht geneigten Leseposition.':mode==='ready'?'Aus der Ruhelage leicht kippen und kurz halten: links Sonne, vor oder zurück Mond, rechts Stern. Vor der nächsten Wahl zur Mitte zurück.':mode==='failed'||!available?'Kein nutzbares Sensorsignal. Alle Runen bleiben per Touch wählbar.':'Tippen genügt. Sanftes Kippen ist optional.'}</p>
    {available&&<button className="alt" disabled={mode==='permission'} onClick={()=>active?setMode('off'):void enable()}>{active?'Nur Touch verwenden':mode==='permission'?'Warte auf Freigabe …':'Kippen aktivieren und kalibrieren'}</button>}</>
}

export default function SwordView({id,players,data,act}:GameProps){
  const {turn,scores,last,locked,finished}=data as SwordState
  const live=useRef(data as SwordState)
  useEffect(()=>{live.current=data as SwordState},[data])
  const setup=useCallback((scene:Scene,camera:PerspectiveCamera)=>{
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    return runeScene(scene,camera,()=>live.current,()=>motion.matches)
  },[])
  const winner=last.length&&last[0]!==last[1]?((last[0]+1)%3===last[1]?0:1):-1
  if(id!=='display') return <section className="rk-arena rk-controller" aria-label="Runenklingen Steuerung">
    <small>{finished?'Partie beendet':`Runde ${turn} von 5`}</small>
    <h2 className={finished?'rk-final':''}>{finished?(scores[0]===scores[1]?'Unentschieden!':`${players[scores[0]>scores[1]?0:1].name} gewinnt!`):'Wähle deine Rune'}</h2>
    <div className="rk-mobile-score"><span>{players[0].name}<b>{scores[0]}</b></span><i>:</i><span>{players[1].name}<b>{scores[1]}</b></span></div>
    {last.length>0&&<p className={winner<0?'':'rk-point'} role="status">Letzte Runde: {runes[last[0]]} gegen {runes[last[1]]}. {winner<0?'Gleichstand.':`Punkt für ${players[winner].name}!`}</p>}
    {!finished&&<><p className="rk-mobile-hint">Tippe eine große Rune. Sonne schlägt Mond, Mond schlägt Stern, Stern schlägt Sonne.</p><RuneControls {...{turn,locked,act}}/></>}
  </section>
  return <section className="rk-arena" aria-label="Runenklingen">
    <h2 key={finished?'final':'play'} className={finished?'rk-final':''}>{finished?(scores[0]===scores[1]?'Unentschieden!':`${players[scores[0]>scores[1]?0:1].name} gewinnt!`):`Runde ${turn} von 5`}</h2>
    <p>{players[0].name} <strong>{scores[0]} : {scores[1]}</strong> {players[1].name}</p>
    <GameStage label="Schwebendes Runenobservatorium mit zwei Altären und Punktekristallen" setup={setup}/>
    <div aria-live="polite">{last.length>0&&<p key={turn} className={winner<0?'':'rk-point'}>Runde {turn-1}: {runes[last[0]]} gegen {runes[last[1]]}. {winner<0?'Gleichstand.':`Punkt für ${players[winner].name}!`}</p>}</div>
    {!finished&&<><p>Sonne überstrahlt Mond, Mond verdeckt Stern, Stern überstrahlt Sonne.</p>{id==='display'?<p>Wählt geheim auf euren Handys.</p>:<RuneControls {...{turn,locked,act}}/>}</>}
  </section>
}
