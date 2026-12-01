import ItemAtividade from '../components/ItemAtividade.jsx'
import { NOMES_MESES, formatarData } from '../utils/datas.js'

export default function Hoje({ atividades, categorias, aoNova, aoAbrir, aoAlternar }) {
  const agora = new Date()
  const hoje = formatarData(agora)
  const atividadesDeHoje = atividades.filter((atividade) => atividade.data === hoje)
  const concluidas = atividadesDeHoje.filter((atividade) => atividade.concluida).length

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>
            Hoje, {agora.getDate()} de {NOMES_MESES[agora.getMonth()]}
          </h1>
          <p className="subtitulo">
            {atividadesDeHoje.length === 0
              ? 'Nenhuma atividade para hoje.'
              : `${concluidas} de ${atividadesDeHoje.length} concluídas.`}
          </p>
        </div>
        <button type="button" className="botao destaque" onClick={() => aoNova(hoje)}>
          + Nova atividade
        </button>
      </div>

      <div className="lista">
        {atividadesDeHoje.map((atividade) => (
          <ItemAtividade
            key={atividade.id}
            atividade={atividade}
            categorias={categorias}
            aoAbrir={aoAbrir}
            aoAlternar={aoAlternar}
          />
        ))}
      </div>
    </>
  )
}
