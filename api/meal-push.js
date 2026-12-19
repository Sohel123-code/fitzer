import { env } from 'node:process'
import { sendNotification } from 'web-push'

const messages = {
  breakfast: 'Ready for breakfast?',
  lunch: 'Time for your lunch break.',
  snack: 'Ready for an afternoon snack?',
  dinner: 'Time for dinner.',
}

// Subscription data comes from users. Never send a request to an arbitrary URL.
function isPushService(endpoint) {
  const url = new URL(endpoint)
  return (
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    !url.port &&
    (url.hostname === 'fcm.googleapis.com' ||
      url.hostname === 'updates.push.services.mozilla.com' ||
      url.hostname === 'web.push.apple.com' ||
      url.hostname.endsWith('.push.apple.com') ||
      url.hostname.endsWith('.notify.windows.com'))
  )
}

// Cron supplies a single-use random ticket. Supabase atomically checks and consumes it.
async function claim(ticket, expired = false) {
  const result = await fetch(new URL('/rest/v1/rpc/claim_meal_push', env.VITE_SUPABASE_URL), {
    method: 'POST',
    headers: {
      apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_ticket: ticket, p_expired: expired }),
    signal: AbortSignal.timeout(5000),
  })
  if (!result.ok) throw new Error('Reminder lookup failed')
  return result.json()
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!env.FITZER_WEB_PUSH) return res.status(503).end()
  const { publicKey, privateKey } = JSON.parse(env.FITZER_WEB_PUSH)
  if (req.method === 'GET') return res.status(200).json({ publicKey })
  if (req.method !== 'POST') return res.status(405).end()
  const ticket = req.body?.ticket
  if (
    typeof ticket !== 'string' ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(ticket)
  ) {
    return res.status(400).end()
  }

  try {
    const job = await claim(ticket)
    if (!job) return res.status(204).end()
    const { endpoint, keys, meal } = job
    if (!Object.hasOwn(messages, meal) || !isPushService(endpoint)) return res.status(400).end()
    await sendNotification({ endpoint, keys }, JSON.stringify({ meal, body: messages[meal] }), {
      vapidDetails: { subject: 'https://fitzer-three.vercel.app', publicKey, privateKey },
      TTL: 900,
      timeout: 8000,
    })
    return res.status(204).end()
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 410) {
      await claim(ticket, true)
      return res.status(204).end()
    }
    return res.status(502).end()
  }
}
