import assert from 'node:assert/strict'
import { writeFile, rename, rm } from 'node:fs/promises'

const countries = {
  DEU:'Deutschland', AUT:'Österreich', CHE:'der Schweiz', FRA:'Frankreich', ESP:'Spanien', ITA:'Italien',
  POL:'Polen', GBR:'Großbritannien und Nordirland', NLD:'den Niederlanden', NOR:'Norwegen', SWE:'Schweden',
  FIN:'Finnland', ISL:'Island', GRC:'Griechenland', PRT:'Portugal', TUR:'der Türkei', USA:'den USA',
  CAN:'Kanada', MEX:'Mexiko', BRA:'Brasilien', ARG:'Argentinien', CHL:'Chile', ZAF:'Südafrika',
  EGY:'Ägypten', KEN:'Kenia', JPN:'Japan', KOR:'Südkorea', AUS:'Australien', NZL:'Neuseeland',
  IDN:'Indonesien', THA:'Thailand', VNM:'Vietnam', IND:'Indien', CHN:'China',
}
// WDI series, reference year, original provider, unit, German question.
const series = [
  ['SP.POP.TOTL',2023,'UN u. a.','Menschen','Wie viele Menschen lebten # in @?'],
  ['AG.SRF.TOTL.K2',2023,'FAO','km²','Wie groß war # die Gesamtfläche inklusive Binnengewässern in @?'],
  ['AG.LND.FRST.K2',2022,'FAO','km²','Wie viele Quadratkilometer Wald gab es # in @?'],
  ['EN.POP.DNST',2022,'FAO','Menschen pro km²','Wie viele Menschen lebten # in @ im Schnitt auf einem Quadratkilometer Land?'],
  ['NY.GDP.PCAP.CD',2023,'Nationale Statistikämter u. a.','US-Dollar','Wie hoch war # in @ das Bruttoinlandsprodukt pro Kopf in damaligen US-Dollar?'],
  ['SP.DYN.LE00.IN',2023,'UN u. a.','Jahre','Wie hoch war # in @ die Lebenserwartung bei der Geburt?'],
  ['IT.NET.USER.ZS',2022,'ITU','%','Wie viel Prozent der Bevölkerung in @ nutzten # das Internet?'],
  ['IT.CEL.SETS.P2',2022,'ITU','Anschlüsse','Wie viele Mobilfunkanschlüsse kamen # in @ auf 100 Menschen?'],
  ['AG.YLD.CREL.KG',2022,'FAO','kg','Wie viele Kilo Getreide wurden # in @ im Schnitt pro Hektar Getreidefläche geerntet?'],
  ['ER.FSH.PROD.MT',2022,'FAO','Tonnen','Wie viele Tonnen kamen # in @ aus Fischfang und Aquakultur zusammen?'],
  ['SP.URB.TOTL.IN.ZS',2023,'UN','%','Wie viel Prozent der Menschen in @ lebten # in städtischen Gebieten?'],
  ['IP.PAT.RESD',2021,'WIPO','Anmeldungen','Wie viele Patente meldeten # in @ ansässige Personen und Firmen beim heimischen Patentamt an?'],
  ['EG.USE.ELEC.KH.PC',2022,'IEA','kWh','Wie hoch war # in @ der jährliche Stromverbrauch pro Kopf, inklusive Industrie?'],
  ['EG.ELC.RNEW.ZS',2021,'IEA','%','Wie viel Prozent des Stroms wurden # in @ aus erneuerbaren Energien erzeugt?'],
  ['SH.MED.PHYS.ZS',2021,'WHO','Ärzte pro 1.000 Menschen','Wie viele Ärztinnen und Ärzte kamen # in @ auf 1.000 Menschen?'],
]
const questions = []
async function load(url) {
  const res = await fetch(url, {signal: AbortSignal.timeout(30000)})
  if (!res.ok) throw new Error(`${res.status}: ${url}`)
  return res
}

const api = 'https://api.worldbank.org/v2'
for (const [id, year, provider, unit, template] of series) {
  const metadata = await (await load(`${api}/sources/2/series/${id}/metadata?format=json`)).json()
  const variable = metadata.source[0].concept[0].variable[0]
  assert.equal(variable.id, id)
  assert.equal(variable.metatype.find(m => m.id === 'License_Type')?.value, 'CC BY-4.0', id)
  const [page, rows] = await (await load(`${api}/country/all/indicator/${id}?date=${year}&format=json&per_page=400`)).json()
  assert(page.pages === 1 && page.sourceid === '2' && page.total === rows.length, id)
  const start = questions.length
  for (const {countryiso3code: code, country, date, indicator, value} of rows) {
    if (!Object.hasOwn(countries, code) || value === null) continue
    assert(indicator.id === id && date === String(year) && Number.isFinite(value), id)
    const answer = Math.round(value)
    if (answer < 1 || answer >= 1e9) continue
    const text = template.replace('#', date).replace('@', countries[code])
    const source = `${provider} · Weltbank/WDI (CC BY 4.0, gerundet) https://data.worldbank.org/indicator/${id}?locations=${country.id}&start=${year}&end=${year}`
    questions.push({text, answer, unit, source})
  }
  console.log(id, questions.length - start)
  assert(questions.length - start >= 10, `Incomplete series: ${id}`)
}

const nasa = 'https://ssd.jpl.nasa.gov/planets/phys_par.html'
const planets = {Mercury:'Merkur', Venus:'Venus', Earth:'Erde', Mars:'Mars', Jupiter:'Jupiter', Saturn:'Saturn', Uranus:'Uranus', Neptune:'Neptun'}
const html = await (await load(nasa)).text()
assert.match(html, /Equatorial Radius.*Sidereal Rotation Period.*Sidereal Orbital Period/is)
for (const [name, planet] of Object.entries(planets)) {
  const row = [...html.matchAll(/<tr\b[^>]*>.*?<\/tr>/gs)].find(([r]) => r.includes(`>${name}<`))
  assert(row, name)
  const cells = [...row[0].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(m => parseFloat(m[1]))
  assert.equal(cells.length, 11)
  const source = `NASA/JPL · Planetary Physical Parameters (umgerechnet, gerundet) ${nasa}`
  const subject = planet === 'Erde' ? 'die Erde' : planet === 'Venus' ? 'die Venus' : planet
  questions.push(
    {text:`Wie groß ist der Äquatordurchmesser des Planeten ${planet}?`, answer:Math.round(cells[1]*2), unit:'km', source},
    {text:`Wie viele Stunden braucht ${subject} für eine Drehung um die eigene Achse relativ zu den Sternen?`, answer:Math.round(Math.abs(cells[5])*24), unit:'Stunden', source},
    {text:`Wie viele Erdentage braucht ${subject} für einen Umlauf um die Sonne?`, answer:Math.round(cells[6]*365.25), unit:'Tage', source},
  )
}

assert(questions.length >= 350)
assert.equal(new Set(questions.map(q => q.text)).size, questions.length)
for (const q of questions) assert(Number.isInteger(q.answer) && q.answer > 0 && q.answer < 1e9, q.text)
const snapshot = `// Offline-Snapshot: node import-questions.mjs
// Weltbank, World Development Indicators und genannte Datengeber, CC BY 4.0:
// https://creativecommons.org/licenses/by/4.0/ · Werte gerundet, Fragen selbst formuliert.
// Planetendaten: NASA/JPL Solar System Dynamics, Radien und Zeitangaben umgerechnet.
export const questions: {text:string, answer:number, unit:string, source:string}[] = [
${questions.map(q => `  ${JSON.stringify(q)},`).join('\n')}
]
`
const target = new URL('./questions.ts', import.meta.url)
const pending = new URL(`./questions.ts.${process.pid}.part`, import.meta.url)
try {
  await writeFile(pending, snapshot)
  await rename(pending, target)
} finally {
  await rm(pending, {force:true})
}
console.log(`${questions.length} Fragen`)
