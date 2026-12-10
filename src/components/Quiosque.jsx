import { useLayoutEffect, useRef, useState } from 'react'
import { usePreferencias } from '../i18n/contexto.js'
import { BarraOpcoes } from './BarraOpcoes.jsx'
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
 *
 * `cabecalho`: 'completo' (marca, opções e Início), 'flutuante' (só as
 * opções, por cima da tela inicial) ou 'nenhum' (descanso).
 */
export function Quiosque({ children, cabecalho, lang, aoVoltarInicio, opcoes, anuncio, impressao, aoRetirarImpressao, leitor }) {
  const { acessivel } = usePreferencias()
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
            lang={lang}
            className={`quiosque absolute flex flex-col overflow-hidden rounded-[24px] bg-slate-50 shadow-[0_0_0_4px_#04050a] ${acessivel ? 'modo-acessivel' : ''}`}
            style={{ left: BORDA, top: TOPO, width: TELA_L, height: TELA_A }}
          >
            {cabecalho === 'completo' && <Cabecalho aoVoltarInicio={aoVoltarInicio} opcoes={opcoes} />}
            {cabecalho === 'flutuante' && (
              <div className="absolute right-6 top-[46px] z-10">
                <BarraOpcoes {...opcoes} />
              </div>
            )}
            <div className="tela-quiosque relative flex min-h-0 flex-1 flex-col">{children}</div>
            <p className="sr-only" role="status" aria-live="polite">
              {anuncio}
            </p>
            {/* Reflexo do vidro */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent" aria-hidden="true" />
          </div>

          <Base top={TOPO + TELA_A} impressao={impressao} aoRetirar={aoRetirarImpressao} leitor={leitor} />
        </div>
      </div>
    </div>
  )
}

function Cabecalho({ aoVoltarInicio, opcoes }) {
  const { t } = usePreferencias()
  return (
    <header className="relative z-10 flex h-[84px] shrink-0 items-center justify-between gap-3 overflow-hidden bg-marca-950 px-5 text-white">
      <div className="absolute -right-10 -top-16 size-48 rounded-full bg-marca-600/50 blur-3xl" aria-hidden="true" />
      <div className="absolute -left-10 top-6 size-32 rounded-full bg-ciano-500/25 blur-3xl" aria-hidden="true" />
      <div className="relative">
        <Marca claro />
      </div>
      <div className="relative flex items-center gap-2.5">
        <BarraOpcoes {...opcoes} />
        <button
          type="button"
          onClick={aoVoltarInicio}
          className="flex h-11 items-center gap-2 rounded-full bg-white/10 pl-3.5 pr-4 text-base font-semibold ring-1 ring-white/15 transition hover:bg-white/20 active:scale-95"
        >
          <Icone nome="casa" className="size-5" />
          {t('geral.inicio')}
        </button>
      </div>
    </header>
  )
}

/** Parte de baixo do gabinete: alto-falante, leitor de cartão e impressora. */
function Base({ top, impressao, aoRetirar, leitor }) {
  const imprimindo = impressao != null
  return (
    <div className="absolute inset-x-0" style={{ top, height: BASE }}>
      {/* Grade do alto-falante */}
      <div className="absolute left-9 top-[34px] grid grid-cols-4 gap-1.5" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="size-1.5 rounded-full bg-black/60 shadow-[0_1px_0_rgb(255_255_255/0.08)]" />
        ))}
      </div>

      <LeitorCartao {...leitor} />

      {/* Saída de papel */}
      <div className="absolute left-1/2 top-[36px] h-3 w-[340px] -translate-x-1/2 rounded-full bg-[#020308] shadow-[inset_0_2px_4px_rgb(0_0_0/0.9),0_1px_0_rgb(255_255_255/0.1)]" />
      <span
        className={`absolute left-1/2 top-[56px] h-1 w-10 -translate-x-1/2 rounded-full transition-colors ${imprimindo ? 'animate-pulse bg-ciano-400 shadow-[0_0_12px_rgb(51_220_242)]' : 'bg-white/10'}`}
        aria-hidden="true"
      />
      <p className={`absolute inset-x-0 top-[72px] text-center text-[11px] font-semibold uppercase tracking-[0.35em] ${imprimindo ? 'text-white/0' : 'text-white/20'}`} aria-hidden="true">
        lumora · autoatendimento
      </p>

      <div className="absolute left-1/2 top-[42px] h-[134px] w-[312px] -translate-x-1/2 overflow-hidden" role={imprimindo ? 'status' : undefined}>
        {imprimindo && <PapelImpresso key={impressao.id} impressao={impressao} aoRetirar={aoRetirar} />}
      </div>
    </div>
  )
}

const LUZ = {
  inativo: 'bg-white/10',
  aguardando: 'bg-ciano-400 shadow-[0_0_10px_rgb(51_220_242)] animate-pulse',
  lendo: 'bg-amber-400 shadow-[0_0_10px_rgb(251_191_36)] animate-piscar',
  ok: 'bg-emerald-400 shadow-[0_0_12px_rgb(52_211_153)]',
  erro: 'bg-red-500 shadow-[0_0_12px_rgb(239_68_68)]',
}

/**
 * Leitor por aproximação com fenda de chip. Apagado fora do pagamento
 * com cartão; acende e vira botão quando está esperando o cartão.
 */
function LeitorCartao({ estado = 'inativo', chip = false, aproximou = null, aoTocar }) {
  const { t } = usePreferencias()
  const esperando = estado === 'aguardando'
  const aceso = estado !== 'inativo'

  const painel = (
    <>
      {esperando && (
        <>
          <span className="animate-onda absolute inset-0 rounded-2xl ring-2 ring-ciano-400" aria-hidden="true" />
          <span className="animate-onda absolute inset-0 rounded-2xl ring-2 ring-ciano-400 [animation-delay:0.8s]" aria-hidden="true" />
        </>
      )}
      <svg viewBox="0 0 24 24" className="relative size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17" />
      </svg>
    </>
  )
  const estiloPainel = `absolute right-9 top-[18px] flex size-14 items-center justify-center rounded-2xl ring-1 transition duration-500 ${
    esperando
      ? 'bg-ciano-400/15 text-ciano-300 ring-ciano-400/70 shadow-[0_0_30px_-4px_rgb(51_220_242/0.8)]'
      : aceso
        ? 'bg-black/30 text-white/60 ring-white/20'
        : 'bg-black/30 text-white/25 ring-white/10'
  }`

  return (
    <>
      {esperando ? (
        <button type="button" onClick={aoTocar} aria-label={t('hardware.leitor')} title={t('hardware.leitor')} className={`${estiloPainel} cursor-pointer hover:bg-ciano-400/25`}>
          {painel}
        </button>
      ) : (
        <div className={estiloPainel} aria-hidden="true">
          {painel}
        </div>
      )}

      {/* Luz de estado e fenda do chip */}
      <span className={`absolute right-[58px] top-[84px] size-1.5 rounded-full transition-colors ${LUZ[estado]}`} aria-hidden="true" />
      <span className="absolute right-9 top-[96px] h-[5px] w-14 rounded-full bg-[#020308] shadow-[inset_0_1px_2px_rgb(0_0_0/0.9),0_1px_0_rgb(255_255_255/0.1)]" aria-hidden="true" />
      {chip && (
        <span className="animate-inserir absolute right-[40px] top-[99px] block h-10 w-12 overflow-hidden rounded-b-md bg-gradient-to-b from-marca-700 to-marca-500 ring-1 ring-white/20" aria-hidden="true">
          <span className="absolute inset-x-0 bottom-2 mx-auto block h-1 w-6 rounded-full bg-white/30" />
        </span>
      )}

      {/* O cartão chegando perto do leitor (`aproximou` = final do cartão) */}
      {aproximou && <CartaoFlutuante final={aproximou} />}
    </>
  )
}

function CartaoFlutuante({ final }) {
  return (
    <span className="animate-aproximar pointer-events-none absolute right-2 top-[-6px] z-10 block h-[68px] w-[108px] rounded-xl bg-gradient-to-br from-marca-500 via-marca-700 to-marca-950 p-2.5 shadow-[0_20px_30px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/25" aria-hidden="true">
      <span className="block h-3 w-4 rounded-sm bg-gradient-to-br from-amber-200 to-amber-400" />
      <span className="mt-3 block font-mono text-[8px] tracking-widest text-white/80">•••• {final}</span>
      <span className="absolute right-2.5 top-2 text-[8px] font-extrabold uppercase tracking-widest text-white/70">demo</span>
    </span>
  )
}
