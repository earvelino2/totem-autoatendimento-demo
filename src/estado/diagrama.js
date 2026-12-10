import { TRANSICOES } from './atendimento.js'

/**
 * Geometria do diagrama da máquina de estados. As posições são à mão
 * (grade de 4 colunas), mas as setas saem da própria tabela de
 * transições: se uma transição nova entrar no código, ela aparece aqui.
 */

export const POSICOES = {
  descanso: [0, 0],
  inicio: [1, 0],
  cpf: [2, 0],
  erro: [3, 0],
  faturas: [1, 1],
  carregando: [2, 1],
  pix: [0, 2],
  fatura: [1, 2],
  cartao: [2, 2],
  pago: [0, 3],
  leitor: [2, 3],
  senha: [3, 3],
  processando: [1, 4],
  recusado: [2, 4],
}

/**
 * Desistências no meio do cartão (voltar à fatura, trocar por Pix) cruzam
 * o desenho inteiro: só aparecem quando acabaram de acontecer.
 */
export const ARESTAS_DISCRETAS = new Set(['leitor>fatura', 'senha>fatura', 'recusado>fatura', 'recusado>pix'])

export const GRADE = { colunas: 4, linhas: 5, passoX: 96, passoY: 50, margem: 6, largura: 70, altura: 26 }

export function centro(tela) {
  const [c, l] = POSICOES[tela]
  return [GRADE.margem + GRADE.largura / 2 + c * GRADE.passoX, GRADE.margem + GRADE.altura / 2 + l * GRADE.passoY]
}

/**
 * Arestas únicas entre telas. Quando existe ida e volta entre o mesmo
 * par, vira uma aresta só, com `dupla: true`.
 */
export function arestas(transicoes = TRANSICOES) {
  const pares = new Map()
  for (const { de, para } of Object.values(transicoes)) {
    if (!para) continue
    for (const origem of de) {
      if (origem === para) continue
      const chave = [origem, para].sort().join('|')
      const existente = pares.get(chave)
      if (existente && existente.de !== origem) existente.dupla = true
      else if (!existente) pares.set(chave, { de: origem, para, dupla: false })
    }
  }
  return [...pares.values()]
}

/** Segmento entre as bordas de dois nós, com uma folga para a ponta da seta. */
export function segmento(de, para, folga = 3) {
  const [x1, y1] = centro(de)
  const [x2, y2] = centro(para)
  const dx = x2 - x1
  const dy = y2 - y1
  const ate = (ax, ay) => Math.min(ax === 0 ? Infinity : GRADE.largura / 2 / Math.abs(ax), ay === 0 ? Infinity : GRADE.altura / 2 / Math.abs(ay))
  const s = ate(dx, dy)
  const comprimento = Math.hypot(dx, dy)
  const ux = dx / comprimento
  const uy = dy / comprimento
  return {
    x1: x1 + dx * s + ux * folga,
    y1: y1 + dy * s + uy * folga,
    x2: x2 - dx * s - ux * folga,
    y2: y2 - dy * s - uy * folga,
  }
}

export const DIMENSOES = {
  largura: GRADE.margem * 2 + GRADE.largura + (GRADE.colunas - 1) * GRADE.passoX,
  altura: GRADE.margem * 2 + GRADE.altura + (GRADE.linhas - 1) * GRADE.passoY,
}
