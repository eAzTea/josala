import assert from 'node:assert/strict'
import {lanes,type LaneState} from './lanes'
const players=['host','guest'].map(id=>({id,name:id,online:true,ready:true,face:0,color:0}))
for(const game of ['pins','putt'] as const){
  const e=lanes({game,players,used:new Set(),publish(){},previous:0}),view=(id='host')=>e.view(id) as LaneState
  for(let hole=0;hole<3;hole++){
    const pins=[...view().pins],{target}=view(),golf=game==='putt',before=view().scores.host
    const input=(id:string,attempt:number,value:unknown)=>e.input(id,{hole,attempt,value})
    for(const v of [-1,1.5,NaN,101,'10'])input('host',0,v)
    input('guest',0,'close');assert.equal(view().closed,false);assert.equal(view().attempt,0)
    assert.deepEqual(pins,view('guest').pins)
    input('host',0,golf?target:0);input('host',0,golf?target:0)
    assert.equal(view().scores.host-before,golf?10:pins[0]+1)
    if(!golf){assert.deepEqual(view().pins,[0,pins[1]-1,...pins.slice(2)]);input('host',1,4)}
    assert.equal(view().finished,1);assert.deepEqual(view('guest').pins,pins)
    if(hole===1)input('host',0,'close');else{input('guest',0,golf?target+3:2);if(golf)assert.equal(view('guest').last,8);else input('guest',1,1)}
    assert.equal(view().closed,true);input('guest',0,'next');assert.equal(view().hole,hole);assert.equal(e.done(),hole===2)
    input('host',0,'next');if(hole<2){input('host',0,target);assert.equal(view().attempt,0)}
  }
  e.stop()
}
