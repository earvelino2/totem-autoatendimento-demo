import { useId } from 'react'

/** Símbolo da Lumora (marca fictícia): um ponto de luz irradiando sinal. */
export function SimboloMarca({ className = 'size-9' }) {
  const id = useId()
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a52fb" />
          <stop offset=".6" stopColor="#9b5cff" />
          <stop offset="1" stopColor="#33dcf2" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill={`url(#${id})`} />
      <path d="M11 24a9 9 0 0 1 18 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".55" />
      <path d="M15.5 24a4.5 4.5 0 0 1 9 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      <circle cx="20" cy="24" r="2.6" fill="#fff" />
      <path d="M9 30h22" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".35" />
    </svg>
  )
}

export function Marca({ tamanho = 'md', claro = false }) {
  const grande = tamanho === 'lg'
  return (
    <div className="flex items-center gap-2.5">
      <SimboloMarca className={grande ? 'size-14' : 'size-9'} />
      <span className={`leading-none ${claro ? 'text-white' : 'text-slate-900'}`}>
        <span className={`block font-extrabold tracking-tight ${grande ? 'text-4xl' : 'text-xl'}`}>lumora</span>
        <span
          className={`mt-1 block font-semibold uppercase tracking-[0.3em] ${grande ? 'text-xs' : 'text-[9px]'} ${claro ? 'text-ciano-300' : 'text-marca-500'}`}
        >
          fibra óptica
        </span>
      </span>
    </div>
  )
}
