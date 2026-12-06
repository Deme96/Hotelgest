# Documentação do Frontend

## Visão Geral

O frontend da Gestão Hotelar é uma SPA construída em JavaScript puro, usando módulos ES6. A navegação é baseada em hash (`window.location.hash`) e renderiza o conteúdo principal dinamicamente em `#app`.

## Principais componentes

- `js/router.js`
  - Carrega páginas de cliente e administração.
  - Renderiza a `topbar` administrativa e o `sidebar`.
  - Redireciona para o formulário de login quando necessário.

- `js/store.js`
  - Gerencia estado de usuário, dados de reserva, inventário, notificações e configurações.
  - Usa `localStorage` para persistência local.
  - Possui métodos CRUD e logs de sistema.

- `js/components/topbar.js`
  - Barra superior administrativa.
  - Exibe nome do usuário e botão de logout.

- `js/components/sidebar.js`
  - Menu de navegação administrativo.
  - Inclui opção de logout.

- `js/notifications.js`
  - Simula notificações em tempo real.
  - Controla badge, dropdown e toasts.

- `js/pages/client.js`
  - Página pública do cliente com informações do hotel, tipo de acomodação, notícias e FAQ.
  - Exibe o botão de notificações com badge visível.

## Como estender

1. Adicione novos arquivos CSS em `style.css` ou crie regras modulares.
2. Adicione novas páginas em `js/pages/` e importe no `router.js`.
3. Defina novos métodos de armazenamento em `js/store.js`.
4. Use eventos personalizados como `storeUpdated`, `languageUpdated` e `currencyUpdated` para atualização de UI.

## Variáveis de ambiente

O frontend é JavaScript estático, sem etapa de build, e é servido pelo backend na mesma origem. Por isso, não lê arquivos `.env`; chamadas de API devem usar caminhos relativos como `/api/logout`. Nunca coloque segredos em arquivos JavaScript ou em variáveis incorporadas ao frontend, pois esses valores ficam visíveis no navegador.

