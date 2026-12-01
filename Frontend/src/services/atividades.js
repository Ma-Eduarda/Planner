import { chamar } from './cliente.js'

// Traduz os campos do backend (title, due_date...) para português e de volta.

// Backend -> front
function converterDoBack(atividade) {
  return {
    id: atividade.id,
    titulo: atividade.title,
    descricao: atividade.description ?? '',
    frequencia: atividade.frequency,
    data: atividade.due_date,
    hora: atividade.due_time ? atividade.due_time.slice(0, 5) : '',
    categoria: atividade.category,
    concluida: atividade.status === 'completed',
  }
}

// Front -> backend
function converterParaBack(campos) {
  return {
    title: campos.titulo,
    description: campos.descricao || null,
    frequency: campos.frequencia,
    due_date: campos.data || null,
    due_time: campos.hora || null,
    category: campos.categoria,
  }
}

export const servicoAtividades = {
  async listar() {
    const { dados, cache } = await chamar('/activities')
    const atividades = dados.map(converterDoBack)
    // Ordena por data e, dentro do dia, por hora (sem data vai para o fim)
    atividades.sort(
      (a, b) =>
        (a.data ?? '9999').localeCompare(b.data ?? '9999') ||
        (a.hora || '99:99').localeCompare(b.hora || '99:99'),
    )
    return { atividades, cache }
  },
  criar: (campos) => chamar('/activities', 'POST', converterParaBack(campos)),
  editar: (id, campos) => chamar(`/activities/${id}`, 'PATCH', converterParaBack(campos)),
  concluir: (id, concluida) =>
    chamar(`/activities/${id}`, 'PATCH', { status: concluida ? 'completed' : 'pending' }),
  excluir: (id) => chamar(`/activities/${id}`, 'DELETE'),
}
