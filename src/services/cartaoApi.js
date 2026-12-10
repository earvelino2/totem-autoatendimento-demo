import { gerarAutenticacao } from '../lib/pix.js'
import { ErroApi } from './faturasApi.js'

/**
 * Autorização de cartão simulada. Num totem real esta camada conversa
 * com o pinpad e o adquirente (via TEF); aqui ela só espera um pouco e
 * aprova, ou recusa quando a demonstração pede.
 */

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function criarCartaoApi({ latenciaMs = 1800, agora = () => new Date() } = {}) {
  return {
    async autorizar({ fatura, recusar = false }) {
      await esperar(latenciaMs)
      if (recusar) throw new ErroApi('NAO_AUTORIZADO', 'Transação não autorizada pelo emissor.')
      const pagoEm = agora().toISOString()
      return { pagoEm, autenticacao: gerarAutenticacao(fatura, pagoEm) }
    },
  }
}

export const cartaoApi = criarCartaoApi()
