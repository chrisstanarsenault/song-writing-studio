import { useState, useEffect } from 'react'

export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches)
    media.addEventListener('change', listener)

    return () => media.removeEventListener('change', listener)
  }, [query])

  return matches
}

export const useIsMobile = (): boolean => useMediaQuery('(max-width: 768px)')
export const useIsTablet = (): boolean => useMediaQuery('(max-width: 1024px)')
export const useIsDesktop = (): boolean => useMediaQuery('(min-width: 1025px)')
