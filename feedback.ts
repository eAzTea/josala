import type {State} from './shared'

type FeedbackView={locked?:boolean;mine?:string;revealed?:boolean;solution?:unknown;phase?:string;lanes?:{id:string;scoring:boolean}[];runners?:{id:string;ready:boolean}[]}
function cue(s:State,id:string){
  if(s.phase==='lobby')return s.players.find(p=>p.id===id)?.ready?'ready':''
  if(s.game==='reaction'){
    if(s.hits[id]===-1)return 'early'
    if(s.phase==='result')return 'end'
    return id in s.hits?'sent':s.phase==='go'?'go':''
  }
  if(s.finished)return 'end'
  if(s.game==='island'){
    const d=s.data as import('./island').IslandView|undefined
    if(d?.active===id){if(d.phase==='roll')return 'go';if(d.phase==='rolling')return 'sent';if(d.phase==='effect')return d.outcome==='negative'?'early':'end'}
    if(d?.phase==='ranking'&&d.participants.includes(id))return 'end'
  }
  const d=s.data as FeedbackView|undefined
  if(!d)return ''
  if(d.lanes?.some(p=>p.id===id&&p.scoring))return 'zone'
  if(d.revealed||(s.game==='estimate'&&d.solution))return 'end'
  if(d.mine!==undefined||d.locked||d.runners?.some(p=>p.id===id&&p.ready))return 'sent'
  return d.phase==='vote'?'vote':''
}
const patterns={ready:14,early:[45,45,45],end:[20,60,35],sent:22,go:40,zone:12,vote:24}
export function feedback(before:State|undefined,after:State,id:string){
  if(!before||!id||id==='display')return
  const event=cue(after,id)
  if(event&&event!==cue(before,id))return patterns[event]
}
