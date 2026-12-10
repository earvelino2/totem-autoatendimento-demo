import { describe, expect, it } from 'vitest'
import { ACOES_GLOBAIS, ESTADO_INICIAL, PREFERENCIAS_PADRAO, TELAS, TRANSICOES, atendimento, podeExecutar } from './atendimento.js'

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
    expect(e.pagamento).toEqual({ fatura: faturaA, forma: 'pix', autenticacao: 'ABC123', pagoEm: '2026-01-05T12:00:00Z' })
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

  it('cada transição da tabela leva à tela que ela anuncia', () => {
    // Ação mínima válida para cada tipo, partindo de um estado com tudo preenchido.
    const extras = {
      digitar_cpf: { cpf: '1' },
      consulta_ok: { dados },
      consulta_falhou: { codigo: 'INDISPONIVEL' },
      abrir_fatura: { fatura: faturaA },
      escolher_modalidade: { modalidade: 'debito' },
      cartao_aproximado: { cartao: { bandeira: 'Demo', final: '1234' } },
      cartao_inserido: { cartao: { bandeira: 'Demo', final: '1234' } },
      cartao_recusado: { codigo: 'NAO_AUTORIZADO' },
      imprimir: { id: 1 },
    }
    for (const [tipo, { de, para }] of Object.entries(TRANSICOES)) {
      for (const tela of de) {
        const antes = { ...ESTADO_INICIAL, tela, dados, fatura: faturaA, cartao: { modalidade: 'credito' } }
        const depois = atendimento(antes, { tipo, ...extras[tipo] })
        expect(depois, `${tipo} a partir de ${tela}`).not.toBe(antes)
        expect(depois.tela, `${tipo} a partir de ${tela}`).toBe(para ?? tela)
      }
    }
  })

  it('nenhuma ação de fluxo vale fora das telas previstas', () => {
    for (const tipo of Object.keys(TRANSICOES)) {
      for (const tela of TELAS.filter((t) => !TRANSICOES[tipo].de.includes(t))) {
        expect(podeExecutar(tela, tipo), `${tipo} em ${tela}`).toBe(false)
      }
    }
    expect(ACOES_GLOBAIS.some((a) => a in TRANSICOES)).toBe(false)
  })
})

describe('pagamento com cartão', () => {
  const credito = { tipo: 'escolher_modalidade', modalidade: 'credito' }
  const cartao = { bandeira: 'Demo', final: '4821' }

  it('aproximação: escolhe, aproxima, autoriza e paga', () => {
    const e = rodar(
      ...ateFatura,
      { tipo: 'pagar_cartao' },
      credito,
      { tipo: 'cartao_aproximado', cartao },
      { tipo: 'cartao_aprovado', autenticacao: 'AUT', pagoEm: '2026-01-05T12:00:00Z' },
    )
    expect(e.tela).toBe('pago')
    expect(e.pagamento).toEqual({
      fatura: faturaA,
      forma: 'cartao',
      cartao: { modalidade: 'credito', bandeira: 'Demo', final: '4821', entrada: 'aproximacao' },
      autenticacao: 'AUT',
      pagoEm: '2026-01-05T12:00:00Z',
    })
    expect(e.cartao).toBeNull()
    expect(e.dados.faturas).toEqual([faturaB])
  })

  it('chip: pede a senha antes de processar', () => {
    const naSenha = rodar(...ateFatura, { tipo: 'pagar_cartao' }, credito, { tipo: 'cartao_inserido', cartao })
    expect(naSenha.tela).toBe('senha')
    expect(naSenha.cartao.entrada).toBe('chip')
    // Sem senha não há autorização.
    expect(atendimento(naSenha, { tipo: 'cartao_aprovado' })).toBe(naSenha)

    const processando = atendimento(naSenha, { tipo: 'senha_confirmada', senha: '5555' })
    expect(processando.tela).toBe('processando')
    expect(JSON.stringify(processando)).not.toContain('5555')
  })

  it('recusa: permite tentar outro cartão, pagar com Pix ou voltar', () => {
    const recusado = rodar(...ateFatura, { tipo: 'pagar_cartao' }, { tipo: 'escolher_modalidade', modalidade: 'debito' }, { tipo: 'cartao_aproximado', cartao }, { tipo: 'cartao_recusado', codigo: 'NAO_AUTORIZADO' })
    expect(recusado).toMatchObject({ tela: 'recusado', erro: 'NAO_AUTORIZADO' })
    expect(recusado.dados.faturas).toHaveLength(2)

    const deNovo = atendimento(recusado, { tipo: 'tentar_cartao' })
    expect(deNovo).toMatchObject({ tela: 'leitor', erro: null, cartao: { modalidade: 'debito' } })
    expect(deNovo.cartao.final).toBeUndefined()

    expect(atendimento(recusado, { tipo: 'pagar_pix' })).toMatchObject({ tela: 'pix', cartao: null, erro: null })
    expect(atendimento(recusado, { tipo: 'voltar_fatura' })).toMatchObject({ tela: 'fatura', cartao: null })
  })

  it('resposta do banco que chega depois de o cliente cancelar é ignorada', () => {
    const processando = rodar(...ateFatura, { tipo: 'pagar_cartao' }, credito, { tipo: 'cartao_aproximado', cartao })
    const cancelado = atendimento(processando, { tipo: 'reiniciar' })
    expect(atendimento(cancelado, { tipo: 'cartao_aprovado', autenticacao: 'X' })).toBe(cancelado)
  })

  it('rejeita modalidade desconhecida', () => {
    const naEscolha = rodar(...ateFatura, { tipo: 'pagar_cartao' })
    expect(atendimento(naEscolha, { tipo: 'escolher_modalidade', modalidade: 'voucher' })).toBe(naEscolha)
  })

  it('comprovante de cartão leva a forma de pagamento', () => {
    const e = rodar(...ateFatura, { tipo: 'pagar_cartao' }, credito, { tipo: 'cartao_aproximado', cartao }, { tipo: 'cartao_aprovado', autenticacao: 'A' }, { tipo: 'imprimir', id: 3 })
    expect(e.impressao).toMatchObject({ tipo: 'comprovante', pagamento: { forma: 'cartao', cartao: { final: '4821' } }, idioma: 'pt' })
  })
})

describe('descanso e preferências', () => {
  it('só descansa a partir da tela inicial e acorda de volta nela', () => {
    expect(rodar({ tipo: 'descansar' }).tela).toBe('descanso')
    expect(rodar({ tipo: 'descansar' }, { tipo: 'acordar' }).tela).toBe('inicio')
    const naLista = rodar(...ateFatura.slice(0, 3))
    expect(atendimento(naLista, { tipo: 'descansar' })).toBe(naLista)
  })

  it('idioma e modo acessível valem em qualquer tela e sobrevivem ao Início', () => {
    const e = rodar(...ateFatura, { tipo: 'ajustar_preferencia', chave: 'idioma', valor: 'es' }, { tipo: 'ajustar_preferencia', chave: 'acessivel', valor: true })
    expect(e.tela).toBe('fatura')
    expect(e.preferencias).toEqual({ idioma: 'es', acessivel: true })
    expect(atendimento(e, { tipo: 'reiniciar' }).preferencias).toEqual({ idioma: 'es', acessivel: true })
    expect(atendimento(e, { tipo: 'digitar_cpf', cpf: '' }).preferencias.idioma).toBe('es')
  })

  it('o descanso volta as preferências ao padrão para o próximo cliente', () => {
    const e = rodar({ tipo: 'ajustar_preferencia', chave: 'idioma', valor: 'en' }, { tipo: 'descansar' })
    expect(e.preferencias).toBe(PREFERENCIAS_PADRAO)
  })

  it('ignora preferência inválida ou repetida', () => {
    expect(rodar({ tipo: 'ajustar_preferencia', chave: 'idioma', valor: 'fr' })).toBe(ESTADO_INICIAL)
    expect(rodar({ tipo: 'ajustar_preferencia', chave: 'idioma', valor: 'pt' })).toBe(ESTADO_INICIAL)
    expect(rodar({ tipo: 'ajustar_preferencia', chave: 'tema', valor: 'escuro' })).toBe(ESTADO_INICIAL)
  })
})
