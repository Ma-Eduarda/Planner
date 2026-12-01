const TELAS = [
  { id: 'semana', nome: 'Semana' },
  { id: 'calendario', nome: 'Calendário' },
  { id: 'hoje', nome: 'Hoje' },
  { id: 'categorias', nome: 'Categorias' },
  { id: 'concluidas', nome: 'Concluídas' },
]

export default function Menu({ usuario, tela, aoMudarTela, aoSair }) {
  return (
    <aside className="menu">
      <div className="marca">Planner</div>
      <nav className="menu-lista" aria-label="Principal">
        {TELAS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tela === item.id ? 'menu-botao ativo' : 'menu-botao'}
            onClick={() => aoMudarTela(item.id)}
          >
            {item.nome}
          </button>
        ))}
      </nav>
      <div className="menu-usuario">
        <span className="menu-nome">{usuario.nome}</span>
        <button type="button" className="menu-botao" onClick={aoSair}>
          Sair
        </button>
      </div>
    </aside>
  )
}
