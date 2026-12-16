import assert from 'node:assert/strict'
import {basketball,dragShot,type BasketState} from './basketball'
const players=['host','guest'].map(id=>({id,name:id,online:true,ready:true,face:0,color:0}))
const start=()=>basketball({game:'basketball',players,used:new Set(),previous:0,publish(){}})
const e=start(),state=()=>e.view('display') as BasketState
for(const aim of [-1,101,NaN,50.1,'50'])e.input('host',{shot:0,points:3,aim})
e.input('display',{shot:0,points:3,aim:50});e.input('guest','close');e.input('host',{shot:0,points:10,aim:50});assert.equal(state().turns.host.shots,0);assert.equal(state().lastPlayer,null)
for(const [shot,aim] of [34,66,58,59,33].entries()){
  const value={shot,points:shot===2||shot===3?3:2,aim};e.input('host',value);e.input('host',value)
}
assert.deepEqual(state().turns.host,{score:7,shots:5,last:0});assert.equal(e.done(),false)
for(let shot=0;shot<5;shot++)e.input('guest',{shot,points:3,aim:50})
assert.equal(e.done(),true);assert.equal(state().turns.guest.score,15);assert.equal(state().lastPlayer,'guest')
const early=start();early.input('host','close');early.input('guest',{shot:0,points:3,aim:50});assert.equal(early.done(),true);assert.equal((early.view('guest') as BasketState).turns.guest.shots,0)
const pad=start();assert.deepEqual(dragShot(0,.5),{aim:50,power:50});assert.deepEqual(dragShot(-2,2),{aim:0,power:100})
for(const power of [101,NaN,'50'])pad.input('guest',{shot:0,points:3,aim:50,power})
pad.input('guest',{shot:0,points:3,...dragShot(0,.7)});pad.input('guest',{shot:1,points:3,...dragShot(.08,.58)})
const padState=pad.view('display') as BasketState;assert.equal(padState.turns.guest.score,3);assert.deepEqual(padState.release,{aim:58,power:58,points:3})
