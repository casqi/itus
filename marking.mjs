import { readFileSync } from 'node:fs'

const curriculum = {
  Mathematics: ['Trigonometry','Complex numbers','Probability','Statistics','Limits and continuity','Differentiation','Integration'],
  Biology: ['Nerves and senses','Hormones and regulation','Skeleton, muscles and skin','DNA and protein synthesis','Genetics','Biotechnology','Biodiversity and ecology'],
  Chemistry: ['Hydrocarbons','Alcohols and ethers','Carbonyl compounds','Biochemistry','P-block elements','Reaction rates','Equilibrium','Nuclear chemistry','Kinetics and equilibrium'],
  Physics: ['Oscillations','Waves','Sound','Reflection','Refraction','Dispersion','Electromagnetic induction','Alternating current','Electronics','Modern physics','Nuclear physics','Oscillations and waves','Optics','Electricity and electronics','Modern and nuclear physics']
}
// Runs of [topic index, number of questions] in the original bank order, before shuffling.
const runs = {
  Mathematics: [[0,5],[1,5],[2,6],[3,5],[4,5],[5,7],[6,7]],
  Biology: [[0,2],[1,2],[2,4],[3,2],[4,2],[5,2],[6,2],[0,2],[1,2],[2,2],[4,2],[3,5],[4,4],[5,4],[6,3]],
  Physics: [[11,2],[2,2],[12,2],[13,2],[14,2],[0,2],[1,3],[2,3],[3,3],[4,4],[5,2],[6,3],[7,3],[8,3],[9,2],[10,2]],
  Chemistry: [[0,4],[1,2],[2,2],[3,2],[4,2],[8,2],[7,2],[0,5],[1,2],[2,2],[3,2],[4,2],[5,4],[6,3],[7,4]]
}
const latest = {
  Mathematics:[5,5,5,5,4,5,4], Biology:[6,5,4,5,5,4,4],
  Chemistry:[6,4,4,4,4,4,3,3], Physics:[4,2,3,3,3,3,3,2,2,2,2]
}
const banks = new Map()
function load(file) {
  const text = readFileSync(new URL(file, import.meta.url), 'utf8')
  return JSON.parse(text.slice(text.indexOf('=')+1))
}
function add(test, indices) {
  const key = JSON.stringify([test.title,test.year])
  if (indices.length !== test.items.length) throw Error('Check topic mapping for ' + key)
  const rows = test.items.map(([subject,,choices,answer], i) => {
    const topic = curriculum[subject]?.[indices[i]]
    if (!topic) throw Error('Unknown topic for ' + key)
    return {subject,topic,answer,count:choices.length}
  })
  banks.set(key, rows)
}
for (const test of load('practice-years.js')) {
  add(test, runs[test.title].flatMap(([unit,n]) => Array(n).fill(unit)))
}
for (const test of load('quiz-bank.js')) {
  const counts = latest[test.title]
  add({...test, year:'2026'}, [...counts.keys(), ...counts.flatMap((n,i)=>Array(n).fill(i))])
}
add({title:'Mixed practice', year:'', items:load('mixed.js')},[1,7,5,4,5,1,6,0])

export function mark({title,year,retry,answers,total}) {
  const bank = banks.get(JSON.stringify([title,year]))
  if (!bank || typeof retry !== 'boolean' || !Number.isInteger(total) ||
      total < 1 || total > bank.length || (!retry && total !== bank.length) ||
      !Array.isArray(answers) || !answers.length || answers.length > total) return
  const seen = new Set()
  const topics = new Map()
  let score = 0
  for (const pair of answers) {
    if (!Array.isArray(pair)) return
    const [id,choice] = pair
    const item = bank[id]
    if (!Number.isInteger(id) || !item || seen.has(id) || !Number.isInteger(choice) ||
        choice < 0 || choice >= item.count) return
    seen.add(id)
    const key = item.subject + ' · ' + item.topic
    const stats = topics.get(key) || {name:key, attempted:0, correct:0}
    stats.attempted++
    if (choice === item.answer) { stats.correct++; score++ }
    topics.set(key, stats)
  }
  return {title,year,retry,total,attempted:answers.length,score,topics:[...topics.values()],at:Date.now()}
}
