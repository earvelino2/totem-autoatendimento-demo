import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icone } from './Icone.jsx'
import { Marca } from './Marca.jsx'
import { PapelImpresso } from './PapelImpresso.jsx'

// Resolução lógica da tela de um totem vertical (metade de 1080x1920).
const TELA_L = 540
const TELA_A = 960
// Gabinete em volta da tela: bordas, câmera em cima, impressora embaixo.
const BORDA = 22
const TOPO = 40
const BASE = 176
const LARGURA = TELA_L + BORDA * 2
const ALTURA = TOPO + TELA_A + BASE

/**
 * Desenha o totem em tamanho fixo e escala para caber no espaço
 * disponível, como o equipamento visto de frente no navegador.
 */
export function Quiosque({ children, mostrarCabecalho, aoVoltarInicio, impressao, aoRetirarImpressao }) {
  const areaRef = useRef(null)
  const [escala, setEscala] = useState(0)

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
      <div className="relative" style={{ width: LARGURA * escala, height: ALTURA * escala }}>
        {/* Sombra no chão */}
        <div className="absolute -bottom-6 left-1/2 h-10 w-[85%] -translate-x-1/2 rounded-[100%] bg-black/70 blur-2xl" aria-hidden="true" />

        <div className="absolute left-0 top-0 origin-top-left" style={{ width: LARGURA, height: ALTURA, transform: `scale(${escala})` }}>
          <div className="absolute inset-0 rounded-[48px] bg-gradient-to-b from-[#2b2f47] via-[#1a1c2c] to-[#0d0e18] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.14),inset_0_0_0_1px_rgb(255_255_255/0.05)]" />
          <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" aria-hidden="true" />

          {/* Câmera e sensor de presença */}
          <div className="absolute left-1/2 top-[14px] flex -translate-x-1/2 items-center gap-3" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-emerald-400/80 shadow-[0_0_8px_rgb(52_211_153)]" />
            <span className="size-3 rounded-full bg-[#05060c] ring-2 ring-white/10" />
            <span className="h-1.5 w-10 rounded-full bg-[#05060c] ring-1 ring-white/10" />
          </div>

          {/* Tela */}
          <div
            className="quiosque absolute flex flex-col overflow-hidden rounded-[24px] bg-slate-50 shadow-[0_0_0_4px_#04050a]"
            style={{ left: BORDA, top: TOPO, width: TELA_L, height: TELA_A }}
          >
            {mostrarCabecalho && <Cabecalho aoVoltarInicio={aoVoltarInicio} />}
            <main className="relative flex min-h-0 flex-1 flex-col">{children}</main>
            {/* Reflexo do vidro */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent" aria-hidden="true" />
          </div>

          <Impressora top={TOPO + TELA_A} impressao={impressao} aoRetirar={aoRetirarImpressao} />
        </div>
      </div>
    </div>
  )
}

function Cabecalho({ aoVoltarInicio }) {
  return (
    <header className="relative z-10 flex h-[84px] shrink-0 items-center justify-between overflow-hidden bg-marca-950 px-6 text-white">
      <div className="absolute -right-10 -top-16 size-48 rounded-full bg-marca-600/50 blur-3xl" aria-hidden="true" />
      <div className="absolute -left-10 top-6 size-32 rounded-full bg-ciano-500/25 blur-3xl" aria-hidden="true" />
      <div className="relative">
        <Marca claro />
      </div>
      <div className="relative flex items-center gap-3">
        <Relogio />
        <button
          type="button"
          onClick={aoVoltarInicio}
          className="flex h-12 items-center gap-2 rounded-full bg-white/10 pl-4 pr-5 text-base font-semibold ring-1 ring-white/15 transition hover:bg-white/20 active:scale-95"
        >
          <Icone nome="casa" className="size-5" />
          Início
        </button>
      </div>
    </header>
  )
}

const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

function Relogio() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])
  return <span className="text-lg font-semibold tabular-nums text-white/70">{hora.format(agora)}</span>
}

function Impressora({ top, impressao, aoRetirar }) {
  const imprimindo = impressao != null
  return (
    <div className="absolute inset-x-0" style={{ top, height: BASE }}>
      {/* Grade do alto-falante */}
      <div className="absolute left-9 top-[34px] grid grid-cols-4 gap-1.5" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="size-1.5 rounded-full bg-black/60 shadow-[0_1px_0_rgb(255_255_255/0.08)]" />
        ))}
      </div>

      {/* Leitor por aproximação (decorativo) */}
      <div className="absolute right-9 top-[22px] flex size-14 items-center justify-center rounded-2xl bg-black/30 text-white/25 ring-1 ring-white/10" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17" />
        </svg>
      </div>

      {/* Saída de papel */}
      <div className="absolute left-1/2 top-[36px] h-3 w-[340px] -translate-x-1/2 rounded-full bg-[#020308] shadow-[inset_0_2px_4px_rgb(0_0_0/0.9),0_1px_0_rgb(255_255_255/0.1)]" />
      <span
        className={`absolute left-1/2 top-[56px] h-1 w-10 -translate-x-1/2 rounded-full transition-colors ${imprimindo ? 'animate-pulse bg-ciano-400 shadow-[0_0_12px_rgb(51_220_242)]' : 'bg-white/10'}`}
        aria-hidden="true"
      />
      <p className={`absolute inset-x-0 top-[72px] text-center text-[11px] font-semibold uppercase tracking-[0.35em] ${imprimindo ? 'text-white/0' : 'text-white/20'}`}>
        lumora · autoatendimento
      </p>

      <div className="absolute left-1/2 top-[42px] h-[134px] w-[312px] -translate-x-1/2 overflow-hidden" role={imprimindo ? 'status' : undefined}>
        {imprimindo && <PapelImpresso key={impressao.id} impressao={impressao} aoRetirar={aoRetirar} />}
      </div>
    </div>
  )
}
