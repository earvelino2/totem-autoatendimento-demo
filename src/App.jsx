import { useCallback, useEffect, useReducer, useRef } from 'react'
import { Apresentacao, CpfsDeTeste, Tecnologias } from './components/Apresentacao.jsx'
import { AvisoInatividade } from './components/AvisoInatividade.jsx'
import { Quiosque } from './components/Quiosque.jsx'
import { ESTADO_INICIAL, atendimento } from './estado/atendimento.js'
import { useInatividade } from './hooks/useInatividade.js'
import { gerarAutenticacao } from './lib/pix.js'
import { Carregando } from './screens/Carregando.jsx'
import { DetalheFatura } from './screens/DetalheFatura.jsx'
import { DigitarCpf } from './screens/DigitarCpf.jsx'
import { Erro } from './screens/Erro.jsx'
import { Inicio } from './screens/Inicio.jsx'
import { ListaFaturas } from './screens/ListaFaturas.jsx'
import { PagamentoConfirmado } from './screens/PagamentoConfirmado.jsx'
import { PagamentoPix, VALIDADE_PIX_S } from './screens/PagamentoPix.jsx'
import { faturasApi } from './services/faturasApi.js'

const INATIVIDADE_MS = 60_000
const AVISO_MS = 15_000
// No Pix o cliente está com o celular na mão: espera mais que a validade do QR Code.
const INATIVIDADE_PIX_MS = (VALIDADE_PIX_S + 30) * 1000
const PAPEL_NA_IMPRESSORA_MS = 9_000

const prefereMenosMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export default function App() {
  const [estado, despachar] = useReducer(atendimento, ESTADO_INICIAL)
  // Descarta respostas de consultas que o cliente já abandonou.
  const consultaAtual = useRef(0)
  // Interrompe a digitação automática dos CPFs de teste.
  const digitacaoAtual = useRef(0)
  const quiosqueRef = useRef(null)

  const reiniciar = useCallback(() => {
    consultaAtual.current += 1
    digitacaoAtual.current += 1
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

  /** CPF de teste: digita no totem como se fosse o cliente e já consulta. */
  const usarCpfDeTeste = useCallback(
    (cpf) => {
      reiniciar()
      const id = digitacaoAtual.current
      const quiosque = quiosqueRef.current?.getBoundingClientRect()
      if (quiosque && (quiosque.top < 0 || quiosque.bottom > window.innerHeight)) {
        quiosqueRef.current.scrollIntoView({ behavior: prefereMenosMovimento() ? 'auto' : 'smooth', block: 'center' })
      }
      if (prefereMenosMovimento()) {
        despachar({ tipo: 'digitar_cpf', cpf })
        consultar(cpf)
        return
      }
      const passo = (n) => {
        if (id !== digitacaoAtual.current) return
        despachar({ tipo: 'digitar_cpf', cpf: cpf.slice(0, n) })
        if (n < cpf.length) setTimeout(() => passo(n + 1), 70)
        else setTimeout(() => id === digitacaoAtual.current && consultar(cpf), 450)
      }
      passo(0)
    },
    [reiniciar, consultar],
  )

  const { segundosRestantes } = useInatividade({
    ativo: estado.tela !== 'inicio',
    limiteMs: estado.tela === 'pix' ? INATIVIDADE_PIX_MS : INATIVIDADE_MS,
    avisoMs: AVISO_MS,
    aoExpirar: reiniciar,
  })

  // O papel não fica para sempre na saída da impressora.
  const impressaoId = estado.impressao?.id
  useEffect(() => {
    if (impressaoId == null) return undefined
    const timer = setTimeout(() => despachar({ tipo: 'retirar_impressao' }), PAPEL_NA_IMPRESSORA_MS)
    return () => clearTimeout(timer)
  }, [impressaoId])

  return (
    <div className="fundo-pagina min-h-svh">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 lg:h-svh lg:min-h-[720px] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16 lg:py-8 xl:gap-24">
        <div className="flex flex-col gap-8 lg:gap-10">
          <Apresentacao />
          <CpfsDeTeste aoUsarCpf={usarCpfDeTeste} />
          <div className="hidden lg:block">
            <Tecnologias />
          </div>
        </div>

        <div ref={quiosqueRef} className="mx-auto aspect-[584/1176] w-full max-w-[460px] pb-6 lg:aspect-auto lg:h-full lg:w-[min(30rem,45vw)] lg:max-w-none">
          <Quiosque
            mostrarCabecalho={estado.tela !== 'inicio'}
            aoVoltarInicio={reiniciar}
            impressao={estado.impressao}
            aoRetirarImpressao={() => despachar({ tipo: 'retirar_impressao' })}
          >
            <div key={estado.tela} className="animate-tela flex min-h-0 flex-1 flex-col">
              <Tela
                estado={estado}
                despachar={despachar}
                consultar={consultar}
                reiniciar={reiniciar}
                pararDigitacao={() => {
                  digitacaoAtual.current += 1
                }}
              />
            </div>
            {segundosRestantes != null && <AvisoInatividade segundos={segundosRestantes} total={AVISO_MS / 1000} />}
          </Quiosque>
        </div>

        <div className="lg:hidden">
          <Tecnologias />
        </div>
      </div>
    </div>
  )
}

function Tela({ estado, despachar, consultar, reiniciar, pararDigitacao }) {
  switch (estado.tela) {
    case 'inicio':
      return <Inicio aoComecar={() => despachar({ tipo: 'digitar_cpf', cpf: '' })} />
    case 'cpf':
      return (
        <DigitarCpf
          cpf={estado.cpf}
          aoMudar={(cpf) => {
            pararDigitacao()
            despachar({ tipo: 'digitar_cpf', cpf })
          }}
          aoConsultar={() => {
            pararDigitacao()
            consultar(estado.cpf)
          }}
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
      return (
        <DetalheFatura
          fatura={estado.fatura}
          aoVoltar={() => despachar({ tipo: 'voltar_faturas' })}
          aoPagarPix={() => despachar({ tipo: 'pagar_pix' })}
          aoImprimir={() => despachar({ tipo: 'imprimir', id: Date.now() })}
        />
      )
    case 'pix':
      return (
        <PagamentoPix
          fatura={estado.fatura}
          aoVoltar={() => despachar({ tipo: 'voltar_fatura' })}
          aoSimularPagamento={() => {
            const pagoEm = new Date().toISOString()
            despachar({ tipo: 'pagamento_confirmado', pagoEm, autenticacao: gerarAutenticacao(estado.fatura, pagoEm) })
          }}
        />
      )
    case 'pago':
      return (
        <PagamentoConfirmado
          pagamento={estado.pagamento}
          faturasRestantes={estado.dados.faturas.length}
          aoImprimir={() => despachar({ tipo: 'imprimir', id: Date.now() })}
          aoVerFaturas={() => despachar({ tipo: 'voltar_faturas' })}
          aoEncerrar={reiniciar}
        />
      )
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
