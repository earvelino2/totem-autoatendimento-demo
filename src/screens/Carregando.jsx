import { Icone } from '../components/Icone.jsx'
import { useTexto } from '../i18n/contexto.js'

export function Carregando() {
  const t = useTexto()
  return (
    <section className="flex flex-1 flex-col items-center px-10 pt-24" role="status">
      <div className="relative flex size-44 items-center justify-center">
        <span className="animate-pulsar absolute inset-6 rounded-full bg-marca-400/40" />
        <span className="animate-pulsar absolute inset-6 rounded-full bg-ciano-400/30 [animation-delay:1s]" />
        <svg viewBox="0 0 100 100" className="animate-girar absolute inset-0 size-full" aria-hidden="true">
          <defs>
            <linearGradient id="carregando-arco" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6936ef" />
              <stop offset="1" stopColor="#33dcf2" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="44" fill="none" stroke="#e9e4ff" strokeWidth="5" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="url(#carregando-arco)" strokeWidth="5" strokeLinecap="round" strokeDasharray="90 190" />
        </svg>
        <span className="gradiente-marca relative flex size-24 items-center justify-center rounded-[28px] text-white shadow-[0_20px_40px_-12px_rgb(105_54_239/0.7)]">
          <Icone nome="fatura" className="size-11" />
        </span>
      </div>

      <h1 className="mt-10 text-3xl font-extrabold tracking-tight text-slate-900">{t('carregando.titulo')}</h1>
      <p className="mt-2 text-lg text-slate-500">{t('carregando.texto')}</p>

      <div className="mt-12 w-full space-y-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="relative h-24 overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/70" style={{ opacity: 1 - i * 0.28 }}>
            <span className="absolute left-6 top-6 h-3 w-32 rounded-full bg-slate-100" />
            <span className="absolute left-6 top-12 h-5 w-44 rounded-full bg-slate-100" />
            <span className="absolute right-6 top-8 h-8 w-20 rounded-full bg-slate-100" />
            <span className="animate-brilho absolute inset-0 bg-gradient-to-r from-transparent via-marca-50 to-transparent" />
          </div>
        ))}
      </div>
    </section>
  )
}
