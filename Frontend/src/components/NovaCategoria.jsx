import { useState } from 'react'

// Mini formulário para criar uma categoria (nome + cor)
export default function NovaCategoria({ aoCriar, aoCancelar }) {
  const [nome, setNome] = useState('')
  const [cor, setCor] = useState('#0E8A6D')
  const [erro, setErro] = useState('')

  function adicionar() {
    try {
      aoCriar(nome, cor)
      setNome('')
      setErro('')
    } catch (e) {
      setErro(e.message)
    }
  }

  // Enter adiciona a categoria sem enviar o formulário da atividade
  function aoApertarTecla(evento) {
    if (evento.key === 'Enter') {
      evento.preventDefault()
      adicionar()
    }
  }

  return (
    <div className="nova-categoria">
      <div className="linha">
        <label className="campo">
          Nome da categoria
          <input value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={aoApertarTecla} maxLength={50} />
        </label>
        <label className="campo campo-cor">
          Cor
          <input type="color" value={cor} onChange={(e) => setCor(e.target.value)} />
        </label>
      </div>
      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      <div className="acoes">
        <button type="button" className="botao destaque" onClick={adicionar}>
          Adicionar categoria
        </button>
        {aoCancelar && (
          <button type="button" className="botao" onClick={aoCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </div>
  )
}
