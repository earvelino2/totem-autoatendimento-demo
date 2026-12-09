import { useLayoutEffect, useRef, useState } from 'react'

// Resolução lógica de um totem vertical (metade de 1080x1920).
const LARGURA = 540
const ALTURA = 960

/**
 * Desenha a tela em tamanho fixo e escala para caber no espaço
 * disponível, como um monitor de totem visto no navegador.
 */
export function Quiosque({ children, aoVoltarInicio, mostrarCabecalho }) {
  const areaRef = useRef(null)
  const [escala, setEscala] = useState(1)

  useLayoutEffect(() => {
    const area = areaRef.current
    const medir = () => {
      const { width, height } = area.getBoundingClientRect()
      setEscala(Math.min(width / LARGURA, height / ALTURA))
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(area)
    return () => observador.disconnect()
  }, [])

  return (
    <div ref={areaRef} className="flex h-full w-full items-center justify-center">
      <div style={{ width: LARGURA * escala, height: ALTURA * escala }}>
        <div
          className="quiosque relative flex origin-top-left flex-col overflow-hidden rounded-[28px] bg-slate-50 ring-8 ring-slate-800"
          style={{ width: LARGURA, height: ALTURA, transform: `scale(${escala})` }}
        >
          {mostrarCabecalho && (
            <header className="flex items-center justify-between bg-marca-700 px-6 py-4 text-white">
              <Marca />
              <button
                type="button"
                onClick={aoVoltarInicio}
                className="rounded-full bg-white/15 px-4 py-2 text-sm font-medium transition hover:bg-white/25"
              >
                Início
              </button>
            </header>
          )}
          <main className="relative flex min-h-0 flex-1 flex-col">{children}</main>
        </div>
      </div>
    </div>
  )
}

export function Marca({ grande = false }) {
  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className={grande ? 'size-12' : 'size-7'} aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="currentColor" opacity=".18" />
        <path d="M8 18a11 11 0 0 1 16 0M11.5 21.5a6 6 0 0 1 9 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="16" cy="24.5" r="1.8" fill="currentColor" />
      </svg>
      <span className={`font-bold tracking-tight ${grande ? 'text-3xl' : 'text-lg'}`}>
        Fibra<span className="font-light">Demo</span>
      </span>
    </div>
  )
}
