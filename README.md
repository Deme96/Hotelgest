# Gestão Hotelar

Gestão Hotelar é um sistema completo de gestão hoteleira construído como uma SPA (Single Page Application) em JavaScript vanilla com backend Express.js. O sistema oferece funcionalidades para gerir reservas, despesas, recursos humanos e muito mais, com suporte para 16 idiomas.

## 🏗️ Arquitetura Separada

O projeto está organizado em duas camadas distintas:

### Frontend (`/frontend`)
- **Tecnologia**: JavaScript ES6+ vanilla + HTML5 + CSS3
- **Padrão**: SPA com roteamento hash
- **Armazenamento**: localStorage (desenvolvimento)
- **Notificações**: Sistema de toast event-driven
- **Internacionalização**: 16 idiomas suportados

### Backend (`/backend`)
- **Tecnologia**: Node.js + Express.js
- **Porta**: 8081
- **Função**: Servir frontend estático + fornecer APIs
- **Status**: Fase inicial (pronto para expansão)

## 🚀 Como Executar

### Opção 1: Windows (Automático)
```bash
# Duplo-clique em:
iniciar_sistema.bat
# Abre automaticamente http://localhost:8081
```

### Opção 2: Manual (Qualquer OS)
```bash
# 1. Instale dependências
npm install

# 2. Crie seu arquivo local de configuração (opcional; PowerShell)
Copy-Item .env.example .env

# 3. Inicie o servidor (carrega as variáveis de .env)
npm start

# 4. Acesse no navegador
http://localhost:8081
```

### Deploy no Render

Atualmente, o backend Express também serve os arquivos estáticos do frontend e a interface chama a API pela rota relativa `/api`. Portanto, publique os dois juntos em **um único Web Service** no Render:

1. Envie o repositório para o GitHub e, no Render, crie um **New + → Web Service** conectado a esse repositório.
2. Use a raiz do repositório como **Root Directory** (deixe o campo vazio).
3. Configure **Build Command** como `npm ci` e **Start Command** como `npm start`.
4. Em **Environment Variables**, adicione `NODE_ENV` com o valor `production`. Não defina `PORT`: o Render fornece essa variável automaticamente.
5. Crie o serviço e aguarde o deploy. A URL pública do serviço serve tanto o frontend quanto as rotas `/api`.

O arquivo `.env` serve apenas para desenvolvimento local; o `.env` real está ignorado pelo Git. No Render, configure variáveis pelo painel do serviço. Não existe variável de ambiente privada para o frontend atual: o navegador não consegue ler `.env`, e valores enviados ao cliente ficam públicos. O frontend e o backend estão configurados para a mesma origem; hospedar a interface como **Static Site** separado requer configurar uma URL pública de API e CORS, o que este projeto ainda não implementa.

### Email automático de recepção

Quando um cliente envia um pedido de reserva, o sistema envia um email de recepção com a referência, alojamento, datas, hóspedes, noites, valor estimado e horários/contactos configurados. Como o pedido começa com estado pendente, a mensagem informa que a recepção ainda precisa confirmar a disponibilidade. O envio requer SMTP configurado no ambiente do servidor; copie as variáveis SMTP de `.env.example` para `.env` local ou configure-as no painel do serviço em produção. `SMTP_FROM` pode ficar vazio para usar `SMTP_USER`. Nunca coloque a senha SMTP no frontend nem a envie pelo chat. `RECEPTION_EMAIL`, `RECEPTION_PHONE`, `RECEPTION_CHECK_IN_TIME` e `RECEPTION_CHECK_OUT_TIME` são opcionais.

> **Atenção:** no estado atual, os dados são armazenados no `localStorage` do navegador e a autenticação é apenas demonstrativa. Antes de usar dados reais ou credenciais de clientes, implemente autenticação e persistência seguras no backend com um banco de dados.

## 👥 Usuários de Teste

| Utilizador | Senha | Função | Acesso |
|-----------|-------|--------|--------|
| admin | admin | Administrador | Todos os menus |
| contabilista | contabilista | Contabilista | Dashboard, Despesas, Contabilidade |
| recepcionista | recepcionista | Recepcionista | Reservas, Cómodos, Restaurante, Estoque, Piscina, Calendário |

## 📊 Funcionalidades Implementadas

### Dashboard
- Visão geral de receitas e despesas
- Taxa de ocupação em tempo real
- Gráficos de performance mensal
- Resumo de operações recentes

### Gestão de Cómodos e Reservas
- Inventário completo de quartos
- Sistema de reservas com múltiplos status
- Calendário de ocupação
- Gestão de tipos de cómodo

### Administrativo
- Gestão de despesas por categoria
- Contabilidade com balanço mensal
- Controle de recursos humanos
- Sistema de privilégios de utilizadores

### Serviços Auxiliares
- Restaurante & Bar (gestão de mesas e cardápio)
- Salas de Reunião/Conferência
- Piscina & Lazer
- Estoque e Inventário

### Sistema de Notificações
- Toast automático para todas as operações CRUD
- Diferentes tipos: sucesso, aviso, erro, info
- Animações suaves
- Suporte dark mode

### Internacionalização (16 idiomas)
🇵🇹 Português • 🇬🇧 Inglês • 🇪🇸 Espanhol • 🇫🇷 Francês • 🇩🇪 Alemão • 🇮🇹 Italiano • 🇨🇳 Chinês • 🇯🇵 Japonês • 🇰🇷 Coreano • 🇸🇦 Árabe • 🇷🇺 Russo • 🇮🇳 Hindi • 🇹🇷 Turco • 🇳🇱 Holandês • 🇸🇪 Sueco • 🇵🇱 Polonês

## 🎨 Design

- **Tema**: Navy (marinha) + Gold (ouro) + Cream (creme)
- **Responsivo**: Mobile-first design
- **Dark Mode**: Suporte automático para tema escuro
- **Ícones**: SVG inline para melhor performance

## 📝 Melhorias Recentes

✅ Separação Frontend/Backend com diretórios distintos
✅ Menu reorganizado com seção "Ajustes do Sistema"
✅ Sistema de notificações com toast
✅ Modo dark theme completo
✅ Display correto de nomes de usuários
✅ Logout funcional com notificação
✅ Internacionalização em 16 idiomas

## 🔮 Próximos Passos

1. **Backend APIs**: Criar endpoints RESTful para todas entidades
2. **Banco de Dados**: Migrar localStorage para PostgreSQL/SQLite
3. **Autenticação JWT**: Implementar sessões seguras
4. **Email**: Sistema de notificações por email
5. **Relatórios**: Exportação para PDF/Excel
6. **API Mobile**: App mobile consumindo mesmas APIs

## 📚 Documentação

- `README.md` - Este arquivo (guia geral)
- `ARCHITECTURE.md` - Documentação técnica detalhada
- `SETUP_GUIDE.md` - Guia de configuração avançada

