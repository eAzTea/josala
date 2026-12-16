import {useEffect,useState,useRef} from 'react'
import {feedback} from './feedback'
import {createPortal} from 'react-dom'
import {createRoot} from 'react-dom/client'
// Cloudflare-compatible Socket.IO protocol shim.
// @ts-ignore The shim is plain JavaScript with runtime-provided API.
import {io} from './socket-shim.js'
import {QRCodeSVG} from 'qrcode.react'
import City from './City'
import {colors,type State,type Ticket,type Command,type ClientEvents,type ServerEvents} from './shared'
import {Ghost,GhostDesigner} from './Art'
import {GAME_NAMES,MIN_PLAYERS,maxPlayers,type GameId} from './party'
import {roomUrl} from './config'
import Estimate from './Estimate.tsx'
import Motion from './Motion.tsx'
import Social from './Social.tsx'
import Arcade from './Arcade.tsx'
import Build from './Build.tsx'
import Island from './IslandView'
import {IslandMotion} from './IslandMotion'
import './style.css'
import './party.css'
import './stage.css'
import './lobby.css'
import './mobile-shell.css'

import Sport from './SportView'
import BasketballView from './BasketballView'
import BowlingView from './BowlingView'
import LaneView from './LaneView'
import BaseballView from './BaseballView'
import SwordView from './SwordView'
const views={sword:SwordView,baseball:BaseballView,basketball:BasketballView,bowling:BowlingView,pins:LaneView,putt:LaneView,pingpong:Sport,badminton:Sport,tennis:Sport,volley:Sport,estimate:Estimate,balance:Motion,duel:Motion,spy:Social,saboteur:Social,rather:Social,undercover:Social,higher:Arcade,fake:Arcade,draw:Arcade,random:Arcade,build:Build,island:Island}
const controllerExcludedGames=new Set<GameId>(['baseball','basketball','bowling','pins','putt','pingpong','badminton','tennis','volley','build','island'])
const phoneControllerGames=new Set<GameId>((Object.keys(GAME_NAMES) as GameId[]).filter(game=>!controllerExcludedGames.has(game)))
const islandCoverFallback=({currentTarget}: {currentTarget: HTMLImageElement})=>{ if(currentTarget.getAttribute('src')!=='/covers/island.svg') currentTarget.src='/covers/island.svg' }
const sportCovers=new Set<GameId>(['tennis','volley','pingpong','badminton','baseball','basketball','bowling','sword','pins','putt','balance','duel'])
const cover=(game:GameId)=>`/covers/${game}${sportCovers.has(game)?'-court':''}.webp`
const rules:Record<GameId,string>={
  sword:'Zwei virtuelle Klingen, drei Runen: Wählt gleichzeitig und geheim. Wer nach fünf Runden mehr Punkte hat, gewinnt.',
  baseball:'Neige das Handy für Kurven und wirf locker oder schnell. Schwinge am Zielring für einen Homerun. Nach sechs Würfen gewinnt die höhere Run-Zahl.',
  basketball:'Fünf Würfe. Wische nach oben: Richtung und Länge steuern den Wurf. Alternativ per kalibriertem Handgelenk oder Knopf. Handy festhalten! Der Zweier hat die breitere Zone, der Dreier bringt mehr Punkte.',
  bowling:'Zehn Frames auf deiner 3D-Bahn. Ziele seitlich auf dem Touchpad oder neige das Handy leicht. Wische zum Rollen nach oben. Ein Strike zählt die nächsten zwei Würfe extra, ein Spare den nächsten.',
  pins:'Zwei Würfe auf fünf Spuren. Jeder gefällte Kegel zählt. Wer nach drei Bahnen vorne liegt, gewinnt.',
  putt:'Wische aufwärts: Die Zuglänge bestimmt die Puttkraft. Drei Putts, je bis zu zehn Punkte. Die höchste Summe gewinnt.',
  badminton:'Trefft den Federball in der Luft: früh im Trefferfenster für einen schnellen Smash, später für einen hohen Clear.',
  pingpong:'Selbst aufschlagen, nach dem Aufsprung zurückwischen oder schwingen.',
  tennis:'Zu zweit: nach dem Aufsprung zurückschlagen.',
  volley:'Zu zweit: Ball annehmen, dann schmettern.',
  island:'Erklimmt zu viert den Vulkan! Gewinnt Minispiele, würfelt und erreicht Feld 50. Freie Plätze übernehmen Insel-Bots.',
  reaction:'Erst bei „LOS!“ tippen. HALT ist eine Finte. Zu früh? Fehlstart!',estimate:'Schreib deine Schätzung mit dem Finger. Wer am nächsten dran ist, zieht vor. Achtung, Spezialfelder!',
  draw:'Einer zeichnet, alle anderen raten. Ein Punkt pro Treffer, der Zeichner punktet beim ersten Treffer mit.',random:'Stelle deinen geheimen Begriff nach der Vorgabe dar. Wer ihn errät, punktet; du ebenfalls beim ersten Treffer.',
  fake:'Fünf Behauptungen. Stimmt das wirklich? Jede richtige Antwort gibt einen Stern.',higher:'Fünf echte Duelle: Ein Wert ist bekannt. Liegt der zweite höher oder niedriger? Jeder Treffer gibt einen Stern.',
  rather:'Auf wen trifft das am ehesten zu? Stimmt geheim ab. Zu zweit erratet ihr danach den Tipp des anderen.',spy:'Alle außer dem Spion kennen den Ort. Stellt euch Fragen und enttarnt ihn.',undercover:'Verrate dein Wort nicht! Gib einen Hinweis und finde den Außenseiter.',saboteur:'Wem vertraut ihr? Kombiniert eure Hinweise und meidet die Falle.',
  duel:'Alle jagen dasselbe Licht. Im Zielfeld punktet der nächste Geist; bei Gleichstand punkten beide.',balance:'Balanciere mit Neigung oder Finger. Behalte die Kontrolle!',build:'Wählt geheim eine Karte, baut gemeinsam Fallen und Planken und lauft dann um die Wette. Freie Plätze werden mit Bots besetzt.'
}

const invite=new URLSearchParams(location.hash.slice(1))
const savedTicket=(()=>{try{return JSON.parse(sessionStorage.getItem('ticket')||'null') as Ticket|null}catch{return null}})()
const room=invite.get('room')??savedTicket?.code??''
const socket:any=io(room?`/ws/${encodeURIComponent(room)}`:'', {autoConnect:false})
let skipAutoResume=false
const send=(command:Command)=>{if(socket.connected) socket.emit('command',command)}
const connectAndSend=(code:string,command:Command)=>{
  const target=`/ws/${encodeURIComponent(code)}`
  if(socket.url===target){
    if(socket.connected) send(command)
    else socket.once('connect',()=>socket.emit('command',command))
    return
  }
  if(socket._ws) socket.disconnect()
  skipAutoResume=true
  socket.url=target
  socket.once('connect',()=>socket.emit('command',command))
  socket.connect()
}
function reset(){sessionStorage.removeItem('ticket'); location.replace(location.pathname); location.reload()}

function PlayerEdge({color,intro=false}:{color:number,intro?:boolean}){
  return createPortal(<div aria-hidden="true" className="gc-player-edge" data-intro={intro||undefined} style={{color:colors[color]}}/>,document.body)
}

function Join(){
  const [step,setStep]=useState(1)
  const [color,paint]=useState(0)
  const [ink,draw]=useState('')
  const [code,setCode]=useState(room)
  const [name,setName]=useState('')
  return <form className="panel gc-join" onSubmit={e=>{
    e.preventDefault()
    connectAndSend(code.replace(/\s/g,'').toUpperCase(),{type:'join',code:code.replace(/\s/g,'').toUpperCase(),name:name.trim(),face:0,color,ink})
  }}>
    <PlayerEdge color={color} intro/>
    {step===1?<>
      <h2>Dein Geist</h2>
      <p className="join-hint">Wähle eine Farbe und zeichne sein Gesicht selbst.</p>
      <GhostDesigner color={color} ink={ink} onColor={paint} onInk={draw}/>
      <button type="button" onClick={()=>setStep(2)}>Weiter →</button>
      <button type="button" className="alt" onClick={reset}>Zurück</button>
    </>:<>
      <h2>Dein Name</h2>
      <Ghost player={{id:'me',name:'',face:0,color,ink,online:true,ready:false}} size={84}/>
      <label>Host- oder Raumcode (6 Zeichen)<input name="code" value={code} onChange={e=>setCode(e.target.value)} required spellCheck={false} autoCapitalize="characters" autoComplete="off" pattern="[A-Za-z0-9]{6}" maxLength={6} autoFocus={!code}/></label>
      <label>Spielname<input name="name" value={name} onChange={e=>setName(e.target.value)} required spellCheck={false} maxLength={14} autoComplete="off" autoFocus={!!code}/></label>
      <button>Einsteigen →</button>
      <button type="button" className="alt" onClick={()=>setStep(1)}>← Geist bearbeiten</button>
    </>}
  </form>
}

function App(){
  const [state,set]=useState<State>()
  const [id,identify]=useState('')
  const [online,connect]=useState(false)
  const [still,pause]=useState(()=>localStorage.getItem('still')==='1')
  const [buzz,toggle]=useState(()=>localStorage.getItem('buzz')!=='0')
  const [settings,keep]=useState(false)
  const prior=useRef<State|undefined>(undefined), lastPulse=useRef(0)
  const gear=useRef<HTMLButtonElement>(null), sheet=useRef<HTMLDivElement>(null), wasOpen=useRef(false)
  useEffect(()=>{
    if(settings){
      wasOpen.current=true
      sheet.current?.querySelector<HTMLElement>('.gc-toggle')?.focus()
    } else if(wasOpen.current){
      wasOpen.current=false
      gear.current?.focus()
    }
  },[settings])
  useEffect(()=>{
    if(!settings)return
    const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')keep(false)}
    document.addEventListener('keydown',esc)
    return ()=>document.removeEventListener('keydown',esc)
  },[settings])
  useEffect(()=>{
    document.documentElement.classList.toggle('still',still)
    localStorage.setItem('still',still?'1':'0')
  },[still])
  useEffect(()=>{
    const signal=state&&feedback(prior.current,state,id)
    prior.current=online?state:undefined
    if(!signal||!online||!buzz||document.hidden||!navigator.vibrate)return
    const now=performance.now()
    if(signal===12&&now-lastPulse.current<650)return
    navigator.vibrate(signal)
    lastPulse.current=now
  },[state,id,online,buzz])
  const [error,warn]=useState('')
  const games=useRef<HTMLElement>(null)
  const [joining,join]=useState(!!room)
  const [creating,setCreating]=useState(false)
  const startParty=async()=>{
    if(creating)return
    setCreating(true);warn('')
    try{
      const response=await fetch('/api/rooms',{method:'POST'})
      const payload=await response.json()
      if(!response.ok||typeof payload.code!=='string') throw new Error(payload.error||'Raum konnte nicht erstellt werden.')
      location.hash=`room=${payload.code}&create=1`
      location.reload()
    }catch(cause){
      warn(cause instanceof Error?cause.message:'Raum konnte nicht erstellt werden.')
      setCreating(false)
    }
  }
  useEffect(()=>{
    if(state?.phase==='lobby'&&games.current) games.current.focus()
    else window.scrollTo(0,0)
  },[state?.phase,state?.round,state?.finished,joining,id])
  useEffect(()=>{
    let role=''
    const present=()=>{if(role==='host' && !document.hidden) send({type:'present'})}
    let pulse:number|undefined
    function stopPulse(){role='';window.clearInterval(pulse);document.removeEventListener('visibilitychange',present)}
    socket.on('connect',()=>{
      connect(true);warn('')
      if(invite.get('create')==='1'){
        send({type:'create'})
        return
      }
      if(skipAutoResume){skipAutoResume=false;return}
      const saved=sessionStorage.getItem('ticket')
      if(saved&&!location.hash){
        let t:Ticket
        try{t=JSON.parse(saved)}catch{sessionStorage.removeItem('ticket');return}
        send({type:'resume',code:t.code,token:t.token})
      }
    })
    socket.on('ticket',(t:any)=>{
      sessionStorage.setItem('ticket',JSON.stringify(t)); identify(t.id)
      stopPulse();role=t.id
      if(role==='host'){
        present();pulse=window.setInterval(present,30_000)
        document.addEventListener('visibilitychange',present)
      }
      history.replaceState(null,'',location.pathname)
    })
    socket.on('state',(s:any)=>{set(s);warn('')})
    socket.on('problem',warn)
    socket.on('connect_error',(e:any)=>{connect(false);warn(typeof e==='string'?e:e?.message||'Verbindung zum Spielserver fehlgeschlagen.')})
    socket.on('reconnect_failed',()=>{connect(false);warn('Spielserver nicht erreichbar. Bitte Verbindung prüfen und neu laden.')})
    socket.on('roomClosed',reset)
    socket.on('disconnect',()=>{stopPulse();connect(false)})
    if(room) socket.connect()
  },[])
  function screen(){
    if(!state && !joining) return <header>
      <h1 translate="no">Game<span>City</span><i aria-hidden><Ghost player={{id:'star',name:'',face:0,color:1,ready:true,online:true}} size={100}/></i></h1>
      <p>Ein Bildschirm. Eure Handys. Los geht’s!</p>
      <button disabled={creating} onClick={startParty}><span aria-hidden="true">▶</span> {creating?'Raum wird erstellt…':'Party starten'}</button>
      <button className="alt" onClick={()=>join(true)}>Mit Code beitreten</button>
    </header>
    if(!state) return <Join/>
    const {players,phase,round,count,hits,hostKey,code,practice}=state
    const me=players.find(p=>p.id===id),host=id==='host', lobby=phase==='lobby', result=phase==='result'
    const {game,finished,data}=state
    const gameOver=finished||(result&&!practice)
    const tooMany=players.length>maxPlayers(game)
    const ready=!tooMany&&players.length>=MIN_PLAYERS[game]&&players.every(p=>p.online&&p.ready)
    const View=game==='reaction'?null:views[game]
    const playing=phase==='playing'
    const controllerMode=!!me&&phoneControllerGames.has(game)&&!lobby
    const url=roomUrl(hostKey??code)
    const time=(pid:string)=>hits[pid]>=0?hits[pid]:Infinity
    const list=result?[...players].sort((a,b)=>time(a.id)-time(b.id)):players
    const signal=phase==='go'?'LOS!':phase==='wait'?(state.feint?'HALT!':'Warten…'):count
    const title=hostKey?'Host verbinden':practice?'Proberunde':GAME_NAMES[game]
    const phaseLabel=lobby?'Lobby':gameOver||result?'Ergebnis':practice?'Proberunde':'Im Spiel'
    const winners=list.filter(p=>time(p.id)<Infinity&&time(p.id)===time(list[0].id))
    const rows=<>{list.length?list.map((p,i)=><div className="player" key={p.id} style={{borderColor:colors[p.color],animationDelay:result?`${i*45}ms`:'0ms'}}>
      <Ghost player={p} size={44}/><b>{result&&time(p.id)<Infinity?`${list.findIndex(x=>time(x.id)===time(p.id))+1}. `:''}{p.name}</b>
      <span>{result?(hits[p.id]===-1?'Fehlstart':p.id in hits?hits[p.id]+' ms':'Zeit um'):!p.online?'Offline':p.ready?'✓ Bereit':'Wartet'}</span></div>):<p className="roster__empty">Noch niemand beigetreten.</p>}</>
    const connect=lobby&&!me
    return <section className={me?'panel':'panel tv'} data-game={game} data-phase={gameOver?'result':phase} data-controller={controllerMode?'true':undefined} aria-label={controllerMode?`${GAME_NAMES[game]} – Controller`:undefined}>{me&&<PlayerEdge color={me.color}/>}{me?<small className="gc-actor"><Ghost player={me} size={38}/><span className="gc-actor__name">{me.name}</span><span className={`gc-actor__role ${host?'is-host':''} ${controllerMode?'is-controller':host?'':'is-player'}`}>{host?(controllerMode?'Host-Controller':'Host'):controllerMode?'Controller':'Mitspieler'}</span></small>:createPortal(<small className="gc-actor gc-actor--brand"><span className="gc-brand" translate="no">Game<span>City</span><i aria-hidden><Ghost player={{id:'star',name:'',face:0,color:1,ready:true,online:true}} size={40}/></i></span>{!lobby&&<span className="gc-phase">{phaseLabel}</span>}</small>,document.body)}
      {!connect||hostKey?<h2 className="gc-title" aria-live="polite" key={title}>{!hostKey&&<img src={cover(game)} onError={game==='island'?islandCoverFallback:undefined} width="480" height="240" alt=""/>}{title}</h2>:null}
      {gameOver&&(host?<div role="group" aria-label="Nach der Partie">
        <button disabled={!ready} onClick={()=>send({type:'start',round})}>Nochmal spielen</button>
        <button className="alt" onClick={()=>send({type:'lobby',round})}>Anderes Spiel</button>
        {!ready&&<p role="status">Für die Revanche müssen alle Spieler verbunden und bereit sein.</p>}
      </div>:<p role="status">Warte auf den Host: Revanche oder anderes Spiel.</p>)}
      {game==='island'&&me&&<IslandMotion/>}
      {playing&&View&&<View key={round} {...{players,game,id,data,round}} act={value=>send({type:'act',round,value})}/>}
      {connect&&(hostKey?<div className="gc-connect">
        <div className="gc-connect__invite">
          <div className="gc-connect__qr"><a href={url} target="_blank" rel="noopener" aria-label="Controller öffnen"><QRCodeSVG value={url} size={208} marginSize={4}/></a></div>
          <div className="gc-connect__steps"><span className="gc-connect__eyebrow">Mitspielen in 10 Sekunden</span><p>QR-Code scannen oder auf dem Handy „Mit Code beitreten“ wählen.</p>
            <div className="gc-connect__code"><small>Einmaliger Host-Code</small><code>{hostKey}</code></div>
          </div>
        </div>
        <div className="gc-connect__players"><div className="gc-connect__players-head"><b>Mitspieler</b><span>{players.length} im Raum</span></div><div className="gc-connect__roster">{rows}</div></div>
      </div>:<div className="gc-lobby">
        <div className="gc-lobby__main">
          <div className="gc-lobby__game">
            <img src={cover(game)} onError={game==='island'?islandCoverFallback:undefined} width="480" height="240" alt=""/>
            <div className="gc-lobby__game-copy"><small>HEUTIGES SPIEL</small><h3>{GAME_NAMES[game]}</h3></div>
          </div>
          <div className="gc-lobby__invite">
            <div className="gc-lobby__qr"><a href={url} target="_blank" rel="noopener" aria-label="Controller öffnen"><QRCodeSVG value={url} size={176} marginSize={4}/></a></div>
            <div className="gc-lobby__code"><small>Raumcode</small><code>{code}</code><p>Auf dem Handy „Mit Code beitreten“ wählen.</p></div>
          </div>
        </div>
        <div className="gc-lobby__players">
          <div className="gc-lobby__players-head"><b>Mitspieler</b><span>{players.length} im Raum</span></div>
          <div className="gc-lobby__player-grid">{players.length?players.map(p=><div className="gc-figure" key={p.id}>
            <Ghost player={p} size={52}/><span><b>{p.name}</b><small>{!p.online?'Offline':'Verbunden'}</small></span></div>)
            :<p className="gc-lobby__empty">Noch niemand da. QR-Code scannen oder Raumcode auf dem Handy eingeben.</p>}</div>
        </div>
      </div>)}
      {lobby&&!hostKey&&<><p key={game}>{rules[game]}</p>
        {host&&<nav ref={games} tabIndex={-1} aria-label="Spieleliste" className="gc-games">{(Object.keys(GAME_NAMES) as GameId[]).map(g=><button key={g} aria-pressed={g===game} onClick={()=>send({type:'select',game:g,round})}>
          <img width="480" height="240" loading="lazy" decoding="async" alt="" src={cover(g)} onError={g==='island'?islandCoverFallback:undefined}/><b>{GAME_NAMES[g]}</b><small>ab {MIN_PLAYERS[g]}</small>
        </button>)}</nav>}</>}
      {!playing&&!lobby&&!result&&<div aria-live="assertive" className="action">
        <div className="gc-lights" aria-hidden>{[3,2,1].map(n=><i key={n} className={phase==='go'?'green':phase==='wait'||count<=n?'red':''}/>)}</div>
        {me?<button className={'pad '+phase} disabled={id in hits} onPointerDown={e=>{if(e.isPrimary&&e.button===0)send({type:'tap',round})}} onClick={e=>{if(e.detail===0)send({type:'tap',round})}}>{id in hits?hits[id]<0?'Zu früh!':'✓ Erfasst':signal}</button>:<strong className={phase} key={String(signal)}>{signal}</strong>}
        <p>Nur bei „LOS!“ tippen</p></div>}
      {result&&<p className="gc-podium" role="status">{practice?'Jetzt zählt’s!':winners.length?<>★ {winners.map(p=>p.name).join(' & ')}</>:'Keine gültige Zeit'}</p>}
      {(result||lobby)&&!(connect&&hostKey)&&<div className="roster" key={phase}>{rows}</div>}
      {me&&lobby&&<button className={me.ready?'alt':''} onClick={()=>send({type:'ready',ready:!me.ready})}>{me.ready?'Bereitschaft zurücknehmen':'Ich bin bereit'}</button>}
      {host&&lobby&&<button disabled={!ready} onClick={()=>send({type:'start',round})}>{tooMany?`Zu viele Spieler (max. ${maxPlayers(game)})`:!ready?'Warte auf Mitspieler…':'Spiel starten'}</button>}
      {host&&lobby&&players.some(p=>!p.online)&&<button className="alt" onClick={()=>send({type:'removeOffline',round})}>Offline-Spieler entfernen</button>}
      {me&&!host&&lobby&&me.ready&&<p>Warte auf den Host…</p>}
    </section>
  }
  return <><City/><main inert={!!room && !online}>{screen()}</main>
    {id==='host'&&state&&<button className="gc-game-exit" aria-label={state.phase==='lobby'?'Zur Spieleliste':'Spiel beenden'} title={state.phase==='lobby'?'Zur Spieleliste':'Spiel beenden'} disabled={!online} onClick={()=>state.phase==='lobby'?games.current?.focus():send({type:'lobby',round:state.round})}>{state.phase==='lobby'?'Zur Spieleliste':'Spiel beenden'}</button>}
    <button ref={gear} className="gc-gear" aria-label="Einstellungen" aria-expanded={settings} aria-controls="gc-settings" onClick={()=>keep(v=>!v)}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z"/></svg>
    </button>
    {settings&&<div className="gc-sheet" onClick={e=>{if(e.target===e.currentTarget)keep(false)}}>
      <div className="gc-sheet__panel" id="gc-settings" role="dialog" aria-modal="true" aria-labelledby="gc-settings-title" ref={sheet}>
        <div className="gc-sheet__head"><h2 id="gc-settings-title">Einstellungen</h2><button className="gc-sheet__close" onClick={()=>keep(false)} aria-label="Schließen">✕</button></div>
        <button role="switch" aria-checked={still} className="gc-toggle" onClick={()=>pause(!still)}>
          <span className="gc-toggle__text"><b>Animationen</b><small>Weniger Bewegung, gleiche Steuerung</small></span>
          <span className="gc-toggle__state">{still?'Reduziert':'Normal'}</span><i aria-hidden="true"/>
        </button>
        {id!=='display'&&(typeof navigator.vibrate==='function'
          ? <button role="switch" aria-checked={buzz} className="gc-toggle" onClick={()=>{localStorage.setItem('buzz',buzz?'0':'1');navigator.vibrate(buzz?0:22);toggle(!buzz)}}>
              <span className="gc-toggle__text"><b>Vibration</b><small>Kurzes Feedback bei Treffern</small></span>
              <span className="gc-toggle__state">{buzz?'An':'Aus'}</span><i aria-hidden="true"/>
            </button>
          : <p className="gc-note">Dieses Gerät unterstützt keine Vibration.</p>)}
      </div>
    </div>}
    {(error||((room||joining)&&!online))&&<aside role="alert">{error||'Verbindung wird hergestellt…'} <button onClick={reset}>Zur Startseite</button></aside>}</>
}
createRoot(document.getElementById('root')!).render(<App/>)
