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
try{for(const game of ['tennis','volley','badminton','pingpong'] as const){const e=sport({players,game,previous:0,used:new Set(),publish(){}}),s=e.view('display') as SportState
  e.input('a','ready');e.input('a','ready');assert.equal(s.phase,'setup');e.input('b','ready');assert.equal(s.phase,'intro');e.input('a',s.turn);assert.equal(s.stroke,null);mock.timers.tick(3000);mock.timers.tick(game==='pingpong'?1210:1510)
  e.input('b',s.turn);assert.equal(s.rally,0);const old=s.turn;e.input('a',old);assert.deepEqual(s.stroke,{side:0,turn:old,move:game==='volley'?'dig':'swing',hit:true});assert.equal(s.rally,1);if(game==='pingpong')assert.equal(s.side,1);e.input('a',old);assert.equal(s.rally,1)
  if(game==='pingpong'){assert.equal(s.phase,'flight');assert.equal(s.duration,1425);assert.equal(s.side,1);mock.timers.tick(205)}
  if(game==='volley'){assert.equal(s.phase,'set');mock.timers.tick(1000);e.input('a',s.turn);assert.equal((s.stroke as SportState['stroke'])?.move,'smash');assert.equal(s.rally,2);assert.equal(s.side,1)}
  if(game==='badminton'){assert.equal(s.duration,1900);mock.timers.tick(1150);e.input('b',s.turn);assert.equal((s.stroke as SportState['stroke'])?.move,'smash');assert.equal(s.duration,1100);assert.equal(s.side,0)}
  for(let i=0;i<40&&!e.done();i++){mock.timers.tick(2100);if(!e.done())mock.timers.tick(1450)}assert.equal(e.done(),true);assert.equal(game==='pingpong'?Math.max(...s.scores)>=7:Math.max(...s.scores)===5,true);if(game==='pingpong')assert(Math.abs(s.scores[0]-s.scores[1])>=2)
}}finally{mock.timers.reset()}
