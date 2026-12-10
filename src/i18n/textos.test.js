import { describe, expect, it } from 'vitest'
import { TELAS } from '../estado/atendimento.js'
import { LANG, TEXTOS } from './textos.js'
import { criarTradutor, traduzir, variaveis } from './traduzir.js'

const IDIOMAS = Object.keys(TEXTOS)
const CHAVES_PT = Object.keys(TEXTOS.pt).sort()

describe('dicionário', () => {
  it('tem português, inglês e espanhol, com código para o atributo lang', () => {
    expect(IDIOMAS).toEqual(['pt', 'en', 'es'])
    expect(Object.keys(LANG)).toEqual(IDIOMAS)
  })

  it.each(IDIOMAS)('%s tem exatamente as mesmas chaves do português', (idioma) => {
    expect(Object.keys(TEXTOS[idioma]).sort()).toEqual(CHAVES_PT)
  })

  it.each(IDIOMAS)('%s não tem texto vazio e usa as mesmas variáveis', (idioma) => {
    for (const chave of CHAVES_PT) {
      const texto = TEXTOS[idioma][chave]
      expect(texto.trim(), `${idioma}:${chave}`).not.toBe('')
      expect(variaveis(texto), `${idioma}:${chave}`).toEqual(variaveis(TEXTOS.pt[chave]))
    }
  })

  it('plural sempre aos pares (.um e .outros)', () => {
    for (const chave of CHAVES_PT.filter((c) => c.endsWith('.um'))) {
      expect(CHAVES_PT, chave).toContain(chave.replace(/\.um$/, '.outros'))
    }
  })

  it('tem anúncio para leitor de tela em todas as telas', () => {
    for (const tela of TELAS) expect(CHAVES_PT).toContain(`anuncio.${tela}`)
  })
})

describe('traduzir', () => {
  it('troca as variáveis e cai para o português quando falta a chave', () => {
    expect(traduzir('en', 'faturas.ola', { nome: 'Maria' })).toBe('Hi, Maria!')
    expect(traduzir('fr', 'cpf.titulo')).toBe('Digite seu CPF')
    expect(traduzir('pt', 'chave.que.nao.existe')).toBe('chave.que.nao.existe')
    expect(traduzir('pt', 'faturas.ola')).toBe('Olá, {nome}!')
  })

  it('escolhe singular ou plural', () => {
    const t = criarTradutor('es')
    expect(t.plural('faturas.qtd', 1)).toBe('1 factura')
    expect(t.plural('faturas.qtd', 3)).toBe('3 facturas')
    expect(criarTradutor('en').plural('situacao.vencida', 2)).toBe('Overdue by 2 days')
  })
})
