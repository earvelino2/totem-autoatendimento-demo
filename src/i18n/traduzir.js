import { TEXTOS } from './textos.js'

/**
 * i18n mínimo, sem biblioteca: procura a chave no idioma pedido, cai
 * para o português se faltar e troca `{x}` pelos valores.
 */
export function traduzir(idioma, chave, valores = {}) {
  const texto = TEXTOS[idioma]?.[chave] ?? TEXTOS.pt[chave] ?? chave
  return texto.replace(/\{(\w+)\}/g, (inteiro, nome) => (nome in valores ? String(valores[nome]) : inteiro))
}

/** Tradutor preso a um idioma. `t.plural` escolhe entre `.um` e `.outros`. */
export function criarTradutor(idioma) {
  const t = (chave, valores) => traduzir(idioma, chave, valores)
  t.plural = (chave, n, valores = {}) => traduzir(idioma, `${chave}.${n === 1 ? 'um' : 'outros'}`, { n, ...valores })
  t.idioma = idioma
  return t
}

/** Nomes das variáveis `{x}` de um texto, em ordem alfabética. */
export function variaveis(texto) {
  return [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
}
