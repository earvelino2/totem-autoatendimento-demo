import { useState } from 'react'
import { Botao } from '../components/Botao.jsx'
import { formatarData, formatarLinhaDigitavel, formatarMoeda } from '../lib/formato.js'
import { SeloSituacao } from './ListaFaturas.jsx'

export function DetalheFatura({ fatura, aoVoltar }) {
  const [impresso, setImpresso] = useState(false)

  return (
    <section className="surgir flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-8 pt-8">
        <button type="button" onClick={aoVoltar} className="text-sm font-medium text-marca-700 hover:underline">
          ← Voltar para as faturas
        </button>

        <div className="mt-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <p className="text-sm text-slate-500">{fatura.referencia}</p>
          <p className="mt-1 text-4xl font-bold tabular-nums text-slate-900">{formatarMoeda(fatura.valorCentavos)}</p>
          <SeloSituacao vencimento={fatura.vencimento} />

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 text-sm">
            <div>
              <dt className="text-slate-500">Vencimento</dt>
              <dd className="font-semibold text-slate-900">{formatarData(fatura.vencimento)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Número</dt>
              <dd className="font-semibold text-slate-900">{fatura.id}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Linha digitável</p>
            <p className="mt-1 font-mono text-[13px] leading-relaxed text-slate-800">
              {formatarLinhaDigitavel(fatura.linhaDigitavel)}
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">Boleto fictício, apenas para demonstração.</p>
      </div>

      <div className="space-y-3 border-t border-slate-200 bg-white px-8 py-5">
        {impresso ? (
          <p className="surgir rounded-2xl bg-marca-50 px-4 py-4 text-center font-medium text-marca-700" role="status">
            Impressão simulada. Retire sua 2ª via abaixo da tela.
          </p>
        ) : (
          <Botao className="w-full" onClick={() => setImpresso(true)}>
            Imprimir 2ª via
          </Botao>
        )}
        <Botao variante="secundario" className="w-full" onClick={aoVoltar}>
          Voltar
        </Botao>
      </div>
    </section>
  )
}
