import assert from 'node:assert/strict'
import {mock} from 'node:test'
import {setTimeout as sleep} from 'node:timers/promises'
import {once as onceListening} from 'node:events'
function once(client:ReturnType<typeof io>,event:string){
  return new Promise<unknown[]>(resolve=>client.once(event,value=>resolve([value])))
}
import {io} from 'socket.io-client'
import type {State,Ticket} from './shared'
import {feedback} from './feedback'
process.env.PORT='0'
process.env.HOST='127.0.0.1'
const server=(await import('./server')).default
const http=server.httpServer
if(!http.listening) await onceListening(http,'listening')
const address=http.address()
assert(address&&typeof address!=='string')
const [tv,host,guest,back]=Array.from({length:4},()=>io(`http://127.0.0.1:${address.port}`,{forceNew:true}))
const timeout=setTimeout(()=>{throw Error('Timeout')},18000)
try {
  tv.emit('command',{type:'create'})
  const [s]:[State]=await once(tv,'state') as [State]
  const join={type:'join',code:s.code,face:0,color:0,name:'Max'}
  guest.emit('command',join)
  await once(guest,'problem')
  assert(s.hostKey && /^[A-Z][A-Z2-9]{5}$/.test(s.hostKey))
  host.emit('command',{...join,name:'Lea',code:s.hostKey.toLowerCase()})
  const [owner]=await once(host,'ticket') as [Ticket]
  assert.equal(owner.id,'host')
  guest.emit('command',{...join,code:s.hostKey})
  await once(guest,'problem')
  guest.emit('command',join)
  const [ticket]=await once(guest,'ticket') as [Ticket]
  guest.emit('command',{type:'start',round:0})
  await once(guest,'problem')
  guest.disconnect()
  back.emit('command',{type:'resume',code:s.code,token:ticket.token})
  const [restored]=await once(back,'state') as [State]
  assert.equal(restored.players.length,2)
  assert.equal(restored.hostKey,undefined)
  assert.notEqual(restored.players[0].color,restored.players[1].color)
  function wait(check:(state:State)=>boolean,client=tv){return new Promise<State>(resolve=>{
    function listen(state:State){if(check(state)){client.off('state',listen);resolve(state)}}
    client.on('state',listen)
  })}
  const ready=wait(x=>x.players.every(p=>p.ready))
  for(const client of [host,back])client.emit('command',{type:'ready',ready:true})
  await ready
  host.emit('command',{type:'start',round:0})
  await wait(x=>x.practice)
  for(const client of [host,back])client.emit('command',{type:'tap',round:1})
  await wait(x=>x.round===2)
  host.emit('command',{type:'tap',round:2})
  const go=await wait(x=>x.phase==='go')
  assert.equal(go.hits.host,-1)
  const waitSignal:State={...go,phase:'wait'}
  assert(feedback(waitSignal,go,ticket.id))
  assert(!feedback(waitSignal,go,'host'))
  assert(!feedback(waitSignal,go,'display'))
  assert(!feedback(go,go,ticket.id))
  for(const client of [host,back])client.emit('command',{type:'tap',round:2})
  const result=await wait(x=>x.phase==='result')
  assert.equal(result.hits.host,-1)
  assert(result.hits[ticket.id]>=0)
  host.emit('command',{type:'start',round:2})
  const rematch=await wait(x=>x.round===3)
  assert.equal(rematch.phase,'countdown');assert.equal(rematch.practice,false)
  assert.equal(rematch.game,result.game);assert.equal(rematch.code,result.code)
  assert.deepEqual(rematch.players,result.players);assert.deepEqual(rematch.hits,{})
  const selection=Promise.all([tv,host,back].map(c=>wait(x=>x.phase==='lobby',c)))
  host.emit('command',{type:'lobby',round:3})
  const snapshots=await selection
  const [lobby]=snapshots
  for(const x of snapshots){
    assert.equal(x.code,s.code);assert.deepEqual(x.players,result.players)
    assert.equal(x.count,0);assert.deepEqual(x.hits,{});assert.equal(x.practice,false)
  }
  host.emit('command',{type:'start',round:3});await once(host,'problem')
  host.emit('command',{type:'select',round:lobby.round,game:'island'})
  await wait(x=>x.game==='island')
  host.emit('command',{type:'start',round:lobby.round})
  const island=await wait(x=>x.phase==='playing'&&x.game==='island')
  assert(island.data)
  back.disconnect();await wait(x=>x.players.some(p=>!p.online))
  host.emit('command',{type:'lobby',round:island.round})
  const ended=await wait(x=>x.phase==='lobby')
  assert.equal(ended.data,undefined);assert.equal(ended.finished,undefined)
  assert(ended.players.some(p=>p.id===ticket.id&&!p.online))
  host.emit('command',{type:'removeOffline',round:ended.round})
  await wait(x=>x.players.length===1)
  // Compress only the room lease; Socket.IO and game timers keep real time.
  const fastLease=mock.method(globalThis,'setTimeout',new Proxy(setTimeout,{
    apply(fn,that,args){if(args[1]===120_000)args[1]=900;return Reflect.apply(fn,that,args)}
  }))
  const group=Array.from({length:5},()=>io(`http://127.0.0.1:${address.port}`,{forceNew:true}))
  try {
    const [screen,leader,member,other,anotherHost]=group
    async function open(display:typeof screen,controller:typeof leader){
      display.emit('command',{type:'create'})
      const [r]=await once(display,'state') as [State]
      controller.emit('command',{...join,code:r.hostKey})
      const [t]=await once(controller,'ticket') as [Ticket]
      return t
    }
    const t=await open(screen,leader)
    await open(other,anotherHost)
    member.emit('command',{...join,name:'Gast',code:t.code});await once(member,'ticket')
    leader.disconnect();await sleep(300);leader.connect()
    leader.emit('command',{type:'resume',code:t.code,token:t.token});await once(leader,'ticket')
    const closed=once(member,'roomClosed')
    for(let i=0;i<5;i++){
      leader.emit('command',{type:'present'});anotherHost.emit('command',{type:'present'});await sleep(250)
    }
    assert(screen.connected)
    const traffic=setInterval(()=>{
      member.emit('command',{type:'present'});member.emit('command',{type:'ready',ready:true})
      anotherHost.emit('command',{type:'present'})
    },200)
    try {await closed} finally {clearInterval(traffic)}
    assert(other.connected&&anotherHost.connected)
    leader.disconnect().connect();leader.emit('command',{type:'resume',code:t.code,token:t.token})
    assert.match(String((await once(leader,'problem'))[0]),/Raum nicht gefunden/)
  } finally {for(const c of group)c.disconnect();fastLease.mock.restore()}
  console.log('OK: Host, Rechte, Reconnect, Probe, Fehlstart, Wertung, Revanche')
} finally {
  clearTimeout(timeout)
  for(const client of [tv,host,guest,back])client.disconnect()
  await server.close()
}
