import { Icone } from './Icone.jsx'

/** Aviso rápido no rodapé da tela; some sozinho quando a animação termina. */
export function Toast({ mensagem, aoSumir }) {
  return (
    <div
      role="status"
      onAnimationEnd={aoSumir}
      className="animate-toast absolute top-5 left-1/2 z-20 flex items-center gap-3 whitespace-nowrap rounded-full bg-slate-900 py-3 pl-3 pr-6 text-lg font-semibold text-white shadow-2xl"
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-emerald-400 text-slate-900">
        <Icone nome="check" className="size-5" espessura={3} />
      </span>
      {mensagem}
    </div>
  )
}
