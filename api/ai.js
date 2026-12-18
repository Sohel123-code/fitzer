import { env } from 'node:process'
import { coach } from '../server/coach.js'
import { planRequest } from '../server/plans.js'

const limits = new Map()

function rateLimited(userId) {
  const now = Date.now()
  for (const [id, entry] of limits) if (entry.until <= now) limits.delete(id)
  const entry = limits.get(userId) || { count: 0, until: now + 60000 }
  limits.set(userId, entry)
  return ++entry.count > 12
}

async function parseBody(req) {
  let body = req.body
  if (body === undefined) {
    req.setEncoding('utf8')
    body = ''
    for await (const part of req) {
      body += part
      if (body.length > 32000) return null
    }
  }
  if (typeof body === 'string') body = JSON.parse(body)
  return body && JSON.stringify(body).length <= 32000 ? body : null
}

export async function handleAI(req, res, config) {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }
  if (req.method !== 'POST') return send(405, { error: 'POST required' })
  const authorization = req.headers.authorization
  if (!/^Bearer [^\s]+$/.test(authorization || '')) return send(401, { error: 'Sign in required' })
  const body = await parseBody(req).catch(() => null)
  if (!body || !['coach', 'diet', 'onboarding'].includes(body.task))
    return send(400, { error: 'Invalid request' })
  const key = config.GROQ_API_KEY || config.groq_api_key
  const url = config.VITE_SUPABASE_URL
  const apikey = config.VITE_SUPABASE_PUBLISHABLE_KEY || config.VITE_SUPABASE_ANON_KEY
  if (!key || !url || !apikey) return send(503, { error: 'Service not configured' })

  const signal = AbortSignal.timeout(25000)
  const headers = { authorization, apikey }
  try {
    const auth = await fetch(url + '/auth/v1/user', { headers, signal })
    if (!auth.ok) return send(401, { error: 'Invalid session' })
    const user = await auth.json()
    if (!user.id || !user.email_confirmed_at)
      return send(403, { error: 'Verified account required' })
    if (rateLimited(user.id)) return send(429, { error: 'Please try again shortly' })

    async function read(table, select, suffix = '') {
      const owner = table === 'profiles' ? 'id' : 'user_id'
      const path = `/rest/v1/${table}?select=${select}&${owner}=eq.${encodeURIComponent(user.id)}${suffix}`
      const result = await fetch(url + path, { headers, signal })
      if (!result.ok) throw new Error('Account data unavailable')
      return result.json()
    }

    async function complete(options) {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai/gpt-oss-120b', reasoning_effort: 'low', ...options }),
        signal,
      })
      if (!response.ok) throw new Error(response.status === 429 ? 'busy' : 'Failed request')
      return (await response.json()).choices[0].message
    }

    if (body.task === 'coach') {
      const answer = await coach(body, complete, read)
      if (!answer) return send(400, { error: 'Invalid messages' })
      if (!answer.text) throw new Error('Empty response')
      return send(200, answer)
    }
    const request = planRequest(body)
    if (!request) return send(400, { error: 'Invalid plan details' })
    const answer = await complete(request)
    return send(200, { text: answer.content })
  } catch (error) {
    return send(error.message === 'busy' ? 429 : 502, { error: 'AI service unavailable' })
  }
}

export default function handler(req, res) {
  return handleAI(req, res, env)
}
