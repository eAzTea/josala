import {randomInt} from 'node:crypto'
import {validInk} from './ink'
import type {GameContext,GameEngine} from './party'

const facts:[string,boolean,string][]=[
  ['Kleopatra lebte näher an der ersten Mondlandung als am Bau der Cheops-Pyramide.',true,'Als Kleopatra starb, stand die Pyramide schon rund 2.500 Jahre. Bis zur Mondlandung waren es noch knapp 2.000.'],
  ['Ein Tag von Sonnenaufgang zu Sonnenaufgang dauert auf Merkur länger als sein Jahr.',true,'Merkur umrundet die Sonne in 88 Erdtagen. Bis zum nächsten Sonnenaufgang am selben Ort vergehen rund 176.'],
  ['Bei einer totalen Sonnenfinsternis steht die Erde zwischen Sonne und Mond.',false,'Der Schatten fällt auf die Erde: Der Mond steht in der Mitte. Die Erde steht bei einer Mondfinsternis dazwischen.'],
  ['Die Sahara ist die größte Wüste der Erde.',false,'Bei einer Wüste zählt die Trockenheit, nicht der Sand. Die antarktische Kältewüste ist größer.'],
  ['Der höchste Berg über dem Meeresspiegel ist auch der am weitesten vom Erdmittelpunkt entfernte Gipfel.',false,'Die Erde ist am Äquator dicker. Deshalb liegt der Gipfel des Chimborazo weiter vom Mittelpunkt entfernt als der Everest.'],
  ['Auf einem normalen Spielwürfel kann man drei gegenüberliegende Augenpaare mit derselben Summe finden.',true,'Nicht nur Eins und Sechs: Auch Zwei und Fünf sowie Drei und Vier liegen einander gegenüber.'],
  ['Das erste Faxgerät wurde vor dem ersten erfolgreichen Telefonat von Alexander Graham Bell patentiert.',true,'Bains Bildtelegraf stammt von 1843. Bells berühmtes Telefonat folgte erst 1876.'],
  ['Eine Erdbeere ist botanisch eine Beere, eine Banane dagegen nicht.',false,'Es ist umgekehrt: Die Erdbeere ist eine Sammelnussfrucht. Die Banane erfüllt die botanische Definition einer Beere.'],
  ['Ein Blitz schlägt nach einem Treffer zumindest im selben Gewitter nicht noch einmal am gleichen Ort ein.',false,'Die erste Entladung schützt den Ort nicht. Hohe Türme können schon im selben Gewitter mehrfach getroffen werden.'],
  ['Auf der Internationalen Raumstation schweben Menschen, weil die Erdanziehung dort fast verschwunden ist.',false,'Dort wirken noch rund 90 Prozent der Schwerkraft am Boden. Menschen und Station fallen gemeinsam um die Erde.'],
  ['Manche frei lebenden Pinguine überqueren den Äquator.',true,'Die Galápagos-Insel Isabela reicht über den Äquator. Dort leben Pinguine auch nördlich davon.'],
  ['Ein Stück Eis, das in einem Glas Süßwasser schwimmt, lässt beim Schmelzen den Wasserstand steigen.',false,'Das schwimmende Eis verdrängt schon vorher Wasser mit genau seiner eigenen Masse. Das Schmelzwasser nimmt diesen Platz ein.'],
  ['Haie gab es schon vor den ersten Bäumen.',true,'Die ältesten Spuren der Hai-Verwandtschaft sind über 400 Millionen Jahre alt. Die ersten richtigen Wälder entstanden später.'],
  ['Goldfische können sich noch nach Wochen an ein erlerntes Signal erinnern.',true,'Sie lassen sich etwa darauf trainieren, ein Signal mit Futter zu verbinden. Die berühmten drei Sekunden sind ein Mythos.'],
  ['Die dunkle Seite des Mondes bekommt niemals Sonnenlicht.',false,'Die Rückseite ist von der Erde aus nicht direkt zu sehen. Bei Neumond liegt sie aber gerade im Sonnenlicht.'],
  ['Ein Kartenspiel mit 52 verschiedenen Karten hat mehr mögliche Reihenfolgen als die Erde Sekunden alt ist.',true,'Schon für ein einziges Deck gibt es rund acht mal zehn hoch 67 Reihenfolgen. Das Erdalter in Sekunden hat nur 18 Ziffern.'],
]
const comparisons:[string,string,string,number,string,number][]=[
  ['Kinolaufzeit','Min.','Titanic (1997)',194,'Avengers: Endgame',181],
  ['Kinolaufzeit','Min.','Jurassic Park (1993)',127,'Zurück in die Zukunft',116],
  ['Oscar-Gewinne','Oscars','Mad Max: Fury Road',6,'Der König der Löwen (1994)',2],
  ['Oscar-Gewinne','Oscars','Matrix (1999)',4,'Der weiße Hai',3],
  ['Folgen der Originalserie','Folgen','Friends',236,'The Big Bang Theory',279],
  ['Folgen der Originalserie','Folgen','Breaking Bad',62,'Game of Thrones',73],
  ['Erstveröffentlichung in Japan','Jahr','Super Mario Kart',1992,'Sonic the Hedgehog',1991],
  ['Veröffentlichung der ersten Vollversion','Jahr','Portal',2007,'Plants vs. Zombies',2009],
  ['Höhe inklusive Spitze','m','Eiffelturm (seit 2022)',330,'Chrysler Building',319],
  ['Tiefe an der tiefsten Stelle','m','Bodensee',251,'Loch Ness',230],
  ['Mittlerer Durchmesser (gerundet)','km','Merkur',4879,'Ganymed (Jupitermond)',5268],
  ['Umlauf um die Sonne (gerundet)','Erdtage','Venus',225,'Mars',687],
  ['Wettkampfdistanz','km','Marathon',42.195,'Olympisches Gehen (Paris 2024, Einzel)',20],
  ['Anzahl der Felder','Felder','Standard-Monopolybrett',40,'Standard-Backgammonbrett (Zungen)',24],
]
const words='Leuchtturm Pizza Qualle Regenschirm Kaktus Gespenst Roboter Schneemann Sonnenbrille Vulkan Gitarre Krone Rakete Ananas Meerjungfrau Zahnbürste Bumerang Einhorn Wasserfall Drache Pyramide Kopfhörer Skateboard Segelboot Kühlschrank Regenbogen Schmetterling Krokodil Tintenfisch Kleeblatt'.split(' ')
const aliases:Record<string,string[]>={Regenschirm:['Schirm'],Gespenst:['Geist'],Roboter:['Robot'],Kopfhörer:['Headphones'],Fahrrad:['Rad','Drahtesel'],Kühlschrank:['Eisschrank'],Tintenfisch:['Kalmar']}
const tasks:[string,string][]=[['Mach nur Geräusche.','Wecker'],['Spiele es in Zeitlupe.','Roboter'],['Erkläre es ohne „Regen“ und „nass“.','Regenschirm'],['Mach nur Geräusche.','Staubsauger'],['Zeige es mit geschlossenen Fäusten.','Gitarre'],['Erkläre es wie einem Alien, ohne „fliegen“.','Flugzeug'],['Spiele es ohne zu laufen.','Pinguin'],['Erkläre es ohne „kalt“ und „Essen“.','Kühlschrank'],['Nur Pantomime, keine Gegenstände.','Fahrrad'],['Nur Pantomime, keine Gegenstände.','Zahnbürste'],['Mach nur Geräusche.','Gewitter'],['Erkläre es ohne „Zeit“ und „Arm“.','Armbanduhr']]
const normalize=(word:string)=>word.trim().toLowerCase().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss')
export function arcade({players,used,game,previous,publish}:GameContext):GameEngine{
  const draw=game==='draw', challenge=game==='random', solo=draw||challenge
  const total=solo?players.length:5
  const scores:Record<string,number>=Object.fromEntries(players.map(p=>[p.id,0]))
  let step=0,revealed=false,prompt='',solution='',ink='',correct=false,deadline=0, timer:NodeJS.Timeout
  let comparison:{reference:string;target:string;value:string;unit:string}|undefined
  const answers=new Map<string,boolean>()
  const leader=()=>players[(step+previous)%players.length].id
  function pick<T>(items:T[]){
    const keys=items.map((_,i)=>`${game}:${i}`)
    let pool=keys.filter(k=>!used.has(k))
    if(!pool.length){keys.forEach(k=>used.delete(k));pool=keys}
    const key=pool[randomInt(pool.length)]
    used.add(key)
    return items[keys.indexOf(key)]
  }
  function next(){
    answers.clear(); revealed=false; ink=''
    if(draw){prompt='Was entsteht hier?';solution=pick(words)}
    else if(challenge)[prompt,solution]=pick(tasks)
    else if(game==='fake') [prompt,correct,solution]=pick(facts)
    else {
      const [metric,unit,a,av,b,bv]=pick(comparisons)
      const reverse=randomInt(2)===1
      const [reference,value,target,hidden]=reverse?[b,bv,a,av] as const:[a,av,b,bv] as const
      prompt=metric
      comparison={reference,target,value:value.toLocaleString('de-DE'),unit}
      correct=hidden>value;solution=hidden.toLocaleString('de-DE')
    }
    const duration=draw?75000:challenge?45000:18000
    deadline=Date.now()+duration
    timer=setTimeout(reveal,duration)
  }
  function reveal(){
    clearTimeout(timer);revealed=true
    for(const [id,answer] of answers) if(solo||answer===correct)scores[id]++
    if(solo&&answers.size)scores[leader()]++
    publish()
  }
  next()
  return {
    done:()=>revealed&&step+1===total,
    stop:()=>clearTimeout(timer),
    view:id=>({step,total,prompt,comparison,deadline,ink,scores,leader:solo?leader():null,locked:answers.has(id),count:answers.size,revealed,
      solution:revealed||(solo&&id===leader())?solution:undefined,correct:revealed&&!solo?correct:undefined}),
    input(id,raw){
      if(!raw||typeof raw!=='object'||!('step' in raw)||raw.step!==step||!('value' in raw)||!(id in scores))return
      const {value}=raw
      if(revealed){
        if(id==='host'&&value==='next'&&step+1<total){step++;next();publish()}
        return
      }
      if(id==='host'&&value==='close')return reveal()
      if(answers.has(id))return
      if(solo&&id===leader()){
        if(draw&&typeof value==='string'&&(value===''||validInk(value))){ink=value;publish()}
        return
      }
      if(solo){
        if(typeof value!=='string'||value.length>60||![solution,...(aliases[solution]??[])].some(word=>normalize(word)===normalize(value)))return
        answers.set(id,true)
      }else if(typeof value==='boolean')answers.set(id,value)
      else return
      if(answers.size===players.length-Number(solo))reveal()
      else publish()
    }
  }
}
