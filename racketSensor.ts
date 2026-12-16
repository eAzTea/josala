// Device-local only: estimate gyro bias at rest, then learn the player's comfortable swing.
export function racketSensor(){
  let phase:'table'|'trial'|'ready'='table',since=-1,n=0,bias=[0,0,0],peak=0,threshold=0,armed=false,last=-Infinity,quiet=-1,previous=-Infinity
  return (now:number,g:number[],r:number[])=>{
    let hit=false
    if(g.length!==3||r.length!==3||![...g,...r].every(Number.isFinite))return {phase,hit}
    if(now-previous>500){
      since=-1;n=0;armed=false;quiet=-1;peak=0
      if(phase==='table')bias=[0,0,0]
    }
    previous=now
    if(phase==='table'){
      if(Math.hypot(g[0],g[1])>2||Math.abs(Math.abs(g[2])-9.81)>1.5||Math.hypot(...r)>10){since=-1;n=0;bias=[0,0,0]}
      else{if(since<0)since=now;n++;bias=bias.map((b,i)=>b+(r[i]-b)/n);if(n>=12&&now-since>=900)phase='trial'}
    }else{
      const speed=Math.hypot(...r.map((v,i)=>v-bias[i]))
      if(speed<24){if(quiet<0)quiet=now;if(now-quiet>=250){if(phase==='trial'&&peak>=65){threshold=Math.min(190,Math.max(45,.52*peak));phase='ready'}armed=true}}
      else{quiet=-1;if(phase==='trial'&&armed)peak=Math.max(peak,speed);if(phase==='ready'&&armed&&speed>=threshold&&now-last>=350){hit=true;last=now;armed=false}}
    }
    return {phase,hit}
  }
}
