import { describe, expect, it, vi } from 'vitest'
import { SONS, criarSom } from './som.js'

describe('sons', () => {
  it.each(Object.keys(SONS))('%s é curto e audível', (nome) => {
    for (const nota of SONS[nome]) {
      expect(nota.hz).toBeGreaterThan(100)
      expect(nota.hz).toBeLessThan(4000)
      expect(nota.duracao).toBeGreaterThan(0)
      expect(nota.volume).toBeLessThanOrEqual(0.2)
      expect(nota.inicio + nota.duracao).toBeLessThan(1)
    }
  })

  it('toca um oscilador por nota e ignora sons desconhecidos', () => {
    const osciladores = []
    const param = () => ({ setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() })
    class ContextoFalso {
      currentTime = 0
      state = 'running'
      destination = {}
      createOscillator() {
        const o = { frequency: {}, connect: (g) => g, start: vi.fn(), stop: vi.fn() }
        osciladores.push(o)
        return o
      }
      createGain() {
        return { gain: param(), connect: (d) => d }
      }
    }
    const tocar = criarSom(ContextoFalso)
    tocar('sucesso')
    tocar('nao-existe')
    expect(osciladores).toHaveLength(SONS.sucesso.length)
    expect(osciladores.map((o) => o.frequency.value)).toEqual(SONS.sucesso.map((n) => n.hz))
  })
})
