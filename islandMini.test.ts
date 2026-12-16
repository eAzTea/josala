import assert from 'node:assert/strict'
import {minis,createMini} from './islandMini'

assert.equal(minis.length,48)
const names=['Krabbenrennen','Einzelgänger','Blinde Uhr','Klippensprung','Schnippelküche','Nebelgeister','Heiße Kokosnuss','Ballonpumpe','Schatztaucher','Seilbalance','Scheibenschießen','Spiegeltänzer','Lavaschollen','Angelduell','Kistenversteck','Steinschlag','Drachenwache','Riesenboxer','Floßfahrt','Eimerkette','Brückenbauer','Kippkugel','Schwertduell','Revolverblick','Rutschpartie','Kometenfänger','Tempel-Labyrinth','Gezeitenhüpfer','Totenkopf-Torwart','Schatzkarren','Kristall-Kombinator','Blitzlieferung','Wippender Turm','Kanonenkreis','Pilz-Sprungfeld','Wirbelwind','Fackelstaffel','Schildkröten-Taxi','Vulkanausbruch','Sandsturm-Staffel','Knochenorakel','Krabbenkegeln','Hai-Alarm','Piratenkanone','Schatzräuber','Totem-Takt','Sechsbeinige Kröte','Felssturz-Überquerung']
assert.deepEqual(minis.map(x=>x.name),names)
for(let i=0;i<48;i++){
 const ids=['a','b','c','d'].slice(0,minis[i].mode==='1v1'?2:4),g=createMini(i,ids)
 assert.equal(g.view('display').id,i+1)
 assert.ok(['ffa','1v3','2v2','1v1'].includes(g.view('display').mode))
 assert.equal(g.done(),false)
 for(let t=0;t<36;t++)g.tick()
 assert.equal(g.view('display').phase,'Spiel')
 for(let t=0;t<minis[i].seconds*5+1;t++)g.tick()
 assert.equal(g.done(),true,`${i+1} did not end`)
 assert.deepEqual(Object.keys(g.scores()).sort(),[...ids].sort())
 assert.equal(g.view('a').phase,'Ergebnis')
 g.bot('a')
}
const hidden=createMini(1,['a','b','c'])
for(let i=0;i<36;i++)hidden.tick();for(let i=0;i<36;i++)hidden.tick();hidden.input('b',1);assert.equal(hidden.view('display').players[1].vote,undefined);assert.equal(hidden.view('b').players[1].vote,1)
console.log('48 minigames passed')







