import {randomInt} from 'node:crypto'
import type {GameContext, GameEngine} from './party'

const pairs = [
  'Kaffee|Kakao','Kino|Theater','Pinguin|Robbe','Pizza|Flammkuchen','Zelt|Wohnwagen',
  'Vulkan|Geysir','Skateboard|Rollschuhe','Gitarre|Ukulele','Dusche|Badewanne','Pool|See',
  'Koffer|Rucksack','Kaktus|Igel','Schloss|Burg','Nebel|Rauch','Taxi|Bus','Brief|Postkarte',
  'Donut|Bagel','Sofa|Hängematte','Kühlschrank|Gefriertruhe','Honig|Marmelade','Tennis|Badminton',
  'Schnee|Sand','Fahrstuhl|Rolltreppe','Biene|Wespe','Wecker|Hahn','Krone|Diadem','Fackel|Kerze',
  'Schal|Krawatte','Pirat|Wikinger','Piano|Keyboard','Pyramide|Wolkenkratzer','Schlitten|Ski',
]
const places = [
  'Flughafen','Zirkus','U-Boot','Bibliothek','Geisterbahn','Hotel','Oper','Zoo',
  'Raumstation','Krankenhaus','Schwimmbad','Schule','Supermarkt','Fitnessstudio',
  'Museum','Filmstudio','Kreuzfahrtschiff','Bahnhof','Bäckerei','Festival',
]
const missions = [
  'Inselcamp: Aus welchem Fund baut ihr einen Regensammler?|Die beschädigte Ladung war aus Stoff.|Das kaputte Stück hing über uns, nicht unter uns.|Im Sonnensegel sind Funkenlöcher. Die Hängematte lag unter Deck.|Sonnensegel|Hängematte|Blechwanne|Trichter',
  'Festival: An welchem Stand löst ihr eure Essensmarken ein?|Der defekte Scanner steht an einem Stand mit Ofen.|Auf dem Reparaturzettel war etwas Süßes abgebildet.|Beim Zimtschneckenstand ist der Scanner defekt. Die Waffeln kommen vom Eisen, nicht aus dem Ofen.|Zimtschnecken|Pizza|Waffeln|Falafel',
  'Filmset: Welches Requisit soll mit auf die Tour?|Das brüchige Stück gehört zu einem Kostüm.|In der Werkzeugkiste liegen goldene Splitter.|Die vergoldete Krone ist gerissen. Der Kelch ist golden, gehört aber nicht zum Kostüm.|Goldkrone|Goldkelch|Silberhelm|Holzkiste',
  'Nachtzug: Wo verstaut ihr den Koffer mit den Platten?|Das undichte Abteil liegt oben im Doppelstockwagen.|Beim letzten Regen wurden Sitze nass, keine Betten.|Nur der Sitzwagen oben hat ein undichtes Fenster.|Sitzwagen oben|Schlafwagen oben|Sitzwagen unten|Schlafwagen unten',
  'Museum: In welcher Vitrine zeigt ihr den Mondstein?|Der Alarmfehler betrifft den Westflügel.|Die betroffene Vitrine steht frei im Raum.|Im Westflügel ist der Sensor der Inselvitrine ausgefallen.|West: Inselvitrine|West: Wandvitrine|Ost: Inselvitrine|Ost: Wandvitrine',
  'Geisterhotel: Welches Zimmer bekommt der erste Gast?|Die Beschwerde kam aus einem Zimmer zum Hof.|Der nächtliche Lärm kam direkt durchs Dachfenster.|Im Dachzimmer zum Hof schlägt nachts ein loser Fensterladen.|Dachzimmer zum Hof|Suite zum Hof|Dachzimmer zur Straße|Suite zur Straße',
  'Raumstation: In welchen Frachttank füllt ihr das Kühlwasser?|Die Störungsmeldung kam von der Backbordseite.|Im Wartungsbuch steht etwas von der unteren Tankreihe.|Das Ventil am unteren Backbordtank klemmt.|Backbord unten|Backbord oben|Steuerbord unten|Steuerbord oben',
  'Open-Air-Kino: Welche Filmrolle legt ihr auf?|Die beschädigte Rolle hat keinen Tonstreifen.|Das gerissene Material zeigt eine Verfolgungsjagd, keine Liebesszene.|Der stumme Krimi hat einen Riss. Der andere Stummfilm ist eine Romanze.|Stummfilm-Krimi|Tonfilm-Krimi|Stummfilm-Romanze|Tonfilm-Romanze',
]
const questions = [
  'mit nur einem Rucksack um die Welt reisen','heimlich eine zweite Geburtstagsparty planen',
  'in einer Quizshow alles riskieren','bei einer Hochzeit den falschen Saal erwischen',
  'einer Pflanze einen Namen geben','in einer Geisterbahn die Geister erschrecken',
  'einen Ohrwurm für die ganze Gruppe stiften','mit einem Pinguin Freundschaft schließen',
  'eine Woche ohne Handy schaffen','im Aufzug ein Konzert anfangen','eine Schatzkarte im Garten finden',
  'beim Camping eine Espressomaschine auspacken','ein Tierheim eröffnen','freiwillig ins All fliegen',
  'beim Karaoke den Text erfinden','einen Marathon in Verkleidung laufen','bei einem Film das Ende erraten',
  'aus Resten ein Festmahl zaubern','spontan aufs Land ziehen','eine Nachricht an den falschen Chat schicken',
  'eine Runde nur mit Pantomime gewinnen','auf dem Flohmarkt reich werden','eine Nacht im Museum verbringen',
  'einen Tanztrend starten','in einer fremden Stadt direkt Stammgast werden','für einen Sonnenaufgang um vier aufstehen',
]

type Phase = 'talk' | 'predict' | 'vote' | 'guess' | 'result'
export interface SocialView {
  phase: Phase; remaining: number; prompt: string; options: string[]; starter: string
  secret?: string; mine?: string; cast: number
  result?: {counts: number[]; leaders: string[]; special?: string; answer?: string; other?: string; explanation?: string; guess?: string; matched?: string[]; specialWins: boolean}
}

export function social({players, game, used, publish}: GameContext): GameEngine {
  const ids = players.map(p => p.id)
  const rather = game === 'rather', spy = game === 'spy', sabotage = game === 'saboteur'
  if ((!rather && !spy && !sabotage && game !== 'undercover') || ids.length < (rather ? 2 : 3)) throw Error('Ungültige Spielrunde')
  const deck = rather ? questions : spy ? places : sabotage ? missions : pairs
  const key = (item: string) => `${game}:${item}`
  let available = deck.filter(item => !used.has(key(item)))
  if (!available.length) {
    deck.forEach(item => used.delete(key(item)))
    available = deck
  }
  const item = available[randomInt(available.length)]
  used.add(key(item))
  const [first, ...parts] = item.split('|')
  const choices = sabotage ? parts.slice(3) : parts
  const trap = choices[0]
  if (sabotage) choices.push(...choices.splice(0,randomInt(choices.length)))
  const options = sabotage ? choices : ids
  const special = rather ? undefined : ids[randomInt(ids.length)]
  const crew = ids.filter(id => id !== special)
  const starter = ids[randomInt(ids.length)]
  const reverse = game === 'undercover' && randomInt(2) === 1
  const answer = sabotage ? trap : reverse ? choices[0] : first
  const other = game === 'undercover' ? (reverse ? first : choices[0]) : undefined
  const prompt = rather ? `Wer würde eher ${item}?` : sabotage ? first : spy ? 'Wer kennt den Ort nicht?' : 'Wer hat das andere Wort?'
  const predictions = new Map<string,string>()
  const duelVote = rather && ids.length===2
  const topic = spy ? ['Welches Geräusch würde hier auffallen?','Was wäre hier ein schlechter Zeitpunkt für einen Anruf?','Was würdest du hier niemals mitbringen?'] : ['Beschreibe eine typische Bewegung dazu.','Gib einen Hinweis über ein Geräusch.','Wann würdest du es vermissen?']
  const talkPrompt = topic[randomInt(topic.length)]
  const votes = new Map<string,string>()
  let phase: Phase = rather ? 'vote' : 'talk', stopped = false
  let guess: string | undefined, deadline = 0, timer: ReturnType<typeof setTimeout>
  const counts = () => options.map(o => [...votes.values()].filter(v => v === o).length)
  function leaders() {
    const tally = counts(), best = Math.max(...tally)
    return options.filter((_,i) => best > 0 && tally[i] === best)
  }
  function start(next: Phase) {
    clearTimeout(timer)
    phase = next
    if (phase === 'result') return
    const seconds = phase === 'talk' ? 60 + 15 * ids.length : phase === 'guess' ? 30 : 45
    deadline = Date.now() + seconds * 1000
    timer = setTimeout(advance, seconds * 1000)
  }
  function advance() {
    if (stopped || phase === 'result') return
    if (phase === 'talk') start('vote')
    else if (duelVote && phase==='vote' && votes.size===2) start('predict')
    else if (spy && phase === 'vote' && leaders().length === 1 && leaders()[0] === special) start('guess')
    else start('result')
    publish()
  }
  start(phase)
  return {
    view(id): SocialView {
      const view: SocialView = {phase, prompt:phase==='talk'&&(spy||game==='undercover')?`${prompt} ${talkPrompt}`:prompt, starter, options: [...options], cast: phase==='predict' ? predictions.size : votes.size,
        remaining: phase === 'result' ? 0 : Math.max(0, deadline - Date.now())}
      if (phase === 'result') {
        const top = leaders()
        const specialWins = sabotage ? top.length === 1 && top[0] === answer
          : !rather && (top.length !== 1 || top[0] !== special || guess === answer)
        view.result = {counts: counts(), leaders: top, special, answer: rather ? undefined : answer, other, guess, specialWins, matched:duelVote ? ids.filter((id,i)=>predictions.get(id)===votes.get(ids[1-i]) && predictions.has(id)) : undefined, explanation:sabotage ? parts[2] : undefined}
      } else if (phase === 'guess') {
        view.options = id === special ? [...places] : []
      } else if (ids.includes(id)) {
        view.mine = phase==='predict'?predictions.get(id):votes.get(id)
        if (!rather) view.secret = sabotage ? (id === special ? `Sabotage · Lenke die Wahl auf: ${answer}` : `Crew · Deine Beobachtung: ${parts[crew.indexOf(id)%2]}`)
          : spy ? (id === special ? 'Spion · Finde den Ort heraus!' : `Ort · ${answer}`) : (id === special ? other : answer)
      }
      return view
    },
    input(id, value) {
      if (stopped || phase === 'result' || !ids.includes(id) || typeof value !== 'string') return
      if (Date.now() >= deadline) return advance()
      if (phase === 'talk' && id === 'host' && value === 'vote') return advance()
      if (phase === 'guess' && id === special && places.includes(value)) {
        guess = value
        return advance()
      }
      if (phase==='predict'){
        if(!ids.includes(value)||predictions.has(id))return
        predictions.set(id,value)
        if(predictions.size===2)advance();else publish()
        return
      }
      if (phase !== 'vote' || votes.has(id) || !options.includes(value) || (!rather && !sabotage && value === id)) return
      votes.set(id, value)
      if (votes.size === ids.length) advance()
      else publish()
    },
    stop() { stopped = true; clearTimeout(timer) },
    done: () => phase === 'result',
  }
}
