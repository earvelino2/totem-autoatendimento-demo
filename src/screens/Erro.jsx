import { Botao } from '../components/Botao.jsx'
import { Icone } from '../components/Icone.jsx'

const MENSAGENS = {
  NAO_ENCONTRADO: {
    icone: 'busca',
    titulo: 'CPF não encontrado',
    texto: 'Não achamos um cadastro com este CPF. Confira os números ou procure nosso atendimento.',
    podeRepetir: false,
  },
  INDISPONIVEL: {
    icone: 'nuvem',
    titulo: 'Sistema indisponível',
    texto: 'Não conseguimos consultar suas faturas agora. Tente de novo em instantes.',
    podeRepetir: true,
  },
}

const PADRAO = {
  icone: 'alerta',
  titulo: 'Algo deu errado',
  texto: 'Não foi possível concluir a consulta.',
  podeRepetir: true,
}

export function Erro({ codigo, aoTentarDeNovo, aoCorrigirCpf }) {
  const { icone, titulo, texto, podeRepetir } = MENSAGENS[codigo] ?? PADRAO

  return (
    <section className="flex flex-1 flex-col px-9 pb-8 pt-20 text-center" role="alert">
      <div className="flex flex-col items-center">
        <span className="relative flex size-44 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-amber-100/70" />
          <span className="absolute inset-5 rounded-full bg-amber-100" />
          <span className="animate-estourar relative flex size-24 items-center justify-center rounded-[30px] bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_20px_40px_-12px_rgb(245_158_11/0.7)]">
            <Icone nome={icone} className="size-12" />
          </span>
        </span>
        <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-slate-900">{titulo}</h1>
        <p className="mx-auto mt-3 max-w-sm text-xl leading-snug text-slate-500">{texto}</p>
      </div>

      <div className="mt-auto space-y-3">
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
