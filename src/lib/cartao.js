import { hash } from './pix.js'

/**
 * Cartão de mentira para a demonstração. A bandeira é genérica e o
 * final do número é sorteado a partir da fatura: não existe número de
 * cartão completo em lugar nenhum do código. Num totem real quem lê o
 * cartão e pede a senha é o pinpad certificado; a aplicação só recebe
 * o resultado da autorização.
 */

export const BANDEIRA_DEMO = 'Demo'
export const SENHA_MIN = 4
export const SENHA_MAX = 6

/** Final de 4 dígitos estável para a mesma fatura e tentativa. */
export function cartaoDeDemonstracao(semente) {
  return { bandeira: BANDEIRA_DEMO, final: String(1000 + (hash(`cartao:${semente}`) % 9000)) }
}

/** Acrescenta um dígito à senha, sem passar do tamanho máximo. */
export function digitarSenha(senha, digito) {
  if (!/^\d$/.test(digito) || senha.length >= SENHA_MAX) return senha
  return senha + digito
}

export function senhaCompleta(senha) {
  return /^\d+$/.test(senha) && senha.length >= SENHA_MIN && senha.length <= SENHA_MAX
}

/** Forma de pagamento para o comprovante: "Pix" ou "Crédito · Demo •••• 4821". */
export function descreverForma(t, pagamento) {
  if (pagamento.forma !== 'cartao') return t('pago.forma.pix')
  const { modalidade, bandeira, final } = pagamento.cartao
  return t('pago.forma.cartao', { modalidade: t(`modalidade.${modalidade}`), bandeira, final })
}
