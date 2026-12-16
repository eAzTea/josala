import type {GameContext,GameEngine} from './party'

export const SHOTS=5
export const windowFor=(points:2|3)=>points===2?16:8
export function dragShot(dx:number,up:number){
  const scale=(value:number)=>Math.round(Math.max(0,Math.min(100,value)))
  return {aim:scale(50+dx*100),power:scale(up*100)}
}
export type BasketTurn={shots:number;score:number;last:number|null}
export type BasketState={turns:Record<string,BasketTurn>;closed:boolean;lastPlayer:string|null;release:{aim:number;power:number;points:2|3}|null}
export function basketball({players,publish}:GameContext):GameEngine {
  const turns:Record<string,BasketTurn>=Object.fromEntries(players.map(p=>[p.id,{shots:0,score:0,last:null}]))
  let closed=false,lastPlayer:string|null=null,release:BasketState['release']=null
  return {stop(){},done:()=>closed,view:():BasketState=>({turns,closed,lastPlayer,release}),input(id,raw){
    if(closed||!Object.hasOwn(turns,id))return
    if(id==='host'&&raw==='close'){closed=true;publish();return}
    const t=turns[id]
    if(t.shots>=SHOTS||!raw||typeof raw!=='object'||!('shot' in raw)||raw.shot!==t.shots||!('points' in raw)||(raw.points!==2&&raw.points!==3)||!('aim' in raw)||typeof raw.aim!=='number'||!Number.isInteger(raw.aim)||raw.aim<0||raw.aim>100)return
    const power='power' in raw?raw.power:50
    if(typeof power!=='number'||!Number.isInteger(power)||power<0||power>100)return
    release={aim:raw.aim,power,points:raw.points}
    t.last=Math.max(Math.abs(raw.aim-50),Math.abs(power-50))<=windowFor(raw.points)?raw.points:0
    t.score+=t.last;t.shots++;lastPlayer=id
    closed=Object.values(turns).every(turn=>turn.shots===SHOTS);publish()
  }}
}
