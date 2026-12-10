import { useState } from 'react'
import { Botao } from '../components/Botao.jsx'
import { Icone } from '../components/Icone.jsx'
import { useTexto } from '../i18n/contexto.js'
import { descreverForma } from '../lib/cartao.js'
import { formatarDataHora, formatarMoeda } from '../lib/formato.js'

const CORES = ['#7a52fb', '#33dcf2', '#34d399', '#f472b6', '#fbbf24']
const CONFETES = Array.from({ length: 28 }, (_, i) => ({
  esquerda: 8 + ((i * 37) % 84),
  dx: `${((i * 53) % 120) - 60}px`,
  giro: `${(i % 2 ? 1 : -1) * (180 + ((i * 47) % 360))}deg`,
  atraso: `${(i % 7) * 60}ms`,
  cor: CORES[i % CORES.length],
  largura: 8 + (i % 3) * 3,
}))

export function PagamentoConfirmado({ pagamento, faturasRestantes, aoImprimir, aoVerFaturas, aoEncerrar }) {
  const t = useTexto()
  const [impresso, setImpresso] = useState(false)
  const { fatura, autenticacao, pagoEm } = pagamento

  return (
    <section className="relative flex flex-1 flex-col overflow-hidden px-8 pb-8 pt-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80" aria-hidden="true">
        {CONFETES.map((c, i) => (
          <span
            key={i}
            className="confete absolute top-24 block h-3 rounded-[2px]"
            style={{ left: `${c.esquerda}%`, width: c.largura, background: c.cor, animationDelay: c.atraso, '--dx': c.dx, '--giro': c.giro }}
          />
        ))}
      </div>

      <div className="flex flex-col items-center text-center">
        <span className="relative flex size-40 items-center justify-center">
          <span className="animate-pulsar absolute inset-5 rounded-full bg-emerald-300/60" />
          <span className="animate-estourar relative flex size-32 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-[0_24px_50px_-14px_rgb(16_185_129/0.8)]">
            <svg viewBox="0 0 24 24" className="size-16 text-white" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" strokeDasharray="1" className="animate-desenhar" />
            </svg>
          </span>
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900">{t('pago.titulo')}</h1>
        <p className="mt-2 text-xl text-slate-500">{t('pago.texto')}</p>
      </div>

      <div className="animate-surgir mt-8 rounded-[28px] bg-white p-6 shadow-[0_20px_50px_-30px_rgb(43_22_112/0.5)] ring-1 ring-slate-200/80 [animation-delay:250ms]">
        <div className="flex items-center justify-between">
          <span className="text-lg font-medium text-slate-500">{t('pago.valor')}</span>
          <span className="text-3xl font-extrabold tracking-tight tabular-nums text-slate-900">{formatarMoeda(fatura.valorCentavos)}</span>
        </div>
        <dl className="mt-4 space-y-2.5 border-t border-dashed border-slate-200 pt-4 text-base">
          <Linha rotulo={t('pago.fatura')} valor={fatura.id} />
          <Linha rotulo={t('pago.forma')} valor={descreverForma(t, pagamento)} />
          <Linha rotulo={t('pago.data')} valor={formatarDataHora(pagoEm)} />
          <Linha rotulo={t('pago.autenticacao')} valor={autenticacao} mono />
        </dl>
      </div>

      <div className="mt-auto space-y-3">
        {impresso ? (
          <Botao variante="sucesso" className="w-full" onClick={aoImprimir}>
            <Icone nome="check" className="size-6" espessura={3} />
            {t('pago.retire')}
          </Botao>
        ) : (
          <Botao
            className="w-full"
            onClick={() => {
              aoImprimir()
              setImpresso(true)
            }}
          >
            <Icone nome="impressora" className="size-6" />
            {t('pago.imprimir')}
          </Botao>
        )}
        <div className="flex gap-3">
          {faturasRestantes > 0 && (
            <Botao variante="suave" className="flex-1 px-4" onClick={aoVerFaturas}>
              {t('pago.outras', { n: faturasRestantes })}
            </Botao>
          )}
          <Botao variante="secundario" className="flex-1 px-4" onClick={aoEncerrar}>
            {t('pago.encerrar')}
          </Botao>
        </div>
      </div>
    </section>
  )
}

function Linha({ rotulo, valor, mono = false }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className={`font-semibold text-slate-900 ${mono ? 'font-mono text-[15px]' : ''}`}>{valor}</dd>
    </div>
  )
}

