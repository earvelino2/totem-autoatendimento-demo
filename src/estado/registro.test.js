import { describe, expect, it } from 'vitest'
import { ESTADO_INICIAL, atendimento } from './atendimento.js'
import { comRegistro, estadoComRegistro, resumirAcao } from './registro.js'

const reducer = comRegistro(atendimento, 5)

describe('registro de ações', () => {
  it('anota transição, origem, destino e hora', () => {
    const s = reducer(estadoComRegistro(ESTADO_INICIAL), { tipo: 'digitar_cpf', cpf: '', em: 1000 })
    expect(s.atendimento.tela).toBe('cpf')
    expect(s.registro).toEqual([{ seq: 1, em: 1000, tipo: 'digitar_cpf', de: 'inicio', para: 'cpf', aceita: true, resumo: 'cpf vazio' }])
  })

  it('marca como ignorada a ação que a máquina recusou', () => {
    const s = reducer(estadoComRegistro(ESTADO_INICIAL), { tipo: 'pagar_pix' })
    expect(s.atendimento).toBe(ESTADO_INICIAL)
    expect(s.registro[0]).toMatchObject({ tipo: 'pagar_pix', de: 'inicio', para: 'inicio', aceita: false })
  })

  it('guarda só as mais recentes, a última primeiro', () => {
    let s = estadoComRegistro(ESTADO_INICIAL)
    for (let i = 0; i < 8; i++) s = reducer(s, { tipo: 'retirar_impressao' })
    expect(s.registro).toHaveLength(5)
    expect(s.registro.map((r) => r.seq)).toEqual([8, 7, 6, 5, 4])
  })
})

describe('resumirAcao', () => {
  it('nunca mostra o CPF inteiro', () => {
    expect(resumirAcao({ tipo: 'digitar_cpf', cpf: '12345678909' })).toBe('cpf 123.***.***-09')
    expect(resumirAcao({ tipo: 'digitar_cpf', cpf: '1234567' })).toBe('7 dígitos')
    expect(resumirAcao({ tipo: 'digitar_cpf', cpf: '1' })).toBe('1 dígito')
  })

  it('resume sem dados pessoais', () => {
    const dados = { faturas: [{}, {}], primeiroNome: 'Maria' }
    expect(resumirAcao({ tipo: 'consulta_ok', dados })).toBe('2 faturas')
    expect(resumirAcao({ tipo: 'cartao_aproximado', cartao: { bandeira: 'Demo', final: '4821' } })).toBe('•••• 4821')
    expect(resumirAcao({ tipo: 'senha_confirmada', senha: '1234' })).toBe('senha não registrada')
    expect(resumirAcao({ tipo: 'pagamento_confirmado', autenticacao: 'ABCD-EFGH-JKLM' })).toBe('aut. ABCD…')
    expect(resumirAcao({ tipo: 'ajustar_preferencia', chave: 'idioma', valor: 'en' })).toBe('idioma = en')
    expect(resumirAcao({ tipo: 'reiniciar' })).toBe('')
  })
})
