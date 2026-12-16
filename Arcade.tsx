import {useEffect,useState} from 'react'
import './arcade-stage.css'
import type {GameProps} from './party'
import {Ghost,InkPad,InkView} from './Art'

type View={comparison?:{reference:string;target:string;value:string;unit:string};step:number;total:number;prompt:string;deadline:number;ink:string;scores:Record<string,number>;leader:string|null;locked:boolean;count:number;revealed:boolean;solution?:string;correct?:boolean}
export default function Arcade(props:GameProps){
  const data=props.data as View
  return <Turn key={data.step} {...props} data={data}/>
}
function Turn({players,game,id,data,act}:GameProps&{data:View}){
  const {step,total,prompt,deadline,scores,leader,locked,count,revealed,solution,correct}=data
  const [ink,setInk]=useState(data.ink),[guess,change]=useState(''),[last,tried]=useState('')
  const [now,tick]=useState(Date.now)
  const actor=players.find(p=>p.id===leader), drawing=game==='draw', artist=drawing&&leader===id
  const send=(value:unknown)=>act({step,value})
  useEffect(()=>{
    if(revealed)return
    const timer=setInterval(()=>tick(Date.now()),500)
    return ()=>clearInterval(timer)
  },[revealed])
  useEffect(()=>{
    if(!artist||revealed||ink===data.ink)return
    const timer=setTimeout(()=>send(ink),120)
    return ()=>clearTimeout(timer)
  },[ink,artist,revealed,data.ink])
  const options=game==='higher'?['↑ Höher','↓ Niedriger']:game==='fake'?['Fakt','Fake']:['Geschafft','Nicht ganz']
  const rank=[...players].sort((a,b)=>scores[b.id]-scores[a.id])
  const final=step+1===total, winners=rank.filter(p=>scores[p.id]===scores[rank[0].id])
  const seconds=Math.max(0,Math.ceil((deadline-now)/1000)), voters=players.length-Number(!!actor)
  const {comparison}=data
  const [pick,setPick]=useState<boolean>()
  if(id!=='display') return <section className={`arcade-controller ac-${game}`}>
    <div className="ac-status"><b>Runde {step+1} / {total}</b><span>{revealed?'Auswertung':`${seconds} Sekunden`}</span><strong>{scores[id]??0} ★</strong></div>
    {!revealed&&<div className="ac-timer" aria-hidden="true"><i style={{transform:`scaleX(${Math.min(1,seconds/(drawing?75:actor?45:18))})`}}/></div>}
    {comparison&&<>
      <p className="ac-kicker">{prompt}</p>
      <div className="ac-comparison"><div><small>Bekannt</small><b>{comparison.reference}</b><strong>{comparison.value} {comparison.unit}</strong></div><div><small>Vergleich</small><b>{comparison.target}</b><strong>?</strong></div></div>
      {revealed?<div className="ac-result" role="status"><strong>{solution} {comparison.unit}</strong><span>{pick===undefined?'Runde beendet':pick===correct?'Richtig!':'Diesmal nicht.'}</span></div>:locked?<p className="ac-wait" role="status">Antwort gespeichert. Schau auf den Bildschirm.</p>:<div className="ac-actions"><button onClick={()=>{setPick(true);send(true)}}>↑<b>Höher</b></button><button onClick={()=>{setPick(false);send(false)}}>↓<b>Niedriger</b></button></div>}
    </>}
    {game==='fake'&&<>
      <p className="ac-kicker">Fakt oder Fake?</p><h2 className="ac-question">{prompt}</h2>
      {revealed?<div className="ac-result" role="status"><strong>{correct?'Fakt':'Fake'}</strong><span>{solution}</span>{pick!==undefined&&<b>{pick===correct?'Richtig! +1 ★':'Diesmal nicht.'}</b>}</div>:locked?<p className="ac-wait" role="status">Antwort gespeichert. Schau auf den Bildschirm.</p>:<div className="ac-actions"><button onClick={()=>{setPick(true);send(true)}}>Fakt</button><button onClick={()=>{setPick(false);send(false)}}>Fake</button></div>}
    </>}
    {game==='draw'&&<>
      <p className="ac-kicker">{actor?.id===id?'Du zeichnest':'Zeichnen & Raten'}</p>
      <h2 className="ac-question">{artist&&!revealed?`Zeichne: ${solution}`:prompt}</h2>
      {revealed?<div className="ac-result" role="status"><strong>{solution}</strong><span>{count} Mitspieler richtig</span></div>:artist?<><InkPad label="Zeichenfläche" value={ink} onChange={setInk}/><p className="ac-wait">Die anderen sehen deine Zeichnung auf dem Bildschirm.</p></>:locked?<p className="ac-wait" role="status">Tipp abgegeben. Warte auf die Auflösung.</p>:<><div className="ac-sheet"><InkView value={data.ink}/>{!data.ink&&<span>Noch kein Strich</span>}</div><form className="ac-guess" onSubmit={e=>{e.preventDefault();if(guess.trim()){send(guess);tried(guess);change('')}}}><label htmlFor="ac-draw-guess">Was ist es?</label><input id="ac-draw-guess" required maxLength={60} value={guess} onChange={e=>change(e.target.value)} autoComplete="off"/><button>Antwort senden</button>{last&&<small role="status">Letzter Tipp: {last}</small>}</form></>}
    </>}
    {game==='random'&&<>
      <p className="ac-kicker">{actor?.id===id?'Deine Aufgabe':'Random Challenge'}</p><h2 className="ac-question">{prompt}</h2>
      {revealed?<div className="ac-result" role="status"><strong>{solution}</strong><span>{count} Mitspieler richtig</span></div>:actor?.id===id?<div className="ac-secret"><small>Stelle diesen Begriff dar</small><strong>{solution}</strong><span>Die anderen sehen die Aufgabe auf dem Bildschirm.</span></div>:locked?<p className="ac-wait" role="status">Tipp abgegeben. Warte auf die Auflösung.</p>:<form className="ac-guess" onSubmit={e=>{e.preventDefault();if(guess.trim()){send(guess);tried(guess);change('')}}}><label htmlFor="ac-random-guess">Dein Begriffstipp</label><input id="ac-random-guess" required maxLength={60} value={guess} onChange={e=>change(e.target.value)} autoComplete="off"/><button>Tipp senden</button>{last&&<small role="status">Letzter Tipp: {last}</small>}</form>}
    </>}
    {revealed&&<div className="ac-next">{final?<strong>Spiel beendet · {scores[id]??0} Sterne</strong>:id==='host'?<button onClick={()=>send('next')}>Nächste Runde</button>:<span>Der Host startet die nächste Runde.</span>}</div>}
    {!revealed&&<div className="ac-count">{count} {drawing||game==='random'?'richtige Tipps':'Antworten'}</div>}
  </section>
  return <div className={`arcade-stage as-${game}${revealed?' as-open':''}`}>
    <div className="as-clock">
      Runde {step+1} / {total}
      <span aria-hidden="true"><i style={{transform:`scaleX(${revealed?1:Math.min(1,seconds/(drawing?75:actor?45:18))})`}}/></span>
      <b className={!revealed&&seconds<=5?'as-urgent':''}>{revealed?'Auswertung':`${seconds} s`}</b>
    </div>
    <div className="as-scene">
      {comparison&&<>
        <h3>{prompt}</h3>
        <div className="as-duel">
          <div><small>Vergleichswert</small><strong>{comparison.reference}</strong><b>{comparison.value} {comparison.unit}</b></div>
          <div><small>Höher oder niedriger?</small><strong>{comparison.target}</strong><b>{revealed?solution:'?'} {comparison.unit}</b></div>
        </div>
      </>}
      {game==='fake'&&<div className="as-file">
        <svg aria-hidden="true" viewBox="0 0 90 80" stroke="#251944" strokeWidth="5" strokeLinecap="round">
          <path d="M52 49L77 70" strokeWidth="15"/><path d="M52 49L77 70" stroke="#ff835b" strokeWidth="6"/>
          <circle cx="35" cy="32" r="28" fill="#88eee1"/><path d="M16 30Q35 8 54 30Q35 56 16 30Z" fill="white"/><circle cx="35" cy="31" r="6"/>
        </svg>
        <small>Faktencheck {step+1}</small>
        <h3>{prompt}</h3>
      </div>}
      {actor&&<div className="as-actor"><Ghost player={actor} size={drawing?40:76}/><span>{actor.name} {drawing?'zeichnet':'ist dran'}</span></div>}
      {game==='random'&&<h3 className="as-ticket">{prompt}{actor?.id===id&&!revealed&&` Dein Begriff: ${solution}`}</h3>}
      {drawing&&<>
        <h3>{artist&&!revealed?`Zeichne: ${solution}`:prompt}</h3>
        {artist&&!revealed?<InkPad label="Ohne Buchstaben zeichnen" value={ink} onChange={setInk}/>:
          <div className="as-sheet"><InkView value={data.ink}/>{!data.ink&&<span>Noch kein Strich …</span>}</div>}
      </>}
      {revealed&&<div className="as-answer" role="status">
        <strong>{typeof correct==='boolean'?options[correct?0:1]:solution}</strong>
        {game==='fake'&&solution}{actor&&`${count} / ${voters} haben es erraten`}
        {typeof correct==='boolean'&&locked&&pick!==undefined&&<b>{pick===correct?'Richtig! +1 ★':'Leider daneben'}</b>}
      </div>}
    </div>
    {revealed?<div className="as-results">
      <strong role="status">{final?winners.length===1?`★ ${winners[0].name} gewinnt!`:winners.length===rank.length?'Gleichstand!':'Geteilter Sieg!':'Punktestand'}</strong>
      <div className="as-board">{rank.map(p=><div key={p.id} className={winners.includes(p)?'as-top':''}>
        <Ghost player={p} size={32}/><b>{p.name}</b><span>{scores[p.id]} ★</span>
      </div>)}</div>
      {!final&&<p>Die nächste Runde startet über den Controller.</p>}
    </div>:<>
      <div className="as-count"><span aria-hidden="true">{Array.from({length:voters},(_,i)=><i key={i} className={i<count?'as-in':''}/>)}</span>
        {count} / {voters} {actor?'haben es erraten':'haben gewählt'}
      </div>
    </>}
  </div>
}
