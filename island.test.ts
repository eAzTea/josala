import assert from 'node:assert/strict'
import {mock} from 'node:test'
import {makeIsland,type IslandView} from './island'
mock.timers.enable({apis:['setInterval']})
let seed=17
mock.method(Math,'random',()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
try{for(const count of [1,4]){
 const players=Array.from({length:count},(_,i)=>({id:`p${i}`,name:`Gast ${i}`,face:i,color:i,online:true,ready:true}))
 const g=makeIsland({players,used:new Set(),publish(){},game:'island',previous:0})
 const view=()=>g.view('display') as IslandView
 try{assert.equal(view().players.filter(p=>p.bot).length,4-count);assert.equal(view().board.length,50)
 let rolls=0
 for(let i=0;i<150000&&!g.done();i++){const v=view();if(v.phase==='roll'&&v.active&&players.some(p=>p.id===v.active)){
  g.input(v.active,{type:'roll',epoch:v.epoch-1});assert.equal(view().phase,'roll');g.input(v.active,{type:'roll',epoch:v.epoch});assert.equal(view().phase,'rolling');rolls++
 }mock.timers.tick(200)}assert(g.done());assert(rolls>0);assert(view().players.some(p=>p.id===view().winner&&p.pos===50))
 }finally{g.stop()}
}}finally{mock.restoreAll();mock.timers.reset()}
console.log('Insel: vollständige Partien mit einem und vier Menschen')
