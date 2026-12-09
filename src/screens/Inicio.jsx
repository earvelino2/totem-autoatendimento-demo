import { Marca } from '../components/Quiosque.jsx'

export function Inicio({ aoComecar }) {
  return (
    <button
      type="button"
      onClick={aoComecar}
      className="flex flex-1 flex-col items-center justify-between bg-gradient-to-b from-marca-700 to-marca-900 px-10 pb-16 pt-24 text-white"
    >
      <Marca grande />

      <div className="text-center">
        <p className="text-5xl font-bold leading-tight">
          Consulte suas
          <br />
          faturas aqui
        </p>
        <p className="mt-4 text-lg text-marca-100">Rápido, sem fila e só com o seu CPF.</p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <span className="relative flex size-20 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-white/25 motion-reduce:animate-none" />
          <span className="relative flex size-20 items-center justify-center rounded-full bg-white text-marca-700">
            <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.6-2.2L4.4 15.9a1.5 1.5 0 0 1 2.3-1.9L9 16" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
        <span className="text-xl font-semibold">Toque na tela para começar</span>
      </div>
    </button>
  )
}
