import { describe, expect, it } from 'vitest'
import { ESTADO_INICIAL, atendimento } from './atendimento.js'

const faturaA = { id: 'FT-1', valorCentavos: 1000, vencimento: '2026-01-10' }
const faturaB = { id: 'FT-2', valorCentavos: 2500, vencimento: '2026-02-10' }
const dados = { primeiroNome: 'Maria', faturas: [faturaA, faturaB], totalEmAbertoCentavos: 3500 }

/** Aplica uma sequência de ações a partir do estado inicial. */
function rodar(...acoes) {
  return acoes.reduce(atendimento, ESTADO_INICIAL)
}

const ateFatura = [
  { tipo: 'digitar_cpf', cpf: '12345678909' },
  { tipo: 'consultar' },
  { tipo: 'consulta_ok', dados },
  { tipo: 'abrir_fatura', fatura: faturaA },
]

describe('atendimento', () => {
  it('percorre o fluxo feliz até o pagamento confirmado', () => {
    const e = rodar(
      ...ateFatura,
      { tipo: 'pagar_pix' },
      { tipo: 'pagamento_confirmado', autenticacao: 'ABC123', pagoEm: '2026-01-05T12:00:00Z' },
    )

    expect(e.tela).toBe('pago')
    expect(e.pagamento).toEqual({ fatura: faturaA, autenticacao: 'ABC123', pagoEm: '2026-01-05T12:00:00Z' })
    expect(e.dados.faturas).toEqual([faturaB])
    expect(e.dados.totalEmAbertoCentavos).toBe(2500)
  })

  it('ignora ações que não partem da tela atual', () => {
    expect(rodar({ tipo: 'consulta_ok', dados })).toBe(ESTADO_INICIAL)
    expect(rodar({ tipo: 'pagamento_confirmado' })).toBe(ESTADO_INICIAL)

    const naLista = rodar(...ateFatura.slice(0, 3))
    expect(atendimento(naLista, { tipo: 'pagar_pix' })).toBe(naLista)
    // Resposta que chega depois de a consulta já ter terminado
    expect(atendimento(naLista, { tipo: 'consulta_falhou', codigo: 'INDISPONIVEL' })).toBe(naLista)
  })

  it('volta do Pix para a fatura sem perder os dados', () => {
    const e = rodar(...ateFatura, { tipo: 'pagar_pix' }, { tipo: 'voltar_fatura' })
    expect(e.tela).toBe('fatura')
    expect(e.fatura).toBe(faturaA)
    expect(e.dados.faturas).toHaveLength(2)
  })

  it('imprime boleto na fatura e comprovante depois do pagamento', () => {
    const boleto = rodar(...ateFatura, { tipo: 'imprimir', id: 1 })
    expect(boleto.impressao).toMatchObject({ id: 1, tipo: 'boleto', fatura: faturaA })

    const comprovante = rodar(...ateFatura, { tipo: 'pagar_pix' }, { tipo: 'pagamento_confirmado', autenticacao: 'X' }, { tipo: 'imprimir', id: 2 })
    expect(comprovante.impressao).toMatchObject({ id: 2, tipo: 'comprovante', pagamento: { autenticacao: 'X' } })
  })

  it('reiniciar apaga os dados do cliente, mas o papel impresso continua na impressora', () => {
    const e = rodar(...ateFatura, { tipo: 'imprimir', id: 1 }, { tipo: 'reiniciar' })
    expect(e.tela).toBe('inicio')
    expect(e.cpf).toBe('')
    expect(e.dados).toBeNull()
    expect(e.impressao).not.toBeNull()

    expect(atendimento(e, { tipo: 'retirar_impressao' }).impressao).toBeNull()
  })

  it('erro permite tentar de novo ou corrigir o CPF', () => {
    const erro = rodar({ tipo: 'digitar_cpf', cpf: '24681357928' }, { tipo: 'consultar' }, { tipo: 'consulta_falhou', codigo: 'INDISPONIVEL' })
    expect(erro).toMatchObject({ tela: 'erro', erro: 'INDISPONIVEL', cpf: '24681357928' })
    expect(atendimento(erro, { tipo: 'consultar' })).toMatchObject({ tela: 'carregando', erro: null })
    expect(atendimento(erro, { tipo: 'digitar_cpf', cpf: '' })).toMatchObject({ tela: 'cpf', cpf: '' })
  })
})
