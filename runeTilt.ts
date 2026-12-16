// Gravity is measured relative to the comfortable pose, not a prescribed device angle.
export function runeTilt(){
  let samples=0,x0=0,y0=0,start=0,ready=false,armed=false,candidate=-1,since=0
  return (x:number,y:number,now:number,enabled=true)=>{
    let pick=-1
    if(Number.isFinite(x)&&Number.isFinite(y)){
      if(!ready){
        if(!samples||Math.hypot(x-x0,y-y0)>.55){samples=0;x0=x;y0=y;start=now}
        samples++;x0+=(x-x0)/samples;y0+=(y-y0)/samples
        ready=samples>=8&&now-start>=450
      }else{
        const dx=x-x0,dy=y-y0,ax=Math.abs(dx),ay=Math.abs(dy)
        if(!enabled||Math.max(ax,ay)<.55){armed=enabled;candidate=-1}
        else if(armed){
          const next=ax>1.2&&ax>ay*1.3?(dx<0?0:2):ay>1.2&&ay>ax*1.3?1:-1
          if(next!==candidate){candidate=next;since=now}
          else if(next!==-1&&now-since>=450){pick=next;armed=false;candidate=-1}
        }
      }
    }
    return {ready,pick}
  }
}
