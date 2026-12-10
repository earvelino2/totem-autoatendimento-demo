import { describe, expect, it } from 'vitest'
import { criarTradutor } from '../i18n/traduzir.js'
import { BANDEIRA_DEMO, SENHA_MAX, cartaoDeDemonstracao, descreverForma, digitarSenha, senhaCompleta } from './cartao.js'

describe('cartão de demonstração', () => {
  it('tem bandeira genérica e só os 4 últimos dígitos, estáveis pela semente', () => {
    const c = cartaoDeDemonstracao('FT-1:1')
    expect(c.bandeira).toBe(BANDEIRA_DEMO)
    expect(c.final).toMatch(/^\d{4}$/)
    expect(cartaoDeDemonstracao('FT-1:1')).toEqual(c)
    expect(Object.keys(c)).toEqual(['bandeira', 'final'])
  })
})

describe('senha', () => {
  it('aceita só dígitos e para no tamanho máximo', () => {
    let s = ''
    for (const d of '12a3456789') s = digitarSenha(s, d)
    expect(s).toBe('123456789'.slice(0, SENHA_MAX))
  })

  it.each([
    ['', false],
    ['123', false],
    ['1234', true],
    ['123456', true],
    ['1234567', false],
    ['12a4', false],
  ])('"%s" completa? %s', (senha, esperado) => {
    expect(senhaCompleta(senha)).toBe(esperado)
  })
})

describe('descreverForma', () => {
  const cartao = { pagamento: { forma: 'cartao', cartao: { modalidade: 'credito', bandeira: 'Demo', final: '4821' } } }
  it('descreve Pix e cartão no idioma do tradutor', () => {
    expect(descreverForma(criarTradutor('pt'), { forma: 'pix' })).toBe('Pix')
    expect(descreverForma(criarTradutor('pt'), cartao.pagamento)).toBe('Crédito · Demo •••• 4821')
    expect(descreverForma(criarTradutor('en'), cartao.pagamento)).toBe('Credit · Demo •••• 4821')
  })
})
