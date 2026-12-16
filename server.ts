import express from 'express'
import { createServer } from 'node:http'
import { randomInt, randomUUID } from 'node:crypto'
import { Server, type Socket } from 'socket.io'
import { colors, faces, type ClientEvents, type ServerEvents, type State } from './shared'
import { reaction } from './reaction'
import { validInk } from './ink'
import { MIN_PLAYERS,maxPlayers, type GameId, type GameEngine } from './party'
import { estimate } from './estimate'
import { motion } from './motion'
import { social } from './social'
import { arcade } from './arcade'
import { build } from './build'
import { island } from './island'
import {sport} from './sport'
import {basketball} from './basketball'
import {bowling} from './bowling'
import {lanes} from './lanes'
import {baseball} from './baseball'
import {sword} from './sword'
const engines={sword,baseball,basketball,bowling,pins:lanes,putt:lanes,pingpong:sport,badminton:sport,tennis:sport,volley:sport,estimate, balance:motion, duel:motion, spy:social, rather:social, saboteur:social, undercover:social, higher:arcade, fake:arcade, random:arcade, draw:arcade,build,island}

type Peer = Socket<ClientEvents,ServerEvents>
type Member = {id:string; socket?:Peer}
function room(code:string) {
  const state:State={code, players:[], game:'reaction',round:0, phase:'lobby', count:0, hits:{}, practice:false, hostKey:hostCode()}
  const members=new Map<string,Member>()
  const used=new Set<string>(), starts=new Map<GameId,number>()
  let engine:GameEngine|undefined
  function publish() {
    for(const m of members.values()) m.socket?.emit('state',engine?{...state,finished:engine.done(),data:engine.view(m.id)}:state)
  }
  const rush=reaction(state,publish)
  const game={
    start(){
      game.stop()
      const previous=starts.get(state.game)??0
      starts.set(state.game,previous+1)
      if(state.game==='reaction') return rush.start(previous===0)
      state.round++
      state.phase='playing'
      engine=engines[state.game]({game:state.game,players:state.players,used,publish,previous})
      publish()
    },
    stop(){rush.stop();engine?.stop();engine=undefined;state.practice=false;state.hits={}},
    done:()=>engine?.done() || (state.phase==='result'&&!state.practice),
    tap:rush.tap,
    act:(id:string,value:unknown)=>{if(engine&&!engine.done()) engine.input(id,value)}
  }
  const expiry=setTimeout(()=>{
    rooms.delete(code)
    game.stop()
    for(const m of members.values()){m.socket?.emit('roomClosed');m.socket?.disconnect(true)}
    members.clear()
  }, 120_000).unref()
  function hostPresent(){expiry.refresh()}
  return {state, members, game, publish, hostPresent}
}
const rooms=new Map<string,ReturnType<typeof room>>()
const hostAlphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function hostCode(){
  let key:string
  do {
    key=Array.from({length:6},(_,i)=>hostAlphabet[randomInt(i?hostAlphabet.length:24)]).join('')
  } while([...rooms.values()].some(r=>r.state.hostKey===key))
  return key
}
const app=express()
app.use(express.static('dist'))
const http=createServer(app)
const io=new Server<ClientEvents,ServerEvents>(http,{maxHttpBufferSize:32768,allowRequest(req,done){
  const origin=req.headers.origin
  done(null,!origin||origin===`http://${req.headers.host}`||origin===`https://${req.headers.host}`)
}})
io.on('connection', socket=>{
  let current:ReturnType<typeof room>|undefined, member:Member|undefined
  const fail=(text:string)=>socket.emit('problem',text)
  let since=Date.now(), attempts=0
  socket.on('command',cmd=>{
    if(Date.now()-since>=1000){since=Date.now(); attempts=0}
    if(++attempts>20) return socket.disconnect(true)
    if(!cmd || typeof cmd.type!=='string') return fail('Ungültige Aktion.')
    if(!current || !member){
      let target:ReturnType<typeof room>, id:string
      if(cmd.type==='create'){
        if(rooms.size>=200) return fail('Alle Räume belegt.')
        let code:string
        do {code=String(randomInt(100000,1000000))} while(rooms.has(code))
        target=room(code)
        rooms.set(code,target)
        id='display'
      } else if(cmd.type==='join'||cmd.type==='resume'){
        if(typeof cmd.code!=='string'||!/^[a-zA-Z0-9]{6}$/.test(cmd.code)) return fail('Ungültiger Code.')
        const code=cmd.code.toUpperCase()
        const match=rooms.get(code) ?? (cmd.type==='join' && [...rooms.values()].find(r=>r.state.hostKey===code))
        if(!match) return fail('Raum nicht gefunden oder abgelaufen.')
        target=match
        const s=target.state
        if(cmd.type==='resume'){
          const old=target.members.get(cmd.token)
          if(!old) return fail('Sitzung abgelaufen.')
          old.socket?.disconnect(true)
          target.members.delete(cmd.token)
          id=old.id
          const player=s.players.find(p=>p.id===id)
          if(player) player.online=true
        } else {
          if(s.phase!=='lobby'||s.players.length>=12) return fail('Raum voll oder Spiel läuft.')
          if(s.hostKey && code!==s.hostKey) return fail('Bitte aktuellen Host-Code eingeben.')
          if(cmd.ink!==undefined && cmd.ink!=='' && !validInk(cmd.ink)) return fail('Zeichnung ungültig.')
          const name=typeof cmd.name==='string'?cmd.name.trim():''
          if(!name||name.length>14||/[\p{Cc}\p{Cf}]/u.test(name)||!Number.isInteger(cmd.face)||!faces[cmd.face]||!Number.isInteger(cmd.color)||!colors[cmd.color]) return fail('Name oder Avatar ungültig.')
          if(s.players.some(p=>p.name.toLowerCase()===name.toLowerCase())) return fail('Name schon vergeben.')
          const free=(i:number)=>!s.players.some(p=>p.color===i)
          id=s.hostKey?'host':randomUUID()
          delete s.hostKey
          s.players.push({id,name,face:cmd.face,ink:cmd.ink,color:free(cmd.color)?cmd.color:colors.findIndex((_,i)=>free(i)),online:true,ready:false})
        }
      } else return fail('Bitte neu verbinden.')
      current=target
      const token=randomUUID()
      member={id,socket}
      target.members.set(token,member)
      socket.emit('ticket',{id,token,code:target.state.code})
      if(cmd.type==='join' && id==='host') target.hostPresent()
      return target.publish()
    }
    if(cmd.type==='present'){
      if(member.id==='host') current.hostPresent()
      return
    }
    const {state:s,game,publish}=current
    const player=s.players.find(p=>p.id===member?.id)
    if(!player) return fail('Nur Anzeige.')
    if(cmd.type==='ready' && s.phase==='lobby' && typeof cmd.ready==='boolean'){
      player.ready=cmd.ready
      return publish()
    }
    if(!('round' in cmd)||cmd.round!==s.round) return fail('Aktion nicht mehr gültig.')
    if(cmd.type==='tap' && s.game==='reaction') return game.tap(player.id)
    if(cmd.type==='act') return game.act(player.id,cmd.value)
    if(player.id!=='host') return fail('Nur der Host darf starten.')
    if(cmd.type==='select' && s.phase==='lobby' && typeof cmd.game==='string' && Object.hasOwn(MIN_PLAYERS,cmd.game)){
      s.game=cmd.game
      return publish()
    }
    if(cmd.type==='lobby'){
      if(s.phase!=='lobby') s.round++
      game.stop()
      s.phase='lobby'
      s.count=0
      delete s.feint
      return publish()
    }
    if(cmd.type==='removeOffline' && s.phase==='lobby'){
      s.players=s.players.filter(p=>p.online)
      for(const [key,m] of current.members) if(!m.socket && m.id!=='display') current.members.delete(key)
      return publish()
    }
    if(s.phase!=='lobby' && !game.done()) return fail('Runde läuft.')
    const min=MIN_PLAYERS[s.game]
    if(cmd.type==='start'&&s.players.length>maxPlayers(s.game))return fail(`Höchstens ${maxPlayers(s.game)} Spieler für dieses Spiel.`)
    if(cmd.type!=='start'||s.players.length<min||s.players.some(p=>!p.ready||!p.online)) return fail(`Mindestens ${min} Spieler, alle bereit.`)
    game.start()
  })
  socket.on('disconnect',()=>{
    if(!current||!member||!rooms.has(current.state.code)) return
    member.socket=undefined
    const p=current.state.players.find(p=>p.id===member?.id)
    if(p){p.online=false;current.publish()}
  })
})
http.listen(Number(process.env.PORT??3000),process.env.HOST??'127.0.0.1',()=>console.log('GameCity',http.address()))
export default io
