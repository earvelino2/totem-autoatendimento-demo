import { useSyncExternalStore } from 'react'

/** Acompanha uma media query, como `(min-width: 1280px)`. */
export function useMidia(consulta) {
  return useSyncExternalStore(
    (avisar) => {
      const lista = window.matchMedia(consulta)
      lista.addEventListener('change', avisar)
      return () => lista.removeEventListener('change', avisar)
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  )
}
