import { chamar } from './cliente.js'

// Backend -> front
function converterUsuario({ dados }) {
  return { id: dados.id, nome: dados.name, email: dados.email }
}

export const servicoUsuarios = {
  async cadastrar(campos) {
    const resposta = await chamar('/auth/register', 'POST', {
      name: campos.nome,
      email: campos.email,
      password: campos.senha,
    })
    return converterUsuario(resposta)
  },
  async entrar(campos) {
    const resposta = await chamar('/auth/login', 'POST', { email: campos.email, password: campos.senha })
    return converterUsuario(resposta)
  },
  async quemSou() {
    return converterUsuario(await chamar('/auth/me'))
  },
  sair: () => chamar('/auth/logout', 'POST'),
}
