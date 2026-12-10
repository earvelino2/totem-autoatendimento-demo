import { Botao } from '../components/Botao.jsx'
import { Icone } from '../components/Icone.jsx'
import { TecladoNumerico } from '../components/TecladoNumerico.jsx'
import { useTexto } from '../i18n/contexto.js'
import { cpfValido, somenteDigitos } from '../lib/cpf.js'

// Cada posição do molde 000.000.000-00: índice do dígito ou o separador.
const MOLDE = [...'000.000.000-00'].map((c, pos, todos) =>
  c === '0' ? todos.slice(0, pos).filter((x) => x === '0').length : c,
)

export function DigitarCpf({ cpf, aoMudar, aoConsultar }) {
  const digitos = somenteDigitos(cpf)
  const completo = digitos.length === 11
  const valido = completo && cpfValido(digitos)
  const invalido = completo && !valido
  const t = useTexto()

  return (
    <section className="flex flex-1 flex-col px-9 pb-8 pt-8">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-marca-500">{t('cpf.passo')}</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900">
        {t('cpf.titulo')}
      </h1>
      <p className="mt-1.5 text-lg text-slate-500">{t('cpf.instrucao')}</p>

      <div
        key={invalido ? 'invalido' : 'ok'}
        className={`mt-6 flex items-center justify-center rounded-3xl bg-white px-4 py-6 shadow-[0_18px_40px_-24px_rgb(43_22_112/0.45)] ring-2 transition-[box-shadow] ${
          invalido ? 'animate-tremer ring-red-400' : valido ? 'ring-emerald-400' : 'ring-marca-200'
        }`}
        role="status"
      >
        <span className="sr-only">{t('cpf.digitado', { digitos: digitos.split('').join(' ') || t('cpf.nenhum') })}</span>
        <MostradorCpf digitos={digitos} />
      </div>

      <div className="mt-3 flex h-7 items-center justify-center gap-2 text-base font-semibold">
        {invalido && (
          <span className="animate-surgir flex items-center gap-2 text-red-600">
            <Icone nome="alerta" className="size-5" />
            {t('cpf.invalido')}
          </span>
        )}
        {valido && (
          <span className="animate-surgir flex items-center gap-2 text-emerald-600">
            <Icone nome="check" className="size-5" espessura={3} />
            {t('cpf.valido')}
          </span>
        )}
        {!completo && (
          <span className="flex items-center gap-2 text-slate-400">
            <Icone nome="cadeado" className="size-4" />
            {t('cpf.privacidade')}
          </span>
        )}
      </div>

      <div className="mt-auto">
        <TecladoNumerico
          aoDigitar={(n) => aoMudar(somenteDigitos(digitos + n))}
          aoApagar={() => aoMudar(digitos.slice(0, -1))}
          aoLimpar={() => aoMudar('')}
          aoConfirmar={() => valido && aoConsultar()}
        />
        <Botao className="mt-7 w-full" disabled={!valido} onClick={aoConsultar}>
          {t('cpf.consultar')}
          <Icone nome="seta" className="size-6" />
        </Botao>
      </div>
    </section>
  )
}

/** Mostra o molde 000.000.000-00 e vai preenchendo cada posição. */
function MostradorCpf({ digitos }) {
  return (
    <span className="flex font-mono text-[40px] font-semibold tracking-tight" aria-hidden="true">
      {MOLDE.map((indice, pos) => {
        if (typeof indice === 'string') {
          const preenchido = digitos.length > MOLDE.slice(0, pos).filter((x) => typeof x === 'number').length - 1
          return (
            <span key={pos} className={`px-px ${preenchido ? 'text-slate-400' : 'text-slate-200'}`}>
              {indice}
            </span>
          )
        }
        const d = digitos[indice]
        const cursor = indice === digitos.length
        return (
          <span key={pos} className="relative inline-flex w-[0.62em] justify-center">
            {d ? (
              <span key={`${indice}-${d}`} className="animate-digito text-slate-900">
                {d}
              </span>
            ) : (
              <span className="text-slate-200">0</span>
            )}
            {cursor && <span className="absolute -bottom-1 left-1 right-1 h-1 animate-pulse rounded-full bg-marca-500" />}
          </span>
        )
      })}
    </span>
  )
}
