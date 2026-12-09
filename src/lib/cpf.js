/** Mantém só os dígitos, limitado aos 11 de um CPF. */
export function somenteDigitos(valor) {
  return String(valor ?? '').replace(/\D/g, '').slice(0, 11)
}

/** Formata progressivamente: 123 → 123, 1234 → 123.4, 12345678909 → 123.456.789-09 */
export function mascararCpf(valor) {
  const d = somenteDigitos(valor)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
}

function digitoVerificador(base) {
  let soma = 0
  for (let i = 0; i < base.length; i++) {
    soma += Number(base[i]) * (base.length + 1 - i)
  }
  const resto = soma % 11
  return resto < 2 ? 0 : 11 - resto
}

/** Valida os dois dígitos verificadores e rejeita sequências repetidas (000..., 111...). */
export function cpfValido(valor) {
  const d = somenteDigitos(valor)
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const dv1 = digitoVerificador(d.slice(0, 9))
  const dv2 = digitoVerificador(d.slice(0, 9) + dv1)
  return d.endsWith(`${dv1}${dv2}`)
}

/** Esconde o meio do CPF para exibir em tela: 123.***.***-09 */
export function ocultarCpf(valor) {
  const d = somenteDigitos(valor)
  if (d.length !== 11) return ''
  return `${d.slice(0, 3)}.***.***-${d.slice(9)}`
}
