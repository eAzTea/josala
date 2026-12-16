import assert from 'node:assert/strict'
import {mock} from 'node:test'
import {motion,type MotionView} from './motion'

const players = ['host','b','c','d','e'].map(id=>({id,name:id,online:true,ready:true,face:0,color:0}))
let updates = 0
function start(game:'duel'|'balance',previous=0){
  updates = 0
  const engine = motion({players,previous,game,used:new Set(),publish:()=>updates++})
  assert.equal(updates,0)
  return {...engine,state:()=>engine.view('display') as MotionView}
}
mock.timers.enable({apis:['Date','setInterval']})
try {
  const d = start('duel')
  assert.deepEqual(d.state().lanes.map(l=>l.id),players.map(p=>p.id))
  mock.timers.tick(8000)
  assert.equal(d.state().practice,false)
  assert.equal(d.state().seconds,30)
  for(const value of [NaN,Infinity,-2,'1',null,{points:99}]) d.input('host',value)
  d.input('c',1)
  d.input('host',.25)
  d.input('host',-1)
  d.input('b',0)
  mock.timers.tick(100)
  assert.deepEqual(d.state().lanes.map(l=>l.points),[1,0,0,0,0])
  assert.equal(updates,81)
  d.stop()
  mock.timers.tick(1000)
  assert.equal(updates,81)
  const b = start('balance')
  assert.equal(b.state().lanes.length,players.length)
  mock.timers.tick(8000)
  for(let i=0;i<300;i++){
    const lane = b.state().lanes[0]
    b.input('host',Math.max(-1,Math.min(1,(b.state().target-lane.x)/.14-b.state().wind)))
    if(!i) b.input('b',0)
    assert.equal(b.done(),false)
    mock.timers.tick(100)
  }
  assert.equal(b.done(),true)
  assert.equal(b.state().lanes[0].points,300)
  assert.ok(b.state().lanes[1].points<=4)
  assert.equal(b.state().lanes[2].points,0)
  mock.timers.tick(1000)
  assert.equal(updates,380)
  console.log('Motion tests passed')
} finally { mock.timers.reset() }
