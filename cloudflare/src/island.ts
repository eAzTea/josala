import type {GameContext,GameEngine} from '../../party.ts'
import {createMini,minis} from './islandMini'

export type IslandPhase='intro'|'practice'|'countdown'|'mini'|'ranking'|'roll'|'rolling'|'move'|'duel'|'effect'|'match'
export type IslandSpace={number:number;kind:'normal'|'wind'|'slide'|'swap'|'event'|'duel'|'bridge'|'mini'|'finish';zone:'beach'|'jungle'|'ruins'|'crater'}
export type IslandPlayer={id:string;name:string;face:number;color:number;ink?:string;bot:boolean;online:boolean;pos:number}
export type IslandRank={id:string;score:number;rank:number}
export type IslandEvent={seq:number;type:string;actor?:string;text:string}
export type IslandMiniView=ReturnType<ReturnType<typeof createMini>['view']>
export type IslandView={phase:IslandPhase;epoch:number;deadline:number;round:number;board:IslandSpace[];players:IslandPlayer[];active:string|null;order:string[];dice:number[];pool:number;bridge:boolean;message:string;winner:string|null;miniIndex:number;mini:IslandMiniView|null;participants:string[];ranks:IslandRank[];events:IslandEvent[];quality:'low'|'medium'|'high'|null;outcome:'positive'|'neutral'|'negative'|'mixed'|null}
export type IslandInput={epoch?:number;seq?:number;type:'roll'|'duel'|'mini';target?:string;value?:unknown}

type Effect=IslandSpace['kind']
const kind=(n:number):Effect=>n===50?'finish':[5,19,33].includes(n)?'wind':[22,36,44,48].includes(n)?'slide':[27,41].includes(n)?'swap':[8,15,24,31,40,46].includes(n)?'event':[29,35].includes(n)?'duel':n===16?'bridge':[12,18,25,32,38,45].includes(n)?'mini':'normal'
const zone=(n:number):IslandSpace['zone']=>n<13?'beach':n<26?'jungle':n<39?'ruins':'crater'
const board=Array.from({length:50},(_,i)=>({number:i+1,kind:kind(i+1),zone:zone(i+1)}))
const clamp=(n:number)=>Math.max(1,Math.min(50,n))
const pick=<T,>(xs:T[])=>xs[Math.floor(Math.random()*xs.length)]
const shuffle=<T,>(xs:T[])=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function makeIsland({players,publish}:GameContext):GameEngine {
 const roster:IslandPlayer[]=players.map(p=>({...p,bot:false,pos:1}))
 while(roster.length<4){const i=roster.length+1;roster.push({id:`bot-${i}`,name:['','Momo','Kiki','Pico','Luma'][i],face:i,color:Array.from({length:12},(_,i)=>i).find(c=>!roster.some(p=>p.color===c))!,bot:true,online:true,pos:1})}
 const ids=roster.map(p=>p.id), events:IslandEvent[]=[]
 let phase:IslandPhase='intro',epoch=0,round=0,left=0,seq=0,stopped=false
 let order=[...ids],turn=0,active:string|null=null,winner:string|null=null,ranks:IslandRank[]=[]
 let pool=1,bridge=false,dice:number[]=[],steps=0,landed=1,remaining:number[]=[]
 let miniIndex=0,participants=[...ids],mini:ReturnType<typeof createMini>,dueling=false
 let message='',quality:IslandView['quality']=null,outcome:IslandView['outcome']=null
 const player=(id:string)=>roster.find(p=>p.id===id)!
 const automatic=(id:string)=>player(id).bot||!players.find(p=>p.id===id)?.online
 function change(p:IslandPhase,ticks=0){phase=p;epoch++;left=ticks}
 function event(type:string,text:string,actor?:string){message=text;events.push({seq:++seq,type,text,actor});if(events.length>12)events.shift()}
 function finish(id:string){winner=id;change('match');event('finish',`${player(id).name} erreicht den Krater!`,id)}
 function startMini(opponent?:string){
  dueling=!!opponent
  if(opponent){miniIndex=pick([22,23]);participants=[active!,opponent]}
  else {if(!remaining.length)remaining=shuffle(minis.flatMap((m,i)=>m.mode==='1v1'?[]:[i]));miniIndex=remaining.pop()!;participants=shuffle(ids);active=null;round++}
  mini=createMini(miniIndex,participants);change('intro');event('mini_start',minis[miniIndex].name)
 }
 function finishMini(){const s=mini.scores();const sorted=[...participants].sort((a,b)=>s[b]-s[a]);ranks=sorted.map(id=>({id,score:s[id],rank:1+sorted.filter(k=>s[k]>s[id]).length}));change('ranking',15);event('ranking',ranks.filter(r=>r.rank===1).map(r=>player(r.id).name).join(' & ')+' vorne')}
 function beginRoll(){active=order[turn];pool=turn===0?2:1;dice=[];bridge=false;quality=null;outcome=null;change('roll',100);event('turn',`${player(active).name} ist am Zug`,active)}
 function roll(){dice=Array.from({length:bridge?1:pool},()=>1+Math.floor(Math.random()*6));steps=dice.reduce((a,b)=>a+b,0);quality=steps<=dice.length*2?'low':steps>=dice.length*5?'high':'medium';change('rolling',5);event('roll',`${player(active!).name} würfelt ${dice.join(' + ')}`,active!)}
 function effect(text:string){const p=player(active!);outcome=p.pos>landed?'positive':p.pos<landed?'negative':'neutral';change('effect',9);event('effect',text,active!);if(p.pos===50)finish(p.id)}
 function land(){const p=player(active!);landed=p.pos;switch(kind(p.pos)){
  case 'finish':return finish(p.id)
  case 'wind':p.pos=clamp(p.pos+3);return effect('Rückenwind: drei Felder vor!')
  case 'slide':p.pos=clamp(p.pos-3);return effect('Rutsche: drei Felder zurück!')
  case 'swap':{const other=pick(roster.filter(q=>q!==p));[p.pos,other.pos]=[other.pos,p.pos];return effect(`Platztausch mit ${other.name}`)}
  case 'event':{const d=pick([-2,-1,1,2,3]);p.pos=clamp(p.pos+d);return effect(`Ereigniskarte: ${Math.abs(d)} ${Math.abs(d)===1?'Feld':'Felder'} ${d>0?'vor':'zurück'}`)}
  case 'bridge':bridge=true;pool=1;dice=[];change('roll',100);return event('bridge','Brückenprobe: Ab einer Vier geht es auf Feld 23.',p.id)
  case 'duel':change('duel',60);return event('duel','Wähle einen Gegner für das Duell.',p.id)
  case 'mini':return startMini()
  default:return effect(`${p.name} landet auf Feld ${p.pos}.`)
 }}
 function input(id:string,value:unknown){if(stopped||!ids.includes(id)||automatic(id)||!value||typeof value!=='object')return;const v=value as IslandInput;if(v.epoch!==epoch)return
  if(v.type==='mini'&&(phase==='practice'||phase==='mini')&&participants.includes(id)){mini.input(id,v.value);return}
  if(id!==active)return
  if(v.type==='roll'&&phase==='roll')roll();else if(v.type==='duel'&&phase==='duel'&&v.target&&ids.includes(v.target)&&v.target!==id)startMini(v.target);else return
  publish()
 }
 function tick(){if(stopped||phase==='match')return;left--
  switch(phase){
   case 'intro':case 'practice':case 'countdown':case 'mini':{
    participants.filter(automatic).forEach(id=>mini.bot(id));mini.tick();if(mini.done())finishMini();else{const s=mini.view('display').phase;const next=s==='Anleitung'?'intro':s==='Übung'?'practice':s==='Countdown'?'countdown':'mini';if(next!==phase)change(next)}break}
   case 'ranking':if(left>0)return;if(dueling){dueling=false;const top=ranks.filter(r=>r.rank===1);if(top.length===1){const p=player(top[0].id);p.pos=clamp(p.pos+3);if(p.pos===50)finish(p.id);else effect(`${p.name} gewinnt das Duell und zieht drei Felder vor.`)}else effect('Unentschieden: Beide bleiben stehen.')}else{order=ranks.map(r=>r.id);turn=0;beginRoll()}break
   case 'roll':if(left>0&&(!automatic(active!)||left>93))return;roll();break
   case 'rolling':if(left>0)return;if(bridge){player(active!).pos=dice[0]>=4?23:13;effect(dice[0]>=4?'Brücke geschafft!':'Brücke verfehlt.')}else change('move');break
   case 'move':{const p=player(active!);p.pos=clamp(p.pos+1);if(--steps<=0||p.pos===50)land();break}
   case 'duel':if(left>0&&(!automatic(active!)||left>53))return;startMini(pick(ids.filter(id=>id!==active)));break
   case 'effect':if(left>0)return;if(++turn>=order.length)startMini();else beginRoll();break
  }publish()
 }
 startMini();const timer=setInterval(tick,200)
 function view(id:string):IslandView{return {phase,epoch,deadline:Date.now()+Math.max(0,left)*200,round,board,players:roster.map(p=>({...p,online:p.bot||!automatic(p.id)})),active,order,dice,pool,bridge,message,winner,miniIndex,mini:['intro','practice','countdown','mini','ranking'].includes(phase)?mini.view(participants.includes(id)?id:'display'):null,participants,ranks,events:[...events],quality,outcome}}
 return {view,input,stop(){stopped=true;clearInterval(timer)},done:()=>phase==='match'}
}
export const island=makeIsland
