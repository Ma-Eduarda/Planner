// Categorias das atividades. As três primeiras são fixas; as outras o usuário cria
// e ficam guardadas no navegador (localStorage). No backend a categoria é só um texto.

const CHAVE = 'planner.categorias'
const COR_SEM_CATEGORIA = '#5F5578'
const PALETA = ['#0E8A6D', '#C2570C', '#B3261E', '#1D7FA3', '#7A6A00', '#5B5BD6']

export const CATEGORIA_INICIAL = 'Pessoal'

export const CATEGORIAS_PADRAO = [
  { nome: 'Estudo', cor: '#6D3BD2' },
  { nome: 'Trabalho', cor: '#2F5BD3' },
  { nome: 'Pessoal', cor: '#C13C8A' },
]

function lerPersonalizadas() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

// Escolhe sempre a mesma cor para o mesmo nome
function corPeloNome(nome) {
  const soma = [...nome].reduce((total, letra) => total + letra.charCodeAt(0), 0)
  return PALETA[soma % PALETA.length]
}

// Padrão + criadas pelo usuário + as que já existem nas atividades (caso o navegador tenha sido limpo)
export function listarCategorias(atividades = []) {
  const lista = [...CATEGORIAS_PADRAO, ...lerPersonalizadas()]
  for (const atividade of atividades) {
    const existe = lista.some((categoria) => categoria.nome === atividade.categoria)
    if (atividade.categoria && !existe) {
      lista.push({ nome: atividade.categoria, cor: corPeloNome(atividade.categoria) })
    }
  }
  return lista
}

export function adicionarCategoria(nome, cor) {
  const nomeLimpo = nome.trim()
  if (!nomeLimpo) throw new Error('Digite o nome da categoria')

  const personalizadas = lerPersonalizadas()
  const jaExiste = [...CATEGORIAS_PADRAO, ...personalizadas].some(
    (categoria) => categoria.nome.toLowerCase() === nomeLimpo.toLowerCase(),
  )
  if (jaExiste) throw new Error('Essa categoria já existe')

  personalizadas.push({ nome: nomeLimpo, cor })
  try {
    localStorage.setItem(CHAVE, JSON.stringify(personalizadas))
  } catch {
    // sem armazenamento: a categoria vale só para esta atividade
  }
  return nomeLimpo
}

export function corDaCategoria(nome, categorias) {
  const categoria = categorias.find((item) => item.nome === nome)
  return categoria ? categoria.cor : COR_SEM_CATEGORIA
}
