import assert from 'node:assert/strict'
import {swipeThrow} from './baseballTouch'
import {mock} from 'node:test'
import {baseball,type BaseballState} from './baseball'
import {baseballSensor,flightMs} from './baseballSensor'
assert.deepEqual(swipeThrow(-.3,-.4,180),{speed:'fast',curve:-1});assert.deepEqual(swipeThrow(.16,-.3,260),{speed:'normal',curve:1});assert.deepEqual(swipeThrow(0,-.2,500),{speed:'slow',curve:0});assert.equal(swipeThrow(.8,-.01,200),null);assert.equal(swipeThrow(0,.4,200),null)
function gesture(degrees:number,rate:number,twist=0,acceleration=0){
  const sample=baseballSensor(),flat=[0,0,9.81],still=[0,0,0],g=[9.81*Math.sin(degrees*Math.PI/180),0,9.81*Math.cos(degrees*Math.PI/180)]
  for(let t=0;t<=1300;t+=50)sample(t,flat,still)
  sample(1350,flat,[100,0,0]);sample(1400,flat,still);assert.equal(sample(1700,flat,still).phase,'ready')
  sample(1800,g,still);assert.equal(sample(1850,g,[rate,0,twist]).onset,true);sample(1900,g,[rate,0,twist],acceleration)
  const ball=sample(1950,g,[rate,0,twist]).ball;assert.equal(sample(2100,g,[rate,0,twist]).ball,null);return ball
}
assert.deepEqual(gesture(-30,90),{curve:-1,speed:'slow'});assert.deepEqual(gesture(15,150),{curve:0,speed:'normal'});assert.deepEqual(gesture(30,240),{curve:1,speed:'fast'});assert.deepEqual(gesture(0,80,-250),{curve:-1,speed:'fast'});assert.deepEqual(gesture(0,80,0,18),{curve:0,speed:'fast'})
const interrupted=baseballSensor(),flat=[0,0,9.81],still=[0,0,0]
for(let t=0;t<=1400;t+=20)interrupted(t,flat,still)
interrupted(1420,flat,[150,0,0]);for(let t=1440;t<=1800;t+=20)interrupted(t,flat,still)
assert.equal(interrupted(1820,flat,[150,0,0]).onset,true)
assert.equal(interrupted(5500,flat,still).ball,null)
const players=['host','guest'].map(id=>({id,name:id,face:0,color:0,online:true,ready:true}))
mock.timers.enable({apis:['Date','setTimeout']})
try{const engine=baseball({players,game:'baseball',used:new Set(),previous:0,publish(){}}),view=()=>engine.view('display') as BaseballState
  for(let pitch=0;pitch<6;pitch++){
    const bat=pitch%2?'guest':'host',other=pitch%2?'host':'guest',speed=pitch%2?'fast':'slow',send=(id:string,action:string)=>engine.input(id,{pitch,action,curve:1,speed})
    send(other,'throw');send(other,'ready');assert.equal(view().armed,false);send(bat,'ready');send(bat,'throw');engine.input(other,{pitch,action:'throw',curve:2,speed});assert.equal(view().ball,null)
    send(other,'throw');send(other,'swing');engine.input(bat,{pitch:pitch-1,action:'swing'});assert.equal(view().pitch,pitch)
    if(pitch===1)send(bat,'swing');else if(pitch%2)mock.timers.tick(flightMs[speed]+220);else{mock.timers.tick(flightMs[speed]);send(bat,'swing')}
    assert.equal(view().pitch,pitch+1);assert.equal(view().last?.swung,pitch===1||pitch%2===0)
  }
  assert.equal(engine.done(),true);assert.deepEqual(view().runs,{host:3,guest:0});engine.stop()
}finally{mock.timers.reset()}
