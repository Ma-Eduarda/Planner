import ItemAtividade from '../components/ItemAtividade.jsx'

export default function Concluidas({ atividades, categorias, aoAbrir, aoAlternar }) {
  // Só as concluídas, da mais recente para a mais antiga
  const concluidas = atividades
    .filter((atividade) => atividade.concluida)
    .sort((a, b) => (b.data ?? '').localeCompare(a.data ?? ''))

  return (
    <>
      <div>
        <h1>Concluídas</h1>
        <p className="subtitulo">Desmarque a caixa para voltar uma atividade para pendente.</p>
      </div>

      <div className="lista">
        {concluidas.length === 0 && <p className="vazio">Nenhuma atividade concluída ainda.</p>}
        {concluidas.map((atividade) => (
          <ItemAtividade
            key={atividade.id}
            atividade={atividade}
            categorias={categorias}
            aoAbrir={aoAbrir}
            aoAlternar={aoAlternar}
            mostrarData
          />
        ))}
      </div>
    </>
  )
}
