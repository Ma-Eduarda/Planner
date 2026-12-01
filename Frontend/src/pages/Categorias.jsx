import { useState } from 'react'
import ItemAtividade from '../components/ItemAtividade.jsx'
import NovaCategoria from '../components/NovaCategoria.jsx'

export default function Categorias({ atividades, categorias, aoNova, aoAbrir, aoAlternar, aoCriarCategoria }) {
  const [criandoCategoria, setCriandoCategoria] = useState(false)

  return (
    <>
      <div className="cabecalho">
        <h1>Categorias</h1>
        <div className="acoes">
          <button type="button" className="botao" onClick={() => setCriandoCategoria(!criandoCategoria)}>
            + Nova categoria
          </button>
          <button type="button" className="botao destaque" onClick={() => aoNova('')}>
            + Nova atividade
          </button>
        </div>
      </div>

      {criandoCategoria && (
        <NovaCategoria
          aoCriar={(nome, cor) => {
            aoCriarCategoria(nome, cor)
            setCriandoCategoria(false)
          }}
          aoCancelar={() => setCriandoCategoria(false)}
        />
      )}

      <div className="colunas">
        {categorias.map((categoria) => {
          const atividadesDaCategoria = atividades.filter((atividade) => atividade.categoria === categoria.nome)
          return (
            <section key={categoria.nome} className="coluna" aria-label={categoria.nome}>
              <h2>
                <span className="ponto" style={{ background: categoria.cor }} aria-hidden="true" />
                {categoria.nome} ({atividadesDaCategoria.length})
              </h2>
              {atividadesDaCategoria.length === 0 && <p className="vazio">Nenhuma atividade.</p>}
              {atividadesDaCategoria.map((atividade) => (
                <ItemAtividade
                  key={atividade.id}
                  atividade={atividade}
                  categorias={categorias}
                  aoAbrir={aoAbrir}
                  aoAlternar={aoAlternar}
                  mostrarData
                />
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
