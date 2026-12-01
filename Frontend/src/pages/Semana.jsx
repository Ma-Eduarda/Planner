import { useState } from 'react'
import ItemAtividade from '../components/ItemAtividade.jsx'
import Legenda from '../components/Legenda.jsx'
import NavegacaoPeriodo from '../components/NavegacaoPeriodo.jsx'
import { NOMES_DIAS, NOMES_MESES, diasDaSemana, formatarData, somarDias } from '../utils/datas.js'

export default function Semana({ atividades, categorias, aoNova, aoAbrir, aoAlternar }) {
  const [referencia, setReferencia] = useState(new Date())
  const dias = diasDaSemana(referencia)
  const hoje = formatarData(new Date())

  const primeiro = dias[0]
  const ultimo = dias[6]
  const titulo =
    `Semana de ${primeiro.getDate()} de ${NOMES_MESES[primeiro.getMonth()]} ` +
    `a ${ultimo.getDate()} de ${NOMES_MESES[ultimo.getMonth()]}`

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>{titulo}</h1>
          <Legenda categorias={categorias} />
        </div>
        <div className="acoes">
          <NavegacaoPeriodo
            aoVoltar={() => setReferencia(somarDias(referencia, -7))}
            aoAvancar={() => setReferencia(somarDias(referencia, 7))}
            aoIrParaHoje={() => setReferencia(new Date())}
            rotuloVoltar="Semana anterior"
            rotuloAvancar="Próxima semana"
          />
          <button type="button" className="botao destaque" onClick={() => aoNova(hoje)}>
            + Nova atividade
          </button>
        </div>
      </div>

      <div className="semana">
        {dias.map((dia, posicao) => {
          const data = formatarData(dia)
          const atividadesDoDia = atividades.filter((atividade) => atividade.data === data)
          return (
            <section key={data} className={data === hoje ? 'dia hoje' : 'dia'}>
              <div className="dia-topo">
                <div>
                  <div className="dia-nome">{NOMES_DIAS[posicao]}</div>
                  <div className="dia-numero">{dia.getDate()}</div>
                </div>
                <button
                  type="button"
                  className="botao pequeno"
                  onClick={() => aoNova(data)}
                  aria-label={`Adicionar atividade no dia ${dia.getDate()}`}
                >
                  +
                </button>
              </div>
              {atividadesDoDia.map((atividade) => (
                <ItemAtividade
                  key={atividade.id}
                  atividade={atividade}
                  categorias={categorias}
                  aoAbrir={aoAbrir}
                  aoAlternar={aoAlternar}
                />
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
