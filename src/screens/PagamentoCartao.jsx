import { useState } from 'react'
import { Botao, SeloDemo } from '../components/Botao.jsx'
import { Icone } from '../components/Icone.jsx'
import { TecladoNumerico } from '../components/TecladoNumerico.jsx'
import { useTexto } from '../i18n/contexto.js'
import { SENHA_MAX, SENHA_MIN, digitarSenha, senhaCompleta } from '../lib/cartao.js'
import { formatarMoeda } from '../lib/formato.js'
import { BotaoVoltar } from './DetalheFatura.jsx'

/**
 * Pagamento com cartão, em quatro telas: débito ou crédito, leitor,
 * senha (só quando o cartão entra pelo chip) e processamento. A recusa
 * tem tela própria, com caminho de volta.
 */

function Topo({ fatura, titulo, aoVoltar, rotuloVoltar }) {
  const t = useTexto()
  return (
    <>
      <BotaoVoltar onClick={aoVoltar}>{rotuloVoltar ?? t('geral.fatura')}</BotaoVoltar>
      <div className="mt-3 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{titulo}</h1>
          <p className="mt-1 text-lg text-slate-500">{t('pix.fatura', { id: fatura.id })}</p>
        </div>
        <p className="shrink-0 text-4xl font-extrabold tracking-tight tabular-nums text-marca-700">{formatarMoeda(fatura.valorCentavos)}</p>
      </div>
    </>
  )
}

const MODALIDADES = [
  { id: 'debito', icone: 'carteira' },
  { id: 'credito', icone: 'cartao' },
]

export function EscolherModalidade({ fatura, aoEscolher, aoVoltar }) {
  const t = useTexto()
  return (
    <section className="flex min-h-0 flex-1 flex-col px-8 pb-8 pt-6">
      <Topo fatura={fatura} titulo={t('cartao.titulo')} aoVoltar={aoVoltar} />

      <h2 className="mt-10 text-sm font-bold uppercase tracking-[0.18em] text-slate-500">{t('cartao.pergunta')}</h2>
      <div className="mt-3 space-y-4">
        {MODALIDADES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => aoEscolher(m.id)}
            className="animate-surgir group flex w-full items-center gap-5 rounded-[28px] bg-white p-6 text-left shadow-[0_20px_50px_-30px_rgb(43_22_112/0.5)] ring-1 ring-slate-200/80 transition hover:ring-marca-300 active:scale-[0.98]"
            style={{ animationDelay: `${80 + i * 80}ms` }}
          >
            <span className="gradiente-marca flex size-20 shrink-0 items-center justify-center rounded-3xl text-white shadow-[0_14px_30px_-12px_rgb(105_54_239/0.75)]">
              <Icone nome={m.icone} className="size-10" />
            </span>
            <span className="flex-1">
              <span className="block text-3xl font-extrabold tracking-tight text-slate-900">{t(`modalidade.${m.id}`)}</span>
              <span className="mt-0.5 block text-lg text-slate-500">{t(`cartao.${m.id}.detalhe`)}</span>
            </span>
            <span className="flex size-12 items-center justify-center rounded-full bg-marca-50 text-marca-600 transition group-hover:translate-x-1">
              <Icone nome="direita" className="size-6" />
            </span>
          </button>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-center gap-6 rounded-3xl bg-white/60 p-5 ring-1 ring-slate-200/70">
        <CartaoIlustrado className="w-[120px] -rotate-6" final="" />
        <div className="flex items-center gap-3 text-slate-500">
          <Icone nome="aproximacao" className="size-7 text-marca-500" />
          <Icone nome="chip" className="size-7 text-marca-500" />
          <span className="max-w-[170px] text-base font-semibold leading-snug">{t('cartao.aceitos')}</span>
        </div>
      </div>
    </section>
  )
}

export function AguardarCartao({ fatura, modalidade, recusar, aoAproximar, aoInserir, aoAlternarRecusa, aoTrocar, aoCancelar }) {
  const t = useTexto()
  return (
    <section className="flex min-h-0 flex-1 flex-col px-8 pb-8 pt-6">
      <div className="flex items-center justify-between">
        <BotaoVoltar onClick={aoCancelar}>{t('geral.fatura')}</BotaoVoltar>
        <button
          type="button"
          onClick={aoTrocar}
          className="flex h-11 items-center gap-2 rounded-full bg-marca-50 px-4 text-base font-bold text-marca-700 ring-1 ring-marca-100 transition active:scale-95"
        >
          {t(`modalidade.${modalidade}`)} · {formatarMoeda(fatura.valorCentavos)}
          <span className="text-marca-400">|</span>
          {t('leitor.trocar')}
        </button>
      </div>

      <div className="relative mx-auto mt-10 flex h-[300px] w-full items-center justify-center" aria-hidden="true">
        <span className="absolute size-[250px] rounded-full bg-gradient-to-b from-ciano-300/25 to-marca-200/10" />
        <span className="animate-onda absolute size-[170px] rounded-full ring-2 ring-ciano-400/60" />
        <span className="animate-onda absolute size-[170px] rounded-full ring-2 ring-ciano-400/60 [animation-delay:0.9s]" />
        <span className="relative flex size-[150px] items-center justify-center rounded-[40px] bg-marca-950 text-ciano-300 shadow-[0_30px_60px_-25px_rgb(20_11_56/0.9)] ring-1 ring-white/10">
          <Icone nome="aproximacao" className="size-20" />
        </span>
        <CartaoIlustrado className="animate-encostar absolute right-[38px] top-6 w-[150px]" final="" />
      </div>

      <div className="text-center">
        <h1 className="mt-4 text-[40px] font-extrabold leading-tight tracking-tight text-slate-900">{t('leitor.titulo')}</h1>
        <p className="mt-2 flex items-center justify-center gap-2 text-xl text-slate-500">
          {t('leitor.texto')}
          <Icone nome="seta" className="size-6 rotate-90 animate-bounce text-marca-500" />
        </p>
        <p className="mt-5 flex items-center justify-center gap-3 text-lg font-semibold text-slate-600">
          <span className="relative flex size-3" aria-hidden="true">
            <span className="animate-pulsar absolute inset-0 rounded-full bg-ciano-500" />
            <span className="relative size-3 rounded-full bg-ciano-500" />
          </span>
          {t('leitor.aguardando')}
        </p>
      </div>

      <div className="mt-auto space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Botao variante="demo" className="gap-2 whitespace-nowrap px-3 text-base" onClick={aoAproximar}>
            <SeloDemo />
            {t('leitor.simularAproximacao')}
          </Botao>
          <Botao variante="demo" className="gap-2 whitespace-nowrap px-3 text-base" onClick={aoInserir}>
            <SeloDemo />
            {t('leitor.simularChip')}
          </Botao>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={recusar}
          onClick={aoAlternarRecusa}
          className={`flex w-full items-center gap-4 rounded-2xl border-2 border-dashed px-5 py-3 text-left transition ${
            recusar ? 'border-red-300 bg-red-50 text-red-800' : 'border-amber-300 bg-amber-50/60 text-amber-900'
          }`}
        >
          <SeloDemo />
          <span className="flex-1">
            <span className="block text-base font-bold">{t('leitor.simularRecusa')}</span>
            <span className="block text-sm opacity-80">{recusar ? t('leitor.recusaAtiva') : t('leitor.dica')}</span>
          </span>
          <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${recusar ? 'bg-red-500' : 'bg-slate-300'}`} aria-hidden="true">
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${recusar ? 'left-7' : 'left-1'}`} />
          </span>
        </button>
      </div>
    </section>
  )
}

export function DigitarSenha({ fatura, cartao, aoConfirmar, aoCancelar }) {
  const t = useTexto()
  const [senha, setSenha] = useState('')
  const completa = senhaCompleta(senha)

  return (
    <section className="flex min-h-0 flex-1 flex-col px-9 pb-8 pt-8">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-marca-500">
          <Icone nome="cadeado" className="size-4" />
          {t(`modalidade.${cartao.modalidade}`)} · {cartao.bandeira} •••• {cartao.final}
        </p>
        <p className="text-xl font-extrabold tabular-nums text-slate-900">{formatarMoeda(fatura.valorCentavos)}</p>
      </div>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900">{t('senha.titulo')}</h1>
      <p className="mt-1.5 text-lg text-slate-500">{t('senha.texto')}</p>

      <div className="mt-6 flex items-center justify-center gap-4 rounded-3xl bg-white px-4 py-7 shadow-[0_18px_40px_-24px_rgb(43_22_112/0.45)] ring-2 ring-marca-200" role="status">
        <span className="sr-only">{t('senha.digitada', { n: senha.length, max: SENHA_MAX })}</span>
        {Array.from({ length: SENHA_MAX }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`size-5 rounded-full transition ${i < senha.length ? 'animate-digito bg-marca-600' : i < SENHA_MIN ? 'bg-slate-200' : 'bg-slate-100 ring-1 ring-slate-200'}`}
          />
        ))}
      </div>
      <p className="mt-3 flex h-7 items-center justify-center gap-2 text-base font-semibold text-amber-700">
        <SeloDemo />
        {t('senha.aviso', { min: SENHA_MIN })}
      </p>

      <div className="mt-auto">
        <TecladoNumerico
          aoDigitar={(d) => setSenha((s) => digitarSenha(s, d))}
          aoApagar={() => setSenha((s) => s.slice(0, -1))}
          aoLimpar={() => setSenha('')}
          aoConfirmar={() => completa && aoConfirmar()}
        />
        <div className="mt-7 flex gap-3">
          <Botao variante="secundario" className="flex-1" onClick={aoCancelar}>
            {t('geral.cancelar')}
          </Botao>
          <Botao className="flex-[2]" disabled={!completa} onClick={aoConfirmar}>
            {t('senha.confirmar')}
            <Icone nome="check" className="size-6" espessura={3} />
          </Botao>
        </div>
      </div>
    </section>
  )
}

export function ProcessandoCartao({ fatura, cartao }) {
  const t = useTexto()
  return (
    <section className="flex flex-1 flex-col items-center px-10 pt-24 text-center">
      <div className="relative flex size-48 items-center justify-center" aria-hidden="true">
        <span className="animate-pulsar absolute inset-6 rounded-full bg-marca-400/40" />
        <svg viewBox="0 0 100 100" className="animate-girar absolute inset-0 size-full">
          <defs>
            <linearGradient id="processando-arco" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6936ef" />
              <stop offset="1" stopColor="#33dcf2" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="44" fill="none" stroke="#e9e4ff" strokeWidth="4" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="url(#processando-arco)" strokeWidth="4" strokeLinecap="round" strokeDasharray="90 190" />
        </svg>
        <CartaoIlustrado className="relative w-[120px] -rotate-6" final={cartao.final} />
      </div>

      <h1 className="mt-10 text-4xl font-extrabold tracking-tight text-slate-900">{t('processando.titulo')}</h1>
      <p className="mt-3 flex items-center gap-2 text-xl font-semibold text-slate-600">
        <Icone nome={cartao.entrada === 'chip' ? 'chip' : 'aproximacao'} className="size-6 text-marca-500" />
        {cartao.entrada === 'chip' ? t('processando.chip') : t('processando.aproximacao')}
      </p>

      <div className="mt-12 w-full rounded-[28px] bg-white p-6 text-left shadow-[0_20px_50px_-30px_rgb(43_22_112/0.5)] ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between">
          <span className="text-lg font-medium text-slate-500">{t(`modalidade.${cartao.modalidade}`)}</span>
          <span className="text-3xl font-extrabold tracking-tight tabular-nums text-slate-900">{formatarMoeda(fatura.valorCentavos)}</span>
        </div>
        <p className="mt-2 font-mono text-base text-slate-500">
          {cartao.bandeira} •••• {cartao.final} · {fatura.id}
        </p>
        <span className="relative mt-4 block h-2 overflow-hidden rounded-full bg-marca-50" aria-hidden="true">
          <span className="animate-progresso absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-marca-500 to-ciano-400" />
        </span>
      </div>
    </section>
  )
}

export function PagamentoRecusado({ aoTentarDeNovo, aoPagarPix, aoVoltar }) {
  const t = useTexto()
  return (
    <section className="flex flex-1 flex-col px-9 pb-8 pt-20 text-center" role="alert">
      <div className="flex flex-col items-center">
        <span className="relative flex size-44 items-center justify-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full bg-rose-100/70" />
          <span className="absolute inset-5 rounded-full bg-rose-100" />
          <span className="animate-estourar relative flex size-24 items-center justify-center rounded-[30px] bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-[0_20px_40px_-12px_rgb(225_29_72/0.7)]">
            <Icone nome="cartao" className="size-12" />
          </span>
          <span className="animate-estourar absolute bottom-6 right-6 flex size-11 items-center justify-center rounded-full bg-white text-red-600 shadow-lg ring-4 ring-rose-100 [animation-delay:0.3s]">
            <Icone nome="fechar" className="size-6" espessura={3} />
          </span>
        </span>
        <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-slate-900">{t('recusado.titulo')}</h1>
        <p className="mx-auto mt-3 max-w-sm text-xl leading-snug text-slate-500">{t('recusado.texto')}</p>
      </div>

      <div className="mt-auto space-y-3">
        <Botao className="w-full" onClick={aoTentarDeNovo}>
          <Icone nome="cartao" className="size-6" />
          {t('recusado.tentar')}
        </Botao>
        <Botao variante="suave" className="w-full" onClick={aoPagarPix}>
          <Icone nome="qr" className="size-6" />
          {t('recusado.pix')}
        </Botao>
        <Botao variante="secundario" className="w-full" onClick={aoVoltar}>
          {t('recusado.voltar')}
        </Botao>
      </div>
    </section>
  )
}

/** Cartão genérico, de bandeira fictícia. */
function CartaoIlustrado({ className = '', final }) {
  return (
    <span
      className={`relative block aspect-[86/54] overflow-hidden rounded-[14%/22%] bg-gradient-to-br from-marca-500 via-marca-700 to-marca-950 p-[8%] text-white shadow-[0_24px_40px_-16px_rgb(20_11_56/0.8)] ring-1 ring-white/20 ${className}`}
      aria-hidden="true"
    >
      <span className="absolute -right-[20%] -top-[40%] size-[90%] rounded-full bg-ciano-400/30 blur-xl" />
      <span className="relative block h-[22%] w-[18%] rounded-[3px] bg-gradient-to-br from-amber-200 to-amber-400" />
      <span className="relative mt-[14%] block whitespace-nowrap font-mono text-[11px] tracking-[0.2em] text-white/85">
        •••• {final}
      </span>
      <span className="absolute right-[8%] top-[8%] text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/70">demo</span>
    </span>
  )
}
