import { useEffect, useState } from 'react'
import Login from './pages/Login.jsx'
import Painel from './pages/Painel.jsx'
import { servicoUsuarios } from './services/usuarios.js'

// Cuida só do usuário: mostra o login ou, se já estiver logado, o painel
export default function App() {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  // Ao abrir o site, descobre se já existe um usuário logado
  useEffect(() => {
    servicoUsuarios
      .quemSou()
      .then(setUsuario)
      .catch(() => {})
      .finally(() => setCarregando(false))
  }, [])

  async function sair() {
    try {
      await servicoUsuarios.sair()
    } finally {
      setUsuario(null)
    }
  }

  if (carregando) return <p className="carregando">Carregando…</p>
  if (!usuario) return <Login aoEntrar={setUsuario} />
  return <Painel usuario={usuario} aoSair={sair} />
}
