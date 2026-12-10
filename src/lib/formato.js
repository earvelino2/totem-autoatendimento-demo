const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const data = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })

/** Valores trafegam em centavos (inteiros) para evitar erro de ponto flutuante. */
export function formatarMoeda(centavos) {
  return moeda.format(centavos / 100)
}

/** Recebe data ISO (AAAA-MM-DD). */
export function formatarData(iso) {
  return data.format(new Date(`${iso}T00:00:00Z`))
}

/** Dias entre hoje e o vencimento: negativo = vencida. */
export function diasParaVencer(iso, hoje = new Date()) {
  const inicioHoje = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  const vencimento = Date.parse(`${iso}T00:00:00Z`)
  return Math.round((vencimento - inicioHoje) / 86_400_000)
}

/** Agrupa a linha digitável em blocos para leitura: 5.5 5.6 5.6 1 14 */
export function formatarLinhaDigitavel(linha) {
  const d = String(linha).replace(/\D/g, '')
  if (d.length !== 47) return linha
  return `${d.slice(0, 5)}.${d.slice(5, 10)} ${d.slice(10, 15)}.${d.slice(15, 21)} ${d.slice(21, 26)}.${d.slice(26, 32)} ${d[32]} ${d.slice(33)}`
}

const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

/** Data e hora locais, para comprovantes: 10/12/2026, 14:32 */
export function formatarDataHora(iso) {
  return dataHora.format(new Date(iso))
}

/** Contagem regressiva: 125 → 02:05 */
export function formatarTempo(segundos) {
  const s = Math.max(0, Math.ceil(segundos))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** Quantas faturas já passaram do vencimento. */
export function contarVencidas(faturas, hoje = new Date()) {
  return faturas.filter((f) => diasParaVencer(f.vencimento, hoje) < 0).length
}

/** Situação de uma fatura para o selo: vencida, vence hoje ou a vencer, e a quantos dias. */
export function situacaoFatura(iso, hoje = new Date()) {
  const dias = diasParaVencer(iso, hoje)
  if (dias < 0) return { tipo: 'vencida', dias: -dias }
  if (dias === 0) return { tipo: 'hoje', dias: 0 }
  return { tipo: 'a_vencer', dias }
}

/** Texto do selo de situação no idioma do tradutor `t`. */
export function textoSituacao(t, { tipo, dias }) {
  if (tipo === 'vencida') return t.plural('situacao.vencida', dias)
  if (tipo === 'hoje') return t('situacao.hoje')
  return t.plural('situacao.aVencer', dias)
}
