import { useId, useRef, type PointerEvent } from 'react'
import { colors, type Player } from './shared'
import { inkHeight, inkLimit, inkPath, inkPoint, inkWidth } from './ink'
import './art.css'

const plum = '#261a4b'
const eyes = [
  '', 'M29 47q6-12 12 0m18 0q6-12 12 0', '', 'M59 46l11-4-10-4',
  'M27 34l14 5m18 0 14-5', '', 'M29 44q6 8 12 0m18 0q6 8 12 0',
  'M24 39h52M43 43q7-4 14 0'
]
const mouths = [
  'M43 53q7 10 14 0','M40 52h20q-10 21-20 0Z','M46 57a4 5 0 1 0 8 0 4 5 0 1 0-8 0',
  'M44 55q9 5 14-4','M41 52q4 7 9 0 5 7 9 0','M43 53q7 12 14 0Z','M47 57h6','M43 55q9 3 14-3'
]

function Expression({face:i}:{face:number}) {
  return <g fill={plum} stroke={plum} strokeLinecap="round" strokeLinejoin="round">
    <g className="wisp-eyes">
      {[35,65].map(x=><g key={x} transform={`translate(${x} 44)`} stroke="none">
        {i===5 ? <path fill="#d52767" d="M0 8C-19-4-6-12 0-5 6-12 19-4 0 8"/> :
          i===7 ? <><path d="M-10-5H10L8 3Q0 14-8 3Z"/><path stroke="white" strokeWidth="2" d="M-5 1l3-3"/></> :
          (i===0 || i===2 || i===4 || (i===3 && x===35)) && <>
            <ellipse rx={i===2?7:5} ry="7"/><circle cx="-1.6" cy="-2.7" r="1.7" fill="white"/>
          </>}
      </g>)}
      <path d={eyes[i]} fill="none" strokeWidth="4"/>
    </g>
    <path d={mouths[i]} strokeWidth="3.4" fill={[1,2,5].includes(i)?plum:'none'}/>
    {i===1 && <path d="M46 57q4-3 8 0-4 6-8 0" fill="#ff809d" stroke="none"/>}
    {i===4 && <path d="M50 54q1 12 8 5v-5" fill="#ff809d" strokeWidth="2"/>}
  </g>
}

type Look = { face:number; color:number; ink?:string }
function Wisp({face,color,ink='',size,blank}:{size:number;blank?:boolean} & Look) {
  const id = useId(), tint = colors[color], drawing = inkPath(ink)
  return <svg className="wisp" aria-hidden="true" width={size} height={size} viewBox="0 0 100 100" style={{animationDelay:`${-(color*0.37+face*0.23)}s`}}>
    <defs>
      <radialGradient id={id} cx="36%" cy="25%" r="77%">
        <stop stopColor="white"/><stop offset=".52" stopColor={tint}/><stop offset="1" stopColor={tint}/>
      </radialGradient>
    </defs>
    <ellipse className="wisp-shadow" cx="50" cy="94" rx="25" ry="4" fill={tint} opacity=".28"/>
    <g className="wisp-body">
      <path d="M14 48C14-2 86-5 86 47Q86 64 92 72C98 85 81 90 72 80Q68 76 64 81Q51 96 39 82Q35 76 30 81C19 91 3 84 9 71Q14 61 14 48Z" stroke={plum} strokeWidth="3" fill={`url(#${id})`}/>
      <path d="M10 73Q25 69 37 74T64 71Q82 65 82 35Q85 63 91 73C96 84 81 87 73 79Q68 74 63 80Q51 94 40 81Q35 74 29 80C18 89 6 82 10 73" fill="#5633a4" opacity=".21"/>
      <path d="M24 32Q28 23 39 20" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" opacity=".86"/>
      <g fill={tint} stroke={plum} strokeWidth="2.6" strokeLinecap="round">
        <path className="wisp-hand" d="M16 53C0 40-3 63 16 65"/><path d="M84 55C99 44 102 66 83 66"/>
      </g>
      {drawing ? <path transform="translate(20 28) scale(.117)" d={drawing} fill="none" stroke={plum} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round"/> : blank ? null : <>
        <g fill="#f54977" opacity=".45"><ellipse cx="27" cy="54" rx="6" ry="3"/><ellipse cx="73" cy="54" rx="6" ry="3"/></g>
        <Expression face={face}/>
      </>}
      <path className="wisp-star" d="M85 5Q86 14 94 15Q86 16 85 25Q84 16 76 15Q84 14 85 5" fill="#ffe477" stroke={plum} strokeWidth="1.4"/>
    </g>
  </svg>
}

export function Ghost({player,size=56}:{player:Player;size?:number}) {
  return <Wisp {...player} size={size}/>
}

const box = `0 0 ${inkWidth} ${inkHeight}`
function Lines({value}:{value:string}) {
  return <path d={inkPath(value)} fill="none" stroke={plum} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
}

export function InkView({value}:{value:string}) {
  return <svg className="ink-paper" viewBox={box} role="img" aria-label="Zeichnung"><Lines value={value}/></svg>
}

type PenEvent = PointerEvent<SVGSVGElement>
export function InkPad({value,onChange,label}:{value:string;onChange:(ink:string)=>void;label:string}) {
  const pen = useRef<{id:number;x:number;y:number;ink:string}|null>(null)
  const full = value.length + 4 > inkLimit
  function draw(e:PenEvent) {
    const p = pen.current
    if (!p || p.id!==e.pointerId) return
    const r = e.currentTarget.getBoundingClientRect()
    const samples = e.nativeEvent.getCoalescedEvents?.()
    const before = p.ink
    for (const sample of samples?.length ? samples : [e]) {
      const x = Math.max(0, Math.min(inkWidth-1,(sample.clientX-r.left)*inkWidth/r.width))
      const y = Math.max(0, Math.min(inkHeight-1,(sample.clientY-r.top)*inkHeight/r.height))
      if (Math.hypot(x-p.x,y-p.y)<2.5 || p.ink.length+3>inkLimit) continue
      p.ink += inkPoint(x,y)
      p.x=x; p.y=y
    }
    if (p.ink!==before) onChange(p.ink)
  }
  function end(e:PenEvent) {
    if (pen.current?.id===e.pointerId) pen.current=null
  }
  return <div className="ink-pad" role="group" aria-label={label}>
    <div aria-live="polite">{full?'Zeichenfläche voll – bitte Strich zurücknehmen':label}</div>
    <svg className="ink-paper" viewBox={box} role="img" aria-label={label}
      onPointerDown={e=>{
        if (e.button!==0 || !e.isPrimary || pen.current || full) return
        e.currentTarget.setPointerCapture(e.pointerId)
        pen.current={id:e.pointerId,x:-10,y:-10,ink:value?value+'.':''}
        draw(e)
      }} onPointerMove={draw} onPointerUp={e=>{draw(e); end(e)}} onPointerCancel={end} onLostPointerCapture={end}>
      <Lines value={value}/>
    </svg>
    <div className="ink-tools">
      <button type="button" disabled={!value} onClick={()=>{pen.current=null; onChange(value.slice(0,Math.max(0,value.lastIndexOf('.'))))}}>↶ Zurück</button>
      <button type="button" disabled={!value} onClick={()=>{pen.current=null; onChange('')}}>Alles löschen</button>
    </div>
  </div>
}

export function GhostDesigner({color,ink,onColor,onInk}:{color:number;ink:string;onColor:(color:number)=>void;onInk:(ink:string)=>void}) {
  return <div className="wisp-editor">
    <Wisp size={168} face={0} color={color} ink={ink} blank={!ink}/>
    <div className="choices wisp-colors" role="group" aria-label="Geisterfarbe">
      {colors.map((hex,i)=><button type="button" key={hex} style={{background:hex}} aria-label={`Farbe ${i+1}`} aria-pressed={color===i} onClick={()=>onColor(i)}>{i===color?'✓':''}</button>)}
    </div>
    <InkPad label="Zeichne dein Gesicht" value={ink} onChange={onInk}/>
  </div>
}
