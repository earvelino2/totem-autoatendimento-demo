import { describe, expect, it } from 'vitest'
import { criarCartaoApi } from './cartaoApi.js'

const api = criarCartaoApi({ latenciaMs: 0, agora: () => new Date('2026-06-15T12:00:00Z') })
const fatura = { id: 'FT-1', valorCentavos: 1000 }

describe('autorizar', () => {
  it('aprova com data e autenticação', async () => {
    const r = await api.autorizar({ fatura })
    expect(r.pagoEm).toBe('2026-06-15T12:00:00.000Z')
    expect(r.autenticacao).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/)
  })

  it('recusa quando a demonstração pede', async () => {
    await expect(api.autorizar({ fatura, recusar: true })).rejects.toMatchObject({ codigo: 'NAO_AUTORIZADO' })
  })
})
