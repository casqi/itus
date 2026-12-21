import test from 'node:test'
import assert from 'node:assert/strict'
import { mark, revisionQuestions, markRevision } from '../marking.mjs'
import { matchingResults, topicStats, weakTopics } from '../progress.js'
import { readFileSync } from 'node:fs'

const text = readFileSync(new URL('../practice-years.js',import.meta.url),'utf8')
const bank = JSON.parse(text.slice(text.indexOf('=')+1))
function score(title,year) {
  const {items}=bank.find(t=>t.title===title && t.year===year)
  return mark({title,year,total:items.length,retry:false,
    answers:items.map((q,i)=>[i,(q[3]+(i<2?1:0))%3])})
}
const history=[score('Mathematics','2025'),score('Physics','2017')]

test('Only weak questions from the selected edition count toward the new accuracy',()=>{
  const subject='Mathematics',year='2025'
  const questions=revisionQuestions(history,subject,year)
  assert.equal(questions.length,5)
  assert.equal(new Set(questions.map(q=>q.id)).size,5)
  assert.ok(questions.every(q=>q.name==='Mathematics · Trigonometry' && q.year===year))
  const answers=questions.map(q=>[q.title,q.year,q.id,q.question[3]])
  const result=markRevision(history,{subject,year,answers})
  assert.equal(result.score,5)
  assert.equal(result.retry,true)
  const updated=[result,...history]
  const stats=topicStats(matchingResults(updated,subject,year)).get(questions[0].name)
  assert.equal(stats.correct/stats.attempted,0.8)
  assert.deepEqual(revisionQuestions(updated,subject,year),[])
  assert.equal(weakTopics(topicStats(updated)).length,1)
  assert.equal(history[0].score,38)
})

test('Empty history, unrelated questions and duplicate responses cannot produce a revision score',()=>{
  assert.deepEqual(revisionQuestions([],'',''),[])
  const subject='Mathematics',year='2025'
  for (const answers of [[],[[subject,year,10,1]],[[subject,year,0,1],[subject,year,0,1]],[['Physics','2017',0,0]]]) {
    assert.equal(markRevision(history,{subject,year,answers}),undefined)
  }
})

test('Combined practice can be filtered back to each question’s original subject and year',()=>{
  const questions=revisionQuestions(history,'','')
  assert.equal(questions.length,7)
  const answers=questions.map(q=>[q.title,q.year,q.id,q.question[3]])
  const result=markRevision(history,{subject:'',year:'',answers})
  assert.equal(result.score,7)
  assert.equal(matchingResults([result],'Physics','2017')[0].total,2)
  assert.equal(matchingResults([result],'Physics','2025').length,0)
})
