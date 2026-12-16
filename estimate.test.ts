import assert from 'node:assert/strict'
import {mock} from 'node:test'
import {estimate,type EstimateView} from './estimate'
import {questions} from './questions'
import type {GameContext} from './party'

let updates=0
const ctx:GameContext={players:['host','b'].map((id,color)=>({id,name:id,face:0,color,ready:true,online:true})),
  game:'estimate',used:new Set(),previous:0,publish:()=>updates++}
mock.timers.enable({apis:['Date','setTimeout']})
try {
  const game=estimate(ctx)
  const view=(id='display')=>game.view(id) as EstimateView
  const answer=()=>questions.find(q=>q.text===view().text)!.answer
  const ink='AAA_8_'
  const tip=(id:string,number:number)=>game.input(id,{turn:view().turn,type:'guess',number,ink})
  const next=(id='host')=>game.input(id,{turn:view().turn,type:'next'})
  assert.equal(updates,0)
  for(const number of [NaN,Infinity,'0',null,{}]) game.input('host',{turn:1,type:'guess',number,ink})
  for(const bad of ['',null,'<svg>']) game.input('host',{turn:1,type:'guess',number:0,ink:bad})
  game.input('host',{turn:1,type:'guess',number:1,ink,extra:'ü'.repeat(9000)})
  tip('display',1); next()
  assert.equal(updates,0)
  tip('host',answer()); tip('host',999)
  assert.equal(updates,1)
  for(const id of ['display','b','host']){
    assert(!view(id).solution)
    assert(!view(id).runners[0].guess)
    assert(!JSON.stringify(view(id)).includes(ink))
  }
  tip('b',answer())
  assert.equal(view().solution?.answer,answer())
  assert.equal(view().runners[0].guess?.ink,ink)
  assert.deepEqual(view().runners.map(r=>r.position),[2,2])
  const firstUnit=view().unit
  next('b'); assert.equal(view().turn,1)
  next(); game.input('b',{type:'guess',turn:1,number:0,ink})
  assert.notEqual(view().unit,firstUnit)
  assert(!view().runners[1].ready)
  const far=()=>answer()+Math.max(1,Math.abs(answer())*.5)
  tip('host',answer()); tip('b',far())
  assert.equal(view().runners[0].position,5)
  next(); tip('host',far()); tip('b',far())
  assert.deepEqual(view().runners.map(r=>r.position),[5,3])
  assert(view().runners[1].back)
  next(); tip('host',answer()); mock.timers.tick(45000)
  assert(view().solution); assert(!view().runners[1].guess)
  while(!game.done()) {next(); tip('host',answer()); tip('b',far())}
  assert.equal(view().runners[0].position,11)
  assert.equal(ctx.used.size,view().turn)
  const seen=new Set(ctx.used)
  const again=estimate(ctx)
  assert(!seen.has('estimate:'+(again.view('display') as EstimateView).text.trim().toLowerCase()))
  again.stop(); const before=updates; mock.timers.tick(45000); assert.equal(updates,before)
  for(const q of questions) ctx.used.add('estimate:'+q.text.trim().toLowerCase())
  assert(estimate(ctx).done())
  console.log('Zahlensprung OK')
} finally {mock.timers.reset()}
