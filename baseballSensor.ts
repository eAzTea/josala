import {racketSensor} from './racketSensor'

export type BallSpeed='slow'|'normal'|'fast'
export interface Throw {curve:-1|0|1;speed:BallSpeed}
export const flightMs={slow:1500,normal:1120,fast:820}
export const speedNames={slow:'Langsamer Ball',normal:'Standardball',fast:'Fastball'}
export function baseballSensor(){
  const calibrate=racketSensor()
  let neutral:number|undefined,bank=0,release=0,twist=0,peak=0,started=-1,prev=-1
  return (now:number,g:number[],r:number[],accel=0)=>{
    if(now-prev>500)started=-1
    const {phase,hit}=calibrate(now,g,r)
    let ball:Throw|null=null
    if(phase==='ready'&&g.length===3&&r.length===3&&[...g,...r,accel].every(Number.isFinite)){
      const gyro=Math.hypot(...r),angle=Math.atan2(g[0],g[2])*180/Math.PI
      if(neutral===undefined)neutral=angle
      if(gyro<30&&started<0)bank=((angle-neutral+540)%360)-180
      if(hit&&started<0){started=now;release=bank;peak=0;twist=0}
      if(started>=0){
        peak=Math.max(peak,gyro,accel*14)
        twist+=r[2]*Math.min(50,Math.max(0,now-Math.max(started,prev)))/1000
        if(now-started>=90){const roll=release+twist;ball={curve:roll<=-20?-1:roll>=20?1:0,speed:peak>=220?'fast':peak>=130?'normal':'slow'};started=-1}
      }
    }
    prev=now;return {phase,ball,onset:hit}
  }
}

