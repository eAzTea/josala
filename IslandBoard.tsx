import {colors} from './shared'

import type {IslandSpace} from './island'

export const terrain: Record<IslandSpace['kind'],[string,string]>={normal:['Pfad','#173449'],wind:['Rückenwind','#126851'],slide:['Rutsche','#963f30'],swap:['Platztausch','#69448d'],event:['Ereigniskarte','#8b5215'],duel:['Duell','#932e50'],bridge:['Brückenprobe','#685139'],mini:['Minispiel','#24569b'],finish:['Ziel','#ffe57c']}
export type BoardPiece={id:string;name:string;position:number;color:number}
const points=Array.from({length:50},(_,i)=>{
  const a=2.52+i*.22,r=1-i/59
  return {x:300+Math.cos(a)*261*r,y:192+Math.sin(a)*139*r-i*1.45}
})
const path=points.map(p=>`${p.x},${p.y}`).join(' ')
export function IslandBoard({board,pieces,active}:{board:IslandSpace[];pieces:BoardPiece[];active:string}){
  return <svg className="island-map" viewBox="0 0 600 350" role="img" aria-label={'Vulkanpfad: '+pieces.map(p=>`${p.name} auf Feld ${p.position}`).join(', ')}>
    <rect width="600" height="350" rx="24" fill="#16384c"/><ellipse cx="300" cy="192" rx="282" ry="147" fill="#e3c794"/><ellipse cx="300" cy="181" rx="245" ry="127" fill="#417b65"/><ellipse cx="297" cy="161" rx="174" ry="95" fill="#596d66"/><ellipse cx="298" cy="141" rx="98" ry="62" fill="#805754"/><ellipse cx="300" cy="127" rx="47" ry="25" fill="#fe9163"/>
    <polyline points={path} fill="none" stroke="#efd8ae" strokeWidth="6" strokeLinejoin="round"/>
    {board.map(({number,kind},i)=>{const {x,y}=points[i];return <g key={number}><title>{`Feld ${number}: ${terrain[kind][0]}`}</title><circle cx={x} cy={y} r={i===49?13:9} fill={terrain[kind][1]} stroke={kind==='normal'?'none':'#ffedbc'} strokeWidth="2"/><text x={x} y={y+3} textAnchor="middle" fontSize="9" fill={i===49?'#173449':'white'}>{number}</text></g>})}
    {pieces.map((p,i)=>{const {x,y}=points[Math.max(0,Math.min(49,p.position-1))];return <g key={p.id} className="island-token" style={{transform:`translate(${x+(i%2?7:-7)}px,${y+(i<2?-13:13)}px)`}}><circle r={active===p.id?9:7} fill={colors[p.color]} stroke={active===p.id?'white':'#182438'} strokeWidth="2"/><text y="3" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#182438">{i+1}</text></g>})}
  </svg>
}
