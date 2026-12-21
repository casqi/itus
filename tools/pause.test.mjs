import test from 'node:test'
import assert from 'node:assert/strict'
import {validDraft} from '../marking.mjs'

function draft() {
  return {title:'Mathematics',year:'2025',retry:false,remaining:520700,
    order:Array.from({length:40},(_,i)=>39-i),options:Array.from({length:40},()=>[2,0,1]),
    answers:[[39,0],[6,2]],reviewed:[6]}
}
test('A paused paper accepts answers out of order and reviews only for answered questions',()=>{
  const paper=draft()
  assert(validDraft(paper))
  assert(validDraft({...paper,reviewed:[],answers:[]}))
  assert(!validDraft({...paper,reviewed:[1]}))
  assert(!validDraft({...paper,answers:[[6,0],[6,1]]}))
  assert(!validDraft({...paper,answers:[[6,3]]}))
})
test('A retry can use a shorter exam but must keep its timer and choice order valid',()=>{
  const paper={...draft(),retry:true,order:[9,12],options:[[2,1,0],[0,2,1]],remaining:120000,answers:[[0,2]],reviewed:[]}
  assert(validDraft(paper))
  assert(!validDraft({...paper,retry:false}))
  assert(!validDraft({...paper,remaining:120001}))
  assert(!validDraft({...paper,remaining:0}))
  assert(!validDraft({...paper,order:[9,9]}))
  assert(!validDraft({...paper,options:[[0,0,1],[0,1,2]]}))
})
