import { activityKey, readWorkoutDays } from './workoutActivity'

const pendingKey = (id) => `fitzer.pendingFitness.${id}`
const fields = [
  'age',
  'heightCm',
  'weightKg',
  'gender',
  'bodyFatPercentage',
  'sleepHours',
  'activityLevel',
  'fitnessGoal',
  'geneticCondition',
  'bmi',
  'bmiCategory',
  'dietaryPreference',
  'focusAreas',
  'experienceLevel',
]

function fitnessFields(data) {
  return Object.fromEntries(
    fields.filter((key) => data?.[key] != null).map((key) => [key, data[key]]),
  )
}

function readFields(key) {
  try {
    return fitnessFields(JSON.parse(localStorage.getItem(key)))
  } catch {
    return {}
  }
}

// Keep edits across page navigation and offline sessions until the server confirms them.
export function queueFitnessChanges(id, changes) {
  const key = pendingKey(id)
  const pending = { ...readFields(key), ...fitnessFields(changes) }
  localStorage.setItem(key, JSON.stringify(pending))
  window.dispatchEvent(new CustomEvent('fitzer:training', { detail: id }))
}

export async function syncTraining(id, signal) {
  const { supabase } = await import('./supabaseClient')
  const key = `fitzer.bmi.${id}`
  const completedKey = `fitzer_onboarding_completed_${id}`
  const pending = localStorage.getItem(pendingKey(id))
  const { data, error } = await supabase
    .rpc('sync_training', {
      account_id: id,
      seed: readFields(key),
      changes: readFields(pendingKey(id)),
      completed: localStorage.getItem(completedKey) === 'true',
      recorded_days: [...readWorkoutDays(id)],
    })
    .abortSignal(signal)

  if (signal.aborted) return
  if (error) throw error
  if (data.completed) localStorage.setItem(completedKey, 'true')
  if (pending === localStorage.getItem(pendingKey(id))) {
    localStorage.removeItem(pendingKey(id))
    if (Object.keys(data.profile).length) {
      localStorage.setItem(key, JSON.stringify(fitnessFields(data.profile)))
    }
  }
  const days = new Set([...data.days, ...readWorkoutDays(id)])
  localStorage.setItem(activityKey(id), JSON.stringify([...days]))
}
