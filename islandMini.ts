type Mode = 'ffa' | '1v3' | '2v2' | '1v1'
const duel = [23, 24], teams = [19,20,21,22,37,38,40,44,47], solo = [15,16,17,18,43]
// Duration in seconds; the server advances exactly five steps per second.
const catalogue: [string, number, string, string][] = [
 ['Krabbenrennen',55,'Schwinge gleichmäßig. Überspringe die drei Hürden.','Schwingen|Springen'],
 ['Einzelgänger',50,'Wähle geheim. Nur eine einzigartige Zahl bringt dich die gewählte Zahl an Stufen weiter.','1|3|5'],
 ['Blinde Uhr',48,'Merke dir die Zielzeit und stoppe ohne sichtbare Uhr. Drei Versuche.','Stopp'],
 ['Klippensprung',16,'Gleiche den Seitenwind aus und springe nach sechs Sekunden an der Kante. Der bessere Sprung zählt.','Links|Rechts|Springen'],
 ['Schnippelküche',45,'Wische in Pfeilrichtung. Lass faule Früchte passieren.','↑|→|↓|←'],
 ['Nebelgeister',40,'Fliehe vor den Geistern. Nach dem Fang jagst du selbst.','Links|Mitte|Rechts'],
 ['Heiße Kokosnuss',85,'Gib die Kokosnuss weiter, bevor sie explodiert. Schütteln verkürzt die Lunte.','Weiter links|Weiter rechts|Schütteln'],
 ['Ballonpumpe',24,'Pumpe vorsichtig. Sichere deinen Ballon, bevor er platzt.','Pumpen|Stoppen'],
 ['Schatztaucher',45,'Tauche tiefer für wertvollere Beute. Bringe sie mit Luftreserve nach oben.','Abtauchen|Greifen|Auftauchen'],
 ['Seilbalance',40,'Gleiche Böen aus. Halte das Tablett waagerecht, um voranzukommen.','Links|Rechts'],
 ['Scheibenschießen',40,'Ziele auf die Reihe der Scheibe. Bomben kosten Punkte.','Oben|Mitte|Unten'],
 ['Spiegeltänzer',24,'Spiegele acht Posen auf den Taktschlag.','Hoch|Links|Quer|Kreisen'],
 ['Lavaschollen',95,'Wechsle vor dem Versinken auf eine benachbarte Scholle oder remple andere weg.','↖|↗|←|→|↙|↘|Rempeln'],
 ['Angelduell',60,'Wirf aus, warte auf den Biss, schlage an und kurble den Fang ein.','Auswerfen|Anschlagen|Kurbeln'],
 ['Kistenversteck',32,'Versteckt euch privat in sieben Kisten. Der Sucher hat fünf Versuche.','1|2|3|4|5|6|7'],
 ['Steinschlag',30,'Der Werfer markiert eine Stelle. Läufer weichen auf Spuren oder in Nischen aus.','Links|Mitte|Rechts|Nische links|Nische rechts'],
 ['Drachenwache',45,'Schleiche 20 Meter zum Gold. Verstecke dich, wenn der Drache zu dir blickt.','Links|Mitte|Rechts'],
 ['Riesenboxer',32,'Achte auf die Schlagwarnung und wechsle die Spur. Übersteht acht Schläge.','Links|Mitte|Rechts'],
 ['Floßfahrt',55,'Paddelt auf beiden Seiten im Takt. Gemeinsame Schläge geben Extraschub.','Paddeln'],
 ['Eimerkette',45,'Schöpfe Wasser und wirf. Der Partner fängt auf der vom Wind bestimmten Seite.','Schöpfen|Werfen'],
 ['Brückenbauer',50,'Drehe das Teil passend zur Lücke. Dein Partner setzt es ein. Schließt acht Lücken.','Drehen'],
 ['Kippkugel',50,'Steuert je eine Achse der Kugel. Rollt nacheinander durch die markierten Tore.','Zurück|Vor'],
 ['Schwertduell',45,'Dränge dein Gegenüber mit Hieben vom Steg. Blocke kurz vor dem Treffer.','Hieb links|Hieb rechts|Blocken'],
 ['Revolverblick',30,'Warte auf ZIEHEN, hebe an, ziele und schieße. Ein Frühstart verliert die Runde.','Heben|Zielen|Feuern'],
 ['Rutschpartie',45,'Wähle eine freie Spur. Überspringe Wurzeln und umfahre Strudel.','Links|Mitte|Rechts|Springen'],
 ['Kometenfänger',50,'Bewege den Korb unter Kristalle. Weiche Bomben und schweren Felsen aus.','Links|Mitte|Rechts'],
 ['Tempel-Labyrinth',40,'Merke dir den Weg. Zeichne ihn nach dem Verdecken Schritt für Schritt nach.','↑|→|↓|←'],
 ['Gezeitenhüpfer',45,'Springe auf den angekündigten Felsen, sobald die Welle zurückgeht.','Links|Mitte|Rechts'],
 ['Totenkopf-Torwart',60,'Wehre in deinem Torwartzug den Ball auf der angekündigten Seite ab. Zehn Schüsse pro Person.','Links|Mitte|Rechts'],
 ['Schatzkarren',60,'Lenke durch Engstellen. Nutze Boost auf freier Strecke und lass ihn abkühlen.','Links|Mitte|Rechts|Boost'],
 ['Kristall-Kombinator',45,'Merke dir die drei Formen und setze sie in der richtigen Reihenfolge ein. Drei Wellen.','Dreieck|Kreis|Raute'],
 ['Blitzlieferung',45,'Sortiere Pakete in die gleichfarbige Rutsche. Fehlwürfe blockieren das Band.','Rot|Blau|Gelb'],
 ['Wippender Turm',45,'Setze die bewegte Plattform über der letzten ab. Verfehlst du sie, kippt ein Stockwerk.','Absetzen'],
 ['Kanonenkreis',50,'Suche vor jeder Salve die angekündigte Lücke. Ein Treffer beendet deinen Lauf.','Links|Mitte|Rechts'],
 ['Pilz-Sprungfeld',15,'Lenke in der Luft zur Bonusinsel. Vermeide Dornen bei drei Landungen.','Links|Mitte|Rechts'],
 ['Wirbelwind',40,'Ziehe gleichmäßige Kreise. Zu schnelles Kurbeln bremst das Windrad.','Kreisen'],
 ['Fackelstaffel',50,'Springe mit der Fackel über Hürden. Bestätigt die Übergabe gleichzeitig.','Springen|Übergeben'],
 ['Schildkröten-Taxi',55,'Lenke auf den Weg. Füttere als Partner bei Hunger für einen Sprint.','Links|Mitte|Rechts'],
 ['Vulkanausbruch',60,'Schließe das glühende Ventil vor dem Überlaufen. Meide offene Lava.','Links|Mitte|Rechts'],
 ['Sandsturm-Staffel',50,'Lenke durch die Düne. Trimme als Partner das Segel passend zur Böe.','Links|Mitte|Rechts'],
 ['Knochenorakel',96,'Merke dir die immer längere Folge und wiederhole sie fehlerfrei.','Sonne|Mond|Stern|Welle'],
 ['Krabbenkegeln',16,'Richte die Kokosnuss auf die Kegel aus und wirf mit Schwung. Zwei Würfe.','Links|Rechts|Werfen'],
 ['Hai-Alarm',45,'Schwimmer aktivieren drei Bojen zwischen Attrappen. Der Hai sucht nach Bewegungen.','1|2|3|4|5|6'],
 ['Piratenkanone',55,'Richte die Kanone gegen den Wind aus. Der Partner lädt und feuert. Drei Treffer gewinnen.','Links|Mitte|Rechts'],
 ['Schatzräuber',60,'Sammle in der Mitte, weiche Angriffen aus und liefere Beute in deiner Basis ab.','Sammeln|Ausweichen|Abliefern'],
 ['Totem-Takt',32,'Spiele kurze und lange Schläge im gezeigten Takt nach. Vier immer schnellere Runden.','Kurz|Lang'],
 ['Sechsbeinige Kröte',60,'Tippt eure Beinpaare abwechselnd im selben Rhythmus.','Tippen'],
 ['Felssturz-Überquerung',45,'Achte auf die Warnschatten und überquere die Schlucht auf der freien Spur.','Links|Mitte|Rechts']
]
export const minis = catalogue.map(([name,seconds,rule,buttons],i) => ({name, seconds, rule, buttons:buttons.split('|'), mode:(duel.includes(i+1)?'1v1':teams.includes(i+1)?'2v2':solo.includes(i+1)?'1v3':'ffa') as Mode}))
const lanes = ['Links','Mitte','Rechts'], arrows = ['↑','→','↓','←']
const hexes = Array.from({length:25},(_,i)=>[i%5-2,Math.floor(i/5)-2]).filter(([x,y])=>Math.abs(x+y)<=2)
const offsets = [[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1]]
const clamp = (n:number, max:number) => Math.max(0,Math.min(max,n))
const random = (n:number) => Math.floor(Math.random()*n)
export function createMini(index:number, ids:string[]) {
 const game=minis[index], n=index+1
 if(!Number.isInteger(index)||!game) throw new RangeError('Unbekanntes Minispiel')
 const seats=[...new Set(ids)].filter(id=>id!=='display').slice(0,game.mode==='1v1'?2:4)
 const seed=random(99991)
 const roll=(turn:number,salt=0,max=3)=>{const v=Math.sin((seed+turn*73+salt*331)*17.13)*43758.5453;return Math.floor((v-Math.floor(v))*max)}
 const make=(id:string,i:number)=>({id,i,team:game.mode==='2v2'?Math.floor(i/2):game.mode==='1v3'?Number(i>0):i,points:0,pos:n===13?9:1,level:0,bag:0,air:45,last:-100,locked:0,choice:-1,mark:-1,stamp:-100,stage:0,out:false,note:'Bereit',secret:12+roll(i,4,13)})
 let players=seats.map(make), t=-35, end=false, holder=0, fuse=0, target=-1, impact=-1, attempts=0, sign=0, win=-1
 let sunk=new Set<number>(), buoys=new Set<number>(), inspected=new Set<number>()
 type P=typeof players[number]
 const reset=()=>{players=seats.map(make); holder=0; fuse=40+roll(0,2,61);target=-1;impact=-1;attempts=0;win=-1;sunk=new Set();buoys=new Set();inspected=new Set()}
 reset()
 const time=()=>Math.max(0,t<0?t+30:t), group=(p:P)=>players.filter(q=>q.team===p.team), mate=(p:P)=>group(p).find(q=>q!==p)??p
 const live=()=>players.filter(p=>!p.out), period=()=>n===2?25:n===3?80:n===4||n===42||n===46?40:n===12?15:n===24?30:n===35?25:n===27?200:n===31?75:n===41?60:n===29?Math.max(4,Math.floor(30/Math.max(1,players.length))):10
 const round=()=>Math.floor(time()/period()), beat=()=>time()%period(), lane=()=>roll(round()), bad=()=>roll(round(),1,5)===0
 const finish=()=>{if(t>=0)end=true}, award=(p:P,d:number)=>{p.points+=d;p.note=d>0?'Treffer!':d<0?'Daneben':'Weiter'}, teamGain=(p:P,d:number,goal:number)=>{group(p).forEach(q=>award(q,d));if(goal<=p.points)finish()}
 const fail=(p:P,steps=3)=>{p.note='Verfehlt';p.locked=time()+steps}, once=(p:P)=>{if(p.mark===round())return false;p.mark=round();return true}
 const clockGoal=()=>5+roll(round(),8,8), edge=()=>30+roll(round(),2,5)-2, wind=()=>roll(Math.floor(time()/5),4,2)?1:-1
 const seqLength=()=>n===41?round()+2:n===27?8:n===46?4:3, preview=()=>n===41?15:n===27?20:n===46?8:10
 const seq=(i:number)=>roll(round(),i+10,n===31?3:n===46?2:4), center=()=>Math.round(4+4*Math.sin(time()*.37)), fish=(p:P)=>3+roll(p.stamp,p.i,7)
 const danger=()=>{const spots=hexes.map((_,i)=>i).filter(i=>!sunk.has(i));return spots[roll(Math.floor(time()/25),0,spots.length)]}
 const hexMove=(p:P,a:number)=>{const [x,y]=hexes[p.pos], [dx,dy]=offsets[a]; const i=hexes.findIndex(([a,b])=>a===x+dx&&b===y+dy);if(i>=0&&!sunk.has(i))p.pos=i}
 const controls=(p:P)=>{
  if(n===17&&p.i)return ['Schleichen','In Deckung']; if(n===20&&p.i%2)return lanes
  if(n===21&&p.i%2)return ['Einsetzen'];if(n===22&&p.i%2)return ['Links','Rechts'];if(n===38&&p.i%2)return ['Füttern'];if(n===40&&p.i%2)return ['Locker','Neutral','Straff'];if(n===44&&p.i%2)return ['Laden','Feuern'];if(n===43&&p.i)return [...game.buttons,'Boje aktivieren'];return game.buttons
 }
 const phase=()=>end?'Ergebnis':t< -30?'Anleitung':t< -15?'Übung':t<0?'Countdown':'Spiel'
 const actionsOpen=()=>!end&&(t>=0||(t>=-30&&t< -15))
 function input(id:string,value:unknown){
  const p=players.find(p=>p.id===id);if(!actionsOpen()||!p||p.out||n===2&&time()%25===24||p.last===time()||time()<p.locked||typeof value!=='number'||!Number.isInteger(value)||value<0||value>=controls(p).length)return
  const a=value, dt=time()-p.last, q=mate(p), first=p.i%2===0; p.last=time();p.note='Bestätigt'
  switch(n){
   case 1:{const hurdle=[25,50,75].some(h=>p.points<h&&p.points+3>=h);if(hurdle&&a===0){fail(p,5);p.stage++;award(p,3)}else if(a===0||hurdle)award(p,hurdle||dt===3?3:1);if(p.points>=100)finish();break}
   case 2:if(p.choice<0)p.choice=a;break
   case 3:if(once(p))award(p,80-Math.abs(beat()-clockGoal()*5));break
   case 4:if(p.mark!==round()){if(a===2){p.mark=round();p.points=Math.max(p.points,Math.max(0,100-6*Math.abs(beat()-edge())-4*Math.abs(p.level)))}else p.level+=a?1:-1}break
   case 5:if(once(p))award(p,!bad()&&a===roll(round(),0,4)?1:-1);break
   case 6:case 26:case 34:case 35:case 48:p.pos=a;break
   case 7:if(p.i===holder&&time()>=p.stamp+3){if(a===2)fuse-=4;else{const active=live(),j=active.indexOf(p);const to=active[(j+(a?1:active.length-1))%active.length];holder=to.i;to.stamp=time()}}break
   case 8:if(a===1)p.out=true;else if(++p.points>=p.secret){p.points=0;p.out=true;p.note='Geplatzt'}if(!live().length)finish();break
   case 9:if(a===0)p.level=clamp(p.level+1,5);else if(a===2){award(p,p.bag);p.bag=p.level=0;p.air=45}else if(p.level&&once(p)){if(bad())fail(p,5);else p.bag+=p.level}break
   case 10:p.level=clamp(p.level+(a?1:-1)+6,12)-6;break
   case 11:if(once(p))award(p,a===lane()?(bad()?-2:2):-1);break
   case 12:if(once(p)&&a===roll(round(),0,4))award(p,Math.max(1,8-Math.abs(beat()-8)));break
   case 13:if(a<6)hexMove(p,a);else live().filter(q=>q!==p&&q.pos===p.pos).forEach(q=>hexMove(q,roll(time(),q.i,6)));break
   case 14:if(a===0&&p.stage===0){p.stage=1;p.stamp=time()}else if(a===1&&p.stage===1){p.stage=time()-p.stamp>=fish(p)&&time()-p.stamp<fish(p)+6?2:0;p.level=0}else if(a===2&&p.stage===2&&++p.level>=3){award(p,fish(p));p.stage=0}break
   case 15:if(p.i){if(time()<20)p.choice=a}else if(time()>=20&&!inspected.has(a)&&attempts<5){inspected.add(a);attempts++;players.slice(1).filter(q=>q.choice===a).forEach(q=>q.out=true);if(players.slice(1).every(q=>q.out)||attempts===5)finish()}break
   case 16:case 18:if(p.i)p.pos=a;else if(impact<0&&time()>=p.stamp+10){target=a;impact=time()+3;p.stamp=time()}break
   case 17:if(p.i){p.stage=a===0?1:0;if(p.stage){if(target===p.pos){p.points=0;p.note='Entdeckt'}else if(++p.points>=20){win=1;finish()}}}else target=a;break
   case 19:if(dt>=2)teamGain(p,dt===3?3:1,150);if(first===false&&q.last===time())teamGain(p,2,150);else if(first&&q.last===time())teamGain(p,2,150);break
   case 20:if(first){if(a===0)p.stage=1;else if(p.stage===1){p.stage=2;p.stamp=time();p.choice=lane()}}else if(q.stage===2&&time()-q.stamp<=8){if(a===q.choice)teamGain(p,1,8);q.stage=0}break
   case 21:if(first)p.pos=(p.pos+1)%4;else if(q.pos===roll(p.points,1,4)){teamGain(p,1,8)}else fail(p);break
   case 22:{p.pos=clamp(p.pos+(a?1:-1),3);const [x,y]=group(p);if(x&&y&&x.pos===roll(p.points,1,4)&&y.pos===roll(p.points,2,4))teamGain(p,1,8);break}
   case 23:if(a===2){p.stamp=time();p.locked=time()+2}else if(p.stage===0){p.stage=a+1;p.choice=time()+2;p.locked=time()+4}break
   case 24:if(win>=0)break;if(beat()<sign){win=1-p.i}else if(a===p.stage){if(++p.stage===3)win=p.i}if(win>=0&&players[win]){award(players[win],1);if(players[win].points>=3)finish()}break
   case 25:case 30:if(a<3)p.pos=a;else if(n===25)p.stamp=time();else if(p.level<8){p.level+=4;p.stage=3}else fail(p,10);break
   case 27:case 31:case 41:case 46:if(beat()>=preview()&&p.stage<seqLength()){
    if(a!==seq(p.stage)){if(n===41)p.out=true;else if(n===46){p.bag=0;p.stage++}else fail(p,4)}else{p.stage++;if(n===46){const ideal=preview()+p.stage*(6-round());award(p,Math.max(1,5-Math.abs(beat()-ideal))+(++p.bag>=3?2:0))}else award(p,1);if(n===27&&p.stage===seqLength())finish();if(n===31&&p.stage===3)award(p,Math.max(0,Math.floor((75-beat())/5)))} }break
   case 28:if(once(p)&&beat()>=5&&a===lane()){award(p,1);if(p.points>=16)finish()}break
   case 29:if(round()%players.length===p.i&&once(p)&&a===lane())award(p,1);break
   case 32:if(once(p)){if(a===lane())award(p,1);else fail(p,12)}break
   case 33:if(dt>=2){const diff=Math.abs(center()-p.pos);if(diff<=Math.max(1,3-Math.floor(p.points/5))){award(p,1);p.pos=center()}else if(p.points)award(p,-1);p.locked=time()+4}break
   case 36:award(p,dt>=3&&dt<=5?3:dt<3?-Math.min(p.points,2):1);break
   case 37:if(a===0&&p.i%2===Math.floor(p.points/6)%2&&p.points%6<5&&dt>=2)teamGain(p,1,36);if(a===1){p.stamp=time();if(p.points%6===5&&Math.abs(p.stamp-q.stamp)<=1)teamGain(p,1,36)}break
   case 38:case 40:case 44:if(first)p.pos=a;else if(n===44){if(!a)p.stage=1;else if(p.stage){p.stage=0;if(q.pos===lane()&&once(p))teamGain(p,1,3)}}else if(once(p)&&q.pos===lane()&&(n===38?beat()>=5:a===roll(round(),2)))teamGain(p,n===38?4:3,n===38?50:30);break
   case 39:if(once(p))award(p,a===lane()&&beat()<7?2:-1);break
   case 42:if(p.mark!==round()){if(a===2){p.mark=round();award(p,Math.max(0,10-2*Math.abs(p.pos-roll(round(),2,7))-Math.abs(beat()-25)))}else p.pos=clamp(p.pos+(a?1:-1),6)}break
   case 43:if(p.i){if(a<6){p.pos=a;p.stamp=time()}else if(p.pos<3&&dt>=2){buoys.add(p.pos);if(buoys.size===3){win=1;finish()}}}else if(dt>=5){players.slice(1).filter(q=>q.pos===a).forEach(q=>q.out=true);if(players.slice(1).every(q=>q.out))finish()}break
   case 45:if(a===2){award(p,p.bag);p.bag=0}else if(a===1)p.stamp=time();else if(dt>=2)p.bag++;break
   case 47:if(p.i%2===p.points%2&&Math.abs(time()-q.stamp)>=2){p.stamp=time();teamGain(p,dt===4?3:1,101)}break
  }
 }
 function tick(){
  if(end)return
  t++
  if(t===0)reset()
  if(t<0)return
  if(n===7){fuse--;if(fuse<=0){const p=players[holder];if(p){p.out=true;p.note='Knall!';if(live().length<=1)finish();else{const active=live();holder=active[roll(time(),0,active.length)].i;fuse=40+roll(0,2,61)}}}}
  if(n===13){if(t%25===24){sunk.add(danger());players.forEach(p=>{if(sunk.has(p.pos)){p.out=true;p.note='Versunken'}});if(live().length<=1)finish()}}
  if((n===16||n===18)&&impact>=0&&time()>=impact){players.filter(p=>p.i>0&&p.pos===target).forEach(p=>{p.out=true;p.note='Getroffen'});impact=-1;attempts++;if(n===16&&(players.slice(1).every(p=>p.out)||attempts>=5)||n===18&&attempts>=8)finish()}
  if(n===17&&time()%5===0){players.slice(1).filter(p=>p.stage===1&&target===p.pos).forEach(p=>{p.points=0;p.note='Entdeckt'})}
  if(n===24&&beat()===0){sign=5+roll(round(),0,15);win=-1;players.forEach(p=>p.stage=0)}
  if(n===37&&time()%10===9)players.forEach(p=>{if(p.i%2===0)p.stage=0})
  if(n===38&&time()%6===0)players.forEach(p=>p.note='Fütterungsfenster')
  if(n===39&&time()%4===0)target=lane()
  if(n===43){players.slice(1).filter(p=>p.i%2===1&&time()-p.stamp>7).forEach(p=>{p.pos=roll(time(),p.i,6);p.stamp=time()});if(players.slice(1).every(p=>p.out))finish()}
  if(n===45&&time()%12===0)players.forEach(p=>{if(p.stamp>=0&&p.bag){p.bag=Math.max(0,p.bag-1);p.note='Beute gefallen'}})
  if(n===47&&time()%5===0)players.forEach(p=>{p.note='Bereit zum Wechsel'})
  if(n===2&&beat()===24){const counts=new Map<number,number>();players.forEach(p=>counts.set(p.choice,(counts.get(p.choice)||0)+1));players.forEach(p=>{if(p.choice>=0&&counts.get(p.choice)===1){const d=[1,3,5][p.choice];p.level+=d;award(p,d)}else award(p,0);p.choice=-1});if(players.some(p=>p.level>=15))finish()}
  if(n===15&&time()===20){players.slice(1).filter(p=>p.choice<0).forEach(p=>p.choice=roll(0,p.i,7))}
  
  if(n===8&&time()>=game.seconds*5){players.filter(p=>!p.out).forEach(p=>p.out=true);finish()}
  if(n===9&&t%5===0){players.forEach(p=>{p.air--;if(p.air<=0){p.bag=0;p.note='Luft alle'}})}
  if(n===19&&players.some(p=>p.points>=150)||[20,21,22,38,40].includes(n)&&players.some(p=>p.points>=8)||n===44&&players.some(p=>p.points>=3)||n===47&&players.some(p=>p.points>=101))finish()
  if(n===23){for(const p of players){if(p.stage&&p.choice===time()){const other=players.find(q=>q!==p);if(other&&time()-other.stamp>2){award(p,1);if(p.points>=5)finish()}p.stage=0}}}
  if([6,25,26,30,34,35,48].includes(n)&&beat()===period()-1){for(const p of live()){if(p.pos===lane()||(n===25&&time()-p.stamp<=2))award(p,1);else if(n===34)p.out=true;else award(p,-1)}}
  if(n===10&&t%5===0){for(const p of live()){p.level+=wind();if(Math.abs(p.level)<=2)award(p,1)}}
  const dur=game.seconds*5
  if(time()>=dur)finish()
 }
 function score(){
  if(n===2)return players.map(p=>[p.id,p.level*100+p.points] as const)
  if(n===3)return players.map(p=>[p.id,p.points] as const)
  if(n===15){const seeker=players[0];return players.map(p=>[p.id,p.i===0?(players.slice(1).filter(q=>q.out).length===3?100:attempts*10):p.out?0:50] as const)}
  if(n===16||n===18){const escaped=players.slice(1).some(q=>!q.out);return players.map(p=>[p.id,(p.i===0?!escaped:escaped)?100:0] as const)}
  if(n===17)return players.map(p=>[p.id,p.i===0?(win===0?100:0):win===1?100:0] as const)
  if(n===24)return players.map(p=>[p.id,p.points*100] as const)
  if(n===43)return players.map(p=>[p.id,p.i===0?(win===0?100:0):win===1?100:0] as const)
  if(game.mode==='2v2')return players.map(p=>[p.id,players.filter(q=>q.team===p.team).reduce((s,q)=>s+q.points,0)] as const)
  if([13,34,6,25,48,35].includes(n))return players.map(p=>[p.id,p.out?0:100+p.points] as const)
  return players.map(p=>[p.id,p.points+p.bag*10+p.level*5+(p.stage||0)] as const)
 }
 const scores=()=>Object.fromEntries(score())
 const rank=()=>{const a=score().sort((a,b)=>b[1]-a[1]), m=new Map<string,number>();let last=NaN,r=0;a.forEach(([id,s],i)=>{if(s!==last)r=i+1;last=s;m.set(id,r)});return m}
 function view(id:string){
  const own=players.find(p=>p.id===id), display=id==='display'
  const cue=[5,12].includes(n)?(n===5&&bad()?'Faule Frucht – warten':game.buttons[roll(round(),0,4)]):[6,11,20,25,26,28,29,30,32,34,35,38,40,44,48].includes(n)?`Ziel: ${game.buttons[lane()]??lanes[lane()]}`:n===33?`Plattform: ${center()}`:n===10?`Wind: ${wind()<0?'links':'rechts'}`:n===14&&own?.stage===1&&time()-own.stamp>=fish(own)?'Ein Biss!':undefined
  return {cue,countdown:Math.ceil(-t/5),id:n,name:game.name,mode:game.mode,phase:phase(),epoch:0,deadline:(Math.max(0,game.seconds*1000-t*200)),round:Math.max(1,round()+1),seconds:Math.ceil((game.seconds*5-Math.max(0,t))/5),rules:game.rule,controls:own?controls(own):game.buttons,players:players.map(p=>({id:p.id,team:p.team,points:p.points,position:(n===43&&p.i>0&&p!==own)?undefined:p.pos,progress:p.level,stage:p.stage,out:p.out,role:n===15||n===16||n===17||n===18||n===43?(p.i===0?'Sucher':'Läufer'):n===7&&p.i===holder?'Kokosnuss':undefined,note:p.note,choice:!display&&p===own&&n!==2?p.choice>=0?p.choice:null:undefined,vote:!display&&p===own&&n===2?p.choice>=0?p.choice:null:undefined,air:p===own&&n===9?p.air:undefined,hidden:display&&(n===15||n===43)&&p.i>0})),events: [{type:'phase',text:phase()}],hazard:n===13?{type:'falling-tile',position:danger(),sunk:[...sunk]}:n===16||n===18?{type:'target',position:target,impact}:n===17?{type:'gaze',position:target}:n===24?{type:'signal',ready:beat()>=sign,showSignal:beat()>=sign}:n===39?{type:'vent',position:target}:n===43?{type:'buoys',active:[...buoys]}:n===7?{type:'coconut',holder:players[holder]?.id,fuse}:n===15?{type:'attempts',remaining:Math.max(0,5-attempts)}:n===9?{type:'air',remaining:Math.min(...players.map(p=>p.air))}:undefined,sequence: (n===41||n===27||n===46||n===31)?Array.from({length:seqLength()},(_,i)=>seq(i)):undefined,sequenceVisible:beat()<preview(),targetTime:n===3?clockGoal():undefined,finished:end,winner:rank().get(own?.id||'')===1,ranking:end?score().sort((a,b)=>b[1]-a[1]).map(([pid,value])=>({id:pid,score:value,rank:rank().get(pid)})):undefined}
 }
 function bot(id:string){const p=players.find(p=>p.id===id);if(!p||p.out)return;const r=round(),b=beat(),buttons=controls(p);if(n===2){if(p.choice<0)p.choice=roll(Math.floor(time()/5),p.i,3);return}if(t===0)reset()
  if(t<0)return;let a=0
  if(n===2)a=roll(r,p.i,3);else if([5,11,12,28,29,32,39].includes(n))a=n===39?lane():n===28?lane():n===29?lane():n===32?lane():n===11?lane():n===5?roll(r,0,4):roll(r,0,4)
  else if(n===3)a=b>clockGoal()*5?0:0
  else if(n===4)a=b>=edge()-2?2:roll(r,p.i,2)
  else if(n===7)a=p.i===holder?roll(r,p.i,2):0
  else if(n===8)a=b>15?1:0
  else if(n===9)a=b%4===3?2:b%2?1:0
  else if(n===10||n===36)a=roll(r,p.i,2)
  else if(n===13)a=roll(r,p.i,6)
  else if(n===14)a=p.stage===0?0:p.stage===1?1:2
  else if(n===15)a=roll(0,p.i,7)
  else if(n===16||n===18)a=p.i===0?lane():roll(r,p.i,3)
  else if(n===17)a=p.i===0?lane():roll(r,p.i,2)
  else if(n===23)a=roll(r,p.i,3)
  else if(n===24)a=0
  else if(n===26||n===34||n===35||n===48||n===25)a=roll(r,p.i,3)
  else if(n===27||n===31||n===41||n===46)a=seq(p.stage)
  else if(n===43)a=p.i===0?roll(r,p.i,6):roll(r,p.i,7)
  else if(n===45)a=p.bag>=3?2:0
  else if(n===47)a=0
  else a=roll(r,p.i,buttons.length)
  input(id,a)
 }
 return {view,input,tick,done:()=>end,scores,bot}
}






