import { Botao } from '../components/Botao.jsx'
import { Icone } from '../components/Icone.jsx'
import { SeloSituacao } from '../components/SeloSituacao.jsx'
import { useTexto } from '../i18n/contexto.js'
import { ocultarCpf } from '../lib/cpf.js'
import { contarVencidas, formatarData, formatarMoeda, situacaoFatura } from '../lib/formato.js'

const ICONE_TOM = {
  vencida: 'bg-red-50 text-red-500',
  hoje: 'bg-amber-50 text-amber-500',
  a_vencer: 'bg-marca-50 text-marca-500',
}

export function ListaFaturas({ cpf, dados, aoAbrir, aoSair }) {
  const { primeiroNome, plano, faturas, totalEmAbertoCentavos } = dados
  const vencidas = contarVencidas(faturas)
  const t = useTexto()

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-4 px-8 pt-8">
        <span aria-hidden="true" className="gradiente-marca flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold text-white shadow-[0_10px_24px_-10px_rgb(105_54_239/0.8)]">
          {primeiroNome[0]}
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t('faturas.ola', { nome: primeiroNome })}</h1>
          <p className="mt-0.5 text-base text-slate-500">
            CPF {ocultarCpf(cpf)} · {plano}
          </p>
        </div>
      </div>

      {faturas.length === 0 ? (
        <TudoPago />
      ) : (
        <>
          <div className="relative mx-8 mt-7 overflow-hidden rounded-[28px] bg-marca-950 px-7 py-6 text-white shadow-[0_24px_50px_-24px_rgb(43_22_112/0.9)]">
            <span className="absolute -right-12 -top-16 size-52 rounded-full bg-marca-500/60 blur-2xl" aria-hidden="true" />
            <span className="absolute -bottom-20 right-24 size-40 rounded-full bg-ciano-500/40 blur-2xl" aria-hidden="true" />
            <p className="relative text-base font-semibold text-white/70">{t('faturas.total')}</p>
            <p className="relative mt-1 text-[44px] font-extrabold leading-none tracking-tight tabular-nums">{formatarMoeda(totalEmAbertoCentavos)}</p>
            <div className="relative mt-4 flex gap-2 text-sm font-semibold">
              <span className="rounded-full bg-white/15 px-3 py-1">
                {t.plural('faturas.qtd', faturas.length)}
              </span>
              {vencidas > 0 && (
                <span className="rounded-full bg-red-400/25 px-3 py-1 text-red-100">
                  {t.plural('faturas.vencidas', vencidas)}
                </span>
              )}
            </div>
          </div>

          <p className="mt-6 px-8 text-sm font-bold uppercase tracking-[0.18em] text-slate-400">{t('faturas.toque')}</p>
          <ul className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto px-8 pb-6">
            {faturas.map((f, i) => (
              <li key={f.id} className="animate-surgir" style={{ animationDelay: `${120 + i * 70}ms` }}>
                <button
                  type="button"
                  onClick={() => aoAbrir(f)}
                  className="flex w-full items-center gap-4 rounded-3xl bg-white p-4 pr-5 text-left shadow-[0_10px_30px_-20px_rgb(43_22_112/0.5)] ring-1 ring-slate-200/80 transition hover:ring-marca-300 active:scale-[0.98]"
                >
                  <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${ICONE_TOM[situacaoFatura(f.vencimento).tipo]}`}>
                    <Icone nome="fatura" className="size-7" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base text-slate-500">{t('faturas.vencimento', { data: formatarData(f.vencimento) })}</span>
                    <span className="block text-2xl font-extrabold tabular-nums tracking-tight text-slate-900">{formatarMoeda(f.valorCentavos)}</span>
                    <SeloSituacao vencimento={f.vencimento} className="mt-1" />
                  </span>
                  <span className="flex size-11 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                    <Icone nome="direita" className="size-6" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="border-t border-slate-200/80 bg-white/80 px-8 py-5 backdrop-blur">
        <Botao variante="secundario" className="w-full" onClick={aoSair}>
          <Icone nome="sair" className="size-6" />
          {t('faturas.encerrar')}
        </Botao>
      </div>
    </section>
  )
}

function TudoPago() {
  const t = useTexto()
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
      <span className="relative flex size-36 items-center justify-center">
        <span className="animate-pulsar absolute inset-4 rounded-full bg-emerald-300/50" />
        <span className="animate-estourar relative flex size-28 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-[0_20px_40px_-12px_rgb(16_185_129/0.7)]">
          <Icone nome="check" className="size-14" espessura={2.5} />
        </span>
      </span>
      <p className="mt-8 text-4xl font-extrabold tracking-tight text-slate-900">{t('faturas.emDia.titulo')}</p>
      <p className="mt-2 text-xl text-slate-500">{t('faturas.emDia.texto')}</p>
    </div>
  )
}
