import { Botao } from '../components/Botao.jsx'
import { TecladoNumerico } from '../components/TecladoNumerico.jsx'
import { cpfValido, mascararCpf, somenteDigitos } from '../lib/cpf.js'

export function DigitarCpf({ cpf, aoMudar, aoConsultar }) {
  const digitos = somenteDigitos(cpf)
  const completo = digitos.length === 11
  const valido = completo && cpfValido(digitos)

  return (
    <section className="surgir flex flex-1 flex-col px-8 py-8">
      <h1 className="text-3xl font-bold text-slate-900">Digite seu CPF</h1>
      <p className="mt-1 text-slate-500">Use o teclado abaixo. Somente números.</p>

      <div
        className={`mt-6 rounded-2xl bg-white px-6 py-5 text-center ring-2 transition ${
          completo && !valido ? 'ring-red-400' : valido ? 'ring-marca-500' : 'ring-slate-200'
        }`}
        aria-live="polite"
      >
        <span className={`font-mono text-4xl tracking-wider ${digitos ? 'text-slate-900' : 'text-slate-300'}`}>
          {digitos ? mascararCpf(digitos) : '000.000.000-00'}
        </span>
      </div>
      <p className={`mt-2 h-6 text-center text-sm font-medium ${completo && !valido ? 'text-red-600' : 'text-transparent'}`}>
        CPF inválido. Confira os números.
      </p>

      <div className="mt-auto">
        <TecladoNumerico
          aoDigitar={(n) => aoMudar(somenteDigitos(digitos + n))}
          aoApagar={() => aoMudar(digitos.slice(0, -1))}
          aoLimpar={() => aoMudar('')}
        />
        <Botao className="mt-5 w-full" disabled={!valido} onClick={aoConsultar}>
          Consultar faturas
        </Botao>
      </div>
    </section>
  )
}
