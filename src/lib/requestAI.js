import { supabase } from './supabaseClient'

export async function requestAI(task, payload, signal) {
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new Error('401')
  const response = await fetch('/api/ai', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...payload, task }),
    signal,
  })
  if (!response.ok) throw new Error(String(response.status))
  const result = await response.json()
  if (!result.text?.trim()) throw new Error('Empty AI response')
  return result
}
