import type {GameContext,GameEngine} from './party'

export type SportState={aim:number;origin:number;ready:string[]; scores:number[]; side:number; phase:'setup'|'intro'|'serve'|'flight'|'set'|'point'|'end'; progress:number; contact:boolean; rally:number; turn:number; duration:number; stroke:{turn:number; side:number; move:'swing'|'dig'|'smash'; hit:boolean}|null}
export function sport({players,game,publish}:GameContext):GameEngine {
  const s:SportState={aim:0,origin:0,ready:[],scores:[0,0],side:0,phase:'setup',progress:0,contact:false,rally:0,turn:0,duration:1800,stroke:null}
  const table=game==='pingpong',badminton=game==='badminton'
  let since=Date.now(), stopped=false, attempted=-1
  function phase(p:SportState['phase'],ms:number){s.phase=p;s.duration=ms;s.progress=0;s.contact=false;s.turn++;since=Date.now()}
  function stop(){stopped=true;clearInterval(timer)}
  function step(){
    if(stopped||s.phase==='setup'||s.phase==='serve'||s.phase==='end')return
    s.progress=Math.min(1,(Date.now()-since)/s.duration)
    if(s.phase==='intro'||s.phase==='point'){if(s.progress===1){s.rally=0;s.aim=0;s.origin=0;s.stroke=null;if(table){const total=s.scores[0]+s.scores[1];s.side=(Math.min(...s.scores)>=6?total:Math.floor(total/2))%2}phase('serve',0)}return}
    s.contact=s.progress>=(badminton?.55:game==='volley'?.62:.72)&&s.progress<1
    if(s.progress===1){const winner=1-s.side;s.scores[winner]++;s.side=winner
      if(table?s.scores[winner]>=7&&s.scores[winner]-s.scores[1-winner]>=2:s.scores[winner]>=5){phase('end',1);stop()}else phase('point',1350)
    }
  }
  const timer=setInterval(()=>{if(!['setup','serve','end'].includes(s.phase)){step();publish()}},80)
  return {view:()=>s,stop,done:()=>s.phase==='end',input(id,value){
    const i=players.findIndex(p=>p.id===id);if(stopped||i<0)return
    if(value==='ready'&&s.phase==='setup'&&!s.ready.includes(id)){s.ready.push(id);if(s.ready.length===2)phase('intro',3000);publish();return}
    if(!value||typeof value!=='object'||!('turn' in value)||value.turn!==s.turn||!('aim' in value)||typeof value.aim!=='number'||!Number.isFinite(value.aim)||Math.abs(value.aim)>1||s.side!==i)return
    const aim=value.aim
    if(s.phase==='serve'){s.origin=0;s.aim=aim;s.side=1-i;s.stroke={turn:s.turn,side:i,move:'swing',hit:true};phase('flight',table?1500:1900);publish();return}
    if(attempted===s.turn||!(s.phase==='flight'||s.phase==='set'))return
    step();if(value.turn!==s.turn){publish();return} attempted=s.turn
    s.stroke={turn:s.turn,side:i,move:badminton&&s.contact&&s.progress<.75?'smash':game!=='volley'?'swing':s.phase==='set'?'smash':'dig',hit:s.contact}
    if(s.contact){s.origin=s.aim;s.aim=aim;s.rally++
      if(game==='volley'&&s.phase==='flight')phase('set',1300)
      else{s.side=1-i;phase('flight',badminton?(s.stroke.move==='smash'?1100:1900):table?Math.max(950,1500-75*s.rally):Math.max(1050,1800-65*s.rally))}
    }
    publish()
  }}
}
