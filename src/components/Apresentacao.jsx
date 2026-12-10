import { CPFS_DE_TESTE } from '../data/clientes.js'
import { mascararCpf } from '../lib/cpf.js'
import { Icone } from './Icone.jsx'

const CENARIOS = [
  { cpf: CPFS_DE_TESTE.comFaturas, titulo: 'Faturas vencidas', cor: 'bg-red-400' },
  { cpf: CPFS_DE_TESTE.emDia, titulo: 'Cliente em dia', cor: 'bg-emerald-400' },
  { cpf: CPFS_DE_TESTE.semFaturas, titulo: 'Tudo pago', cor: 'bg-ciano-400' },
  { cpf: CPFS_DE_TESTE.servicoIndisponivel, titulo: 'Fora do ar', cor: 'bg-amber-400' },
]

const REPOSITORIO = 'https://github.com/earvelino2/totem-autoatendimento-demo'

export function Apresentacao({ compacto = false }) {
  return (
    <header>
      <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-sm font-semibold text-marca-200 ring-1 ring-white/10">
        <span className="size-1.5 rounded-full bg-ciano-400 shadow-[0_0_8px_rgb(51_220_242)]" />
        Projeto de portfólio · dados fictícios
      </p>
      <h1 className={`mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl ${compacto ? '' : 'xl:text-6xl'}`}>
        Totem de <span className="texto-gradiente">autoatendimento</span>
      </h1>
      <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-300">
        Consulta de faturas por CPF, pagamento com Pix ou cartão e comprovante impresso, numa interface feita para toque em local público.
      </p>
    </header>
  )
}

export function CpfsDeTeste({ aoUsarCpf }) {
  return (
    <section aria-labelledby="cpfs-de-teste">
      <h2 id="cpfs-de-teste" className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
        Experimente com um CPF de teste
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5">
        {CENARIOS.map((c) => (
          <li key={c.cpf}>
            <button
              type="button"
              onClick={() => aoUsarCpf(c.cpf)}
              className="group flex w-full flex-col items-start rounded-2xl bg-white/[0.04] px-4 py-3 text-left ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-white/[0.08] hover:ring-marca-400/60 focus-visible:outline-2 focus-visible:outline-ciano-400 active:translate-y-0"
            >
              <span className="flex items-center gap-2 whitespace-nowrap text-[15px] font-semibold text-white">
                <span className={`size-2 rounded-full ${c.cor}`} />
                {c.titulo}
              </span>
              <span className="mt-1 flex w-full items-center justify-between font-mono text-sm text-slate-400 group-hover:text-marca-200">
                {mascararCpf(c.cpf)}
                <Icone nome="seta" className="size-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Tecnologias() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
      <span>React 19 · Vite · Tailwind CSS 4 · Vitest</span>
      <a
        href={REPOSITORIO}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 font-semibold text-marca-200 transition hover:text-white"
      >
        <Icone nome="codigo" className="size-4" />
        Código-fonte
      </a>
    </div>
  )
}

/** Abre e fecha o painel com a máquina de estados e o registro de ações. */
export function AlternarBastidores({ aberto, aoAlternar }) {
  return (
    <button
      type="button"
      aria-expanded={aberto}
      onClick={aoAlternar}
      className={`group inline-flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4 text-left ring-1 transition focus-visible:outline-2 focus-visible:outline-ciano-400 ${
        aberto ? 'bg-ciano-400/10 ring-ciano-400/40' : 'bg-white/[0.04] ring-white/10 hover:bg-white/[0.08] hover:ring-marca-400/60'
      }`}
    >
      <span className={`flex size-10 items-center justify-center rounded-xl ${aberto ? 'bg-ciano-400 text-marca-950' : 'gradiente-marca text-white'}`}>
        <Icone nome="camadas" className="size-5" />
      </span>
      <span>
        <span className="block text-[15px] font-semibold text-white">{aberto ? 'Ocultar bastidores' : 'Ver bastidores'}</span>
        <span className="block text-sm text-slate-400">Máquina de estados e ações ao vivo</span>
      </span>
    </button>
  )
}
