import { useMemo } from 'react'
import { ARESTAS_DISCRETAS, DIMENSOES, GRADE, POSICOES, arestas, centro, segmento } from '../estado/diagrama.js'
import { Icone } from './Icone.jsx'

const CODIGO = 'https://github.com/earvelino2/totem-autoatendimento-demo/blob/main/src/estado/atendimento.js'
const ARESTAS = arestas()
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

/**
 * Painel de bastidores: a máquina de estados desenhada a partir da
 * tabela de transições, com a tela atual acesa, e o registro das ações
 * despachadas (dados sensíveis já chegam mascarados).
 */
export default function Bastidores({ tela, registro, aoFechar, layout = 'coluna' }) {
  const ultima = registro.find((r) => r.aceita && r.de !== r.para)
  const visitadas = useMemo(() => new Set(registro.filter((r) => r.aceita).flatMap((r) => [r.de, r.para])), [registro])
  const ignoradas = registro.filter((r) => !r.aceita).length
  const coluna = layout === 'coluna'

  return (
    <section
      aria-labelledby="bastidores-titulo"
      className={`animate-surgir flex min-h-0 flex-col rounded-[28px] bg-white/[0.035] p-5 ring-1 ring-white/10 backdrop-blur ${coluna ? 'h-full' : ''}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ciano-300">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="animate-pulsar absolute inset-0 rounded-full bg-ciano-400" />
              <span className="relative size-2 rounded-full bg-ciano-400" />
            </span>
            Ao vivo
          </p>
          <h2 id="bastidores-titulo" className="mt-1 text-xl font-extrabold tracking-tight text-white">
            Bastidores
          </h2>
        </div>
        <button
          type="button"
          onClick={aoFechar}
          aria-label="Fechar bastidores"
          className="flex size-9 items-center justify-center rounded-full text-slate-400 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-ciano-400"
        >
          <Icone nome="fechar" className="size-4" />
        </button>
      </header>

      <div className={`mt-4 flex min-h-0 flex-1 gap-5 ${coluna ? 'flex-col' : 'flex-col md:flex-row'}`}>
        <figure className={`shrink-0 ${coluna ? '' : 'md:w-[min(100%,380px)]'}`}>
          <Diagrama tela={tela} ultima={ultima} visitadas={visitadas} />
          <figcaption className="mt-2 text-xs leading-relaxed text-slate-400">
            Gerado da{' '}
            <a href={CODIGO} target="_blank" rel="noreferrer" className="font-semibold text-marca-200 underline decoration-marca-200/30 underline-offset-2 hover:text-white">
              tabela de transições
            </a>{' '}
            do código; ação fora da tela prevista é ignorada.
          </figcaption>
        </figure>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-baseline justify-between border-b border-white/10 pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Ações despachadas</h3>
            <p className="text-xs tabular-nums text-slate-500">
              {registro.length} · <span className={ignoradas ? 'text-amber-300' : ''}>{ignoradas} ignoradas</span>
            </p>
          </div>
          <Registro registro={registro} coluna={coluna} />
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Icone nome="cadeado" className="size-3" />
            CPF mascarado, senha nunca registrada
          </p>
        </div>
      </div>
    </section>
  )
}

function Diagrama({ tela, ultima, visitadas }) {
  return (
    <svg viewBox={`0 0 ${DIMENSOES.largura} ${DIMENSOES.altura}`} className="w-full" role="img" aria-label={`Máquina de estados do atendimento. Estado atual: ${tela}.`}>
      <defs>
        <marker id="seta" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" fill="rgb(148 163 184 / 0.55)" />
        </marker>
        <marker id="seta-ativa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" fill="#33dcf2" />
        </marker>
        <linearGradient id="no-ativo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a52fb" />
          <stop offset="1" stopColor="#0fc1dc" />
        </linearGradient>
        <filter id="brilho-no" x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {ARESTAS.map((a) => {
        const ativa = ultima && ((ultima.de === a.de && ultima.para === a.para) || (a.dupla && ultima.de === a.para && ultima.para === a.de))
        if (ativa || ARESTAS_DISCRETAS.has(`${a.de}>${a.para}`)) return null
        const s = segmento(a.de, a.para)
        return (
          <line key={`${a.de}-${a.para}`} {...s} stroke="rgb(148 163 184 / 0.28)" strokeWidth="1.2" markerEnd="url(#seta)" markerStart={a.dupla ? 'url(#seta)' : undefined} />
        )
      })}

      {/* A última transição por cima de todas, com o traço correndo no sentido dela */}
      {ultima && POSICOES[ultima.de] && POSICOES[ultima.para] && (
        <line key={ultima.seq} {...segmento(ultima.de, ultima.para)} stroke="#33dcf2" strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#seta-ativa)" className="animate-fluxo" />
      )}

      {Object.keys(POSICOES).map((nome) => {
        const [x, y] = centro(nome)
        const atual = nome === tela
        const visitada = visitadas.has(nome)
        return (
          <g key={nome} transform={`translate(${x - GRADE.largura / 2} ${y - GRADE.altura / 2})`}>
            {atual && <rect width={GRADE.largura} height={GRADE.altura} rx="13" fill="#33dcf2" opacity="0.55" filter="url(#brilho-no)" className="animate-pulse" />}
            <rect
              width={GRADE.largura}
              height={GRADE.altura}
              rx="13"
              fill={atual ? 'url(#no-ativo)' : visitada ? 'rgb(122 82 251 / 0.16)' : 'rgb(255 255 255 / 0.03)'}
              stroke={atual ? 'rgb(255 255 255 / 0.5)' : visitada ? 'rgb(181 163 255 / 0.45)' : 'rgb(255 255 255 / 0.12)'}
            />
            <text
              x={GRADE.largura / 2}
              y={GRADE.altura / 2 + 3.6}
              textAnchor="middle"
              fontSize="10.5"
              letterSpacing="0.01em"
              fontWeight={atual ? 700 : 500}
              fill={atual ? '#fff' : visitada ? '#d4caff' : 'rgb(148 163 184 / 0.8)'}
            >
              {nome}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function Registro({ registro, coluna }) {
  if (registro.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-500">Toque no totem para ver as ações chegando.</p>
  }
  return (
    <ol className={`mt-1 min-h-0 flex-1 overflow-y-auto rounded-lg pr-1 font-mono focus-visible:outline-2 focus-visible:outline-ciano-400 text-[12px] leading-tight ${coluna ? '' : 'max-h-72'}`} aria-label="Registro de ações, mais recente primeiro" tabIndex={0}>
      {registro.map((r) => (
        <li key={r.seq} className="animate-surgir grid grid-cols-[auto_1fr] gap-x-3 border-b border-white/[0.05] py-1.5">
          <span className="text-slate-500 tabular-nums">{r.em ? hora.format(r.em) : '--:--:--'}</span>
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className={`truncate font-semibold ${r.aceita ? 'text-marca-200' : 'text-amber-300/90'}`}>{r.tipo}</span>
              {!r.aceita && <span className="rounded bg-amber-400/15 px-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">ignorada</span>}
            </span>
            <span className="mt-0.5 block truncate text-slate-400">
              {r.aceita && r.de !== r.para ? (
                <>
                  {r.de} <span className="text-ciano-400">→</span> {r.para}
                </>
              ) : (
                <span className="text-slate-500">em {r.de}</span>
              )}
              {r.resumo && <span className="text-slate-500"> · {r.resumo}</span>}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
