import assert from 'node:assert/strict'
import {makeBuild} from './build'
import type {View} from './buildShared'
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms))
const players=['host','guest'].map(id=>({id,name:id,online:true,ready:true,face:0,color:0}))
const engine=makeBuild({players,used:new Set<string>(),game:'build',previous:0,publish(){}},{draftTime:5000,buildTime:5000,raceTime:900,maxRounds:2,pointsToWin:99})
const view=(id='host')=>engine.view(id) as View
try{
  const v=view()
  assert.equal(v.phase,'draft')
  assert.equal(v.racers.length,4)
  assert.equal(v.hand?.length,3)
  assert.equal(new Set(v.hand).size,3)
  assert(v.hand!.some(i=>['plank','spring','belt','lift'].includes(i)))
  assert.equal(view('bot-3').hand,undefined)
  engine.input('host',{type:'pick',item:'nope'})
  assert.equal(view().picked,undefined)
  const h=view().hand![0]
  engine.input('host',{type:'pick',item:h})
  assert.equal(view().picked,h)
  assert.equal(view().phase,'draft')
  engine.input('guest',{type:'pick',item:view('guest').hand!.find(i=>!['spikes','saw'].includes(i))})
  assert.equal(view().phase,'build')
  assert(view('guest').myItem)
  assert.equal(view('display').myItem,undefined)
  engine.input('host',{type:'aim',x:100,y:300})
  assert.equal(view('host').ghost?.valid,false)
  engine.input('host',{type:'place',x:100,y:300})
  assert.equal(view('display').objects.length,0)
  const spot=[[300,440],[300,400],[300,300]].find(([x,y])=>{engine.input('host',{type:'aim',x,y});return view('host').ghost?.valid})!
  engine.input('host',{type:'place',x:spot[0],y:spot[1]})
  assert.equal(view('display').objects.length,1)
  assert.equal(view().active,'guest')
  const gspot=[[700,440],[700,400],[700,300]].find(([x,y])=>{engine.input('guest',{type:'aim',x,y});return view('guest').ghost?.valid})!
  engine.input('guest',{type:'place',x:gspot[0],y:gspot[1]})
  assert.equal(view().phase,'race')
  await sleep(1300)
  assert.equal(view().phase,'result')
  assert.equal(Object.keys(view('display').breakdown).length,4)
  engine.input('host',{type:'next'})
  assert.equal(view().phase,'draft')
  assert.equal(view().round,2)
  engine.input('host',{type:'pick',item:view('host').hand![0]})
  engine.input('guest',{type:'pick',item:view('guest').hand!.find(i=>!['spikes','saw'].includes(i))})
  assert.equal(view().phase,'build')
  assert.equal(view().active,'guest')
  engine.input('guest',{type:'skip'})
  assert.equal(view().active,'host')
  engine.input('host',{type:'skip'})
  assert.equal(view().phase,'race')
  await sleep(1300)
  assert.equal(view().phase,'result')
  engine.input('host',{type:'next'})
  assert.equal(view().phase,'match')
  assert(engine.done())
  console.log('OK: Build & Break – Draft, Validierung, Bauzüge, Rennen, Wertung, Match-Ende')
}finally{engine.stop()}
const idle=makeBuild({players:players.slice(0,1),used:new Set(),game:'build',previous:0,publish(){}},{draftTime:5,buildTime:5,raceTime:5})
try{
  const until=Date.now()+2000
  while((idle.view('host') as View).phase!=='result'&&Date.now()<until)await sleep(20)
  assert.equal((idle.view('host') as View).phase,'result','Eine Solo-Runde muss ohne Eingabe weiterlaufen')
}finally{idle.stop()}
