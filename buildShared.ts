export type ItemId='plank'|'spring'|'belt'|'lift'|'spikes'|'saw'
export type ItemDef={name:string;icon:string;w:number;h:number;solid:boolean;lethal:boolean;hint:string}
export const ITEMS:Record<ItemId,ItemDef>={
  plank:{name:'Kurzplanke',icon:'▬',w:120,h:18,solid:true,lethal:false,hint:'Statische Plattform über Lücken.'},
  spring:{name:'Sprungfeder',icon:'⤴',w:50,h:24,solid:true,lethal:false,hint:'Katapultiert dich nach oben.'},
  belt:{name:'Förderband',icon:'➜',w:110,h:18,solid:true,lethal:false,hint:'Schiebt Läufer in Pfeilrichtung.'},
  lift:{name:'Fahrstuhl',icon:'⇕',w:90,h:18,solid:true,lethal:false,hint:'Pendelt auf und ab.'},
  spikes:{name:'Stacheln',icon:'▲',w:70,h:22,solid:false,lethal:true,hint:'Statische Falle. Berührung = Sturz.'},
  saw:{name:'Säge',icon:'✹',w:48,h:48,solid:false,lethal:true,hint:'Fährt hin und her. Timing zählt.'}
}
export const ITEM_IDS=Object.keys(ITEMS) as ItemId[]
export const TRACK_W=1600
export const TRACK_H=600
export const GROUND_Y=470
export const FINISH_X=1520
export type PlacedView={id:number;item:ItemId;owner:string;x:number;y:number;w:number;h:number;dir:number}
export type RacePlayer={id:string;name:string;face:number;color:number;bot:boolean;x:number;y:number;finished:boolean;finishTime:number|null;deaths:number;online:boolean}
export type Breakdown={place:number;finish:number;traps:number;total:number}
export type Phase='draft'|'build'|'race'|'result'|'match'
export type Ghost={player:string;item:ItemId;x:number;y:number;valid:boolean;reason:string}
export type View={
  round:number;maxRounds:number;pointsToWin:number;phase:Phase;deadline:number;duration:number
  order:string[];active:string|null;objects:PlacedView[];racers:RacePlayer[]
  standings:{id:string;name:string;score:number}[]
  breakdown:Record<string,Breakdown>;ghost:Ghost|null
  hand?:ItemId[];picked?:ItemId;myItem?:ItemId;message?:string
}
