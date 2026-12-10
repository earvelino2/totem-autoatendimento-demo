import { IDIOMAS } from '../estado/atendimento.js'
import { usePreferencias } from '../i18n/contexto.js'
import { Icone } from './Icone.jsx'

/** Idioma, modo acessível e som: sempre à mão, em qualquer tela do atendimento. */
export function BarraOpcoes({ idioma, aoMudarIdioma, acessivel, aoAlternarAcessivel, somLigado, aoAlternarSom }) {
  const { t } = usePreferencias()
  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label={t('opcoes.idioma')} className="flex h-11 items-center rounded-full bg-white/10 p-1 ring-1 ring-white/15">
        {IDIOMAS.map((i) => (
          <button
            key={i}
            type="button"
            lang={i}
            aria-pressed={i === idioma}
            onClick={() => aoMudarIdioma(i)}
            className={`h-9 w-10 rounded-full text-[13px] font-extrabold uppercase tracking-wide transition ${
              i === idioma ? 'bg-white text-marca-950 shadow' : 'text-white/75 hover:text-white'
            }`}
          >
            {i.toUpperCase()}
          </button>
        ))}
      </div>
      <BotaoIcone ativo={acessivel} rotulo={t('opcoes.acessivel')} onClick={aoAlternarAcessivel} icone="acessibilidade" />
      <BotaoIcone ativo={somLigado} rotulo={t('opcoes.som')} onClick={aoAlternarSom} icone={somLigado ? 'som' : 'mudo'} />
    </div>
  )
}

function BotaoIcone({ ativo, rotulo, onClick, icone }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      aria-label={rotulo}
      title={rotulo}
      onClick={onClick}
      className={`flex size-11 items-center justify-center rounded-full ring-1 transition active:scale-95 ${
        ativo ? 'bg-ciano-400 text-marca-950 ring-ciano-300' : 'bg-white/10 text-white/80 ring-white/15 hover:bg-white/20 hover:text-white'
      }`}
    >
      <Icone nome={icone} className="size-6" />
    </button>
  )
}
