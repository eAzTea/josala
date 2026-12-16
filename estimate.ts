import type {GameContext,GameEngine} from './party'
import {questions} from './questions'
import {validInk} from './ink'

const track = ['start','','bonus','','back','strict','','bonus','back','strict','','goal']
const goal = track.length-1
const key = (text:string) => 'estimate:'+text.trim().toLowerCase()
type Guess = {number:number; ink:string}
type Runner = {
  id:string; position:number; effect:string; ready:boolean
  guess?:Guess; distance?:number; closest?:boolean; move?:number; back?:boolean
}
export type EstimateView = {
  turn:number; limit:number; text:string; unit:string; remaining:number; track:string[]
  runners:Runner[]; solution?:{answer:number; source:string}; finished:boolean
}

export function estimate(ctx:GameContext):GameEngine {
  const deck = [...new Map(questions.filter(q=>!ctx.used.has(key(q.text))).map(q=>[key(q.text),q])).values()]
  const limit = Math.min(12,deck.length)
  const guesses = new Map<string,Guess>()
  let runners:Runner[] = ctx.players.map(({id})=>({id,position:0,effect:'',ready:false}))
  let question:typeof questions[number], turn=0, deadline=0, timer:ReturnType<typeof setTimeout>
  let stopped=false, revealed=false, finished=!limit

  function ask(){
    const varied=deck.filter(q=>q.unit!==question?.unit)
    const pool=varied.length?varied:deck
    question=pool[Math.floor(Math.random()*pool.length)]
    deck.splice(deck.indexOf(question),1)
    ctx.used.add(key(question.text))
    turn++
    guesses.clear()
    revealed=false
    runners=runners.map(({id,position,effect})=>({id,position,effect,ready:false}))
    deadline=Date.now()+45000
    timer=setTimeout(()=>{if(!stopped && !revealed){ reveal(); ctx.publish() }},45000)
  }
  function reveal(){
    clearTimeout(timer)
    revealed=true
    const target=question.answer
    const scored=runners.map(r=>{
      const guess=guesses.get(r.id)
      const distance=guess && Math.abs(guess.number-target)
      const eligible=distance!==undefined && (r.effect!=='strict' || distance<=Math.abs(target)*0.1)
      return {r,guess,distance,eligible}
    })
    const best=Math.min(...scored.map(s=>s.eligible ? s.distance! : Infinity))
    runners=scored.map(({r,guess,distance,eligible})=>{
      const closest=eligible && distance===best
      const bonus=r.effect==='bonus' && distance!==undefined && distance<=Math.abs(target)*0.2
      const landing=Math.min(goal,r.position+(closest?2:0)+(bonus?1:0))
      const moved=landing!==r.position
      const back=moved && track[landing]==='back'
      const position=landing-Number(back)
      // Field effects last one question, even when the token stays put.
      const effect=moved && !back ? track[position] : ''
      return {...r,guess,distance,closest,position,effect,back,move:position-r.position}
    })
    finished=turn===limit || runners.some(r=>r.position===goal)
  }
  if(limit) ask()
  return {
    view():EstimateView {
      return {turn,limit,text:question?.text,unit:question?.unit,track,runners,finished,
        remaining:revealed?0:Math.max(0,deadline-Date.now()),
        ...(revealed && {solution:{answer:question.answer,source:question.source}})}
    },
    input(id,value){
      if(stopped || finished || !value || typeof value!=='object' || Array.isArray(value)) return
      try { if(Buffer.byteLength(JSON.stringify(value))>16_384) return } catch { return }
      const msg=value as Record<string,unknown>
      if(msg.turn!==turn) return
      if(revealed){
        if(id!=='host' || msg.type!=='next') return
        ask()
      } else {
        const runner=runners.find(r=>r.id===id)
        const {number,ink}=msg
        if(!runner || runner.ready || msg.type!=='guess' || typeof number!=='number' || !Number.isFinite(number)
          || Math.abs(number)>Number.MAX_SAFE_INTEGER || !validInk(ink) || !ink.trim()) return
        if(Date.now()<deadline){
          guesses.set(id,{number,ink})
          runner.ready=true
        }
        if(guesses.size===runners.length || Date.now()>=deadline) reveal()
      }
      ctx.publish()
    },
    stop(){stopped=true; clearTimeout(timer)},
    done:()=>finished
  }
}
