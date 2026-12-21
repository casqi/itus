import { createServer } from 'node:http'
import { randomBytes, createHash, timingSafeEqual, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { homedir } from 'node:os'
import { validDraft, mark, revisionQuestions, markRevision } from './marking.mjs'

const port = Number(process.env.PORT || 4178)
const data = process.env.ITUS_DATA || join(process.env.LOCALAPPDATA || homedir(), 'ItusTaabsii','students')
mkdirSync(data,{recursive:true,mode:0o700})
const db = new DatabaseSync(join(data,'accounts.sqlite'))
db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;')
db.exec([
  'CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, student INTEGER REFERENCES students(id), expires INTEGER)',
  'CREATE TABLE IF NOT EXISTS drafts(student INTEGER REFERENCES students(id), attempt TEXT, draft TEXT NOT NULL, PRIMARY KEY(student,attempt))',
  'CREATE TABLE IF NOT EXISTS results(student INTEGER REFERENCES students(id), attempt TEXT, result TEXT NOT NULL, PRIMARY KEY(student,attempt))'
].join(';'))
db.exec('CREATE TRIGGER IF NOT EXISTS finish_exam AFTER INSERT ON results BEGIN DELETE FROM drafts WHERE student=NEW.student AND attempt=NEW.attempt; END')
const hash = value => createHash('sha256').update(value).digest('hex')
const derive = promisify(scrypt)
const attempts = new Map()
let busy = 0

async function api(req,res,path) {
  const send = (status,value) => {
    res.writeHead(status,{'Content-Type':'application/json'})
    res.end(JSON.stringify(value))
  }
  const fail = (code,error) => send(code,{error})
  const token = hash(req.headers.cookie?.match(/(?:^|; *)itus_session=([a-f0-9]{64})(?:;|$)/)?.[1] || '')
  const now = Date.now()
  const user = db.prepare('SELECT id,username FROM students JOIN sessions ON student=id WHERE token=? AND expires>?').get(token,now)
  if (req.method==='GET' && path==='/api/me') {
    if (!user) return send(200,{user:null})
    const results = db.prepare('SELECT result FROM results WHERE student=? ORDER BY rowid DESC').all(user.id)
    const drafts = db.prepare('SELECT draft FROM drafts WHERE student=?').all(user.id).map(row=>{
      const {attempt,title,year,retry,answers,order,remaining,at}=JSON.parse(row.draft)
      return {attempt,title,year,retry,answered:answers.length,total:order.length,remaining,at}
    }).sort((a,b)=>b.at-a.at)
    return send(200,{user,drafts,results:results.map(r=>JSON.parse(r.result))})
  }
  if (req.method!=='POST' || req.headers.origin!=='http://'+req.headers.host ||
      req.headers['content-type']!=='application/json') return fail(403,'Invalid request.')
  req.setEncoding('utf8')
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length>8192) return fail(413,'Request too large.')
  }
  let body
  try {body=JSON.parse(raw)} catch {return fail(400,'Invalid request.')}
  if (!body || typeof body!=='object') return fail(400,'Invalid request.')
  function session(value,age) {
    db.prepare('DELETE FROM sessions WHERE token=? OR expires<=?').run(token,now)
    res.setHeader('Set-Cookie','itus_session='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age)
  }
  if (path==='/api/logout') {
    session('',0)
    return send(200,{ok:true})
  }
  if (path==='/api/pause' || path==='/api/resume') {
    if (!user || user.id!==body.student) return fail(401,'Please sign back into the original account.')
    if (typeof body.attempt!=='string' || !/^[a-f0-9-]{36}$/.test(body.attempt)) return fail(400,'Invalid attempt.')
    const key=[user.id,body.attempt]
    const row=db.prepare('SELECT draft FROM drafts WHERE student=? AND attempt=?').get(...key)
    const existing=row && JSON.parse(row.draft)
    if (path==='/api/resume') {
      if (!existing) return fail(404,'This exam is no longer paused.')
      if (!validDraft(existing)) return fail(409,'This exam version is no longer available.')
      return send(200,existing)
    }
    if (!validDraft(body)) return fail(400,'Unable to save this exam.')
    if (db.prepare('SELECT 1 FROM results WHERE student=? AND attempt=?').get(...key))
      return fail(409,'This attempt has already been submitted.')
    // Allow concurrent snapshots from one running paper, but never let an
    // old tab overwrite a different browser's newer resume session.
    const sameWriter = existing && body.writer && existing.writer===body.writer
    if (body.writer && (typeof body.writer!=='string' || !Number.isSafeInteger(body.sequence) || body.sequence<1))
      return fail(400,'Invalid save sequence.')
    if (sameWriter && body.sequence<=existing.sequence) return send(200,{ok:true})
    if (existing && !sameWriter && existing.version!==body.version) {
      if (existing.saveId===body.saveId) return send(200,{ok:true})
      return fail(409,'A newer copy is already saved. Resume it from your dashboard.')
    }
    if (existing) {
      const answers=new Map(body.answers)
      if (existing.title!==body.title || existing.year!==body.year || existing.retry!==body.retry ||
          JSON.stringify(existing.order)!==JSON.stringify(body.order) ||
          JSON.stringify(existing.options)!==JSON.stringify(body.options) ||
          existing.answers.some(([index,answer])=>answers.get(index)!==answer) ||
          body.remaining>existing.remaining) return fail(409,'Invalid change to the paused exam.')
    }
    const draft={...body,version:(existing?.version||0)+1,at:Date.now()}
    db.prepare('INSERT OR REPLACE INTO drafts(student,attempt,draft) VALUES (?,?,?)').run(...key,JSON.stringify(draft))
    return send(200,{ok:true})
  }


  if (['/api/results','/api/revision','/api/revision-score'].includes(path)) {
    if (!user || user.id!==body.student) return fail(401,'Sign back into the original account and retry saving.')
    const history = () => db.prepare('SELECT result FROM results WHERE student=? ORDER BY rowid DESC')
      .all(user.id).map(row=>JSON.parse(row.result))
    if (path==='/api/revision') {
      return send(200,{questions:revisionQuestions(history(),body.subject,body.year)})
    }
    if (typeof body.attempt !== 'string') return fail(400,'Missing attempt.')
    const previous = db.prepare('SELECT result FROM results WHERE student=? AND attempt=?').get(user.id,body.attempt)
    if (previous) return send(200,JSON.parse(previous.result))
    if (path==='/api/results') {
      const row=db.prepare('SELECT draft FROM drafts WHERE student=? AND attempt=?').get(user.id,body.attempt)
      if (!row && Array.isArray(body.answers) && !body.answers.length) return send(200,{empty:true})
      if (row) {
        const draft=JSON.parse(row.draft)
        if ((draft.version!==body.version && !(body.writer && draft.writer===body.writer)) || draft.title!==body.title || draft.year!==body.year ||
            draft.retry!==body.retry || draft.order.length!==body.total)
          return fail(409,'A newer version of this exam is saved.')
        if (!Array.isArray(body.answers) || body.answers.some(pair=>!Array.isArray(pair) || !draft.order.includes(pair[0])))
          return fail(400,'Invalid answers.')
        const answers=new Map(body.answers)
        if (draft.answers.some(([index,answer])=>answers.get(draft.order[index])!==answer))
          return fail(409,'Saved answers cannot be changed.')
        if (!answers.size) {
          db.prepare('DELETE FROM drafts WHERE student=? AND attempt=?').run(user.id,body.attempt)
          return send(200,{empty:true})
        }
      }
    }
    const result=path==='/api/results' ? mark(body) : markRevision(history(),body)
    if (!result || !/^[a-f0-9-]{36}$/.test(body.attempt)) return fail(400,'Invalid attempt.')
    db.prepare('INSERT OR IGNORE INTO results VALUES (?,?,?)').run(user.id,body.attempt,JSON.stringify(result))
    return send(200,JSON.parse(db.prepare('SELECT result FROM results WHERE student=? AND attempt=?').get(user.id,body.attempt).result))
  }
  if (!['/api/login','/api/register'].includes(path)) return fail(404,'Unknown action.')
  const name = typeof body.username==='string' ? body.username.trim().toLowerCase() : ''
  if (!/^[a-z0-9_-]{3,32}$/.test(name) || typeof body.password!=='string' ||
      body.password.length<12 || body.password.length>128) return fail(400,'Use a valid username and a password of 12â€“128 characters.')
  for (const [key,value] of attempts) if(value.until<=now) attempts.delete(key)
  const rate=attempts.get(name) || {count:0,until:now+60000}
  if (busy>=2 || rate.count>=8) return fail(429,'Please wait a minute before trying again.')
  rate.count++
  attempts.set(name,rate)
  const registering=path==='/api/register'
  const record=db.prepare('SELECT * FROM students WHERE username=?').get(name)
  const salt=record?.salt || randomBytes(16).toString('hex')
  let key
  busy++
  try {key=await derive(body.password,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024})}
  finally {busy--}
  let id=record?.id
  if (registering) {
    const row=db.prepare('INSERT OR IGNORE INTO students(username,salt,hash) VALUES (?,?,?)').run(name,salt,key.toString('hex'))
    if (!row.changes) return fail(409,'Username unavailable. Choose another or sign in.')
    id=row.lastInsertRowid
  } else if (!record || !timingSafeEqual(key,Buffer.from(record.hash,'hex'))) {
    return fail(401,'Check the username and password.')
  }
  attempts.delete(name)
  const secret=randomBytes(32).toString('hex')
  session(secret,43200)
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(secret),id,now+43200000)
  send(200,{ok:true})
}

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.avif':'image/avif','.gif':'image/gif'}
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  try {
    if (!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)) return res.writeHead(403).end()
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if (path.startsWith('/api/')) return await api(req,res,path)
    const file=path==='/'?'index.html':path.slice(1)
    const type=types[extname(file).toLowerCase()]
    if (!['GET','HEAD'].includes(req.method) || !type || !/^(?:(?:css|fonts|images)\/)?[\w .()-]+$/.test(file) || file.includes('..')) return res.writeHead(404).end()
    const content=await readFile(new URL(file,import.meta.url))
    res.writeHead(200,{'Content-Type':type})
    res.end(content)
  } catch(err) {
    res.writeHead(err.code==='ENOENT'?404:500).end()
  }
}).listen(port,'127.0.0.1',()=>console.log('Student site http://127.0.0.1:'+port))
