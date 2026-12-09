import { Botao } from '../components/Botao.jsx'
import { ocultarCpf } from '../lib/cpf.js'
import { diasParaVencer, formatarData, formatarMoeda } from '../lib/formato.js'

export function ListaFaturas({ cpf, dados, aoAbrir, aoSair }) {
  const { primeiroNome, plano, faturas, totalEmAbertoCentavos } = dados

  return (
    <section className="surgir flex min-h-0 flex-1 flex-col">
      <div className="px-8 pt-8">
        <p className="text-slate-500">Olá,</p>
        <h1 className="text-3xl font-bold text-slate-900">{primeiroNome}</h1>
        <p className="mt-1 text-sm text-slate-500">
          CPF {ocultarCpf(cpf)} · {plano}
        </p>
      </div>

      {faturas.length === 0 ? (
        <TudoPago />
      ) : (
        <>
          <div className="mx-8 mt-6 flex items-center justify-between rounded-2xl bg-marca-700 px-6 py-5 text-white">
            <span className="text-marca-100">
              {faturas.length} {faturas.length === 1 ? 'fatura em aberto' : 'faturas em aberto'}
            </span>
            <span className="text-2xl font-bold tabular-nums">{formatarMoeda(totalEmAbertoCentavos)}</span>
          </div>

          <ul className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto px-8 pb-4">
            {faturas.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => aoAbrir(f)}
                  className="flex w-full items-center justify-between rounded-2xl bg-white px-5 py-4 text-left ring-1 ring-slate-200 transition hover:ring-marca-500 active:scale-[0.99]"
                >
                  <span>
                    <span className="block text-sm text-slate-500">Vencimento {formatarData(f.vencimento)}</span>
                    <span className="block text-xl font-bold tabular-nums text-slate-900">{formatarMoeda(f.valorCentavos)}</span>
                    <SeloSituacao vencimento={f.vencimento} />
                  </span>
                  <svg viewBox="0 0 24 24" className="size-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="border-t border-slate-200 bg-white px-8 py-5">
        <Botao variante="secundario" className="w-full" onClick={aoSair}>
          Encerrar atendimento
        </Botao>
      </div>
    </section>
  )
}

export function SeloSituacao({ vencimento }) {
  const dias = diasParaVencer(vencimento)
  if (dias < 0) {
    const atraso = -dias
    return (
      <span className="mt-1 inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
        Vencida há {atraso} {atraso === 1 ? 'dia' : 'dias'}
      </span>
    )
  }
  if (dias === 0) {
    return <span className="mt-1 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Vence hoje</span>
  }
  return (
    <span className="mt-1 inline-block rounded-full bg-marca-50 px-2.5 py-0.5 text-xs font-semibold text-marca-700">
      Vence em {dias} {dias === 1 ? 'dia' : 'dias'}
    </span>
  )
}

function TudoPago() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-marca-100 text-marca-700">
        <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="mt-6 text-2xl font-bold text-slate-900">Tudo em dia!</p>
      <p className="mt-2 text-slate-500">Você não tem faturas em aberto.</p>
    </div>
  )
}
