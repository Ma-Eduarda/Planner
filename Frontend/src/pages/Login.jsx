import { useState } from 'react'
import { servicoUsuarios } from '../services/usuarios.js'

export default function Login({ aoEntrar }) {
  const [criandoConta, setCriandoConta] = useState(false)
  const [campos, setCampos] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const mudar = (campo) => (evento) => setCampos({ ...campos, [campo]: evento.target.value })

  async function enviar(evento) {
    evento.preventDefault()
    setOcupado(true)
    setErro('')
    try {
      const usuario = criandoConta
        ? await servicoUsuarios.cadastrar({ ...campos, nome: campos.nome.trim(), email: campos.email.trim() })
        : await servicoUsuarios.entrar({ email: campos.email.trim(), senha: campos.senha })
      aoEntrar(usuario)
    } catch (e) {
      setErro(e.message)
      setOcupado(false)
    }
  }

  return (
    <div className="entrada">
      <section className="entrada-destaque">
        <div className="marca">Planner</div>
        <h1>Organize sua semana, uma atividade por vez.</h1>
        <p>Cadastre, acompanhe e conclua suas atividades em um só lugar.</p>
      </section>

      <section className="entrada-lado">
        <form className="entrada-cartao" onSubmit={enviar}>
          <h2>{criandoConta ? 'Criar conta' : 'Entrar'}</h2>

          {criandoConta && (
            <label className="campo">
              Nome
              <input value={campos.nome} onChange={mudar('nome')} maxLength={100} autoComplete="name" required />
            </label>
          )}
          <label className="campo">
            E-mail
            <input
              type="email"
              value={campos.email}
              onChange={mudar('email')}
              placeholder="voce@email.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="campo">
            Senha
            <input
              type="password"
              value={campos.senha}
              onChange={mudar('senha')}
              minLength={criandoConta ? 6 : undefined}
              autoComplete={criandoConta ? 'new-password' : 'current-password'}
              required
            />
            {criandoConta && <small className="dica">Use pelo menos 6 caracteres.</small>}
          </label>

          {erro && (
            <p className="aviso erro" role="alert">
              {erro}
            </p>
          )}

          <button type="submit" className="botao destaque" disabled={ocupado}>
            {criandoConta ? 'Criar conta' : 'Entrar'}
          </button>

          <p className="troca">
            {criandoConta ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
            <button
              type="button"
              className="link"
              onClick={() => {
                setCriandoConta(!criandoConta)
                setErro('')
              }}
            >
              {criandoConta ? 'Entrar' : 'Criar conta'}
            </button>
          </p>
        </form>
      </section>
    </div>
  )
}
