import assert from 'node:assert/strict'
import {arcade} from './arcade'
const players=['host','guest'].map(id=>({id,name:id,online:true,ready:true,face:0,color:0}))
for(const game of ['higher','fake','draw','random'] as const){
  const engine=arcade({players,used:new Set(),game,previous:0,publish(){}})
  const view=(id='display')=>engine.view(id) as {comparison?:{value:string;target:string;reference:string};correct?:boolean;solution?:string;count:number;step:number;total:number;revealed:boolean;leader:string;ink:string;scores:Record<string,number>}
  try{
    for(let step=0;step<view().total;step++){
      assert.equal(view().solution,undefined)
      if(game==='draw'||game==='random'){
        const artist=view().leader,other=artist==='host'?'guest':'host'
        assert.equal(view(other).solution,undefined)
        if(game==='draw'){engine.input(artist,{step,value:'AAA'});assert.equal(view().ink,'AAA')}
        engine.input(other,{step,value:true});assert.equal(view().count,0)
        engine.input(other,{step,value:view(artist).solution})
        assert.equal(view().scores[artist],step+1)
      }else{
        for(const p of players)engine.input(p.id,{step,value:true})
      }
      if(game==='higher'){
        const {comparison,solution,correct}=view()
        assert(comparison&&solution)
        assert.notEqual(comparison.reference,comparison.target)
        const number=(s:string)=>Number(s.replaceAll('.','').replace(',','.'))
        assert.notEqual(number(solution),number(comparison.value))
        assert.equal(correct,number(solution)>number(comparison.value))
      }
      assert(view().revealed)
      engine.input('guest',{step,value:'next'})
      assert.equal(view().step,step)
      engine.input('host',{step,value:'next'})
    }
    assert(engine.done())
  }finally{engine.stop()}
}
console.log('OK: Runden, Punkte, private Zeichenbegriffe und Host-Wechsel der Aufgabe')
