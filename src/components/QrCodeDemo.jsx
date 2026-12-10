import { useMemo } from 'react'
import { TAMANHO_QR, gerarMatrizQr } from '../lib/pix.js'
import { SimboloMarca } from './Marca.jsx'

const CANTOS = [
  [0, 0],
  [0, TAMANHO_QR - 7],
  [TAMANHO_QR - 7, 0],
]

/** QR Code decorativo: parece um QR, mas não é legível (ver lib/pix.js). */
export function QrCodeDemo({ texto, rotulo = 'QR Code fictício', className = '' }) {
  const modulos = useMemo(() => {
    const matriz = gerarMatrizQr(texto)
    const lista = []
    matriz.forEach((linha, l) =>
      linha.forEach((escuro, c) => {
        const noCanto = CANTOS.some(([cl, cc]) => l >= cl && l < cl + 7 && c >= cc && c < cc + 7)
        if (escuro && !noCanto) lista.push([l, c])
      }),
    )
    return lista
  }, [texto])

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={`-1 -1 ${TAMANHO_QR + 2} ${TAMANHO_QR + 2}`} className="size-full" role="img" aria-label={rotulo}>
        <g fill="#140b38">
          {modulos.map(([l, c]) => (
            <rect key={`${l}-${c}`} x={c + 0.08} y={l + 0.08} width="0.84" height="0.84" rx="0.3" />
          ))}
        </g>
        {CANTOS.map(([l, c]) => (
          <g key={`${l}-${c}`}>
            <rect x={c + 0.5} y={l + 0.5} width="6" height="6" rx="1.8" fill="none" stroke="#6936ef" strokeWidth="1" />
            <rect x={c + 2} y={l + 2} width="3" height="3" rx="0.9" fill="#140b38" />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="rounded-2xl bg-white p-1.5">
          <SimboloMarca className="size-12" />
        </span>
      </div>
    </div>
  )
}
