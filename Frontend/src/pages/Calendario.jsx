import { useState } from 'react'
import ItemAtividade from '../components/ItemAtividade.jsx'
import Legenda from '../components/Legenda.jsx'
import NavegacaoPeriodo from '../components/NavegacaoPeriodo.jsx'
import { corDaCategoria } from '../utils/categorias.js'
import { NOMES_DIAS, NOMES_MESES, converterData, diasDoMes, formatarData } from '../utils/datas.js'

export default function Calendario({ atividades, categorias, aoNova, aoAbrir, aoAlternar }) {
  const hoje = formatarData(new Date())
  const [mes, setMes] = useState(new Date())
  const [selecionado, setSelecionado] = useState(hoje)

  const dias = diasDoMes(mes)
  const dataSelecionada = converterData(selecionado)
  const atividadesDoDiaSelecionado = atividades.filter((atividade) => atividade.data === selecionado)

  function mudarMes(quantidade) {
    const novoMes = new Date(mes.getFullYear(), mes.getMonth() + quantidade, 1)
    setMes(novoMes)
    setSelecionado(formatarData(novoMes))
  }

  function voltarParaHoje() {
    setMes(new Date())
    setSelecionado(hoje)
  }

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>
            {NOMES_MESES[mes.getMonth()]} de {mes.getFullYear()}
          </h1>
          <Legenda categorias={categorias} />
        </div>
        <div className="acoes">
          <NavegacaoPeriodo
            aoVoltar={() => mudarMes(-1)}
            aoAvancar={() => mudarMes(1)}
            aoIrParaHoje={voltarParaHoje}
            rotuloVoltar="Mês anterior"
            rotuloAvancar="Próximo mês"
          />
          <button type="button" className="botao destaque" onClick={() => aoNova(selecionado)}>
            + Nova atividade
          </button>
        </div>
      </div>

      <div className="calendario-area">
        <div className="calendario">
          <div className="grade" aria-hidden="true">
            {NOMES_DIAS.map((nome) => (
              <div key={nome} className="nome-dia-semana">
                {nome}
              </div>
            ))}
          </div>

          <div className="grade">
            {dias.map((dia, indice) => {
              if (dia === null) return <div key={`vazio-${indice}`} className="celula vazia" />

              const data = formatarData(dia)
              const atividadesDoDia = atividades.filter((atividade) => atividade.data === data)
              let classes = 'celula'
              if (data === hoje) classes += ' hoje'
              if (data === selecionado) classes += ' selecionada'

              return (
                <button key={data} type="button" className={classes} onClick={() => setSelecionado(data)}>
                  <b>{dia.getDate()}</b>
                  {atividadesDoDia.slice(0, 3).map((atividade) => (
                    <span key={atividade.id} className={atividade.concluida ? 'mini concluida' : 'mini'}>
                      <span
                        className="ponto"
                        style={{ background: corDaCategoria(atividade.categoria, categorias) }}
                        aria-hidden="true"
                      />
                      {atividade.titulo}
                    </span>
                  ))}
                  {atividadesDoDia.length > 3 && <span className="mais">+{atividadesDoDia.length - 3}</span>}
                </button>
              )
            })}
          </div>
        </div>

        <aside className="painel-dia" aria-label="Atividades do dia selecionado">
          <div className="painel-titulo">
            {dataSelecionada.getDate()} de {NOMES_MESES[dataSelecionada.getMonth()]}
          </div>
          {atividadesDoDiaSelecionado.length === 0 && <p className="vazio">Nenhuma atividade neste dia.</p>}
          {atividadesDoDiaSelecionado.map((atividade) => (
            <ItemAtividade
              key={atividade.id}
              atividade={atividade}
              categorias={categorias}
              aoAbrir={aoAbrir}
              aoAlternar={aoAlternar}
            />
          ))}
          <button type="button" className="botao" onClick={() => aoNova(selecionado)}>
            + Adicionar neste dia
          </button>
        </aside>
      </div>
    </>
  )
}
