import { describe, expect, it } from 'vitest'
import { TAMANHO_QR, gerarAutenticacao, gerarCodigoPixDemo, gerarMatrizQr } from './pix.js'

const fatura = { id: 'FT-10421', valorCentavos: 9990 }

describe('gerarCodigoPixDemo', () => {
  it('deixa claro que o código não é pagável e é estável para a mesma fatura', () => {
    const codigo = gerarCodigoPixDemo(fatura)
    expect(codigo).toMatch(/^DEMONSTRACAO\.PIX\.NAO\.PAGAVEL\/FT-10421\/9990\/[A-Z2-9]{10}$/)
    expect(gerarCodigoPixDemo(fatura)).toBe(codigo)
    expect(gerarCodigoPixDemo({ ...fatura, id: 'FT-10422' })).not.toBe(codigo)
    expect(gerarCodigoPixDemo(fatura, 1)).not.toBe(codigo)
  })

  it('não usa o formato EMV de um Pix de verdade', () => {
    expect(gerarCodigoPixDemo(fatura).startsWith('000201')).toBe(false)
  })
})

describe('gerarAutenticacao', () => {
  it('gera blocos de 4 caracteres', () => {
    expect(gerarAutenticacao(fatura, '2026-01-01T10:00:00Z')).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
  })
})

describe('gerarMatrizQr', () => {
  const matriz = gerarMatrizQr('qualquer texto')

  it('é quadrada e determinística', () => {
    expect(matriz).toHaveLength(TAMANHO_QR)
    matriz.forEach((linha) => expect(linha).toHaveLength(TAMANHO_QR))
    expect(gerarMatrizQr('qualquer texto')).toEqual(matriz)
    expect(gerarMatrizQr('outro texto')).not.toEqual(matriz)
  })

  it('desenha os três marcadores de canto e deixa o centro livre', () => {
    const fim = TAMANHO_QR - 1
    for (const [l, c] of [[0, 0], [0, fim - 6], [fim - 6, 0]]) {
      expect(matriz[l][c]).toBe(true) // borda externa
      expect(matriz[l + 1][c + 1]).toBe(false) // anel claro
      expect(matriz[l + 3][c + 3]).toBe(true) // miolo
    }
    const centro = Math.floor(TAMANHO_QR / 2)
    expect(matriz[centro][centro]).toBe(false)
  })
})
