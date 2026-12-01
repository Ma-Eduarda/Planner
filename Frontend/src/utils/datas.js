// Funções simples para trabalhar com datas.

export const NOMES_MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

export const NOMES_DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

// Date -> '2026-11-29'
export function formatarData(data) {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

// '2026-11-29' -> Date
export function converterData(texto) {
  const [ano, mes, dia] = texto.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

// '2026-11-29' -> '29/11/2026'
export function formatarDataBR(texto) {
  if (!texto) return ''
  const [ano, mes, dia] = texto.split('-')
  return `${dia}/${mes}/${ano}`
}

export function somarDias(data, quantidade) {
  const nova = new Date(data)
  nova.setDate(nova.getDate() + quantidade)
  return nova
}

// Os 7 dias da semana (segunda a domingo) que contêm a data informada
export function diasDaSemana(data) {
  const diaDaSemana = data.getDay() // 0 = domingo
  const voltarAteSegunda = diaDaSemana === 0 ? -6 : 1 - diaDaSemana
  const segunda = somarDias(data, voltarAteSegunda)
  return [0, 1, 2, 3, 4, 5, 6].map((posicao) => somarDias(segunda, posicao))
}

// Os dias do mês. Antes do dia 1 entram valores null, para alinhar com o dia da semana.
export function diasDoMes(data) {
  const ano = data.getFullYear()
  const mes = data.getMonth()
  const primeiro = new Date(ano, mes, 1)
  const totalDeDias = new Date(ano, mes + 1, 0).getDate()
  const espacosVazios = (primeiro.getDay() + 6) % 7 // segunda = 0

  const dias = []
  for (let i = 0; i < espacosVazios; i++) dias.push(null)
  for (let dia = 1; dia <= totalDeDias; dia++) dias.push(new Date(ano, mes, dia))
  return dias
}
