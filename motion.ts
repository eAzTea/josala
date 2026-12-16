import type {GameContext, GameEngine} from './party'

export type MotionView = {
  practice:boolean; seconds:number; target:number; wind:number
  lanes:{id:string; x:number; points:number; scoring:boolean}[]
}

export function motion({players,game,publish}:GameContext):GameEngine {
  const duel = game === 'duel'
  const lanes = players.map(({id})=>({id,x:0,points:0,scoring:false,axis:0,last:-Infinity}))
  const start = Date.now()
  let tick = -80, stopped = false, target = 0, wind = 0
  function stop(){ stopped = true; clearInterval(timer) }
  function step(){
    ++tick
    const t = tick/10
    target = duel ? .66*Math.sin(t*1.35)+.14*Math.sin(t*3) : .32*Math.sin(Math.max(0,t)*.42)
    wind = duel ? 0 : (.34+.006*t)*Math.sin(t*1.6)+.18*Math.cos(t*2.7)
    let best = Infinity
    for(const lane of lanes){
      const fresh = start+(tick+80)*100-lane.last <= 450
      if(tick===0 && !duel) lane.x = 0
      const axis = fresh ? lane.axis : 0
      lane.x = duel ? lane.x+.55*(axis-lane.x) : Math.max(-1,Math.min(1,lane.x+.14*(axis+wind)))
      lane.scoring = fresh && Math.abs(lane.x-target)<=.2
      if(lane.scoring) best = Math.min(best,Math.abs(lane.x-target))
    }
    for(const lane of lanes){
      if(duel && Math.abs(lane.x-target)>best) lane.scoring = false
      if(tick>0 && lane.scoring) lane.points++
    }
  }
  // Catch up delayed ticks before applying new input, never applying it retroactively.
  function advance(now:number){
    const until = Math.min(300,Math.floor((now-start)/100)-80)
    while(tick<until) step()
  }
  const timer = setInterval(()=>{
    if(stopped) return
    advance(Date.now())
    if(tick===300) stop()
    publish()
  },100)
  return {
    view:():MotionView=>({practice:tick<0,seconds:Math.ceil((tick<0 ? -tick : 300-tick)/10),target,wind,
      lanes:lanes.map(({id,x,points,scoring})=>({id,x,points,scoring}))}),
    input(id,value){
      if(stopped || typeof value!=='number' || !Number.isFinite(value) || Math.abs(value)>1) return
      const lane = lanes.find(l=>l.id===id)
      const now = Date.now()
      if(!lane || now-lane.last<84) return
      advance(now)
      lane.last = now
      lane.axis = value
    },
    stop, done:()=>tick===300
  }
}
