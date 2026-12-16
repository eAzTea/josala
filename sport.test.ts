import assert from 'node:assert/strict'
import {mock} from 'node:test'
import {sport,type SportState} from './sport'
import {racketSensor} from './racketSensor'
const sample=racketSensor(),g=[0,0,9.81],r=[1,0,0]
for(let t=0;t<1200;t+=50)assert.equal(sample(t,[6,0,7],r).phase,'table')
for(let t=1200;t<=2600;t+=50)sample(t,g,r)
assert.deepEqual(sample(2650,g,[150,0,0]),{phase:'trial',hit:false});sample(2700,g,r)
assert.equal(sample(3000,g,r).phase,'ready');assert.equal(sample(3050,g,[95,0,0]).hit,true);assert.equal(sample(3450,g,[95,0,0]).hit,false)
assert.equal(sample(4000,g,r).hit,false);sample(4300,g,r)
assert.equal(sample(8000,g,[95,0,0]).hit,false)
sample(8050,g,r);sample(8350,g,r);assert.equal(sample(8400,g,[95,0,0]).hit,true)
const players=['a','b'].map(id=>({id,name:id,online:true,ready:true,face:0,color:0}))
mock.timers.enable({apis:['Date','setInterval']})
try{for(const game of ['tennis','volley','badminton','pingpong'] as const){
  const e=sport({players,game,previous:0,used:new Set(),publish(){}}),s=e.view('display') as SportState
  const play=(id:string,aim=.5,turn=s.turn)=>e.input(id,{turn,aim})
  e.input('a','ready');e.input('a','ready');assert.equal(s.phase,'setup');e.input('b','ready');mock.timers.tick(3100)
  assert.equal(s.phase,'serve');mock.timers.tick(30000);assert.deepEqual(s.scores,[0,0]);assert.equal(s.phase,'serve')
  play('b');play('a',NaN);assert.equal(s.phase,'serve');const serve=s.turn;play('a');assert.equal(s.phase,'flight');assert.equal(s.side,1);assert.equal(s.aim,.5)
  play('b',0,serve);mock.timers.tick(s.duration*.8);play('b',-.8);assert.equal(s.rally,1);assert.equal(s.aim,-.8);assert.equal(s.origin,.5)
  if(game==='volley'){assert.equal(s.phase,'set');mock.timers.tick(1000);play('b');assert.equal(s.stroke?.move,'smash')}
  assert.equal(s.side,0);mock.timers.tick(3000);assert.equal(s.phase,'point');mock.timers.tick(1500);assert.equal(s.phase,'serve');const points=[...s.scores];mock.timers.tick(30000);assert.deepEqual(s.scores,points)
  for(let n=0;n<30&&!e.done();n++){const server=s.side;play(players[server].id);if(s.side===1){mock.timers.tick(s.duration*.8);play('b');if(s.phase==='set'){mock.timers.tick(1000);play('b')}}mock.timers.tick(3000);if(!e.done())mock.timers.tick(1500)}
  assert(e.done());assert.equal(s.scores[1],game==='pingpong'?7:5);e.stop()
}}finally{mock.timers.reset()}
