import {useRef,useState} from 'react'
import {swipeThrow} from './baseballTouch'
import type {GameProps} from './party'

export default function BaseballPad({pitch,bat,act}:{pitch:number;bat:boolean;act:GameProps['act']}){
  const start=useRef<{x:number;y:number;t:number;id:number}|null>(null),[hint,setHint]=useState('')
  return <div className="bb-pad" role="application" aria-label={bat?'Schlagpad':'Wurfpad'} tabIndex={0}
    onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);start.current={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId};setHint('')}}
    onLostPointerCapture={()=>{start.current=null}} onPointerCancel={()=>{start.current=null}}
    onPointerUp={e=>{const p=start.current;if(!p||p.id!==e.pointerId)return;start.current=null
      const w=e.currentTarget.clientWidth,dx=(e.clientX-p.x)/w,dy=(e.clientY-p.y)/w,ms=e.timeStamp-p.t
      if(bat&&Math.abs(dx)>=.15&&Math.abs(dx)>Math.abs(dy)&&ms<=1500)act({pitch,action:'swing'})
      else if(!bat){const ball=swipeThrow(dx,dy,ms);if(ball){act({pitch,action:'throw',...ball});return}setHint('Weiter nach oben wischen.')}
      else setHint('Quer über das Pad wischen.')
    }} onKeyDown={e=>{if(e.repeat)return;if(bat&&[' ','Enter'].includes(e.key)){e.preventDefault();act({pitch,action:'swing'})}else if(!bat&&['ArrowLeft','ArrowUp','ArrowRight'].includes(e.key)){e.preventDefault();act({pitch,action:'throw',curve:e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,speed:e.shiftKey?'fast':e.altKey?'slow':'normal'})}}}>
    <strong>{bat?'↔ Zum Schlagen quer wischen':'↑ Zum Werfen nach oben wischen'}</strong><small>{hint||(bat?'Tastatur: Leertaste':'Tastatur: ← ↑ →, Umschalt schnell, Alt langsam')}</small></div>
}
