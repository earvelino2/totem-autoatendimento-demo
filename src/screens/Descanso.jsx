import { useEffect, useState } from 'react'
import { Icone } from '../components/Icone.jsx'
import { Marca } from '../components/Marca.jsx'
import { useTexto } from '../i18n/contexto.js'

const SLIDES = [
  { chave: 'descanso.1', icones: ['qr', 'cartao'], cor: 'from-marca-500 to-ciano-500', brilho: 'bg-ciano-500/40' },
  { chave: 'descanso.2', icones: ['impressora'], cor: 'from-fuchsia-500 to-marca-600', brilho: 'bg-fuchsia-500/40' },
  { chave: 'descanso.3', icones: ['busca'], cor: 'from-emerald-400 to-ciano-500', brilho: 'bg-emerald-400/35' },
]

export const INTERVALO_SLIDE_MS = 5500

/**
 * Modo de descanso: depois de um tempo parado na tela inicial, o totem
 * mostra um carrossel com as vantagens. Qualquer toque volta ao início.
 */
export function Descanso({ aoAcordar }) {
  const t = useTexto()
  const [atual, setAtual] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setAtual((n) => (n + 1) % SLIDES.length), INTERVALO_SLIDE_MS)
    return () => clearInterval(timer)
  }, [])

  const slide = SLIDES[atual]

  return (
    <button type="button" onClick={aoAcordar} aria-label={t('anuncio.descanso')} className="relative flex flex-1 flex-col items-center overflow-hidden bg-noite px-11 pb-14 pt-12 text-center text-white">
      <span key={`brilho-${atual}`} className={`animate-surgir absolute -top-32 left-1/2 size-[520px] -translate-x-1/2 rounded-full blur-[110px] ${slide.brilho}`} aria-hidden="true" />
      <span className="animate-aurora absolute -bottom-48 -left-24 size-[420px] rounded-full bg-marca-700/50 blur-[100px]" aria-hidden="true" />
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.07)_1px,transparent_0)] bg-[size:24px_24px]" aria-hidden="true" />

      <span className="relative self-start text-left">
        <Marca claro />
      </span>

      <span key={atual} className="animate-slide relative my-auto flex flex-col items-center">
        <span className="relative flex size-64 items-center justify-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full ring-1 ring-white/10" />
          <span className="absolute inset-8 rounded-full ring-1 ring-white/15" />
          <span className={`animate-flutuar relative flex size-36 items-center justify-center gap-2 rounded-[40px] bg-gradient-to-br text-white shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] ${slide.cor}`}>
            {slide.icones.map((i) => (
              <Icone key={i} nome={i} className={slide.icones.length > 1 ? 'size-12' : 'size-16'} />
            ))}
          </span>
        </span>
        <span className="mt-10 block text-[44px] font-extrabold leading-[1.05] tracking-tight">{t(`${slide.chave}.titulo`)}</span>
        <span className="mt-4 block max-w-sm text-xl leading-snug text-white/75">{t(`${slide.chave}.texto`)}</span>
      </span>

      <span className="relative flex gap-2" aria-hidden="true">
        {SLIDES.map((s, i) => (
          <span key={s.chave} className={`h-2 rounded-full transition-all duration-500 ${i === atual ? 'w-8 bg-white' : 'w-2 bg-white/30'}`} />
        ))}
      </span>
      <span className="relative mt-8 flex items-center gap-3 rounded-full bg-white/10 py-3 pl-3 pr-6 text-lg font-bold ring-1 ring-white/15 backdrop-blur">
        <span className="relative flex size-10 items-center justify-center" aria-hidden="true">
          <span className="animate-pulsar absolute inset-0 rounded-full bg-white/40" />
          <span className="relative flex size-10 items-center justify-center rounded-full bg-white text-marca-700">
            <Icone nome="toque" className="size-6" />
          </span>
        </span>
        {t('descanso.toque')}
      </span>
    </button>
  )
}
