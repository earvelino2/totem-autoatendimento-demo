import { useEffect, useState } from 'react'
import { Botao } from '../components/Botao.jsx'
import { Icone } from '../components/Icone.jsx'
import { QrCodeDemo } from '../components/QrCodeDemo.jsx'
import { Toast } from '../components/Toast.jsx'
import { formatarMoeda, formatarTempo } from '../lib/formato.js'
import { gerarCodigoPixDemo } from '../lib/pix.js'
import { BotaoVoltar } from './DetalheFatura.jsx'

export const VALIDADE_PIX_S = 120

const PASSOS = ['Abra o app do seu banco', 'Escolha Pix e ler QR Code', 'Aponte a câmera e confirme']

export function PagamentoPix({ fatura, aoVoltar, aoSimularPagamento }) {
  const [tentativa, setTentativa] = useState(0)
  const [restante, setRestante] = useState(VALIDADE_PIX_S)
  const [toast, setToast] = useState(null)
  const codigo = gerarCodigoPixDemo(fatura, tentativa)
  const expirado = restante <= 0

  useEffect(() => {
    const expiraEm = Date.now() + VALIDADE_PIX_S * 1000
    const timer = setInterval(() => {
      const s = Math.ceil((expiraEm - Date.now()) / 1000)
      setRestante(s)
      if (s <= 0) clearInterval(timer)
    }, 500)
    return () => clearInterval(timer)
  }, [tentativa])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setToast({ id: Date.now(), mensagem: 'Código Pix copiado' })
    } catch {
      setToast({ id: Date.now(), mensagem: 'Não deu para copiar aqui' })
    }
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col px-8 pb-8 pt-6">
      <BotaoVoltar onClick={aoVoltar}>Fatura</BotaoVoltar>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Pague com Pix</h1>
          <p className="mt-1 text-lg text-slate-500">Fatura {fatura.id}</p>
        </div>
        <p className="text-4xl font-extrabold tracking-tight tabular-nums text-marca-700">{formatarMoeda(fatura.valorCentavos)}</p>
      </div>

      <div className="my-auto rounded-[32px] bg-white p-5 shadow-[0_24px_60px_-30px_rgb(43_22_112/0.55)] ring-1 ring-slate-200/80">
        <div className="flex gap-5">
          <div className="relative shrink-0 rounded-3xl bg-gradient-to-br from-marca-50 to-white p-3 ring-1 ring-marca-100">
            <QrCodeDemo key={codigo} texto={codigo} className={`animate-estourar size-[216px] transition ${expirado ? 'opacity-15 blur-[2px]' : ''}`} />
            {expirado && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
                <p className="text-lg font-extrabold text-slate-900">Código expirado</p>
                <button
                  type="button"
                  onClick={() => {
                    setTentativa((t) => t + 1)
                    setRestante(VALIDADE_PIX_S)
                  }}
                  className="rounded-full bg-marca-600 px-5 py-3 text-base font-bold text-white shadow-lg active:scale-95"
                >
                  Gerar novo
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col py-1">
            <ol className="space-y-3.5">
              {PASSOS.map((p, i) => (
                <li key={p} className="flex items-start gap-3 text-base font-medium leading-snug text-slate-700">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-marca-100 text-sm font-extrabold text-marca-700">{i + 1}</span>
                  {p}
                </li>
              ))}
            </ol>
            <p className={`mt-auto flex items-center gap-2 rounded-xl px-3 py-2 text-base font-bold ${expirado ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-600'}`}>
              <Icone nome="relogio" className="size-5" />
              {expirado ? 'Expirou' : `Expira em ${formatarTempo(restante)}`}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-2 pl-4 ring-1 ring-slate-100">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Pix copia e cola</p>
            <p className="truncate font-mono text-sm text-slate-700">{codigo}</p>
          </div>
          <button
            type="button"
            onClick={copiar}
            disabled={expirado}
            className="flex h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-4 text-base font-bold text-marca-700 shadow-sm ring-1 ring-slate-200 transition active:scale-95 disabled:opacity-40"
          >
            <Icone nome="copiar" className="size-5" />
            Copiar
          </button>
        </div>
        <p className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">QR Code e código fictícios · não pagáveis</p>
      </div>

      <div>
        <p className="flex items-center justify-center gap-3 text-lg font-semibold text-slate-600" role="status">
          <span className="relative flex size-3">
            <span className="animate-pulsar absolute inset-0 rounded-full bg-marca-500" />
            <span className="relative size-3 rounded-full bg-marca-500" />
          </span>
          Aguardando o pagamento…
        </p>
        <Botao variante="demo" className="mt-4 w-full" disabled={expirado} onClick={aoSimularPagamento}>
          <span className="rounded-md bg-amber-400 px-2 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-950">Demo</span>
          Simular pagamento recebido
        </Botao>
      </div>

      {toast && <Toast key={toast.id} mensagem={toast.mensagem} aoSumir={() => setToast(null)} />}
    </section>
  )
}
