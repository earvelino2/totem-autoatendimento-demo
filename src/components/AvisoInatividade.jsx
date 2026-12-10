import { Botao } from './Botao.jsx'
import { usePreferencias } from '../i18n/contexto.js'
import { Icone } from './Icone.jsx'

const RAIO = 52
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

export function AvisoInatividade({ segundos, total }) {
  const { t } = usePreferencias()
  const fracao = Math.max(0, Math.min(1, segundos / total))

  return (
    <div className="absolute inset-0 z-30 flex items-end bg-marca-950/55 p-6 backdrop-blur-sm" role="alertdialog" aria-live="assertive" aria-label={t('inatividade.rotulo')}>
      <div className="animate-tela w-full rounded-[32px] bg-white p-8 text-center shadow-2xl">
        <div className="relative mx-auto size-32">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r={RAIO} fill="none" stroke="currentColor" strokeWidth="8" className="text-marca-100" />
            <circle
              cx="60"
              cy="60"
              r={RAIO}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCUNFERENCIA}
              strokeDashoffset={CIRCUNFERENCIA * (1 - fracao)}
              className="text-marca-600 transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-5xl font-extrabold tabular-nums text-slate-900">{segundos}</span>
        </div>
        <p className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">{t('inatividade.titulo')}</p>
        <p className="mx-auto mt-2 max-w-xs text-lg text-slate-500">{t('inatividade.texto')}</p>
        {/* Qualquer toque já reinicia o contador; o botão só deixa isso claro. */}
        <Botao className="mt-7 w-full">
          <Icone nome="toque" className="size-6" />
          {t('inatividade.continuar')}
        </Botao>
      </div>
    </div>
  )
}
