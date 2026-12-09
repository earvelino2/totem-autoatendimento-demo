import { describe, expect, it } from 'vitest'
import { CPFS_DE_TESTE } from '../data/clientes.js'
import { criarFaturasApi } from './faturasApi.js'

const api = criarFaturasApi({ latenciaMs: 0, hoje: () => new Date(2026, 5, 15) })

describe('consultarPorCpf', () => {
  it('devolve as faturas ordenadas por vencimento e o total em aberto', async () => {
    const r = await api.consultarPorCpf('123.456.789-09')

    expect(r.primeiroNome).toBe('Maria')
    expect(r.faturas).toHaveLength(3)
    const vencimentos = r.faturas.map((f) => f.vencimento)
    expect(vencimentos).toEqual([...vencimentos].sort())
    expect(r.totalEmAbertoCentavos).toBe(9990 + 9990 + 12480)
  })

  it('nunca expõe o nome completo do cliente', async () => {
    const r = await api.consultarPorCpf(CPFS_DE_TESTE.comFaturas)
    expect(JSON.stringify(r)).not.toContain('Souza')
  })

  it('devolve lista vazia para cliente sem faturas', async () => {
    const r = await api.consultarPorCpf(CPFS_DE_TESTE.semFaturas)
    expect(r.faturas).toEqual([])
    expect(r.totalEmAbertoCentavos).toBe(0)
  })

  it.each([
    ['12345678900', 'CPF_INVALIDO'],
    ['13579246828', 'NAO_ENCONTRADO'],
    [CPFS_DE_TESTE.servicoIndisponivel, 'INDISPONIVEL'],
  ])('CPF %s → erro %s', async (cpf, codigo) => {
    await expect(api.consultarPorCpf(cpf)).rejects.toMatchObject({ codigo })
  })
})
