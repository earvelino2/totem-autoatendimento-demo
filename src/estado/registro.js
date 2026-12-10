import { ocultarCpf, somenteDigitos } from '../lib/cpf.js'
import { formatarMoeda } from '../lib/formato.js'

/**
 * Envolve o reducer do atendimento e anota cada ação despachada, para o
 * painel de bastidores. A anotação nunca guarda dado sensível: o CPF sai
 * mascarado, a senha do cartão nem chega aqui (só o fato de ter sido
 * digitada) e do cartão fica apenas o final fictício.
 */

export const LIMITE_REGISTRO = 60

export function comRegistro(reducer, limite = LIMITE_REGISTRO) {
  return function registrar(estado, acao) {
    const anterior = estado.atendimento
    const proximo = reducer(anterior, acao)
    const entrada = {
      seq: estado.seq + 1,
      em: acao.em ?? null,
      tipo: acao.tipo,
      de: anterior.tela,
      para: proximo.tela,
      aceita: proximo !== anterior,
      resumo: resumirAcao(acao),
    }
    return { atendimento: proximo, seq: entrada.seq, registro: [entrada, ...estado.registro].slice(0, limite) }
  }
}

export function estadoComRegistro(atendimentoInicial) {
  return { atendimento: atendimentoInicial, seq: 0, registro: [] }
}

/** Resumo legível de uma ação, sem dados pessoais. */
export function resumirAcao(acao) {
  switch (acao.tipo) {
    case 'digitar_cpf': {
      const d = somenteDigitos(acao.cpf)
      if (d.length === 11) return `cpf ${ocultarCpf(d)}`
      return d.length ? `${d.length} ${d.length === 1 ? 'dígito' : 'dígitos'}` : 'cpf vazio'
    }
    case 'consulta_ok':
      return `${acao.dados.faturas.length} ${acao.dados.faturas.length === 1 ? 'fatura' : 'faturas'}`
    case 'consulta_falhou':
    case 'cartao_recusado':
      return acao.codigo ?? ''
    case 'abrir_fatura':
      return `${acao.fatura.id} · ${formatarMoeda(acao.fatura.valorCentavos)}`
    case 'escolher_modalidade':
      return acao.modalidade
    case 'cartao_aproximado':
    case 'cartao_inserido':
      return acao.cartao ? `•••• ${acao.cartao.final}` : ''
    case 'senha_confirmada':
      return 'senha não registrada'
    case 'pagamento_confirmado':
    case 'cartao_aprovado':
      return `aut. ${String(acao.autenticacao ?? '').slice(0, 4)}…`
    case 'imprimir':
      return 'papel na impressora'
    case 'ajustar_preferencia':
      return `${acao.chave} = ${acao.valor}`
    default:
      return ''
  }
}
