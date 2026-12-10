import { Suspense, lazy, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { AlternarBastidores, Apresentacao, CpfsDeTeste, Tecnologias } from './components/Apresentacao.jsx'
import { AvisoInatividade } from './components/AvisoInatividade.jsx'
import { Quiosque } from './components/Quiosque.jsx'
import { ESTADO_INICIAL, atendimento } from './estado/atendimento.js'
import { comRegistro, estadoComRegistro } from './estado/registro.js'
import { useInatividade } from './hooks/useInatividade.js'
import { useMidia } from './hooks/useMidia.js'
import { PreferenciasContexto } from './i18n/contexto.js'
import { LANG } from './i18n/textos.js'
import { criarTradutor } from './i18n/traduzir.js'
import { cartaoDeDemonstracao } from './lib/cartao.js'
import { gerarAutenticacao } from './lib/pix.js'
import { criarSom } from './lib/som.js'
import { Carregando } from './screens/Carregando.jsx'
import { Descanso } from './screens/Descanso.jsx'
import { DetalheFatura } from './screens/DetalheFatura.jsx'
import { DigitarCpf } from './screens/DigitarCpf.jsx'
import { Erro } from './screens/Erro.jsx'
import { Inicio } from './screens/Inicio.jsx'
import { ListaFaturas } from './screens/ListaFaturas.jsx'
import { AguardarCartao, DigitarSenha, EscolherModalidade, PagamentoRecusado, ProcessandoCartao } from './screens/PagamentoCartao.jsx'
import { PagamentoConfirmado } from './screens/PagamentoConfirmado.jsx'
import { PagamentoPix, VALIDADE_PIX_S } from './screens/PagamentoPix.jsx'
import { cartaoApi } from './services/cartaoApi.js'
import { faturasApi } from './services/faturasApi.js'

// O painel só é baixado quando alguém pede para ver.
const Bastidores = lazy(() => import('./components/Bastidores.jsx'))

const INATIVIDADE_MS = 60_000
const AVISO_MS = 15_000
// No Pix o cliente está com o celular na mão: espera mais que a validade do QR Code.
const INATIVIDADE_PIX_MS = (VALIDADE_PIX_S + 30) * 1000
// Parado na tela inicial por este tempo, o totem entra em descanso.
const DESCANSO_MS = 30_000
const PAPEL_NA_IMPRESSORA_MS = 9_000
// Durante a autorização do cartão o atendimento não expira.
const SEM_INATIVIDADE = ['inicio', 'descanso', 'processando']

const prefereMenosMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const reducer = comRegistro(atendimento)

export default function App() {
  const [{ atendimento: estado, registro }, despacharBruto] = useReducer(reducer, ESTADO_INICIAL, estadoComRegistro)
  // Toda ação leva a hora em que foi despachada, para o registro de bastidores.
  const despachar = useCallback((acao) => despacharBruto({ ...acao, em: Date.now() }), [])
  // Descarta respostas de consultas que o cliente já abandonou.
  const consultaAtual = useRef(0)
  // Interrompe a digitação automática dos CPFs de teste.
  const digitacaoAtual = useRef(0)
  const quiosqueRef = useRef(null)
  const painelRef = useRef(null)

  const [bastidores, setBastidores] = useState(() => window.location.hash === '#bastidores')
  const largo = useMidia('(min-width: 1280px)')
  const [recusarProximo, setRecusarProximo] = useState(false)
  const recusarRef = useRef(recusarProximo)
  useEffect(() => {
    recusarRef.current = recusarProximo
  }, [recusarProximo])

  // Som: desligado até o cliente ligar.
  const [somLigado, setSomLigado] = useState(false)
  const somRef = useRef({ ligado: false, tocar: null })
  useEffect(() => {
    somRef.current.ligado = somLigado
  }, [somLigado])
  const tocarSom = useCallback((nome) => {
    if (!somRef.current.ligado) return
    somRef.current.tocar ??= criarSom()
    somRef.current.tocar(nome)
  }, [])

  const { idioma, acessivel } = estado.preferencias
  const t = useMemo(() => criarTradutor(idioma), [idioma])
  const preferencias = useMemo(() => ({ t, acessivel, tocarSom }), [t, acessivel, tocarSom])

  const reiniciar = useCallback(() => {
    consultaAtual.current += 1
    digitacaoAtual.current += 1
    despachar({ tipo: 'reiniciar' })
  }, [despachar])

  const consultar = useCallback(
    async (cpf) => {
      const id = ++consultaAtual.current
      despachar({ tipo: 'consultar' })
      try {
        const dados = await faturasApi.consultarPorCpf(cpf)
        if (id === consultaAtual.current) despachar({ tipo: 'consulta_ok', dados })
      } catch (erro) {
        if (id === consultaAtual.current) despachar({ tipo: 'consulta_falhou', codigo: erro.codigo })
      }
    },
    [despachar],
  )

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
    [reiniciar, consultar, despachar],
  )

  const { segundosRestantes } = useInatividade({
    ativo: !SEM_INATIVIDADE.includes(estado.tela),
    limiteMs: estado.tela === 'pix' ? INATIVIDADE_PIX_MS : INATIVIDADE_MS,
    avisoMs: AVISO_MS,
    aoExpirar: reiniciar,
  })

  useInatividade({
    ativo: estado.tela === 'inicio',
    limiteMs: DESCANSO_MS,
    avisoMs: 0,
    aoExpirar: () => despachar({ tipo: 'descansar' }),
  })

  // O papel não fica para sempre na saída da impressora.
  const impressaoId = estado.impressao?.id
  useEffect(() => {
    if (impressaoId == null) return undefined
    tocarSom('imprimir')
    const timer = setTimeout(() => despachar({ tipo: 'retirar_impressao' }), PAPEL_NA_IMPRESSORA_MS)
    return () => clearTimeout(timer)
  }, [impressaoId, despachar, tocarSom])

  // Autorização do cartão: começa ao entrar em "processando"; se o
  // cliente sair antes, a resposta é descartada.
  const { tela, fatura } = estado
  useEffect(() => {
    if (tela !== 'processando') return undefined
    let valendo = true
    const recusar = recusarRef.current
    cartaoApi.autorizar({ fatura, recusar }).then(
      (r) => valendo && despachar({ tipo: 'cartao_aprovado', ...r }),
      (erro) => {
        if (!valendo) return
        despachar({ tipo: 'cartao_recusado', codigo: erro.codigo })
        // A recusa simulada vale só para uma tentativa.
        setRecusarProximo(false)
      },
    )
    return () => {
      valendo = false
    }
  }, [tela, fatura, despachar])

  // Sons de cada momento do atendimento.
  useEffect(() => {
    const som = { pago: 'sucesso', recusado: 'erro', erro: 'erro', senha: 'cartao', processando: 'cartao' }[tela]
    if (som) tocarSom(som)
  }, [tela, tocarSom])

  // A cada troca de tela, o foco vai para o título (leitores de tela
  // anunciam onde o cliente está). Só quando o foco já estava no totem,
  // para não roubar o foco de quem está usando o resto da página.
  const primeiraTela = useRef(true)
  useEffect(() => {
    if (primeiraTela.current) {
      primeiraTela.current = false
      return
    }
    const tela = quiosqueRef.current?.querySelector('.tela-quiosque')
    const ativo = document.activeElement
    if (!tela || (ativo && ativo !== document.body && !quiosqueRef.current.contains(ativo))) return
    const alvo = tela.querySelector('h1') ?? tela.querySelector('button') ?? tela
    if (alvo.tagName !== 'BUTTON') alvo.tabIndex = -1
    alvo.focus({ preventScroll: true })
  }, [tela])

  // Na tela inicial, digitar um número no teclado do computador já começa.
  useEffect(() => {
    if (tela !== 'inicio') return undefined
    const aoTeclar = (e) => {
      if (!/^\d$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.closest?.('input, textarea, select')) return
      despachar({ tipo: 'digitar_cpf', cpf: e.key })
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [tela, despachar])

  const ajustar = (chave, valor) => despachar({ tipo: 'ajustar_preferencia', chave, valor })
  const opcoes = {
    idioma,
    aoMudarIdioma: (valor) => ajustar('idioma', valor),
    acessivel,
    aoAlternarAcessivel: () => ajustar('acessivel', !acessivel),
    somLigado,
    aoAlternarSom: () => {
      somRef.current.ligado = !somLigado
      setSomLigado(!somLigado)
      if (!somLigado) tocarSom('tecla')
    },
  }

  const aproximar = useCallback(() => {
    if (tela !== 'leitor') return
    despachar({ tipo: 'cartao_aproximado', cartao: cartaoDeDemonstracao(`${fatura.id}:${Date.now()}`) })
  }, [tela, fatura, despachar])

  const { cartao, pagamento } = estado
  const leitor = {
    estado:
      tela === 'leitor'
        ? 'aguardando'
        : tela === 'senha' || tela === 'processando'
          ? 'lendo'
          : tela === 'recusado'
            ? 'erro'
            : tela === 'pago' && pagamento?.forma === 'cartao'
              ? 'ok'
              : 'inativo',
    chip: (tela === 'senha' || tela === 'processando') && cartao?.entrada === 'chip',
    aproximou: tela === 'processando' && cartao?.entrada === 'aproximacao' ? cartao.final : null,
    aoTocar: aproximar,
  }

  const alternarBastidores = () => {
    const abrir = !bastidores
    setBastidores(abrir)
    if (abrir && !largo) {
      // Abaixo do totem: rola até o painel quando ele aparecer.
      setTimeout(() => painelRef.current?.scrollIntoView({ behavior: prefereMenosMovimento() ? 'auto' : 'smooth', block: 'start' }), 120)
    }
  }

  const painel = bastidores && (
    <Suspense fallback={null}>
      <Bastidores tela={tela} registro={registro} aoFechar={() => setBastidores(false)} layout={largo ? 'coluna' : 'faixa'} />
    </Suspense>
  )
  const lateral = largo && bastidores

  return (
    <PreferenciasContexto.Provider value={preferencias}>
      <div className="fundo-pagina min-h-svh">
        <div
          className={`mx-auto grid gap-10 px-5 py-10 sm:px-8 lg:h-svh lg:min-h-[720px] lg:items-center lg:gap-16 lg:py-8 ${
            lateral ? 'max-w-[92rem] lg:grid-cols-[minmax(0,1fr)_auto_minmax(20rem,23rem)] lg:grid-rows-[minmax(0,1fr)] xl:gap-12' : 'max-w-6xl lg:grid-cols-[minmax(0,1fr)_auto] xl:gap-24'
          }`}
        >
          <div className="flex flex-col gap-8 lg:gap-10">
            <Apresentacao compacto={lateral} />
            <CpfsDeTeste aoUsarCpf={usarCpfDeTeste} />
            <footer className="hidden flex-col items-start gap-8 lg:flex">
              <AlternarBastidores aberto={bastidores} aoAlternar={alternarBastidores} />
              <Tecnologias />
            </footer>
          </div>

          <main ref={quiosqueRef} aria-label="Totem de autoatendimento (simulação)" className="mx-auto aspect-[584/1176] w-full max-w-[460px] pb-6 lg:aspect-auto lg:h-full lg:w-[min(30rem,45vw)] lg:max-w-none">
            <Quiosque
              cabecalho={tela === 'descanso' ? 'nenhum' : tela === 'inicio' ? 'flutuante' : 'completo'}
              lang={LANG[idioma]}
              aoVoltarInicio={reiniciar}
              opcoes={opcoes}
              anuncio={t(`anuncio.${tela}`)}
              impressao={estado.impressao}
              aoRetirarImpressao={() => despachar({ tipo: 'retirar_impressao' })}
              leitor={leitor}
            >
              <div key={tela} className="animate-tela flex min-h-0 flex-1 flex-col">
                <Tela
                  estado={estado}
                  despachar={despachar}
                  consultar={consultar}
                  reiniciar={reiniciar}
                  aproximar={aproximar}
                  recusarProximo={recusarProximo}
                  alternarRecusa={() => setRecusarProximo((r) => !r)}
                  pararDigitacao={() => {
                    digitacaoAtual.current += 1
                  }}
                />
              </div>
              {segundosRestantes != null && <AvisoInatividade segundos={segundosRestantes} total={AVISO_MS / 1000} />}
            </Quiosque>
          </main>

          {lateral && <div className="hidden h-full min-h-0 py-2 lg:block">{painel}</div>}

          <footer className="flex flex-col items-start gap-6 lg:hidden">
            <AlternarBastidores aberto={bastidores} aoAlternar={alternarBastidores} />
            <Tecnologias />
          </footer>
        </div>

        {bastidores && !largo && (
          <div ref={painelRef} className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-12 sm:px-8">
            {painel}
          </div>
        )}
      </div>
    </PreferenciasContexto.Provider>
  )
}

function Tela({ estado, despachar, consultar, reiniciar, aproximar, recusarProximo, alternarRecusa, pararDigitacao }) {
  const { fatura, cartao } = estado
  const voltarFatura = () => despachar({ tipo: 'voltar_fatura' })

  switch (estado.tela) {
    case 'descanso':
      return <Descanso aoAcordar={() => despachar({ tipo: 'acordar' })} />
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
      return <ListaFaturas cpf={estado.cpf} dados={estado.dados} aoAbrir={(f) => despachar({ tipo: 'abrir_fatura', fatura: f })} aoSair={reiniciar} />
    case 'fatura':
      return (
        <DetalheFatura
          fatura={fatura}
          aoVoltar={() => despachar({ tipo: 'voltar_faturas' })}
          aoPagarPix={() => despachar({ tipo: 'pagar_pix' })}
          aoPagarCartao={() => despachar({ tipo: 'pagar_cartao' })}
          aoImprimir={() => despachar({ tipo: 'imprimir', id: Date.now() })}
        />
      )
    case 'pix':
      return (
        <PagamentoPix
          fatura={fatura}
          aoVoltar={voltarFatura}
          aoSimularPagamento={() => {
            const pagoEm = new Date().toISOString()
            despachar({ tipo: 'pagamento_confirmado', pagoEm, autenticacao: gerarAutenticacao(fatura, pagoEm) })
          }}
        />
      )
    case 'cartao':
      return <EscolherModalidade fatura={fatura} aoVoltar={voltarFatura} aoEscolher={(modalidade) => despachar({ tipo: 'escolher_modalidade', modalidade })} />
    case 'leitor':
      return (
        <AguardarCartao
          fatura={fatura}
          modalidade={cartao.modalidade}
          recusar={recusarProximo}
          aoAproximar={aproximar}
          aoInserir={() => despachar({ tipo: 'cartao_inserido', cartao: cartaoDeDemonstracao(`${fatura.id}:${Date.now()}`) })}
          aoAlternarRecusa={alternarRecusa}
          aoTrocar={() => despachar({ tipo: 'pagar_cartao' })}
          aoCancelar={voltarFatura}
        />
      )
    case 'senha':
      return <DigitarSenha fatura={fatura} cartao={cartao} aoConfirmar={() => despachar({ tipo: 'senha_confirmada' })} aoCancelar={voltarFatura} />
    case 'processando':
      return <ProcessandoCartao fatura={fatura} cartao={cartao} />
    case 'recusado':
      return <PagamentoRecusado aoTentarDeNovo={() => despachar({ tipo: 'tentar_cartao' })} aoPagarPix={() => despachar({ tipo: 'pagar_pix' })} aoVoltar={voltarFatura} />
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
      return <Erro codigo={estado.erro} aoTentarDeNovo={() => consultar(estado.cpf)} aoCorrigirCpf={() => despachar({ tipo: 'digitar_cpf', cpf: '' })} />
    default:
      return null
  }
}
