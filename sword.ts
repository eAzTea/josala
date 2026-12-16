import type {GameContext,GameEngine} from './party'

export const runes=['Sonne','Mond','Stern'] as const
export interface SwordState {turn:number; scores:number[]; locked:boolean; last:number[]; finished:boolean}
export function sword({players,publish}:GameContext):GameEngine {
  const scores=[0,0], picks=new Map<number,number>()
  let turn=1,last:number[]=[]
  const done=()=>turn>5
  return {done,stop(){},view(id):SwordState{return {turn,scores:[...scores],locked:picks.has(players.findIndex(p=>p.id===id)),last:[...last],finished:done()}},
    input(id,value){
      const seat=players.findIndex(p=>p.id===id)
      if(done()||seat<0||seat>1||picks.has(seat)||!value||typeof value!=='object'||!('turn' in value)||value.turn!==turn||!('rune' in value))return
      const rune=value.rune
      if(typeof rune!=='number'||!Number.isInteger(rune)||rune<0||rune>=runes.length)return
      picks.set(seat,rune)
      if(picks.size===2){
        last=[picks.get(0)!,picks.get(1)!]
        if(last[0]!==last[1])scores[(last[0]+1)%3===last[1]?0:1]++
        picks.clear();turn++
      }
      publish()
    }}
}
