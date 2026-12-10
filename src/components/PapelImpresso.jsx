import { criarTradutor } from '../i18n/traduzir.js'
import { descreverForma } from '../lib/cartao.js'
import { formatarData, formatarDataHora, formatarMoeda } from '../lib/formato.js'
import { hash } from '../lib/pix.js'

/** O papel que sai da impressora térmica do totem. */
export function PapelImpresso({ impressao, aoRetirar }) {
  const { tipo, fatura, pagamento } = impressao
  const comprovante = tipo === 'comprovante'
  // O papel sai no idioma em que foi pedido, mesmo que a tela mude depois.
  const t = criarTradutor(impressao.idioma ?? 'pt')
  const titulo = !comprovante ? t('papel.boleto') : pagamento.forma === 'cartao' ? t('papel.comprovanteCartao') : t('papel.comprovantePix')

  return (
    <button
      type="button"
      onClick={aoRetirar}
      title={t('papel.retirar')}
      className="animate-imprimir absolute inset-0 flex flex-col bg-[#fbfaf6] px-5 pt-3 text-left font-mono text-[#1d1d24] shadow-[0_10px_20px_rgb(0_0_0/0.4)]"
      style={{ clipPath: SERRILHADO }}
    >
      <span className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
        <span>lumora fibra</span>
        <span>{titulo}</span>
      </span>
      <span className="mt-1 border-t border-dashed border-black/30" />
      <span className="mt-1.5 flex items-baseline justify-between">
        <span className="text-[22px] font-bold leading-none">{formatarMoeda(fatura.valorCentavos)}</span>
        <span className="text-[10px]">{fatura.id}</span>
      </span>
      <span className="mt-1 text-[10px] leading-tight">
        {comprovante
          ? t('papel.pagoEm', { data: formatarDataHora(pagamento.pagoEm), aut: pagamento.autenticacao })
          : t('papel.vencimento', { data: formatarData(fatura.vencimento) })}
        {comprovante && pagamento.forma === 'cartao' && ` · ${descreverForma(t, pagamento)}`}
      </span>
      <CodigoDeBarras semente={fatura.id + tipo} />
      <span className="mt-1 text-center text-[8px] font-bold uppercase tracking-[0.3em] text-black/50">{t('papel.ficticio')}</span>
    </button>
  )
}

const SERRILHADO = `polygon(0 0, 100% 0, 100% calc(100% - 6px), ${Array.from({ length: 26 }, (_, i) => {
  const x = 100 - ((i + 1) * 100) / 26
  return `${x + 100 / 52}% 100%, ${x}% calc(100% - 6px)`
}).join(', ')})`

function CodigoDeBarras({ semente }) {
  let x = hash(semente)
  const barras = []
  let pos = 0
  while (pos < 270) {
    x = Math.imul(x ^ (x >>> 13), 0x5bd1e995) >>> 0
    const largura = 1 + (x % 3)
    if (x & 8) barras.push(<rect key={pos} x={pos} y="0" width={largura} height="18" />)
    pos += largura + 1
  }
  return (
    <svg viewBox="0 0 270 18" className="mt-1.5 h-[15px] w-full" preserveAspectRatio="none" aria-hidden="true">
      <g fill="currentColor">{barras}</g>
    </svg>
  )
}
