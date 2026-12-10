import { createContext, useContext } from 'react'
import { criarTradutor } from './traduzir.js'

/** Preferências do cliente no totem: tradutor, modo acessível e sons. */
export const PreferenciasContexto = createContext({
  t: criarTradutor('pt'),
  acessivel: false,
  tocarSom: () => {},
})

export function usePreferencias() {
  return useContext(PreferenciasContexto)
}

export function useTexto() {
  return useContext(PreferenciasContexto).t
}
