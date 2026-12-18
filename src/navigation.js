const destinations = [
  '/exercise.html',
  '/diet.html',
  '/profile.html',
  '/coach.html',
  '/assistant-web.html',
]

// Only accept known local destinations after authentication.
export function returnPage() {
  const next = new URLSearchParams(location.search).get('next')
  return destinations.includes(next) ? next : '/exercise.html'
}

export function accountRedirect(access, user) {
  const member = access === 'member'
  const onboarding = access === 'onboarding'
  const next = member ? location.pathname : returnPage()
  const query = '?next=' + encodeURIComponent(next)
  if (!user) return member || onboarding ? '/login.html' + query : null

  const completed = localStorage.getItem(`fitzer_onboarding_completed_${user.id}`) === 'true'
  if (access === 'login') return completed ? next : '/onboarding.html' + query
  if (member && !completed) return '/onboarding.html' + query
  return null
}

// Bookmarked URLs from the original site still lead to the corresponding document.
export const oldLinks = new Map([
  ['#/login', '/login.html'],
  ['#/onboarding', '/onboarding.html'],
  ['#/exercise', '/exercise.html'],
  ['#/diet', '/diet.html'],
  ['#/profile', '/profile.html'],
  ['#/assistant', '/coach.html'],
  ['#/assistant-web', '/assistant-web.html'],
  ['#features', '/features.html'],
  ['#ai-showcase', '/demo.html'],
])
