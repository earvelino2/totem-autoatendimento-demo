const VARIANTES = {
  primario: 'gradiente-marca text-white shadow-[0_14px_30px_-12px_rgb(105_54_239/0.75)] hover:brightness-110',
  secundario: 'bg-white text-slate-700 ring-1 ring-slate-200 shadow-sm hover:bg-slate-50',
  suave: 'bg-marca-50 text-marca-700 ring-1 ring-marca-100 hover:bg-marca-100',
  sucesso: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  demo: 'border-2 border-dashed border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100',
}

const DESABILITADO = 'cursor-not-allowed bg-slate-100 text-slate-400 ring-1 ring-slate-200'

/** Botões grandes: o alvo de toque mínimo num totem é bem maior que no celular. */
export function Botao({ variante = 'primario', className = '', disabled = false, children, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex min-h-16 items-center justify-center gap-3 rounded-2xl px-6 text-lg font-bold transition ${
        disabled ? DESABILITADO : `active:scale-[0.97] ${VARIANTES[variante]}`
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

/** Etiqueta das ações que só existem na demonstração. */
export function SeloDemo() {
  return <span className="rounded-md bg-amber-400 px-2 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-950">Demo</span>
}
