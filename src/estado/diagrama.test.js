import { describe, expect, it } from 'vitest'
import { TELAS } from './atendimento.js'
import { GRADE, POSICOES, arestas, segmento } from './diagrama.js'

describe('diagrama da máquina de estados', () => {
  it('tem uma posição para cada tela, sem duas no mesmo lugar', () => {
    expect(Object.keys(POSICOES).sort()).toEqual([...TELAS].sort())
    const lugares = Object.values(POSICOES).map((p) => p.join(','))
    expect(new Set(lugares).size).toBe(lugares.length)
    for (const [c, l] of Object.values(POSICOES)) {
      expect(c).toBeLessThan(GRADE.colunas)
      expect(l).toBeLessThan(GRADE.linhas)
    }
  })

  it('junta ida e volta numa aresta só', () => {
    const lista = arestas({ a: { de: ['x'], para: 'y' }, b: { de: ['y'], para: 'x' }, c: { de: ['y', 'y'], para: 'y' } })
    expect(lista).toEqual([{ de: 'x', para: 'y', dupla: true }])
  })

  it('toda aresta começa e termina fora dos nós', () => {
    for (const { de, para } of arestas()) {
      const s = segmento(de, para)
      expect(Number.isFinite(s.x1 + s.y1 + s.x2 + s.y2), `${de} → ${para}`).toBe(true)
      expect(Math.hypot(s.x2 - s.x1, s.y2 - s.y1), `${de} → ${para}`).toBeGreaterThan(12)
    }
  })
})
