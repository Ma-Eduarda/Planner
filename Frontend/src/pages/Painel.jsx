import { useEffect, useState } from 'react'
import FormularioAtividade from '../components/FormularioAtividade.jsx'
import Menu from '../components/Menu.jsx'
import { servicoAtividades } from '../services/atividades.js'
import { adicionarCategoria, listarCategorias } from '../utils/categorias.js'
import Calendario from './Calendario.jsx'
import Categorias from './Categorias.jsx'
import Concluidas from './Concluidas.jsx'
import Hoje from './Hoje.jsx'
import Semana from './Semana.jsx'

// Cada nome de tela aponta para o arquivo que a desenha
const TELAS = {
  semana: Semana,
  calendario: Calendario,
  hoje: Hoje,
  categorias: Categorias,
  concluidas: Concluidas,
}

// Área do usuário logado: guarda as atividades e escolhe a tela
export default function Painel({ usuario, aoSair }) {
  const [tela, setTela] = useState('semana')
  const [atividades, setAtividades] = useState([])
  const [origemCache, setOrigemCache] = useState(null)
  const [erro, setErro] = useState('')
  const [formulario, setFormulario] = useState(null) // null = fechado
  const [, setVersaoCategorias] = useState(0) // muda quando uma categoria é criada, para redesenhar a tela

  const categorias = listarCategorias(atividades)

  useEffect(() => {
    carregarAtividades()
  }, [])

  function tratarErro(e) {
    if (e.status === 401) aoSair() // o login expirou
    else setErro(e.message)
  }

  async function carregarAtividades() {
    try {
      const { atividades: lista, cache } = await servicoAtividades.listar()
      setAtividades(lista)
      setOrigemCache(cache)
      setErro('')
    } catch (e) {
      tratarErro(e)
    }
  }

  async function salvarAtividade(campos, id) {
    if (id) await servicoAtividades.editar(id, campos)
    else await servicoAtividades.criar(campos)
    setFormulario(null)
    await carregarAtividades()
  }

  async function excluirAtividade(id) {
    await servicoAtividades.excluir(id)
    setFormulario(null)
    await carregarAtividades()
  }

  async function alternarConclusao(atividade) {
    try {
      await servicoAtividades.concluir(atividade.id, !atividade.concluida)
      await carregarAtividades()
    } catch (e) {
      tratarErro(e)
    }
  }

  function criarCategoria(nome, cor) {
    const criada = adicionarCategoria(nome, cor)
    setVersaoCategorias((versao) => versao + 1)
    return criada
  }

  const TelaAtual = TELAS[tela]

  return (
    <div className="aplicativo">
      <Menu usuario={usuario} tela={tela} aoMudarTela={setTela} aoSair={aoSair} />
      <main className="principal">
        {erro && (
          <p className="aviso erro" role="alert">
            {erro}
          </p>
        )}
        <TelaAtual
          atividades={atividades}
          categorias={categorias}
          aoNova={(data) => setFormulario({ dataInicial: data })}
          aoAbrir={(atividade) => setFormulario({ atividade })}
          aoAlternar={alternarConclusao}
          aoCriarCategoria={criarCategoria}
        />
        {origemCache && <p className="nota-cache">Cache: {origemCache}</p>}
      </main>

      {formulario && (
        <FormularioAtividade
          atividade={formulario.atividade}
          dataInicial={formulario.dataInicial}
          categorias={categorias}
          aoCriarCategoria={criarCategoria}
          aoSalvar={salvarAtividade}
          aoExcluir={excluirAtividade}
          aoFechar={() => setFormulario(null)}
        />
      )}
    </div>
  )
}
