const VARIANTES = {
  primario: 'bg-marca-600 text-white shadow-lg shadow-marca-900/20 hover:bg-marca-700 disabled:bg-slate-300 disabled:shadow-none',
  secundario: 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
  fantasma: 'text-slate-500 hover:text-slate-800',
}

/** Botões grandes: o alvo de toque mínimo num totem é bem maior que no celular. */
export function Botao({ variante = 'primario', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-6 text-lg font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed ${VARIANTES[variante]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
