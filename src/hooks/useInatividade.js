import { useEffect, useRef, useState } from 'react'

const EVENTOS = ['pointerdown', 'keydown', 'wheel', 'touchstart']

/**
 * Num totem o cliente pode ir embora no meio do atendimento. Depois de
 * `limiteMs` sem toque, mostramos um aviso com contagem regressiva de
 * `avisoMs`; se ninguém tocar, `aoExpirar` volta para a tela inicial
 * e os dados do cliente somem da tela.
 */
export function useInatividade({ ativo, limiteMs, avisoMs, aoExpirar }) {
  const [restanteMs, setRestanteMs] = useState(null)
  const ultimoToque = useRef(0)
  const aoExpirarRef = useRef(aoExpirar)

  useEffect(() => {
    aoExpirarRef.current = aoExpirar
  }, [aoExpirar])

  useEffect(() => {
    if (!ativo) return undefined

    ultimoToque.current = Date.now()
    const registrarToque = () => {
      ultimoToque.current = Date.now()
    }
    EVENTOS.forEach((e) => window.addEventListener(e, registrarToque, { passive: true }))

    const timer = setInterval(() => {
      const parado = Date.now() - ultimoToque.current
      if (parado >= limiteMs + avisoMs) {
        setRestanteMs(null)
        aoExpirarRef.current()
      } else if (parado >= limiteMs) {
        setRestanteMs(limiteMs + avisoMs - parado)
      } else {
        setRestanteMs(null)
      }
    }, 250)

    return () => {
      clearInterval(timer)
      setRestanteMs(null)
      EVENTOS.forEach((e) => window.removeEventListener(e, registrarToque))
    }
  }, [ativo, limiteMs, avisoMs])

  return { segundosRestantes: !ativo || restanteMs == null ? null : Math.ceil(restanteMs / 1000) }
}
