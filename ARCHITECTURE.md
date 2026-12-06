# Gestão Hotelar - Arquitetura do Projeto

## Estrutura de Diretórios

```
app/
├── frontend/                  # Interface do usuário (Frontend)
│   ├── index.html            # Arquivo HTML principal
│   ├── style.css             # Estilos globais e componentes
│   └── js/                   # Código JavaScript
│       ├── i18n.js           # Internacionalização
│       ├── notifications.js  # Sistema de notificações (toast)
│       ├── router.js         # Roteador SPA
│       ├── store.js          # Gerenciador de estado (localStorage)
│       ├── components/       # Componentes reutilizáveis
│       │   ├── sidebar.js    # Menu de navegação
│       │   └── topbar.js     # Barra superior com usuário
│       └── pages/            # Páginas da aplicação
│           ├── accounting.js
│           ├── calendar.js
│           ├── client.js
│           ├── conferences.js
│           ├── dashboard.js
│           ├── expenses.js
│           ├── hr.js
│           ├── maintenance.js
│           ├── meetings.js
│           ├── pool.js
│           ├── reservations.js
│           ├── restaurant.js
│           ├── rooms.js
│           └── stock.js
│
├── backend/                   # Servidor e APIs (Backend)
│   └── server.js             # Servidor Express.js
│
├── package.json              # Configuração do npm e dependências
├── iniciar_sistema.bat       # Script de inicialização (Windows)
├── ARCHITECTURE.md           # Este arquivo (documentação)
└── README.md                 # Guia de uso
```

## Componentes Principais

### Frontend (SPA - Single Page Application)
- **Tecnologia**: JavaScript vanilla + HTML5 + CSS3
- **Roteamento**: Hash-based (#/admin, #/login)
- **Estado**: Gerenciado via `store.js` com persistência em localStorage
- **Notificações**: Sistema de toast event-driven em `notifications.js`
- **Idiomas**: Suporte para 16 idiomas via `i18n.js`

### Backend (Express.js)
- **Porta**: 8081
- **Propósito**: Servir arquivos estáticos do frontend + APIs
- **Arquivos Servidos**: Tudo em `/frontend`
- **Endpoints Disponíveis**:
  - `POST /api/logout` - Realiza logout (toque inicial)

## Como Executar

### Windows
```bash
# Abra o CMD/PowerShell na pasta raiz e execute:
.\iniciar_sistema.bat
```

### Manual (Qualquer OS)
```bash
# Instale as dependências
npm install

# Inicie o servidor
node backend/server.js

# Abra no navegador:
http://localhost:8081
```

## Fluxo de Autenticação

1. Usuário acessa `http://localhost:8081`
2. FrontEnd exibe página de login
3. Credenciais são validadas localmente contra dados em `store.js`
4. Ao fazer logout:
   - Frontend faz POST para `/api/logout`
   - Backend retorna sucesso
   - Frontend limpa localStorage e redireciona

## Próximas Etapas

1. **Persistência Backend**: Migrar dados de localStorage para banco de dados
2. **APIs RESTful**: Criar endpoints para:
   - `/api/users` - Gerenciamento de usuários
   - `/api/reservations` - Reservas
   - `/api/notifications` - Notificações do sistema
   - `/api/news` - Notícias
   - `/api/faq` - Perguntas frequentes
3. **Autenticação**: Implementar JWT tokens
4. **Database**: Configurar SQLite (dev) ou PostgreSQL (prod)

## Ferramenta de Verificação

Usar `check_app.js` e `refactor_rest.js` para validar integridade do sistema.

## Status Atual

✅ Separação Frontend/Backend concluída
✅ Sistema de notificações funcional
✅ Autenticação básica funcionando
✅ Layout responsivo com suporte dark mode
⏳ Backend APIs em desenvolvimento
⏳ Persistência de dados aguardando implementação

