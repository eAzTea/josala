import {tiltDelta} from './tiltDelta'
import type {GameContext,GameEngine} from './party'

const rack=[20,40,60,80,30,50,70,40,60,50]
function newLane(){
  return {pins:rack,frames:[[]] as number[][],roll:0,last:'',finished:false}
}
type Lane=ReturnType<typeof newLane>
export type BowlingState={lane?:Lane;board:{id:string;score:number;frame:number;finished:boolean;last:string}[]}

function score(frames:number[][]){
  const rolls=frames.flat()
  let start=0,total=0
  for(const [i,f] of frames.entries()){
    // A strike or spare counts three rolls starting at this frame, including bonuses already played.
    const bonus=i<9&&f[0]+(f[1]??0)===10
    for(const n of rolls.slice(start,start+(bonus?3:f.length)))total+=n
    start+=f.length
  }
  return total
}

export function tiltAim(tilt:number,origin:number){
  return Math.max(0,Math.min(100,Math.round(50+tiltDelta(tilt,origin)*3)))
}

export function afterRoll(pins:number[],aim:number){
  const offset=Math.abs(aim-50),pocket=pins.every(Boolean)&&offset>=3&&offset<=7
  return pins.map(x=>pocket||Math.abs(x-aim)<=24-offset*.4?0:x)
}

function roll(lane:Lane,aim:number){
  const {frames,pins}=lane,f=frames[frames.length-1]
  const remaining=afterRoll(pins,aim)
  const hit=pins.filter(Boolean).length-remaining.filter(Boolean).length
  const clear=!remaining.some(Boolean)
  lane.last=hit===10?'Strike! X':clear?'Spare! /':`${hit} / 10 Pins gefallen`
  lane.roll++
  f.push(hit)
  if(frames.length===10){
    lane.finished=f.length===3||(f.length===2&&f[0]!==10&&!clear)
  }else if(clear||f.length===2)frames.push([])
  lane.pins=clear||frames.at(-1)!==f?rack:remaining
}

export function bowling({players,publish}:GameContext):GameEngine {
  const lanes=new Map(players.map(p=>[p.id,newLane()]))
  return {stop(){},done:()=>[...lanes.values()].every(l=>l.finished),
    view(id):BowlingState{
      const board=Array.from(lanes,([id,l])=>({id,score:score(l.frames),frame:l.frames.length,finished:l.finished,last:l.last}))
      return {lane:lanes.get(id),board:board.sort((a,b)=>b.score-a.score)}
    },
    input(id,v){
      const lane=lanes.get(id)
      if(!lane||lane.finished||!v||typeof v!=='object'||!('roll' in v)||v.roll!==lane.roll||!('aim' in v))return
      const {aim}=v
      if(typeof aim!=='number'||!Number.isInteger(aim)||aim<0||aim>100)return
      roll(lane,aim)
      publish()
    }}
}
