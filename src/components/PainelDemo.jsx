import { CPFS_DE_TESTE } from '../data/clientes.js'
import { mascararCpf } from '../lib/cpf.js'

const CENARIOS = [
  { cpf: CPFS_DE_TESTE.comFaturas, titulo: 'Faturas vencidas e a vencer', detalhe: 'Três faturas, duas em atraso' },
  { cpf: CPFS_DE_TESTE.emDia, titulo: 'Cliente em dia', detalhe: 'Uma fatura ainda no prazo' },
  { cpf: CPFS_DE_TESTE.semFaturas, titulo: 'Sem faturas em aberto', detalhe: 'Tela de tudo pago' },
  { cpf: CPFS_DE_TESTE.servicoIndisponivel, titulo: 'Sistema fora do ar', detalhe: 'Erro com opção de tentar de novo' },
]

export function PainelDemo({ aoUsarCpf }) {
  return (
    <aside className="flex flex-col gap-8 text-slate-300">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-marca-500">Projeto de portfólio</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Totem de Autoatendimento</h1>
        <p className="mt-3 leading-relaxed">
          Simulação da tela de um totem onde o cliente de um provedor de internet consulta as faturas em aberto
          pelo CPF. Todos os dados são fictícios.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">CPFs para testar</h2>
        <ul className="mt-3 space-y-2">
          {CENARIOS.map((c) => (
            <li key={c.cpf}>
              <button
                type="button"
                onClick={() => aoUsarCpf(c.cpf)}
                className="group flex w-full items-center justify-between gap-4 rounded-xl bg-slate-800/70 px-4 py-3 text-left ring-1 ring-slate-700 transition hover:bg-slate-800 hover:ring-marca-600"
              >
                <span>
                  <span className="block font-medium text-white">{c.titulo}</span>
                  <span className="block text-sm text-slate-400">{c.detalhe}</span>
                </span>
                <span className="shrink-0 font-mono text-sm text-marca-500 group-hover:text-marca-100">
                  {mascararCpf(c.cpf)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-slate-500">Clique para preencher, ou digite no teclado do totem.</p>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">O que observar</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">
          <li>Validação dos dígitos verificadores antes de consultar</li>
          <li>Nome e CPF parcialmente ocultos, porque a tela fica em local público</li>
          <li>Encerramento automático após 60 segundos sem toque</li>
          <li>Estados de carregamento, vazio e erro tratados</li>
        </ul>
      </div>
    </aside>
  )
}
