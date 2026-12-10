import { useState } from 'react'
import { Icone } from '../components/Icone.jsx'
import { SeloSituacao } from '../components/SeloSituacao.jsx'
import { Toast } from '../components/Toast.jsx'
import { formatarData, formatarLinhaDigitavel, formatarMoeda } from '../lib/formato.js'

export function DetalheFatura({ fatura, aoVoltar, aoPagarPix, aoImprimir }) {
  const [impresso, setImpresso] = useState(false)
  const [toast, setToast] = useState(null)

  function imprimir() {
    aoImprimir()
    setImpresso(true)
    setToast((t) => (t ?? 0) + 1)
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-8 pt-6">
        <BotaoVoltar onClick={aoVoltar}>Faturas</BotaoVoltar>

        <div className="mt-4 rounded-[28px] bg-white p-7 shadow-[0_20px_50px_-30px_rgb(43_22_112/0.5)] ring-1 ring-slate-200/80">
          <p className="text-base font-medium text-slate-500">{fatura.referencia}</p>
          <p className="mt-1 text-[52px] font-extrabold leading-none tracking-tight tabular-nums text-slate-900">{formatarMoeda(fatura.valorCentavos)}</p>
          <SeloSituacao vencimento={fatura.vencimento} className="mt-4" />

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-dashed border-slate-200 pt-5">
            <div>
              <dt className="text-sm text-slate-500">Vencimento</dt>
              <dd className="text-lg font-bold text-slate-900">{formatarData(fatura.vencimento)}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Número</dt>
              <dd className="text-lg font-bold text-slate-900">{fatura.id}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Linha digitável (fictícia)</p>
            <p className="mt-1 font-mono text-[13px] leading-relaxed text-slate-700">{formatarLinhaDigitavel(fatura.linhaDigitavel)}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 px-8 pb-8 pt-4">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-slate-400">Como você quer pagar?</p>
        <Opcao
          icone="qr"
          titulo="Pagar com Pix"
          detalhe="QR Code na tela, baixa na hora"
          destaque
          onClick={aoPagarPix}
        />
        <Opcao
          icone={impresso ? 'check' : 'impressora'}
          titulo={impresso ? 'Boleto impresso' : 'Imprimir boleto'}
          detalhe={impresso ? 'Retire o papel abaixo da tela' : '2ª via para pagar no banco ou lotérica'}
          concluido={impresso}
          onClick={imprimir}
        />
      </div>

      {toast && <Toast key={toast} mensagem="Imprimindo seu boleto…" aoSumir={() => setToast(null)} />}
    </section>
  )
}

export function BotaoVoltar({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 flex h-12 items-center gap-2 rounded-full pl-2 pr-4 text-lg font-semibold text-marca-700 transition hover:bg-marca-50 active:scale-95"
    >
      <Icone nome="voltar" className="size-6" />
      {children}
    </button>
  )
}

function Opcao({ icone, titulo, detalhe, destaque = false, concluido = false, onClick }) {
  const estilo = destaque
    ? 'gradiente-marca text-white shadow-[0_18px_40px_-16px_rgb(105_54_239/0.85)]'
    : concluido
      ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
      : 'bg-white text-slate-900 ring-1 ring-slate-200 shadow-sm'
  const estiloIcone = destaque ? 'bg-white/20 text-white' : concluido ? 'bg-emerald-500 text-white' : 'bg-marca-50 text-marca-600'

  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-4 rounded-3xl p-4 pr-6 text-left transition active:scale-[0.98] ${estilo}`}>
      <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${estiloIcone}`}>
        <Icone nome={icone} className="size-7" />
      </span>
      <span className="flex-1">
        <span className="block text-xl font-extrabold tracking-tight">{titulo}</span>
        <span className={`block text-base ${destaque ? 'text-white/75' : concluido ? 'text-emerald-700' : 'text-slate-500'}`}>{detalhe}</span>
      </span>
      {!concluido && <Icone nome="direita" className={`size-6 ${destaque ? 'text-white' : 'text-slate-400'}`} />}
    </button>
  )
}
