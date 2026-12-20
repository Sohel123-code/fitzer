const destinations = ['/exercise', '/diet', '/profile', '/aicoach', '/assistant-web']

// Only accept known local destinations after authentication.
export function returnPage() {
  const path = new URLSearchParams(location.search).get('next')?.replace(/\.html$/, '')
  const next = path === '/coach' ? '/aicoach' : path
  return destinations.includes(next) ? next : '/exercise'
}

export function accountRedirect(access, user) {
  const member = access === 'member'
  const onboarding = access === 'onboarding'
  const next = member ? location.pathname : returnPage()
  const query = '?next=' + encodeURIComponent(next)
  if (!user) return member || onboarding ? '/login' + query : null

  const completed = localStorage.getItem(`fitzer_onboarding_completed_${user.id}`) === 'true'
  if (access === 'login') return completed ? next : '/onboarding' + query
  if (member && !completed) return '/onboarding' + query
  return null
}

// Bookmarked URLs from the original site still lead to the corresponding document.
export const oldLinks = new Map([
  ['#/login', '/login'],
  ['#/onboarding', '/onboarding'],
  ['#/exercise', '/exercise'],
  ['#/diet', '/diet'],
  ['#/profile', '/profile'],
  ['#/assistant', '/aicoach'],
  ['#/assistant-web', '/assistant-web'],
  ['#features', '/features'],
  ['#ai-showcase', '/demo'],
])
