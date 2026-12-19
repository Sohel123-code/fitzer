import { useState } from 'react'
import { Bell, ChevronDown } from 'lucide-react'
import { useAuth } from './useAuth'
import { supabase } from './lib/supabaseClient'

const defaults = { breakfast: '08:00', lunch: '13:00', snack: '16:30', dinner: '19:30' }

function supportMessage() {
  if (!window.isSecureContext) return 'Open Fitzer over HTTPS to enable reminders.'
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) {
    return 'On iPhone or iPad, add Fitzer to your Home Screen from Safari and open it there (iOS 16.4+). Otherwise use a browser that supports push notifications.'
  }
  if (Notification.permission === 'denied') {
    return 'Notifications are blocked. Allow them in your browser or device settings to continue.'
  }
  return ''
}

export default function MealReminders() {
  const { user } = useAuth()
  const [settings, setSettings] = useState(defaults)
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [device, setDevice] = useState(null)
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  async function load(event) {
    if (!event.currentTarget.open || busy || device) return
    const unsupported = supportMessage()
    if (unsupported) return setMessage(unsupported)
    setBusy(true)
    try {
      const result = await fetch('/api/meal-push')
      if (!result.ok) throw new Error()
      const { publicKey } = await result.json()
      await navigator.serviceWorker.register('/meal-worker.js')
      const { pushManager } = await navigator.serviceWorker.ready
      const current = await pushManager.getSubscription()
      if (current) {
        const { data, error } = await supabase
          .from('meal_reminders')
          .select('endpoint,times,timezone')
          .eq('user_id', user.id)
        if (error) throw error
        const saved = data.find((item) => item.endpoint === current.endpoint)
        if (saved) {
          setSettings(saved.times)
          setEnabled(true)
          if (saved.timezone !== timezone) {
            setMessage(`Saved for ${saved.timezone}. Save again to use ${timezone}.`)
          }
        }
      }
      setDevice({ publicKey, pushManager })
    } catch {
      setMessage('Reminders are unavailable. Close this panel and reopen it to retry.')
    } finally {
      setBusy(false)
    }
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    let created
    try {
      // Request permission directly from the button gesture, including in iOS web apps.
      if ((await Notification.requestPermission()) !== 'granted') {
        setMessage(supportMessage() || 'Permission was not granted. Reminders are off.')
        return
      }
      let sub = await device.pushManager.getSubscription()
      if (!enabled && sub) {
        await sub.unsubscribe()
        sub = null
      }
      if (!sub) {
        created = await device.pushManager.subscribe({
          applicationServerKey: device.publicKey,
          userVisibleOnly: true,
        })
        sub = created
      }
      const { endpoint, keys } = sub.toJSON()
      const { error } = await supabase.from('meal_reminders').upsert({
        user_id: user.id,
        endpoint,
        keys,
        timezone,
        times: settings,
      })
      if (error) throw error
      setEnabled(true)
      setMessage('Your daily reminders are saved on this device.')
    } catch {
      if (created) await created.unsubscribe().catch(() => {})
      setMessage('Could not save reminders. Check your connection and notification permissions.')
    } finally {
      setBusy(false)
    }
  }

  async function disable() {
    setBusy(true)
    try {
      const sub = await device.pushManager.getSubscription()
      if (sub) {
        const { error } = await supabase
          .from('meal_reminders')
          .delete()
          .eq('endpoint', sub.endpoint)
        if (error) throw error
        await sub.unsubscribe()
      }
      setEnabled(false)
      setSettings(defaults)
      setMessage('Meal reminders are off on this device.')
    } catch {
      setMessage(
        'Unable to turn off reminders. Please try again or block notifications in site settings.',
      )
    } finally {
      setBusy(false)
    }
  }

  function update(key, time) {
    setSettings((previous) => {
      const next = { ...previous }
      if (time === null) delete next[key]
      else next[key] = time
      return next
    })
    setMessage('')
  }

  return (
    <details className="meal-notices" onToggle={load}>
      <summary>
        <Bell size={18} aria-hidden="true" /> Meal reminders
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <p>
        Daily on this device · {timezone.replaceAll('_', ' ')}. Choose the meals you want and allow
        notifications when prompted.
      </p>
      {device && (
        <form onSubmit={save}>
          <fieldset disabled={busy} aria-label="Daily reminder times">
            {Object.entries(defaults).map(([meal, time]) => (
              <div key={meal}>
                <label>
                  <input
                    type="checkbox"
                    checked={meal in settings}
                    onChange={(e) => update(meal, e.target.checked ? time : null)}
                  />
                  {meal}
                </label>
                <input
                  type="time"
                  aria-label={meal + ' time'}
                  required
                  disabled={!(meal in settings)}
                  value={settings[meal] ?? time}
                  onChange={(e) => update(meal, e.target.value)}
                />
              </div>
            ))}
          </fieldset>
          <button type="submit" disabled={busy || !Object.keys(settings).length}>
            {enabled ? 'Save times' : 'Enable reminders'}
          </button>
          {enabled && (
            <button type="button" disabled={busy} onClick={disable}>
              Turn off
            </button>
          )}
        </form>
      )}
      <p role="status">{busy ? 'Please wait…' : message}</p>
    </details>
  )
}
