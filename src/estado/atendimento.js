/**
 * O atendimento é uma máquina de estados: cada ação só vale a partir
 * das telas previstas. Ação fora de lugar (um toque duplo, uma resposta
 * que chegou tarde) é ignorada em vez de levar a um estado impossível.
 *
 * A impressão é física: o papel continua na impressora mesmo que o
 * atendimento recomece, até o cliente retirar.
 *
 * Idioma e modo acessível são do cliente que está no totem: sobrevivem
 * ao "Início", mas voltam ao padrão quando o totem entra em descanso
 * (quem chegar depois é outra pessoa).
 */

export const PREFERENCIAS_PADRAO = { idioma: 'pt', acessivel: false }

export const ESTADO_INICIAL = {
  tela: 'inicio',
  cpf: '',
  dados: null,
  fatura: null,
  cartao: null,
  pagamento: null,
  erro: null,
  impressao: null,
  preferencias: PREFERENCIAS_PADRAO,
}

/**
 * Tabela de transições: de quais telas cada ação parte e para qual tela
 * leva (`para: null` = continua na mesma tela). É a fonte da validação
 * e também do diagrama no painel de bastidores.
 */
export const TRANSICOES = {
  descansar: { de: ['inicio'], para: 'descanso' },
  acordar: { de: ['descanso'], para: 'inicio' },
  digitar_cpf: { de: ['inicio', 'cpf', 'erro'], para: 'cpf' },
  consultar: { de: ['cpf', 'erro'], para: 'carregando' },
  consulta_ok: { de: ['carregando'], para: 'faturas' },
  consulta_falhou: { de: ['carregando'], para: 'erro' },
  abrir_fatura: { de: ['faturas'], para: 'fatura' },
  voltar_faturas: { de: ['fatura', 'pago'], para: 'faturas' },
  pagar_pix: { de: ['fatura', 'recusado'], para: 'pix' },
  pagamento_confirmado: { de: ['pix'], para: 'pago' },
  pagar_cartao: { de: ['fatura', 'leitor'], para: 'cartao' },
  escolher_modalidade: { de: ['cartao'], para: 'leitor' },
  cartao_aproximado: { de: ['leitor'], para: 'processando' },
  cartao_inserido: { de: ['leitor'], para: 'senha' },
  senha_confirmada: { de: ['senha'], para: 'processando' },
  cartao_aprovado: { de: ['processando'], para: 'pago' },
  cartao_recusado: { de: ['processando'], para: 'recusado' },
  tentar_cartao: { de: ['recusado'], para: 'leitor' },
  voltar_fatura: { de: ['pix', 'cartao', 'leitor', 'senha', 'recusado'], para: 'fatura' },
  imprimir: { de: ['fatura', 'pago'], para: null },
}

/** Ações que valem em qualquer tela. */
export const ACOES_GLOBAIS = ['reiniciar', 'retirar_impressao', 'ajustar_preferencia']

export const TELAS = [...new Set(Object.values(TRANSICOES).flatMap((t) => [...t.de, t.para]).filter(Boolean))]

export const MODALIDADES = ['debito', 'credito']
export const IDIOMAS = ['pt', 'en', 'es']

export function podeExecutar(tela, tipo) {
  return TRANSICOES[tipo]?.de.includes(tela) ?? false
}

export function atendimento(estado, acao) {
  switch (acao.tipo) {
    case 'reiniciar':
      return { ...ESTADO_INICIAL, impressao: estado.impressao, preferencias: estado.preferencias }
    case 'retirar_impressao':
      return estado.impressao ? { ...estado, impressao: null } : estado
    case 'ajustar_preferencia':
      return ajustarPreferencia(estado, acao)
    default:
      break
  }

  if (!podeExecutar(estado.tela, acao.tipo)) return estado
  const para = TRANSICOES[acao.tipo].para

  switch (acao.tipo) {
    case 'descansar':
      return { ...ESTADO_INICIAL, impressao: estado.impressao, tela: para }
    case 'acordar':
      return { ...estado, tela: para }
    case 'digitar_cpf':
      return { ...ESTADO_INICIAL, impressao: estado.impressao, preferencias: estado.preferencias, tela: para, cpf: acao.cpf ?? '' }
    case 'consultar':
      return { ...estado, tela: para, erro: null }
    case 'consulta_ok':
      return { ...estado, tela: para, dados: acao.dados }
    case 'consulta_falhou':
      return { ...estado, tela: para, erro: acao.codigo }
    case 'abrir_fatura':
      return { ...estado, tela: para, fatura: acao.fatura }
    case 'voltar_faturas':
      return { ...estado, tela: para, fatura: null, cartao: null, pagamento: null }
    case 'pagar_pix':
    case 'voltar_fatura':
    case 'pagar_cartao':
      return { ...estado, tela: para, cartao: null, erro: null }
    case 'pagamento_confirmado':
      return pagar(estado, { forma: 'pix', autenticacao: acao.autenticacao, pagoEm: acao.pagoEm })
    case 'escolher_modalidade':
      if (!MODALIDADES.includes(acao.modalidade)) return estado
      return { ...estado, tela: para, cartao: { modalidade: acao.modalidade } }
    case 'cartao_aproximado':
    case 'cartao_inserido':
      return {
        ...estado,
        tela: para,
        cartao: { ...estado.cartao, ...acao.cartao, entrada: acao.tipo === 'cartao_aproximado' ? 'aproximacao' : 'chip' },
      }
    case 'senha_confirmada':
      return { ...estado, tela: para }
    case 'cartao_aprovado':
      return pagar(estado, { forma: 'cartao', cartao: estado.cartao, autenticacao: acao.autenticacao, pagoEm: acao.pagoEm })
    case 'cartao_recusado':
      return { ...estado, tela: para, erro: acao.codigo }
    case 'tentar_cartao':
      return { ...estado, tela: para, erro: null, cartao: { modalidade: estado.cartao.modalidade } }
    case 'imprimir':
      return {
        ...estado,
        impressao: {
          id: acao.id,
          tipo: estado.tela === 'pago' ? 'comprovante' : 'boleto',
          fatura: estado.fatura,
          pagamento: estado.pagamento,
          idioma: estado.preferencias.idioma,
        },
      }
    default:
      return estado
  }
}

function pagar(estado, pagamento) {
  return {
    ...estado,
    tela: 'pago',
    dados: removerFatura(estado.dados, estado.fatura.id),
    cartao: null,
    erro: null,
    pagamento: { fatura: estado.fatura, ...pagamento },
  }
}

const PREFERENCIAS_VALIDAS = {
  idioma: (v) => IDIOMAS.includes(v),
  acessivel: (v) => typeof v === 'boolean',
}

function ajustarPreferencia(estado, { chave, valor }) {
  if (!PREFERENCIAS_VALIDAS[chave]?.(valor) || estado.preferencias[chave] === valor) return estado
  return { ...estado, preferencias: { ...estado.preferencias, [chave]: valor } }
}

/** Tira a fatura paga da lista e recalcula o total em aberto. */
export function removerFatura(dados, id) {
  const faturas = dados.faturas.filter((f) => f.id !== id)
  return {
    ...dados,
    faturas,
    totalEmAbertoCentavos: faturas.reduce((soma, f) => soma + f.valorCentavos, 0),
  }
}
