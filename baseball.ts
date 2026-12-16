import type {GameContext,GameEngine} from './party'
import {flightMs,type Throw} from './baseballSensor'

export interface BaseballState {pitch:number;batter:string;armed:boolean;ball:Throw|null;elapsed:number;runs:Record<string,number>;last:{batter:string;hit:boolean;swung:boolean;ball:Throw}|null}
export function baseball({players,publish}:GameContext):GameEngine {
  const ids=players.map(p=>p.id),runs=Object.fromEntries(ids.map(id=>[id,0]))
  let pitch=0,armed=false,ball:Throw|null=null,start=0,last:BaseballState['last']=null,timer:ReturnType<typeof setTimeout>|undefined
  const batter=()=>ids[pitch%2],done=()=>pitch===6
  function finish(hit:boolean,swung:boolean){if(!ball)return;clearTimeout(timer);last={batter:batter(),hit,swung,ball};if(hit)runs[batter()]++;pitch++;armed=false;ball=null;publish()}
  return {stop(){clearTimeout(timer)},done,view():BaseballState{return {pitch,batter:batter(),armed,ball,elapsed:ball?Date.now()-start:0,runs,last}},
    input(id,v){
      if(done()||!ids.includes(id)||!v||typeof v!=='object'||!('pitch' in v)||v.pitch!==pitch||!('action' in v))return
      if(v.action==='ready'&&id===batter()&&!armed){armed=true;publish();return}
      if(!armed)return
      if(v.action==='throw'&&id!==batter()&&!ball&&'curve' in v&&(v.curve===-1||v.curve===0||v.curve===1)&&'speed' in v&&(v.speed==='slow'||v.speed==='normal'||v.speed==='fast')){
        ball={curve:v.curve,speed:v.speed};start=Date.now();timer=setTimeout(()=>finish(false,false),flightMs[ball.speed]+220);publish()
      }else if(v.action==='swing'&&id===batter()&&ball){finish(Math.abs(Date.now()-start-flightMs[ball.speed])<=200,true)}
    }}
}
