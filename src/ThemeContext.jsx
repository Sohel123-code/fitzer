import { useLayoutEffect, useState } from 'react'

export function useTheme() {
  const [light, setLight] = useState(() => localStorage.getItem('fitzer-theme') === 'light')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
  }, [light])

  function toggleTheme() {
    localStorage.setItem('fitzer-theme', light ? 'dark' : 'light')
    setLight(!light)
  }

  return { light, toggleTheme }
}
