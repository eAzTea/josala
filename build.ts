import {randomInt} from 'node:crypto'
import type {GameContext,GameEngine} from './party'
import {ITEMS,ITEM_IDS,TRACK_W,TRACK_H,GROUND_Y,FINISH_X,type ItemId} from './buildShared'

export type {View,PlacedView,RacePlayer,Breakdown} from './buildShared'
type Phase='draft'|'build'|'race'|'result'|'match'
type Rect={x:number;y:number;w:number;h:number}
type Solid=Rect&{item?:ItemId;owner?:string;dir?:number}
type Placed={id:number;item:ItemId;owner:string;x:number;y:number;w:number;h:number;dir:number}
type Racer={id:string;x:number;y:number;vx:number;vy:number;grounded:boolean;ground:Solid|null;safeX:number;safeY:number;finished:boolean;finishTime:number|null;deaths:number;jumpHeld:boolean}
type Input={left:boolean;right:boolean;jump:boolean}
type Options={draftTime?:number;buildTime?:number;raceTime?:number;maxRounds?:number;pointsToWin?:number}

const BASE:Rect[]=[
  {x:0,y:GROUND_Y,w:280,h:130},
  {x:390,y:GROUND_Y,w:300,h:130},
  {x:800,y:GROUND_Y,w:300,h:130},
  {x:1210,y:GROUND_Y,w:390,h:130}
]
const SPAWN:Rect={x:0,y:300,w:300,h:300}
const GOAL:Rect={x:1500,y:300,w:100,h:300}
const PW=24, PH=28
const SPEED=250, JUMP=600, GRAV=1500, SPRING=760, BELT=110
const SAW_RANGE=80, LIFT_RANGE=80
const UTILITY:ItemId[]=['plank','spring','belt','lift']
const LETHAL:ItemId[]=['spikes','saw']

const overlap=(a:Rect,b:Rect,pad=0)=>a.x<b.x+b.w-pad&&a.x+a.w>b.x+pad&&a.y<b.y+b.h-pad&&a.y+a.h>b.y+pad
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))

export function makeBuild({players,used: _used,publish}:GameContext,opts:Options={}):GameEngine{
  const draftTime=opts.draftTime??6000, buildTime=opts.buildTime??8000, raceTime=opts.raceTime??55000
  const maxRounds=opts.maxRounds??8, pointsToWin=opts.pointsToWin??12
  const roster=players.slice(0,4).map(p=>({id:p.id,name:p.name,face:p.face,color:p.color,bot:false,ref:p as typeof p|undefined}))
  while(roster.length<4){
    const n=roster.length+1
    roster.push({id:`bot-${n}`,name:`Bot ${n}`,face:n%8,color:(n+3)%12,bot:true,ref:undefined})
  }
  const ids=roster.map(r=>r.id)
  const scores:Record<string,number>=Object.fromEntries(ids.map(id=>[id,0]))
  const trapHits:Record<string,number>=Object.fromEntries(ids.map(id=>[id,0]))
  let phase:Phase='draft', round=0, deadline=0, duration=draftTime
  let objects:Placed[]=[], nextId=1
  let hands=new Map<string,ItemId[]>(), picks=new Map<string,ItemId>()
  let order:string[]=[], buildIndex=0
  let ghost:{player:string;item:ItemId;x:number;y:number;valid:boolean;reason:string}|null=null
  let message=''
  const racers=new Map<string,Racer>()
  const inputs=new Map<string,Input>()
  let breakdown:Record<string,{place:number;finish:number;traps:number;total:number}>={}
  let raceElapsed=0, acc=0, dryRounds=0
  let timer:NodeJS.Timeout|undefined

  const entry=(id:string)=>roster.find(r=>r.id===id)
  const isBot=(id:string)=>{const e=entry(id);return !e||e.bot||e.ref?.online===false}
  const active=()=>order[buildIndex]??null

  function rectOf(o:Placed,t:number):Rect{
    if(o.item==='saw')return {x:o.x+SAW_RANGE*(1+Math.sin(t*3)),y:o.y,w:o.w,h:o.h}
    if(o.item==='lift')return {x:o.x,y:o.y+LIFT_RANGE*Math.sin(t*2.4),w:o.w,h:o.h}
    return {x:o.x,y:o.y,w:o.w,h:o.h}
  }
  function footprint(item:ItemId,x:number,y:number):Rect{
    const {w,h}=ITEMS[item]
    if(item==='saw')return {x,y,w:w+2*SAW_RANGE,h}
    if(item==='lift')return {x,y:y-LIFT_RANGE,w,h:h+2*LIFT_RANGE}
    return {x,y,w,h}
  }
  function validate(item:ItemId,x:number,y:number){
    const d=ITEMS[item]
    x=Math.round(x/10)*10; y=Math.round(y/10)*10
    const path=footprint(item,x,y)
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<40||path.x+path.w>TRACK_W||y+d.h>GROUND_Y+60)return {ok:false,reason:'Außerhalb der Baugrenzen.'}
    if(item==='lift'&&(path.y<60||path.y+path.h>GROUND_Y))return {ok:false,reason:'Bewegungsbahn verlässt den Spielraum.'}
    if(overlap(path,SPAWN)||overlap(path,GOAL))return {ok:false,reason:'Start- und Zielzone bleiben frei.'}
    if(BASE.some(b=>overlap(path,b,2)))return {ok:false,reason:'Position überlappt die Grundstrecke.'}
    if(objects.some(o=>overlap(path,footprint(o.item,o.x,o.y),2)))return {ok:false,reason:'Position überlappt ein Bauteil.'}
    if(d.lethal){
      const lethal=objects.filter(o=>ITEMS[o.item].lethal)
      if(lethal.length>=8)return {ok:false,reason:'Zu viele Fallen auf der Strecke.'}
      const spans=(r:Rect,b:Rect)=>r.x+r.w>b.x&&r.x<b.x+b.w
      if(BASE.slice(1,-1).some(b=>spans(path,b)&&lethal.filter(o=>spans(footprint(o.item,o.x,o.y),b)).length>=2))return {ok:false,reason:'Zu viele Fallen auf diesem Abschnitt.'}
      if(objects.filter(o=>o.item===item).length>=3)return {ok:false,reason:'Diese Falle ist ausgeschöpft.'}
    }
    return {ok:true,reason:''}
  }
  function place(id:string,item:ItemId,x:number,y:number,dir:number){
    const v=validate(item,x,y)
    if(!v.ok){message=v.reason;return false}
    const d=ITEMS[item]
    objects.push({id:nextId++,item,owner:id,x:Math.round(x/10)*10,y:Math.round(y/10)*10,w:d.w,h:d.h,dir:dir<0?-1:1})
    message='';return true
  }
  function autoPlace(id:string){
    const item=picks.get(id); if(!item)return
    for(const [x,y] of [[720,GROUND_Y-ITEMS[item].h],[1120,GROUND_Y-ITEMS[item].h],[330,GROUND_Y-ITEMS[item].h],[870,GROUND_Y-ITEMS[item].h],[1280,GROUND_Y-ITEMS[item].h],[700,360],[1000,360],[460,360]]){
      if(validate(item,x,y).ok){place(id,item,x,y,1);return}
    }
  }
  function autoPick(id:string){
    if(picks.has(id))return
    const hand=hands.get(id)??[]
    const lethalPicked=[...picks.values()].filter(i=>ITEMS[i].lethal).length
    const choice=hand.find(i=>!ITEMS[i].lethal||lethalPicked<2)??hand[0]
    if(choice)picks.set(id,choice)
  }
  function deal(){
    hands=new Map(); picks=new Map(); for(const k of ids)trapHits[k]=0
    for(const id of ids){
      const hand:ItemId[]=[]
      hand.push(dryRounds>=2?'plank':UTILITY[randomInt(UTILITY.length)])
      while(hand.length<3){
        const pool=ITEM_IDS.filter(i=>!hand.includes(i))
        hand.push(pool[randomInt(pool.length)])
      }
      if(randomInt(2))[hand[0],hand[1]]=[hand[1],hand[0]]
      hands.set(id,hand)
    }
  }
  function startDraft(notify=true){
    round++
    phase='draft'; order=[...ids]; ghost=null; message=''; picks=new Map()
    const rot=(round-1)%order.length
    order=[...order.slice(rot),...order.slice(0,rot)]
    deal()
    duration=draftTime; deadline=Date.now()+duration
    if(notify)publish()
  }
  function startBuild(){
    phase='build'; buildIndex=0; ghost=null; message=''
    nextTurn()
  }
  function nextTurn(){
    while(buildIndex<order.length&&isBot(order[buildIndex])){
      const id=order[buildIndex]
      autoPick(id); autoPlace(id)
      buildIndex++
    }
    if(buildIndex>=order.length){startRace();return}
    ghost=null; message=''
    duration=buildTime; deadline=Date.now()+duration
    publish()
  }
  function startRace(){
    phase='race'; ghost=null; message=''
    racers.clear(); inputs.clear(); raceElapsed=0; acc=0
    roster.forEach((e,i)=>{
      racers.set(e.id,{id:e.id,x:40+i*8,y:GROUND_Y-PH,vx:0,vy:0,grounded:false,ground:null,safeX:40+i*8,safeY:GROUND_Y-PH,finished:false,finishTime:null,deaths:0,jumpHeld:false})
    })
    duration=raceTime; deadline=Date.now()+raceTime
    publish()
  }
  function solids(t:number):Solid[]{
    const list:Solid[]=BASE.map(b=>({...b}))
    for(const o of objects)if(ITEMS[o.item].solid)list.push({...rectOf(o,t),item:o.item,owner:o.owner,dir:o.dir})
    return list
  }
  function botInput(r:Racer,list:Solid[],t:number):Input{
    const front=r.x+PW
    let wantJump=false
    const ahead=front+34
    const support=list.some(s=>ahead>=s.x&&ahead<=s.x+s.w&&Math.abs(s.y-(r.y+PH))<=8)
    if(r.grounded&&!support)wantJump=true
    for(const o of objects){
      if(!ITEMS[o.item].lethal)continue
      const rr=rectOf(o,t)
      if(rr.x-front<70&&rr.x+rr.w>r.x&&Math.abs(rr.y+rr.h-(r.y+PH))<90)wantJump=true
    }
    for(const s of list){
      if(s.item===undefined)continue
      if(s.x>r.x&&s.x-front<26&&r.y+PH>s.y+2&&r.y<s.y+s.h)wantJump=true
    }
    const jump=wantJump&&!r.jumpHeld
    return {left:false,right:true,jump}
  }
  function die(r:Racer,killer:string){
    r.deaths++
    if(killer&&killer!==r.id&&(killer in trapHits))trapHits[killer]++
    r.x=r.safeX;r.y=r.safeY;r.vx=0;r.vy=0;r.grounded=false;r.ground=null
  }
  function step(dt:number){
    raceElapsed+=dt
    const t=raceElapsed
    const list=solids(t)
    for(const r of racers.values()){
      if(r.finished)continue
      const ctrl=isBot(r.id)?botInput(r,list,t):(inputs.get(r.id)??{left:false,right:false,jump:false})
      if(ctrl.jump&&!r.jumpHeld&&r.grounded){r.vy=-JUMP;r.grounded=false;r.ground=null}
      r.jumpHeld=ctrl.jump
      const push=r.grounded&&r.ground?.item==='belt'?BELT*(r.ground.dir??1):0
      const vx=((ctrl.right?1:0)-(ctrl.left?1:0))*SPEED+push
      const dx=vx*dt
      let nx=r.x+dx
      for(const s of list){
        if(nx<s.x+s.w&&nx+PW>s.x&&r.y+PH>s.y+1&&r.y<s.y+s.h-1){
          if(dx>0)nx=s.x-PW
          else if(dx<0)nx=s.x+s.w
        }
      }
      r.x=clamp(nx,0,TRACK_W-PW)
      const prevBottom=r.y+PH
      r.vy=Math.min(1200,r.vy+GRAV*dt)
      let ny=r.y+r.vy*dt
      let landed:Solid|null=null
      for(const s of list){
        if(r.x+PW>s.x+1&&r.x<s.x+s.w-1){
          if(r.vy>=0&&prevBottom<=s.y+8&&ny+PH>=s.y){
            if(!landed||s.y<landed.y){ny=s.y-PH;landed=s}
          }else if(r.vy<0&&r.y>=s.y+s.h-4&&ny<=s.y+s.h){ny=s.y+s.h;r.vy=0}
        }
      }
      if(landed){
        r.y=ny;r.grounded=true;r.ground=landed
        if(landed.item==='spring'){r.vy=-SPRING;r.grounded=false;r.ground=null}
        else{
          r.vy=0
          if(landed.item===undefined){r.safeX=r.x;r.safeY=landed.y-PH}
        }
      }else{r.y=ny;r.grounded=false;r.ground=null}
      if(r.y>TRACK_H+80)die(r,'')
      for(const o of objects){
        if(!ITEMS[o.item].lethal)continue
        const rr=rectOf(o,t)
        if(r.x+PW>rr.x+3&&r.x<rr.x+rr.w-3&&r.y+PH>rr.y+3&&r.y<rr.y+rr.h-3){die(r,o.owner);break}
      }
      if(!r.finished&&r.x+PW>=FINISH_X){r.finished=true;r.finishTime=raceElapsed}
    }
  }
  function endRace(){
    phase='result'; deadline=0
    const ranked=[...racers.values()].sort((a,b)=>{
      if(a.finished!==b.finished)return a.finished?-1:1
      if(a.finished)return (a.finishTime??0)-(b.finishTime??0)
      return b.x-a.x
    })
    const bonus=[4,3,2,1]
    breakdown={}
    let anyFinish=false
    ranked.forEach((r,i)=>{
      if(r.finished)anyFinish=true
      const place=bonus[i]??0, finish=r.finished?2:0, traps=trapHits[r.id]??0
      const total=place+finish+traps
      breakdown[r.id]={place,finish,traps,total}
      scores[r.id]=(scores[r.id]??0)+total
    })
    dryRounds=anyFinish?0:dryRounds+1
    publish()
  }
  function tick(){
    const now=Date.now()
    if(phase==='draft'&&now>=deadline){
      for(const id of ids)autoPick(id)
      startBuild();return
    }
    if(phase==='build'&&now>=deadline){
      const id=active()
      if(id){autoPlace(id);buildIndex++;nextTurn()}
      return
    }
    if(phase==='race'){
      acc+=0.04
      while(acc>=0.04){step(0.04);acc-=0.04}
      if(now>=deadline||[...racers.values()].every(r=>r.finished))endRace()
      else publish()
    }
  }
  function nextRound(){
    if(round>=maxRounds||ids.some(id=>(scores[id]??0)>=pointsToWin)){phase='match';deadline=0;publish();return}
    startDraft()
  }

  startDraft(false)
  timer=setInterval(tick,40)

  return {
    done:()=>phase==='match',
    stop:()=>{if(timer)clearInterval(timer);timer=undefined},
    view(id){
      const t=phase==='race'||phase==='result'?raceElapsed:0
      const racersView=roster.map(e=>{
        const r=racers.get(e.id)
        return {id:e.id,name:e.name,face:e.face,color:e.color,bot:e.bot,x:r?.x??0,y:r?.y??0,finished:!!r?.finished,finishTime:r?.finishTime??null,deaths:r?.deaths??0,online:e.ref?.online??true}
      })
      const standings=ids.map(id=>({id,name:entry(id)?.name??id,score:scores[id]??0})).sort((a,b)=>b.score-a.score)
      const view:Record<string,unknown>={
        round,maxRounds,pointsToWin,phase,deadline,duration,order,
        active:phase==='build'?active():null,
        objects:objects.map(o=>{const rr=rectOf(o,t);return {id:o.id,item:o.item,owner:o.owner,x:rr.x,y:rr.y,w:o.w,h:o.h,dir:o.dir}}),
        racers:racersView,standings,breakdown,ghost
      }
      const e=entry(id)
      if(e&&!e.bot){
        if(phase==='draft'){view.hand=hands.get(id);view.picked=picks.get(id)}
        if(phase==='build'){view.myItem=picks.get(id);if(active()===id)view.message=message}
      }
      return view
    },
    input(id,raw){
      if(!raw||typeof raw!=='object'||!entry(id))return
      const v=raw as Record<string,unknown>
      if(!isBot(id)&&phase==='draft'&&v.type==='pick'&&typeof v.item==='string'){
        const item=v.item as ItemId
        const hand=hands.get(id)??[]
        if(!hand.includes(item)||picks.has(id))return
        if(ITEMS[item].lethal&&[...picks.values()].filter(i=>ITEMS[i].lethal).length>=2)return
        picks.set(id,item)
        for(const other of ids)if(isBot(other))autoPick(other)
        if(ids.every(i=>picks.has(i)))startBuild()
        else publish()
        return
      }
      if(phase==='build'&&active()===id){
        if(v.type==='aim'&&typeof v.x==='number'&&typeof v.y==='number'){
          const item=picks.get(id)!
          const x=clamp(Math.round(v.x/10)*10,0,TRACK_W-ITEMS[item].w), y=clamp(Math.round(v.y/10)*10,40,GROUND_Y)
          const check=validate(item,x,y)
          ghost={player:id,item,x,y,valid:check.ok,reason:check.reason}
          publish()
        }else if(v.type==='place'&&typeof v.x==='number'&&typeof v.y==='number'){
          const item=picks.get(id)!
          const dir=v.dir===-1?-1:1
          if(place(id,item,v.x,v.y,dir)){buildIndex++;nextTurn()}
          else publish()
        }else if(v.type==='skip'){
          message='';buildIndex++;nextTurn()
        }
        return
      }
      if(phase==='race'&&!isBot(id)){
        const prev=inputs.get(id)??{left:false,right:false,jump:false}
        inputs.set(id,{
          left:v.left===undefined?prev.left:!!v.left,
          right:v.right===undefined?prev.right:!!v.right,
          jump:v.jump===undefined?prev.jump:!!v.jump
        })
        return
      }
      if(phase==='result'&&id==='host'&&v.type==='next')nextRound()
    }
  }
}
export const build=(ctx:GameContext)=>makeBuild(ctx)
