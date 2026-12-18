// Format checks give immediate feedback. Supabase confirms ownership by email.
export function isValidEmail(address) {
  if (address.length > 254 || /\s/.test(address)) return false
  const [local, domain, extra] = address.split('@')
  if (extra !== undefined || !local || !domain || local.length > 64) return false
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  const labels = domain.split('.')
  return (
    labels.length >= 2 &&
    labels.every((label) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  )
}
