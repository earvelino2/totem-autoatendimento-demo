import { useEffect, useRef, useState } from 'react'
import { usePreferencias } from '../i18n/contexto.js'
import { Icone } from './Icone.jsx'

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'limpar', '0', 'apagar']

/**
 * Teclado na tela: totens não têm teclado físico. No computador, os
 * números, Backspace, Delete/Esc e Enter também funcionam, e a tecla
 * correspondente afunda na tela.
 */
export function TecladoNumerico({ aoDigitar, aoApagar, aoLimpar, aoConfirmar }) {
  const { t, tocarSom } = usePreferencias()
  const [pressionada, setPressionada] = useState(null)
  const acoes = useRef(null)
  useEffect(() => {
    acoes.current = { aoDigitar, aoApagar, aoLimpar, aoConfirmar }
  })

  useEffect(() => {
    let timer
    const marcar = (tecla) => {
      setPressionada(tecla)
      clearTimeout(timer)
      timer = setTimeout(() => setPressionada(null), 140)
    }
    const aoTeclar = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      const { aoDigitar, aoApagar, aoLimpar, aoConfirmar } = acoes.current
      if (/^\d$/.test(e.key)) {
        e.preventDefault()
        marcar(e.key)
        tocarSom('tecla')
        aoDigitar(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        marcar('apagar')
        tocarSom('tecla')
        aoApagar()
      } else if (e.key === 'Delete' || e.key === 'Escape') {
        marcar('limpar')
        aoLimpar()
      } else if (e.key === 'Enter' && aoConfirmar && !e.repeat) {
        // Enter num botão focado já aciona o próprio botão.
        if (e.target.closest?.('button, a')) return
        e.preventDefault()
        aoConfirmar()
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', aoTeclar)
    }
  }, [tocarSom])

  const tocar = (acao) => () => {
    tocarSom('tecla')
    acao()
  }

  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-[18px]">
      {TECLAS.map((tecla) => {
        if (tecla === 'limpar') {
          return (
            <Tecla
              key={tecla}
              ativa={pressionada === tecla}
              onClick={tocar(aoLimpar)}
              rotulo={t('teclado.limparTudo')}
              className="bg-slate-100 text-base font-bold uppercase tracking-wider text-slate-500"
            >
              {t('teclado.limpar')}
            </Tecla>
          )
        }
        if (tecla === 'apagar') {
          return (
            <Tecla key={tecla} ativa={pressionada === tecla} onClick={tocar(aoApagar)} rotulo={t('teclado.apagar')} className="bg-slate-100 text-slate-500">
              <Icone nome="apagar" className="size-8" />
            </Tecla>
          )
        }
        return (
          <Tecla
            key={tecla}
            ativa={pressionada === tecla}
            onClick={tocar(() => aoDigitar(tecla))}
            className="bg-white text-[34px] font-semibold text-slate-800 active:bg-marca-50 active:text-marca-700"
          >
            {tecla}
          </Tecla>
        )
      })}
    </div>
  )
}

function Tecla({ onClick, className, rotulo, ativa, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={rotulo}
      className={`tecla flex h-[80px] items-center justify-center rounded-2xl ring-1 ring-slate-200/80 ${ativa ? 'tecla-ativa' : ''} ${className}`}
    >
      {children}
    </button>
  )
}
