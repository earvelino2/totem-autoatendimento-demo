/**
 * O atendimento é uma máquina de estados: cada ação só vale a partir
 * das telas previstas. Ação fora de lugar (um toque duplo, uma resposta
 * que chegou tarde) é ignorada em vez de levar a um estado impossível.
 *
 * A impressão é física: o papel continua na impressora mesmo que o
 * atendimento recomece, até o cliente retirar.
 */

export const ESTADO_INICIAL = {
  tela: 'inicio',
  cpf: '',
  dados: null,
  fatura: null,
  pagamento: null,
  erro: null,
  impressao: null,
}

const ORIGENS = {
  digitar_cpf: ['inicio', 'cpf', 'erro'],
  consultar: ['cpf', 'erro'],
  consulta_ok: ['carregando'],
  consulta_falhou: ['carregando'],
  abrir_fatura: ['faturas'],
  voltar_faturas: ['fatura', 'pago'],
  pagar_pix: ['fatura'],
  voltar_fatura: ['pix'],
  pagamento_confirmado: ['pix'],
  imprimir: ['fatura', 'pago'],
}

export function podeExecutar(tela, tipo) {
  return ORIGENS[tipo]?.includes(tela) ?? false
}

export function atendimento(estado, acao) {
  switch (acao.tipo) {
    case 'reiniciar':
      return { ...ESTADO_INICIAL, impressao: estado.impressao }
    case 'retirar_impressao':
      return estado.impressao ? { ...estado, impressao: null } : estado
    default:
      break
  }

  if (!podeExecutar(estado.tela, acao.tipo)) return estado

  switch (acao.tipo) {
    case 'digitar_cpf':
      return { ...ESTADO_INICIAL, impressao: estado.impressao, tela: 'cpf', cpf: acao.cpf ?? '' }
    case 'consultar':
      return { ...estado, tela: 'carregando', erro: null }
    case 'consulta_ok':
      return { ...estado, tela: 'faturas', dados: acao.dados }
    case 'consulta_falhou':
      return { ...estado, tela: 'erro', erro: acao.codigo }
    case 'abrir_fatura':
      return { ...estado, tela: 'fatura', fatura: acao.fatura }
    case 'voltar_faturas':
      return { ...estado, tela: 'faturas', fatura: null, pagamento: null }
    case 'pagar_pix':
      return { ...estado, tela: 'pix' }
    case 'voltar_fatura':
      return { ...estado, tela: 'fatura' }
    case 'pagamento_confirmado':
      return {
        ...estado,
        tela: 'pago',
        dados: removerFatura(estado.dados, estado.fatura.id),
        pagamento: { fatura: estado.fatura, autenticacao: acao.autenticacao, pagoEm: acao.pagoEm },
      }
    case 'imprimir':
      return {
        ...estado,
        impressao: {
          id: acao.id,
          tipo: estado.tela === 'pago' ? 'comprovante' : 'boleto',
          fatura: estado.fatura,
          pagamento: estado.pagamento,
        },
      }
    default:
      return estado
  }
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
