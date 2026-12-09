import { Botao } from './Botao.jsx'

export function AvisoInatividade({ segundos }) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/60 p-8 backdrop-blur-sm" role="alertdialog" aria-live="assertive">
      <div className="surgir w-full rounded-3xl bg-white p-8 text-center shadow-2xl">
        <p className="text-2xl font-bold text-slate-900">Ainda está aí?</p>
        <p className="mt-2 text-slate-600">
          Para proteger seus dados, o atendimento será encerrado em
        </p>
        <p className="my-4 text-6xl font-bold tabular-nums text-marca-600">{segundos}</p>
        {/* Qualquer toque já reinicia o contador; o botão só deixa isso claro. */}
        <Botao className="w-full">Continuar atendimento</Botao>
      </div>
    </div>
  )
}
