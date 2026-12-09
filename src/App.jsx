import { useCallback, useReducer, useRef } from 'react'
import { AvisoInatividade } from './components/AvisoInatividade.jsx'
import { PainelDemo } from './components/PainelDemo.jsx'
import { Quiosque } from './components/Quiosque.jsx'
import { useInatividade } from './hooks/useInatividade.js'
import { Carregando } from './screens/Carregando.jsx'
import { DetalheFatura } from './screens/DetalheFatura.jsx'
import { DigitarCpf } from './screens/DigitarCpf.jsx'
import { Erro } from './screens/Erro.jsx'
import { Inicio } from './screens/Inicio.jsx'
import { ListaFaturas } from './screens/ListaFaturas.jsx'
import { faturasApi } from './services/faturasApi.js'

const ESTADO_INICIAL = { tela: 'inicio', cpf: '', dados: null, fatura: null, erro: null }

/** O atendimento é uma máquina de estados: cada tela só sai para as telas previstas. */
function atendimento(estado, acao) {
  switch (acao.tipo) {
    case 'reiniciar':
      return ESTADO_INICIAL
    case 'digitar_cpf':
      return { ...ESTADO_INICIAL, tela: 'cpf', cpf: acao.cpf ?? estado.cpf }
    case 'consultar':
      return { ...estado, tela: 'carregando', erro: null }
    case 'consulta_ok':
      return { ...estado, tela: 'faturas', dados: acao.dados }
    case 'consulta_falhou':
      return { ...estado, tela: 'erro', erro: acao.codigo }
    case 'abrir_fatura':
      return { ...estado, tela: 'fatura', fatura: acao.fatura }
    case 'voltar_faturas':
      return { ...estado, tela: 'faturas', fatura: null }
    default:
      return estado
  }
}

export default function App() {
  const [estado, despachar] = useReducer(atendimento, ESTADO_INICIAL)
  // Descarta respostas de consultas que o cliente já abandonou.
  const consultaAtual = useRef(0)

  const reiniciar = useCallback(() => {
    consultaAtual.current += 1
    despachar({ tipo: 'reiniciar' })
  }, [])

  const consultar = useCallback(async (cpf) => {
    const id = ++consultaAtual.current
    despachar({ tipo: 'consultar' })
    try {
      const dados = await faturasApi.consultarPorCpf(cpf)
      if (id === consultaAtual.current) despachar({ tipo: 'consulta_ok', dados })
    } catch (erro) {
      if (id === consultaAtual.current) despachar({ tipo: 'consulta_falhou', codigo: erro.codigo })
    }
  }, [])

  const { segundosRestantes } = useInatividade({
    ativo: estado.tela !== 'inicio',
    limiteMs: 60_000,
    avisoMs: 15_000,
    aoExpirar: reiniciar,
  })

  return (
    <div className="mx-auto flex h-full max-w-6xl flex-col gap-8 p-4 lg:flex-row lg:items-center lg:gap-16 lg:p-10">
      <div className="min-h-[85svh] flex-1 lg:h-full lg:min-h-0">
        <Quiosque mostrarCabecalho={estado.tela !== 'inicio'} aoVoltarInicio={reiniciar}>
          <Tela estado={estado} despachar={despachar} consultar={consultar} reiniciar={reiniciar} />
          {segundosRestantes != null && <AvisoInatividade segundos={segundosRestantes} />}
        </Quiosque>
      </div>
      <div className="pb-10 lg:w-96 lg:pb-0">
        <PainelDemo
          aoUsarCpf={(cpf) => {
            consultaAtual.current += 1
            despachar({ tipo: 'digitar_cpf', cpf })
          }}
        />
      </div>
    </div>
  )
}

function Tela({ estado, despachar, consultar, reiniciar }) {
  switch (estado.tela) {
    case 'inicio':
      return <Inicio aoComecar={() => despachar({ tipo: 'digitar_cpf', cpf: '' })} />
    case 'cpf':
      return (
        <DigitarCpf
          cpf={estado.cpf}
          aoMudar={(cpf) => despachar({ tipo: 'digitar_cpf', cpf })}
          aoConsultar={() => consultar(estado.cpf)}
        />
      )
    case 'carregando':
      return <Carregando />
    case 'faturas':
      return (
        <ListaFaturas
          cpf={estado.cpf}
          dados={estado.dados}
          aoAbrir={(fatura) => despachar({ tipo: 'abrir_fatura', fatura })}
          aoSair={reiniciar}
        />
      )
    case 'fatura':
      return <DetalheFatura fatura={estado.fatura} aoVoltar={() => despachar({ tipo: 'voltar_faturas' })} />
    case 'erro':
      return (
        <Erro
          codigo={estado.erro}
          aoTentarDeNovo={() => consultar(estado.cpf)}
          aoCorrigirCpf={() => despachar({ tipo: 'digitar_cpf', cpf: '' })}
        />
      )
    default:
      return null
  }
}
