export const colors = ['#ff887d','#7fffd5','#ffda64','#bc9aff','#82ceff','#ff9adb','#b9ed68','#ffa85d','#ffffff','#70ebe8','#fcbba3','#b7bbff']
export const faces = ['🐯','🐸','🐼','🦊','🐨','🐵','🐙','🐧']
import type {GameId} from './party'
export type Player = {id:string; name:string; face:number; ink?:string; color:number; online:boolean; ready:boolean}
export type State = {
  code:string; players:Player[]; round:number; practice:boolean
  game:GameId; data?:unknown; finished?:boolean
  phase:'lobby'|'countdown'|'wait'|'go'|'result'|'playing'; count:number; feint?:boolean
  hits:Record<string,number>; hostKey?:string
}
export type Ticket = {code:string; token:string; id:string}
export type Command = {type:'create'} | {type:'present'} | {type:'resume'; code:string; token:string}
  | {type:'join'; code:string; name:string; face:number; color:number; ink?:string}
  | {type:'select'; game:GameId; round:number} | {type:'act'; round:number; value:unknown}
  | {type:'ready'; ready:boolean} | {type:'start'|'tap'|'lobby'|'removeOffline'; round:number}
export interface ClientEvents { command:(cmd:Command)=>void }
export interface ServerEvents { roomClosed:()=>void; state:(s:State)=>void; ticket:(t:Ticket)=>void; problem:(text:string)=>void }
