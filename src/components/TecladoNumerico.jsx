import { Icone } from './Icone.jsx'

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'limpar', '0', 'apagar']

/** Teclado na tela: totens não têm teclado físico. */
export function TecladoNumerico({ aoDigitar, aoApagar, aoLimpar }) {
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-[18px]">
      {TECLAS.map((tecla) => {
        if (tecla === 'limpar') {
          return (
            <Tecla key={tecla} onClick={aoLimpar} rotulo="Limpar tudo" className="bg-slate-100 text-base font-bold uppercase tracking-wider text-slate-500">
              Limpar
            </Tecla>
          )
        }
        if (tecla === 'apagar') {
          return (
            <Tecla key={tecla} onClick={aoApagar} rotulo="Apagar último dígito" className="bg-slate-100 text-slate-500">
              <Icone nome="apagar" className="size-8" />
            </Tecla>
          )
        }
        return (
          <Tecla key={tecla} onClick={() => aoDigitar(tecla)} className="bg-white text-[34px] font-semibold text-slate-800 active:bg-marca-50 active:text-marca-700">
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
      className={`tecla flex h-[80px] items-center justify-center rounded-2xl ring-1 ring-slate-200/80 ${className}`}
    >
      {children}
    </button>
  )
}
