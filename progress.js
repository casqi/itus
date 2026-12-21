// The server and dashboard use the same filters and accuracy calculation.
export const target = 0.7
export function matchingResults(results, subject, year) {
  const matches = r => (!subject || r.title === subject) && (!year || r.year === year)
  const rows = []
  for (const r of results) {
    if (!r.revision) {
      if (matches(r)) rows.push(r)
      continue
    }
    const topics = r.topics.filter(matches)
    if (!topics.length) continue
    const total = topics.reduce((n,t) => n+t.attempted,0)
    const score = topics.reduce((n,t) => n+t.correct,0)
    rows.push({...r,topics,total,attempted:total,score})
  }
  return rows
}

export function topicStats(rows) {
  const topics = new Map()
  for (const r of rows) {
    for (const t of r.topics) {
      const stats = topics.get(t.name) || {name:t.name,correct:0,attempted:0}
      stats.correct += t.correct
      stats.attempted += t.attempted
      topics.set(t.name,stats)
    }
  }
  return topics
}

export function weakTopics(topics) {
  return [...topics.values()].filter(t=>t.correct/t.attempted < target)
    .sort((a,b)=>a.correct/a.attempted-b.correct/b.attempted || b.attempted-a.attempted)
}
