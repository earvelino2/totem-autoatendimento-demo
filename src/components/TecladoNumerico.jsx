const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'limpar', '0', 'apagar']

/** Teclado na tela: totens não têm teclado físico. */
export function TecladoNumerico({ aoDigitar, aoApagar, aoLimpar }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {TECLAS.map((tecla) => {
        if (tecla === 'limpar') {
          return (
            <Tecla key={tecla} onClick={aoLimpar} className="text-base text-slate-500" rotulo="Limpar tudo">
              Limpar
            </Tecla>
          )
        }
        if (tecla === 'apagar') {
          return (
            <Tecla key={tecla} onClick={aoApagar} className="text-slate-500" rotulo="Apagar último dígito">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z" strokeLinejoin="round" />
                <path d="m11 9 6 6m0-6-6 6" strokeLinecap="round" />
              </svg>
            </Tecla>
          )
        }
        return (
          <Tecla key={tecla} onClick={() => aoDigitar(tecla)} className="text-3xl text-slate-800">
            {tecla}
          </Tecla>
        )
      })}
    </div>
  )
}

function Tecla({ onClick, className, rotulo, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={rotulo}
      className={`flex h-16 items-center justify-center rounded-2xl bg-white font-semibold ring-1 ring-slate-200 transition hover:bg-slate-50 active:scale-95 active:bg-marca-50 ${className}`}
    >
      {children}
    </button>
  )
}
