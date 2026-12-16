export function swipeRune(dx:number,dy:number){
  if(Math.max(Math.abs(dx),Math.abs(dy))<32)return -1
  if(Math.abs(dx)>1.35*Math.abs(dy))return dx<0?0:2
  return Math.abs(dy)>1.35*Math.abs(dx)?1:-1
}
