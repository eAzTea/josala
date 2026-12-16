import assert from 'node:assert/strict'
import {mock} from 'node:test'
import {social, type SocialView} from './social'

const ids = ['host','b','c']
const players = ids.map(id => ({id, name:id, face:0, color:0, online:true, ready:true}))
const used = new Set(['other:key'])
function play(game:'undercover'|'spy'|'saboteur'|'rather', n=3) {
  let changes = 0
  const engine = social({players:players.slice(0,n),game,used,previous:0,publish(){changes++}})
  const view = (id='display') => engine.view(id) as SocialView
  assert.equal(changes,0)
  assert.equal(view().secret,undefined)
  assert.equal(view('stranger').secret,undefined)
  if (game !== 'rather') {
    engine.input('b','vote')
    engine.input('display','vote')
    assert.equal(changes,0)
    engine.input('host','vote')
  }
  assert.equal(view().phase,'vote')
  return {...engine,view}
}
const u = play('undercover')
const words = ids.map(id => u.view(id).secret)
assert.equal(new Set(words).size,2)
const odd = ids[words.findIndex(w => words.indexOf(w) === words.lastIndexOf(w))]
for (const value of ['host',null,{},'unknown']) u.input('host',value)
u.input('display','b')
assert.equal(u.view().cast,0)
u.input('host','b'); u.input('host','c')
assert.equal(u.view('host').mine,'b')
assert.equal(u.view('b').mine,undefined)
assert.equal(u.view().result,undefined)
u.input('b','c'); u.input('c','host')
assert.equal(u.view().result?.special,odd)
assert.equal(u.view().result?.specialWins,true)
assert.ok(u.done())

mock.timers.enable({apis:['setTimeout','Date']})
for (const solve of [true,false]) {
  const s = play('spy')
  const spy = ids.find(id => s.view(id).secret!.startsWith('Spion'))!
  const crew = ids.find(id => id !== spy)!
  const place = s.view(crew).secret!.split(' · ')[1]
  assert.ok(!JSON.stringify(s.view(spy)).includes(place))
  ids.forEach(id => s.input(id,id === spy ? crew : spy))
  assert.equal(s.view().phase,'guess')
  assert.ok(s.view(spy).options.includes(place))
  assert.deepEqual(s.view().options,[])
  s.input(crew,place); s.input(spy,'wrong')
  assert.ok(!s.done())
  if (solve) s.input(spy,place)
  else mock.timers.tick(31000)
  assert.equal(s.view().result?.specialWins,solve)
}
const m = play('saboteur')
const sab = ids.find(id => m.view(id).secret!.startsWith('Sabotage'))!
const trap = m.view(sab).secret!.split(': ')[1]
assert.equal(ids.filter(id => m.view(id).secret!.includes(trap)).length,1)
const clues=ids.filter(id=>id!==sab).map(id=>m.view(id).secret!)
assert.equal(new Set(clues).size,2)
assert(clues.every(clue=>clue.startsWith('Crew · Deine Beobachtung:')))
assert(m.view().options.includes(trap))
ids.forEach(id => m.input(id,trap))
assert.equal(m.view().result?.specialWins,true)
assert.ok(m.view().result?.explanation)
const r = play('rather',2)
r.input('host','host'); r.input('b','b')
assert.equal(r.view().phase,'predict');assert.equal(r.view('host').mine,undefined)
r.input('host','b');r.input('b','b');assert.deepEqual(r.view().result?.matched,['host'])
assert.deepEqual(r.view().result?.leaders,['host','b'])
const next = play('rather',2)
assert.notEqual(next.view().prompt,r.view().prompt)
assert.ok(used.has('other:key'))
next.input('host','b'); mock.timers.tick(46000)
assert.deepEqual(next.view().result?.leaders,['b'])
const stopped = play('rather',2)
stopped.stop(); stopped.input('host','b'); mock.timers.tick(60000)
assert.equal(stopped.view().cast,0)
assert.ok(!stopped.done())
mock.timers.reset()
console.log('Social: private roles, ballots, reveals and timeouts OK')
