export default function Legenda({ categorias }) {
  return (
    <ul className="legenda" aria-label="Categorias">
      {categorias.map((categoria) => (
        <li key={categoria.nome}>
          <span className="ponto" style={{ background: categoria.cor }} aria-hidden="true" />
          {categoria.nome}
        </li>
      ))}
    </ul>
  )
}
