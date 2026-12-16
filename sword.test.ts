import assert from 'node:assert/strict'
import {sword,type SwordState} from './sword'
const players=['host','guest'].map(id=>({id,name:id,color:0,face:0,ready:true,online:true}))
for(const offset of [0,1,2]){
  const e=sword({game:'sword',players,used:new Set(),previous:0,publish(){}}),view=(id='display')=>e.view(id) as SwordState
  for(let turn=1;turn<=5;turn++){
    const rune=turn%3,other=(rune+offset)%3
    for(const invalid of [-1,3,0.5,'1'])e.input('host',{turn,rune:invalid})
    e.input('display',{turn,rune});e.input('host',{turn:turn-1,rune});assert.equal(view('host').locked,false)
    e.input('host',{turn,rune});e.input('host',{turn,rune:other});assert.equal(view('host').locked,true)
    assert.deepEqual(view('guest'),view());assert.equal(view().turn,turn)
    e.input('guest',{turn,rune:other});assert.deepEqual(view().last,[rune,other]);assert.deepEqual(view().scores,[offset===1?turn:0,offset===2?turn:0])
  }
  assert.equal(e.done(),true);const final=view();e.input('host',{turn:6,rune:0});assert.deepEqual(view(),final)
}

import {runeTilt} from './runeTilt'
for(const [dx,dy,rune] of [[-1.8,0,0],[0,1.8,1],[1.8,0,2]]){
  const read=runeTilt(),sample=(t:number,x=0,y=0,on=true)=>read(1+x,3+y,t,on)
  for(let i=0;i<8;i++)assert.equal(sample(60*i).ready,false)
  assert.equal(sample(480).ready,true);sample(500);sample(520,dx,dy)
  assert.equal(sample(850,dx,dy).pick,-1);assert.equal(sample(1000,dx,dy).pick,rune)
  assert.equal(sample(1700,dx,dy).pick,-1);sample(1800);sample(1850,dx,dy);sample(1900,dx,dy,false)
  assert.equal(sample(2500,dx,dy).pick,-1)
}

import {swipeRune} from './swipeRune'
assert.deepEqual([[-60,3],[3,-60],[3,60],[60,3],[3,4],[40,40]].map(([x,y])=>swipeRune(x,y)),[0,1,1,2,-1,-1])

import {Scene,PerspectiveCamera,Mesh} from 'three'
import {runeScene} from './runeScene'
const stage=new Scene(),state:SwordState={turn:1,scores:[0,0],locked:false,last:[],finished:false}
const frame=runeScene(stage,new PerspectiveCamera(),()=>state,()=>true)
const visible=()=>stage.children.filter(obj=>obj instanceof Mesh&&obj.visible).length
frame(0);const empty=visible();state.locked=true;frame(1);assert.equal(visible(),empty)
state.turn++;state.last=[0,1];state.scores=[1,0];frame(2);assert.equal(visible(),empty+3)
