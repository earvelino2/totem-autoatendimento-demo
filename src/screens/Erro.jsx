import { Botao } from '../components/Botao.jsx'

const MENSAGENS = {
  NAO_ENCONTRADO: {
    titulo: 'CPF não encontrado',
    texto: 'Não achamos um cadastro com este CPF. Confira os números ou procure nosso atendimento.',
    podeRepetir: false,
  },
  INDISPONIVEL: {
    titulo: 'Sistema indisponível',
    texto: 'Não conseguimos consultar suas faturas agora. Tente de novo em instantes.',
    podeRepetir: true,
  },
}

const PADRAO = {
  titulo: 'Algo deu errado',
  texto: 'Não foi possível concluir a consulta.',
  podeRepetir: true,
}

export function Erro({ codigo, aoTentarDeNovo, aoCorrigirCpf }) {
  const { titulo, texto, podeRepetir } = MENSAGENS[codigo] ?? PADRAO

  return (
    <section className="surgir flex flex-1 flex-col items-center justify-center px-10 text-center" role="alert">
      <span className="flex size-20 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 8v5m0 3.5v.01M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="mt-6 text-2xl font-bold text-slate-900">{titulo}</p>
      <p className="mt-2 text-slate-500">{texto}</p>

      <div className="mt-10 w-full space-y-3">
        {podeRepetir && (
          <Botao className="w-full" onClick={aoTentarDeNovo}>
            Tentar de novo
          </Botao>
        )}
        <Botao variante={podeRepetir ? 'secundario' : 'primario'} className="w-full" onClick={aoCorrigirCpf}>
          Digitar outro CPF
        </Botao>
      </div>
    </section>
  )
}
