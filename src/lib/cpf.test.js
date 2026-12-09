import { describe, expect, it } from 'vitest'
import { cpfValido, mascararCpf, ocultarCpf, somenteDigitos } from './cpf.js'

describe('somenteDigitos', () => {
  it('remove pontuação e limita a 11 dígitos', () => {
    expect(somenteDigitos('123.456.789-09')).toBe('12345678909')
    expect(somenteDigitos('1234567890999')).toBe('12345678909')
    expect(somenteDigitos(null)).toBe('')
  })
})

describe('mascararCpf', () => {
  it.each([
    ['1', '1'],
    ['1234', '123.4'],
    ['1234567', '123.456.7'],
    ['12345678909', '123.456.789-09'],
  ])('%s → %s', (entrada, esperado) => {
    expect(mascararCpf(entrada)).toBe(esperado)
  })
})

describe('cpfValido', () => {
  it('aceita CPFs com dígitos verificadores corretos', () => {
    expect(cpfValido('123.456.789-09')).toBe(true)
    expect(cpfValido('98765432100')).toBe(true)
  })

  it('rejeita dígito verificador errado', () => {
    expect(cpfValido('12345678900')).toBe(false)
    expect(cpfValido('12345678919')).toBe(false)
  })

  it('rejeita sequências repetidas e tamanhos errados', () => {
    expect(cpfValido('00000000000')).toBe(false)
    expect(cpfValido('11111111111')).toBe(false)
    expect(cpfValido('1234567890')).toBe(false)
    expect(cpfValido('')).toBe(false)
  })
})

describe('ocultarCpf', () => {
  it('mostra só o começo e o fim', () => {
    expect(ocultarCpf('12345678909')).toBe('123.***.***-09')
    expect(ocultarCpf('123')).toBe('')
  })
})
