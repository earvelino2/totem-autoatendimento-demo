import { describe, expect, it } from 'vitest'
import { contarVencidas, diasParaVencer, formatarLinhaDigitavel, formatarMoeda, formatarTempo, situacaoFatura, textoSituacao } from './formato.js'
import { criarTradutor } from '../i18n/traduzir.js'

const hoje = new Date(2026, 5, 15)

describe('formatarMoeda', () => {
  it('formata centavos em reais', () => {
    expect(formatarMoeda(12480).replace(/\s/g, ' ')).toBe('R$ 124,80')
  })
})

describe('diasParaVencer e contarVencidas', () => {
  it('conta dias até o vencimento, negativo quando vencida', () => {
    expect(diasParaVencer('2026-06-15', hoje)).toBe(0)
    expect(diasParaVencer('2026-06-20', hoje)).toBe(5)
    expect(diasParaVencer('2026-06-10', hoje)).toBe(-5)
  })

  it('conta só as faturas vencidas', () => {
    const faturas = [{ vencimento: '2026-06-01' }, { vencimento: '2026-06-15' }, { vencimento: '2026-06-14' }]
    expect(contarVencidas(faturas, hoje)).toBe(2)
  })
})

describe('formatarTempo', () => {
  it.each([
    [125, '02:05'],
    [59.2, '01:00'],
    [0, '00:00'],
    [-3, '00:00'],
  ])('%s → %s', (segundos, esperado) => {
    expect(formatarTempo(segundos)).toBe(esperado)
  })
})

describe('formatarLinhaDigitavel', () => {
  it('agrupa os 47 dígitos em blocos', () => {
    const linha = '1'.repeat(47)
    expect(formatarLinhaDigitavel(linha)).toBe('11111.11111 11111.111111 11111.111111 1 11111111111111')
    expect(formatarLinhaDigitavel('123')).toBe('123')
  })
})

describe('situacaoFatura', () => {
  const t = criarTradutor('pt')
  it.each([
    ['2026-06-14', 'vencida', 1, 'Vencida há 1 dia'],
    ['2026-05-16', 'vencida', 30, 'Vencida há 30 dias'],
    ['2026-06-15', 'hoje', 0, 'Vence hoje'],
    ['2026-06-25', 'a_vencer', 10, 'Vence em 10 dias'],
  ])('%s → %s', (iso, tipo, dias, texto) => {
    const situacao = situacaoFatura(iso, hoje)
    expect(situacao).toEqual({ tipo, dias })
    expect(textoSituacao(t, situacao)).toBe(texto)
  })

  it('traduz o selo', () => {
    expect(textoSituacao(criarTradutor('en'), { tipo: 'vencida', dias: 1 })).toBe('Overdue by 1 day')
    expect(textoSituacao(criarTradutor('es'), { tipo: 'a_vencer', dias: 3 })).toBe('Vence en 3 días')
  })
})
