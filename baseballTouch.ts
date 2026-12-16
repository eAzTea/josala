import type {Throw} from './baseballSensor'

// Both axes are measured in fractions of the pad width to preserve swipe angles.
export function swipeThrow(dx:number,dy:number,ms:number):Throw|null {
  if(![dx,dy,ms].every(Number.isFinite)||ms<=0||ms>1500||dy>-.15)return null
  const angle=Math.atan2(dx,-dy)*180/Math.PI,pace=Math.hypot(dx,dy)*1000/ms
  return {curve:angle< -20?-1:angle>20?1:0,speed:pace>=2?'fast':pace>=1?'normal':'slow'}
}
