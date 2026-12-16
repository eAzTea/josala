import type {State} from './shared'
import {randomInt} from 'node:crypto'

export function reaction(s:State, publish:()=>void) {
  let timer:NodeJS.Timeout, goAt = 0
  let decoy=false
  function finish() {
    clearTimeout(timer)
    s.phase='result'
    if(s.practice) timer=setTimeout(()=>start(false), 2000)
    publish()
  }
  function step() {
    if(s.count>1) {
      s.count--
      timer=setTimeout(step,1000)
    } else if(s.phase==='countdown') {
      s.phase='wait'
      decoy=!s.practice
      s.feint=false
      timer=setTimeout(step,randomInt(800,1801))
    } else if(decoy){
      decoy=false;s.feint=true
      timer=setTimeout(step,randomInt(350,1201))
    } else {
      s.phase='go'
      goAt=performance.now()
      timer=setTimeout(finish,3000)
    }
    publish()
  }
  function start(practice:boolean) {
    s.feint=false;decoy=false
    s.round++
    s.practice=practice
    s.hits={}
    s.phase='countdown'
    s.count=3
    timer=setTimeout(step,1000)
    publish()
  }
  function tap(id:string) {
    if(s.phase==='lobby'||s.phase==='result'||id in s.hits) return
    const elapsed=performance.now()-goAt
    if(s.phase==='go' && elapsed>=3000) return
    s.hits[id]=s.phase==='go'?Math.floor(elapsed):-1
    if(s.players.every(p=>p.id in s.hits)) finish()
    else publish()
  }
  return {start,tap,stop:()=>clearTimeout(timer)}
}
