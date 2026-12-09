import { CPFS_DE_TESTE, montarBase } from '../data/clientes.js'
import { cpfValido, somenteDigitos } from '../lib/cpf.js'

/**
 * Camada de acesso às faturas.
 *
 * Na demo ela responde com dados fictícios e uma latência simulada.
 * Num totem de verdade este é o único arquivo que muda: ele passa a
 * chamar o backend, que por sua vez consulta o ERP. As telas não sabem
 * de onde os dados vêm.
 */

export class ErroApi extends Error {
  constructor(codigo, mensagem) {
    super(mensagem)
    this.name = 'ErroApi'
    this.codigo = codigo
  }
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function criarFaturasApi({ latenciaMs = 900, hoje = () => new Date() } = {}) {
  return {
    async consultarPorCpf(cpf) {
      const digitos = somenteDigitos(cpf)
      if (!cpfValido(digitos)) {
        throw new ErroApi('CPF_INVALIDO', 'CPF inválido.')
      }

      await esperar(latenciaMs)

      if (digitos === CPFS_DE_TESTE.servicoIndisponivel) {
        throw new ErroApi('INDISPONIVEL', 'O sistema de faturas não respondeu.')
      }

      const cliente = montarBase(hoje())[digitos]
      if (!cliente) {
        throw new ErroApi('NAO_ENCONTRADO', 'Nenhum cadastro encontrado para este CPF.')
      }

      const faturas = [...cliente.faturas].sort((a, b) => a.vencimento.localeCompare(b.vencimento))
      return {
        // Primeiro nome apenas: a tela fica em local público.
        primeiroNome: cliente.nome.split(' ')[0],
        plano: cliente.plano,
        faturas,
        totalEmAbertoCentavos: faturas.reduce((soma, f) => soma + f.valorCentavos, 0),
      }
    },
  }
}

export const faturasApi = criarFaturasApi()
