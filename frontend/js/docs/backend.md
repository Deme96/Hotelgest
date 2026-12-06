# Documentação do Backend

## Visão Geral

O backend atual é um serviço Express básico para desenvolvimento local. Ele serve os arquivos estáticos do frontend e oferece uma rota de logout.

## Arquivos principais

- `server.js`
  - Configura o servidor Express.
  - Serves a aplicação frontend a partir do diretório raiz.
  - Expõe a rota `POST /api/logout`.

## Endpoints

### `POST /api/logout`

- Descrição: marca a sessão de logout e retorna sucesso.
- Resposta de sucesso:
  - `200 OK`
  - `{ message: 'Logout realizado com sucesso' }`

## Como rodar

1. Execute `npm install`.
2. Execute `npm start`.
3. Abra `http://localhost:8081`.

## Próximas melhorias

- Adicionar endpoints REST para autenticação, usuários, reservas e notificações.
- Integrar um banco de dados como SQLite, PostgreSQL ou MongoDB.
- Implementar gerenciamento de sessão e tokens JWT.
- Migrar a lógica de `localStorage` para endpoints do backend.
