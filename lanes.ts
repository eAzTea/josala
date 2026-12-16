import {randomInt} from 'node:crypto'
import type {GameContext,GameEngine} from './party'

export type LaneState={hole:number;target:number;attempt:number;pins:number[];last:number|null;closed:boolean;scores:Record<string,number>;finished:number;shot:{id:string;serial:number;value:number;before:number[];after:number[]}|null}
export function lanes({players,game,publish}:GameContext):GameEngine {
  const golf=game==='putt',scores=Object.fromEntries(players.map(p=>[p.id,0])) as Record<string,number>
  let hole=0,target=0,closed=false
  let shot:LaneState['shot']=null,serial=0
  const turns=new Map<string,{attempt:number;pins:number[];last:number|null}>()
  function setup(){
    const pins=Array.from({length:5},()=>randomInt(1,5));target=randomInt(20,81);closed=false;shot=null
    for(const p of players)turns.set(p.id,{attempt:0,pins:[...pins],last:null})
  }
  setup()
  const finished=()=>[...turns.values()].filter(t=>t.attempt===(golf?1:2)).length
  return {stop(){},done:()=>closed&&hole===2,view(id):LaneState{const t=turns.get(id);return {hole,target,attempt:t?.attempt??0,pins:t?.pins??(id==='display'?(shot?.after??turns.get(players[0].id)!.pins):[]),last:t?.last??null,closed,scores,finished:finished(),shot}},
    input(id,raw){
      const t=turns.get(id)
      if(!t||!raw||typeof raw!=='object'||!('hole' in raw)||raw.hole!==hole||!('value' in raw))return
      const v=raw.value
      if(closed){if(id==='host'&&v==='next'&&hole<2){hole++;setup();publish()}return}
      if(id==='host'&&v==='close'){closed=true;publish();return}
      if(!('attempt' in raw)||raw.attempt!==t.attempt||t.attempt>=(golf?1:2)||typeof v!=='number'||!Number.isInteger(v)||v<0||v>(golf?100:4))return
      const before=[...t.pins]
      if(golf)t.last=Math.max(0,10-Math.ceil(Math.abs(target-v)/2))
      else {t.last=0;for(let i=0;i<5;i++){const hit=i===v?t.pins[i]:Math.abs(i-v)===1?Math.min(1,t.pins[i]):0;t.pins[i]-=hit;t.last+=hit}}
      shot={id,serial:++serial,value:v,before,after:[...t.pins]};scores[id]+=t.last;t.attempt++;closed=finished()===players.length;publish()
    }}
}
