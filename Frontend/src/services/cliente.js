// Faz as chamadas HTTP para o backend (Flask). O login fica em um cookie,
// que o navegador envia sozinho em cada chamada.

const BASE = '/api/v1'

// O backend usa nomes em inglês nos campos; aqui eles aparecem em português nas mensagens de erro
const NOMES_DOS_CAMPOS = {
  name: 'Nome',
  email: 'E-mail',
  password: 'Senha',
  title: 'Título',
  description: 'Descrição',
  frequency: 'Frequência',
  due_date: 'Data',
  due_time: 'Hora',
  category: 'Categoria',
}

function montarMensagemDeErro(corpo) {
  if (corpo?.details?.length) {
    return corpo.details
      .map((detalhe) => {
        const campo = detalhe.loc?.[0]
        return `${NOMES_DOS_CAMPOS[campo] ?? campo ?? 'Campo'}: ${detalhe.msg}`
      })
      .join('. ')
  }
  return corpo?.error ?? 'Erro inesperado'
}

export async function chamar(caminho, metodo = 'GET', corpo) {
  const opcoes = { method: metodo, headers: {} }
  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json'
    opcoes.body = JSON.stringify(corpo)
  }

  let resposta
  try {
    resposta = await fetch(BASE + caminho, opcoes)
  } catch {
    throw new Error('Não foi possível conectar ao servidor')
  }

  const cache = resposta.headers.get('X-Cache') // HIT (veio do cache) ou MISS (veio do banco)
  if (resposta.status === 204) return { dados: null, cache }

  const corpoDaResposta = await resposta.json().catch(() => null)
  if (!resposta.ok) {
    const erro = new Error(montarMensagemDeErro(corpoDaResposta))
    erro.status = resposta.status
    throw erro
  }
  return { dados: corpoDaResposta?.data ?? null, cache }
}
