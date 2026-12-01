# Planner (frontend)

Interface em React com Vite: **Login**, **Semana**, **Calendário**, **Hoje**, **Categorias** e **Concluídas**. Conversa com o backend pela rota `/api`.

## Como rodar

Com o backend já rodando (porta 5000):

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`. O Vite repassa as chamadas de `/api` para `http://localhost:5000` (arquivo `vite.config.js`).

## Pastas e arquivos

```text
src/
├── main.jsx                  Coloca o aplicativo na página
├── App.jsx                   Cuida do usuário: mostra o login ou o painel
├── styles.css                Cores e estilos do design em roxo
├── services/
│   ├── cliente.js            Faz a chamada HTTP e monta as mensagens de erro
│   ├── usuarios.js           Cadastro, login, sair e "quem sou eu"
│   └── atividades.js         Listar, criar, editar e excluir (traduz os campos para português)
├── pages/                    Telas
│   ├── Login.jsx             Entrar e criar conta
│   ├── Painel.jsx            Área logada: guarda as atividades e escolhe a tela
│   ├── Semana.jsx            Os 7 dias da semana
│   ├── Calendario.jsx        O mês inteiro e o painel do dia escolhido
│   ├── Hoje.jsx              Atividades de hoje
│   ├── Categorias.jsx        Atividades agrupadas por categoria + criar categoria
│   └── Concluidas.jsx        Atividades já concluídas
├── components/               Pedaços reutilizáveis
│   ├── Menu.jsx              Menu lateral, com o nome do usuário e o botão Sair
│   ├── ItemAtividade.jsx     Uma atividade na lista
│   ├── FormularioAtividade.jsx   Janela de criar, editar e excluir
│   ├── NovaCategoria.jsx     Mini formulário (nome + cor) para criar categoria
│   ├── Legenda.jsx           Lista de categorias com as cores
│   └── NavegacaoPeriodo.jsx  Botões anterior, hoje e próximo
└── utils/
    ├── datas.js              Funções de datas (semana e mês)
    └── categorias.js         Categorias fixas e criadas pelo usuário
```

## Categorias

Existem três categorias fixas (Estudo, Trabalho e Pessoal). Para criar outras, use **+ Nova categoria** no formulário da atividade ou na tela **Categorias**: escolha o nome e a cor. No backend a categoria é só um texto, e a lista de categorias criadas fica guardada no navegador (`localStorage`). Se o navegador for limpo, as categorias que já estão em atividades continuam aparecendo, só que com uma cor automática.

## Cache visível

O rodapé mostra `Cache: HIT` (a lista veio do Redis/ElastiCache) ou `Cache: MISS` (veio do banco/RDS).

## Publicar na AWS

```bash
npm run build
```

Copie o conteúdo da pasta `dist/` para `/var/www/planner` na EC2 e configure o Nginx:

```nginx
server {
  listen 80;
  root /var/www/planner;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
  }
}
```
