// Botões "anterior", "hoje" e "próximo" usados na Semana e no Calendário
export default function NavegacaoPeriodo({ aoVoltar, aoAvancar, aoIrParaHoje, rotuloVoltar, rotuloAvancar }) {
  return (
    <div className="acoes" role="group" aria-label="Navegar entre períodos">
      <button type="button" className="botao quadrado" onClick={aoVoltar} aria-label={rotuloVoltar}>
        ‹
      </button>
      <button type="button" className="botao" onClick={aoIrParaHoje}>
        Hoje
      </button>
      <button type="button" className="botao quadrado" onClick={aoAvancar} aria-label={rotuloAvancar}>
        ›
      </button>
    </div>
  )
}
