import { useState } from 'react'
import { Icone } from '../components/Icone.jsx'
import { SeloSituacao } from '../components/SeloSituacao.jsx'
import { Toast } from '../components/Toast.jsx'
import { useTexto } from '../i18n/contexto.js'
import { formatarData, formatarLinhaDigitavel, formatarMoeda } from '../lib/formato.js'

export function DetalheFatura({ fatura, aoVoltar, aoPagarPix, aoPagarCartao, aoImprimir }) {
  const t = useTexto()
  const [impresso, setImpresso] = useState(false)
  const [toast, setToast] = useState(null)

  function imprimir() {
    aoImprimir()
    setImpresso(true)
    setToast((n) => (n ?? 0) + 1)
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-8 pt-6">
        <BotaoVoltar onClick={aoVoltar}>{t('geral.faturas')}</BotaoVoltar>

        <div className="mt-4 rounded-[28px] bg-white p-7 shadow-[0_20px_50px_-30px_rgb(43_22_112/0.5)] ring-1 ring-slate-200/80">
          <p className="text-base font-medium text-slate-500">{fatura.referencia}</p>
          <h1 className="mt-1 text-[52px] font-extrabold leading-none tracking-tight tabular-nums text-slate-900">{formatarMoeda(fatura.valorCentavos)}</h1>
          <SeloSituacao vencimento={fatura.vencimento} className="mt-4" />

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-dashed border-slate-200 pt-5">
            <div>
              <dt className="text-sm text-slate-500">{t('fatura.vencimento')}</dt>
              <dd className="text-lg font-bold text-slate-900">{formatarData(fatura.vencimento)}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">{t('fatura.numero')}</dt>
              <dd className="text-lg font-bold text-slate-900">{fatura.id}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{t('fatura.linha')}</p>
            <p className="mt-1 font-mono text-[13px] leading-relaxed text-slate-700">{formatarLinhaDigitavel(fatura.linhaDigitavel)}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 px-8 pb-8 pt-4">
        <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-slate-500">{t('fatura.comoPagar')}</h2>
        <div className="grid grid-cols-2 gap-3">
          <Bloco icone="qr" titulo={t('fatura.pix')} detalhe={t('fatura.pix.detalhe')} onClick={aoPagarPix} />
          <Bloco icone="cartao" titulo={t('fatura.cartao')} detalhe={t('fatura.cartao.detalhe')} onClick={aoPagarCartao} />
        </div>
        <Opcao
          icone={impresso ? 'check' : 'impressora'}
          titulo={impresso ? t('fatura.boletoImpresso') : t('fatura.boleto')}
          detalhe={impresso ? t('fatura.boletoImpresso.detalhe') : t('fatura.boleto.detalhe')}
          concluido={impresso}
          onClick={imprimir}
        />
      </div>

      {toast && <Toast key={toast} mensagem={t('fatura.imprimindo')} aoSumir={() => setToast(null)} />}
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

/** Forma de pagamento em destaque: bloco grande, metade da largura. */
function Bloco({ icone, titulo, detalhe, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="gradiente-marca relative flex flex-col items-start overflow-hidden rounded-3xl p-5 text-left text-white shadow-[0_18px_40px_-16px_rgb(105_54_239/0.85)] transition active:scale-[0.97]"
    >
      <span className="absolute -right-6 -top-6 size-24 rounded-full bg-white/10" aria-hidden="true" />
      <span className="flex size-12 items-center justify-center rounded-2xl bg-white/20">
        <Icone nome={icone} className="size-7" />
      </span>
      <span className="mt-4 flex w-full items-center justify-between">
        <span className="text-2xl font-extrabold tracking-tight">{titulo}</span>
        <Icone nome="direita" className="size-6" />
      </span>
      <span className="text-base text-white/80">{detalhe}</span>
    </button>
  )
}

function Opcao({ icone, titulo, detalhe, concluido = false, onClick }) {
  const estilo = concluido ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200' : 'bg-white text-slate-900 ring-1 ring-slate-200 shadow-sm'
  const estiloIcone = concluido ? 'bg-emerald-500 text-white' : 'bg-marca-50 text-marca-600'

  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-4 rounded-3xl p-4 pr-6 text-left transition active:scale-[0.98] ${estilo}`}>
      <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${estiloIcone}`}>
        <Icone nome={icone} className="size-7" />
      </span>
      <span className="flex-1">
        <span className="block text-xl font-extrabold tracking-tight">{titulo}</span>
        <span className={`block text-base ${concluido ? 'text-emerald-700' : 'text-slate-500'}`}>{detalhe}</span>
      </span>
      {!concluido && <Icone nome="direita" className="size-6 text-slate-400" />}
    </button>
  )
}
