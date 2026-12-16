export function tiltDelta(angle:number,origin:number){
  return ((angle-origin+540)%360)-180
}
