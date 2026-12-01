import { formatarDataBR } from '../utils/datas.js'
import { corDaCategoria } from '../utils/categorias.js'

export default function ItemAtividade({ atividade, categorias, aoAbrir, aoAlternar, mostrarData = false }) {
  const detalhes = [mostrarData ? formatarDataBR(atividade.data) : '', atividade.hora]
    .filter(Boolean)
    .join(' às ')

  return (
    <div className={atividade.concluida ? 'item concluida' : 'item'}>
      <input
        type="checkbox"
        checked={atividade.concluida}
        onChange={() => aoAlternar(atividade)}
        aria-label={`Concluir ${atividade.titulo}`}
      />
      <button type="button" className="item-texto" onClick={() => aoAbrir(atividade)}>
        <span>
          <span
            className="ponto"
            style={{ background: corDaCategoria(atividade.categoria, categorias) }}
            aria-hidden="true"
          />
          {atividade.titulo}
        </span>
        {detalhes && <small>{detalhes}</small>}
      </button>
    </div>
  )
}
