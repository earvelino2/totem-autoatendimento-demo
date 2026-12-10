/**
 * Pix de mentira, só para a demonstração.
 *
 * O "copia e cola" não segue o padrão EMV do Pix e o QR Code é um
 * desenho: tem a cara de um QR (marcadores de canto, linhas de
 * sincronismo), mas os módulos são sorteados e nenhum leitor decodifica.
 * Num totem real os dois viriam prontos do banco/PSP.
 */

export const TAMANHO_QR = 29

/** Hash FNV-1a de 32 bits: estável e suficiente para gerar uma semente. */
export function hash(texto) {
  let h = 0x811c9dc5
  for (const c of String(texto)) {
    h ^= c.codePointAt(0)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

/** Gerador pseudoaleatório determinístico (mulberry32). */
function sorteador(semente) {
  let s = semente >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** `tentativa` muda quando o cliente pede um código novo depois de expirar. */
export function gerarCodigoPixDemo(fatura, tentativa = 0) {
  const sortear = sorteador(hash(`${fatura.id}:${fatura.valorCentavos}:${tentativa}`))
  let sufixo = ''
  for (let i = 0; i < 10; i++) sufixo += ALFABETO[Math.floor(sortear() * ALFABETO.length)]
  return `DEMONSTRACAO.PIX.NAO.PAGAVEL/${fatura.id}/${fatura.valorCentavos}/${sufixo}`
}

/** Código de autenticação fictício mostrado no comprovante. */
export function gerarAutenticacao(fatura, quando) {
  const sortear = sorteador(hash(`${fatura.id}@${quando}`))
  let codigo = ''
  for (let i = 0; i < 12; i++) codigo += ALFABETO[Math.floor(sortear() * ALFABETO.length)]
  return codigo.match(/.{4}/g).join('-')
}

function dentroDoMarcador(lin, col, tamanho) {
  const canto = (l, c) => l >= 0 && l < 7 && c >= 0 && c < 7
  return canto(lin, col) || canto(lin, col - (tamanho - 7)) || canto(lin - (tamanho - 7), col)
}

function moduloDoMarcador(lin, col, tamanho) {
  const l = lin >= tamanho - 7 ? lin - (tamanho - 7) : lin
  const c = col >= tamanho - 7 ? col - (tamanho - 7) : col
  const borda = l === 0 || l === 6 || c === 0 || c === 6
  const miolo = l >= 2 && l <= 4 && c >= 2 && c <= 4
  return borda || miolo
}

/**
 * Matriz quadrada de booleanos (true = módulo escuro). O centro fica
 * livre para o símbolo da marca.
 */
export function gerarMatrizQr(texto, tamanho = TAMANHO_QR) {
  const sortear = sorteador(hash(texto))
  const centro = Math.floor(tamanho / 2)
  const matriz = []
  for (let lin = 0; lin < tamanho; lin++) {
    const linha = []
    for (let col = 0; col < tamanho; col++) {
      if (dentroDoMarcador(lin, col, tamanho)) {
        linha.push(moduloDoMarcador(lin, col, tamanho))
      } else if (separador(lin, col, tamanho)) {
        linha.push(false)
      } else if (Math.abs(lin - centro) <= 4 && Math.abs(col - centro) <= 4) {
        linha.push(false)
      } else if (lin === 6 || col === 6) {
        linha.push((lin + col) % 2 === 0)
      } else {
        linha.push(sortear() < 0.5)
      }
    }
    matriz.push(linha)
  }
  return matriz
}

/** Faixa clara de um módulo em volta de cada marcador de canto. */
function separador(lin, col, tamanho) {
  const fim = tamanho - 8
  return (
    (lin === 7 && (col <= 7 || col >= fim)) ||
    (col === 7 && (lin <= 7 || lin >= fim)) ||
    (lin === fim && col <= 7) ||
    (col === fim && lin <= 7)
  )
}
