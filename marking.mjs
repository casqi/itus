import { matchingResults, topicStats, weakTopics } from './progress.js'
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
    return {subject,topic,answer,count:choices.length,question:test.items[i]}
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

// Use the original question order for marking and a fresh order for practice.
function revisionPool(results, subject, year) {
  const rows = matchingResults(results,subject,year)
  const weak = weakTopics(topicStats(rows))
  // Keep revision activity tied to editions the student actually attempted.
  const sources = new Set(rows.flatMap(r=>r.topics.map(t=>
    JSON.stringify([t.title ?? r.title,t.year ?? r.year,t.name]))))
  const pools = new Map(weak.map(t=>[t.name,[]]))
  for (const [key, bank] of banks) {
    const [title,edition] = JSON.parse(key)
    if ((subject && title!==subject) || (year && edition!==year)) continue
    bank.forEach(({subject,topic,question},id)=>{
      const name = subject + ' · ' + topic
      const pool = pools.get(name)
      if (pool && sources.has(JSON.stringify([title,edition,name]))) pool.push({name,title,year:edition,id,question})
    })
  }
  return pools
}

export function revisionQuestions(results, subject, year) {
  const pools = revisionPool(results,subject,year)
  const questions = []
  while (questions.length < 10) {
    const count = questions.length
    for (const pool of pools.values()) {
      if (!pool.length) continue
      questions.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
      if (questions.length === 10) break
    }
    if (questions.length === count) break
  }
  return questions
}

export function markRevision(results,{subject,year,answers}) {
  if (typeof subject!=='string' || typeof year!=='string' || !Array.isArray(answers) ||
      answers.length<1 || answers.length>10) return
  const pools = revisionPool(results,subject,year)
  const items = new Map()
  for (const pool of pools.values()) {
    for (const q of pool) items.set(JSON.stringify([q.title,q.year,q.id]),q)
  }
  const topics = new Map()
  let score = 0
  for (const pair of answers) {
    if (!Array.isArray(pair)) return
    const [title,edition,id,choice] = pair
    const key = JSON.stringify([title,edition,id])
    const q = items.get(key)
    if (!q || !Number.isInteger(choice) || choice<0 || choice>=q.question[2].length) return
    items.delete(key)
    const bucket = JSON.stringify([title,edition,q.name])
    const t = topics.get(bucket) || {title,year:edition,name:q.name,attempted:0,correct:0}
    t.attempted++
    if (choice === q.question[3]) { score++; t.correct++ }
    topics.set(bucket,t)
  }
  return {title:'Topic practice',year:'',revision:true,retry:true,total:answers.length,
    attempted:answers.length,score,topics:[...topics.values()],at:Date.now()}
}

export function validDraft(draft) {
  const {title,year,retry,order,options,answers,remaining,reviewed} = draft
  const bank = banks.get(JSON.stringify([title,year]))
  if (!bank || typeof retry !== 'boolean' || !Array.isArray(order) ||
      !order.length || order.length > bank.length || (!retry && order.length !== bank.length) ||
      new Set(order).size !== order.length || !Array.isArray(options) || options.length !== order.length ||
      !Number.isInteger(remaining) || remaining < 1 || remaining > order.length * 60000 ||
      !Array.isArray(answers) || answers.length >= order.length || !Array.isArray(reviewed)) return false
  const valid = (n,length) => Number.isInteger(n) && n >= 0 && n < length
  for (const [i,id] of order.entries()) {
    if (!valid(id,bank.length)) return false
    const choices = options[i]
    const count = bank[id].count
    if (!Array.isArray(choices) || choices.length !== count ||
        new Set(choices).size !== count || !choices.every(n => valid(n,count))) return false
  }
  const seen = new Set()
  for (const pair of answers) {
    if (!Array.isArray(pair)) return false
    const [i,choice] = pair
    if (!valid(i,order.length) || seen.has(i) || !valid(choice,bank[order[i]].count)) return false
    seen.add(i)
  }
  return reviewed.every(i=>seen.has(i))
}
