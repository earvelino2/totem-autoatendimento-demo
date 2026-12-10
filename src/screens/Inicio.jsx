import { Icone } from '../components/Icone.jsx'
import { Marca } from '../components/Marca.jsx'
import { useTexto } from '../i18n/contexto.js'

const DESTAQUES = [
  { icone: 'busca', texto: 'inicio.destaque.cpf' },
  { icone: 'cartao', texto: 'inicio.destaque.pagamento' },
  { icone: 'impressora', texto: 'inicio.destaque.recibo' },
]

/**
 * Tela inicial. Um toque em qualquer lugar começa; o botão de verdade é
 * o "Toque para começar", que também atende quem navega pelo teclado.
 */
export function Inicio({ aoComecar }) {
  const t = useTexto()
  return (
    <section onClick={aoComecar} className="relative flex flex-1 cursor-pointer flex-col overflow-hidden bg-marca-950 px-11 pb-12 pt-12 text-left text-white">
      {/* Aurora de fundo */}
      <span className="animate-aurora absolute -left-32 -top-24 size-[420px] rounded-full bg-marca-600/60 blur-[90px]" aria-hidden="true" />
      <span className="animate-aurora absolute -right-40 top-64 size-[380px] rounded-full bg-ciano-500/35 blur-[90px] [animation-delay:-7s]" aria-hidden="true" />
      <span className="animate-aurora absolute -bottom-40 left-10 size-[360px] rounded-full bg-fuchsia-500/30 blur-[100px] [animation-delay:-3s]" aria-hidden="true" />
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.08)_1px,transparent_0)] bg-[size:24px_24px]" aria-hidden="true" />

      <span className="relative flex h-11 items-center">
        <Marca claro />
      </span>

      <Ilustracao />

      <span className="relative block">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold ring-1 ring-white/15 backdrop-blur">
          <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgb(52_211_153)]" aria-hidden="true" />
          {t('inicio.selo')}
        </span>
        <h1 className="block text-[54px] font-extrabold leading-[1.02] tracking-tight">
          {t('inicio.titulo1')}
          <br />
          <span className="texto-gradiente">{t('inicio.titulo2')}</span>
        </h1>
        <span className="mt-4 block max-w-sm text-xl leading-snug text-white/75">{t('inicio.texto')}</span>
      </span>

      <span className="relative mt-7 flex gap-2">
        {DESTAQUES.map((d) => (
          <span key={d.texto} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/[0.08] px-3 py-2 text-[13px] font-semibold text-white/85 ring-1 ring-white/10">
            <Icone nome={d.icone} className="size-4 text-ciano-300" />
            {t(d.texto)}
          </span>
        ))}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          aoComecar()
        }}
        className="relative mt-auto flex items-center gap-5 overflow-hidden rounded-[28px] bg-white py-4 pl-4 pr-6 text-left text-marca-950 shadow-[0_20px_50px_-15px_rgb(122_82_251/0.8)]"
      >
        <span className="animate-brilho absolute inset-0 bg-gradient-to-r from-transparent via-marca-100/70 to-transparent" aria-hidden="true" />
        <span className="relative flex size-16 shrink-0 items-center justify-center" aria-hidden="true">
          <span className="animate-pulsar absolute inset-0 rounded-full bg-marca-500/40" />
          <span className="gradiente-marca relative flex size-16 items-center justify-center rounded-full text-white">
            <Icone nome="toque" className="size-8" />
          </span>
        </span>
        <span className="relative">
          <span className="block text-2xl font-extrabold tracking-tight">{t('inicio.comecar')}</span>
          <span className="block text-base font-medium text-slate-500">{t('inicio.comecar.detalhe')}</span>
        </span>
        <Icone nome="seta" className="relative ml-auto size-7 text-marca-600" />
      </button>
    </section>
  )
}

/** Cartão de fatura e celular com QR, flutuando. */
function Ilustracao() {
  const t = useTexto()
  return (
    <span className="relative mx-auto my-auto block h-[300px] w-[400px]" aria-hidden="true">
      <span className="animate-flutuar absolute right-4 top-2 block [animation-delay:-2s]">
        <span className="block h-[250px] w-[150px] rotate-[10deg] rounded-[30px] bg-gradient-to-b from-white/25 to-white/5 p-2.5 ring-1 ring-white/30 backdrop-blur-md">
          <span className="flex h-full flex-col items-center justify-center gap-3 rounded-[22px] bg-marca-950/70">
            <span className="grid grid-cols-5 gap-1 rounded-xl bg-white p-2.5">
              {[1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1].map((v, i) => (
                <span key={i} className={`size-3 rounded-[3px] ${v ? 'bg-marca-950' : 'bg-transparent'}`} />
              ))}
            </span>
            <span className="h-1.5 w-16 rounded-full bg-white/30" />
            <span className="h-1.5 w-10 rounded-full bg-white/20" />
          </span>
        </span>
      </span>

      <span className="animate-flutuar absolute left-0 top-14 block">
        <span className="block w-[250px] -rotate-[5deg] rounded-[28px] bg-white p-6 text-slate-900 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]">
          <span className="flex items-center justify-between">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-marca-50 text-marca-600">
              <Icone nome="fatura" className="size-6" />
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{t('inicio.ilustracao.pago')}</span>
          </span>
          <span className="mt-4 block text-sm font-medium text-slate-400">{t('inicio.ilustracao.fatura')}</span>
          <span className="block text-3xl font-extrabold tracking-tight">R$ 99,90</span>
          <span className="mt-4 block h-2 w-full rounded-full bg-slate-100" />
          <span className="mt-2 block h-2 w-2/3 rounded-full bg-slate-100" />
        </span>
        <span className="animate-estourar absolute -right-5 -top-5 flex size-14 items-center justify-center rounded-full bg-emerald-400 text-white shadow-[0_10px_30px_-5px_rgb(52_211_153/0.8)] ring-4 ring-marca-950 [animation-delay:0.6s]">
          <Icone nome="check" className="size-7" espessura={3} />
        </span>
      </span>
    </span>
  )
}
