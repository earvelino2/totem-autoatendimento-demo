/**
 * Bipes gerados com Web Audio, sem arquivo de áudio. Cada som é uma
 * lista de notas curtas: frequência (Hz), início e duração (s), forma
 * de onda e volume. Desligado por padrão; só toca depois que o cliente
 * liga o som (o navegador exige um gesto antes de liberar o áudio).
 */

export const SONS = {
  tecla: [{ hz: 1046, inicio: 0, duracao: 0.045, onda: 'triangle', volume: 0.12 }],
  cartao: [
    { hz: 1568, inicio: 0, duracao: 0.09, onda: 'sine', volume: 0.16 },
    { hz: 2093, inicio: 0.1, duracao: 0.12, onda: 'sine', volume: 0.14 },
  ],
  sucesso: [
    { hz: 784, inicio: 0, duracao: 0.12, onda: 'sine', volume: 0.16 },
    { hz: 988, inicio: 0.11, duracao: 0.12, onda: 'sine', volume: 0.16 },
    { hz: 1319, inicio: 0.22, duracao: 0.32, onda: 'sine', volume: 0.16 },
  ],
  imprimir: Array.from({ length: 7 }, (_, i) => ({ hz: 180 + (i % 2) * 40, inicio: i * 0.07, duracao: 0.035, onda: 'square', volume: 0.035 })),
  erro: [
    { hz: 392, inicio: 0, duracao: 0.16, onda: 'triangle', volume: 0.16 },
    { hz: 311, inicio: 0.17, duracao: 0.28, onda: 'triangle', volume: 0.16 },
  ],
}

export function criarSom(Contexto = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
  let ctx = null
  return function tocar(nome) {
    const notas = SONS[nome]
    if (!notas || !Contexto) return
    ctx ??= new Contexto()
    if (ctx.state === 'suspended') ctx.resume()
    const agora = ctx.currentTime + 0.01
    for (const { hz, inicio, duracao, onda, volume } of notas) {
      const osc = ctx.createOscillator()
      const ganho = ctx.createGain()
      osc.type = onda
      osc.frequency.value = hz
      // Ataque e queda curtos para o bipe não estalar.
      ganho.gain.setValueAtTime(0, agora + inicio)
      ganho.gain.linearRampToValueAtTime(volume, agora + inicio + 0.008)
      ganho.gain.exponentialRampToValueAtTime(0.0001, agora + inicio + duracao)
      osc.connect(ganho).connect(ctx.destination)
      osc.start(agora + inicio)
      osc.stop(agora + inicio + duracao + 0.02)
    }
  }
}
