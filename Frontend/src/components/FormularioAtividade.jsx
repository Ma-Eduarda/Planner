import { useEffect, useRef, useState } from 'react'
import { CATEGORIA_INICIAL } from '../utils/categorias.js'
import NovaCategoria from './NovaCategoria.jsx'

const FREQUENCIAS = { daily: 'Diária', weekly: 'Semanal', monthly: 'Mensal' }

export default function FormularioAtividade({
  atividade,
  dataInicial,
  categorias,
  aoCriarCategoria,
  aoSalvar,
  aoExcluir,
  aoFechar,
}) {
  const editando = Boolean(atividade)
  const [campos, setCampos] = useState({
    titulo: atividade?.titulo ?? '',
    descricao: atividade?.descricao ?? '',
    data: atividade?.data ?? dataInicial ?? '',
    hora: atividade?.hora ?? '',
    categoria: atividade?.categoria ?? CATEGORIA_INICIAL,
    frequencia: atividade?.frequencia ?? 'weekly',
  })
  const [criandoCategoria, setCriandoCategoria] = useState(false)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const campoTitulo = useRef(null)

  useEffect(() => {
    campoTitulo.current?.focus()
  }, [])

  // Fecha o formulário ao apertar Esc
  useEffect(() => {
    const aoApertarTecla = (evento) => {
      if (evento.key === 'Escape') aoFechar()
    }
    document.addEventListener('keydown', aoApertarTecla)
    return () => document.removeEventListener('keydown', aoApertarTecla)
  }, [aoFechar])

  const mudar = (campo) => (evento) => setCampos({ ...campos, [campo]: evento.target.value })

  // Cria a categoria nova e já deixa ela selecionada
  function criarCategoria(nome, cor) {
    const criada = aoCriarCategoria(nome, cor)
    setCampos({ ...campos, categoria: criada })
    setCriandoCategoria(false)
  }

  async function enviar(evento) {
    evento.preventDefault()
    setOcupado(true)
    setErro('')
    try {
      await aoSalvar({ ...campos, titulo: campos.titulo.trim() }, atividade?.id)
    } catch (e) {
      setErro(e.message)
      setOcupado(false)
    }
  }

  async function excluir() {
    if (!window.confirm('Excluir esta atividade?')) return
    setOcupado(true)
    try {
      await aoExcluir(atividade.id)
    } catch (e) {
      setErro(e.message)
      setOcupado(false)
    }
  }

  return (
    <div
      className="fundo-modal"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) aoFechar()
      }}
    >
      <form className="janela" role="dialog" aria-modal="true" aria-labelledby="titulo-janela" onSubmit={enviar}>
        <h2 id="titulo-janela">{editando ? 'Editar atividade' : 'Nova atividade'}</h2>

        <label className="campo">
          Título
          <input ref={campoTitulo} value={campos.titulo} onChange={mudar('titulo')} maxLength={150} required />
        </label>

        <label className="campo">
          Descrição
          <textarea value={campos.descricao} onChange={mudar('descricao')} rows={3} />
        </label>

        <div className="linha">
          <label className="campo">
            Data
            <input type="date" value={campos.data} onChange={mudar('data')} required />
          </label>
          <label className="campo">
            Hora
            <input type="time" value={campos.hora} onChange={mudar('hora')} />
          </label>
        </div>

        <div className="linha">
          <label className="campo">
            Categoria
            <select value={campos.categoria} onChange={mudar('categoria')}>
              {categorias.map((categoria) => (
                <option key={categoria.nome} value={categoria.nome}>
                  {categoria.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="campo">
            Frequência
            <select value={campos.frequencia} onChange={mudar('frequencia')}>
              {Object.entries(FREQUENCIAS).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
        </div>

        {criandoCategoria ? (
          <NovaCategoria aoCriar={criarCategoria} aoCancelar={() => setCriandoCategoria(false)} />
        ) : (
          <button type="button" className="link" onClick={() => setCriandoCategoria(true)}>
            + Nova categoria
          </button>
        )}

        {erro && (
          <p className="aviso erro" role="alert">
            {erro}
          </p>
        )}

        <div className="botoes-janela">
          {editando && (
            <button type="button" className="botao perigo" onClick={excluir} disabled={ocupado}>
              Excluir
            </button>
          )}
          <span className="espaco" />
          <button type="button" className="botao" onClick={aoFechar} disabled={ocupado}>
            Cancelar
          </button>
          <button type="submit" className="botao destaque" disabled={ocupado}>
            {editando ? 'Salvar alterações' : 'Criar atividade'}
          </button>
        </div>
      </form>
    </div>
  )
}
