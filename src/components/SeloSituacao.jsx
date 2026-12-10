import { usePreferencias } from '../i18n/contexto.js'
import { situacaoFatura, textoSituacao } from '../lib/formato.js'

const TONS = {
  vencida: 'bg-red-50 text-red-700 ring-red-200',
  hoje: 'bg-amber-50 text-amber-700 ring-amber-200',
  a_vencer: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

export function SeloSituacao({ vencimento, className = '' }) {
  const { t } = usePreferencias()
  const situacao = situacaoFatura(vencimento)
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ring-1 ${TONS[situacao.tipo]} ${className}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {textoSituacao(t, situacao)}
    </span>
  )
}
