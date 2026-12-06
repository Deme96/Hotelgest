# Dunia Hotel

Dunia Hotel é um sistema completo de gestão hoteleira construído como uma SPA (Single Page Application) em JavaScript vanilla com backend Express.js. O sistema oferece funcionalidades para gerenciar reservas, despesas, recursos humanos, e muito mais, com suporte para 16 idiomas.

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

# 2. Inicie o servidor
node backend/server.js

# 3. Acesse no navegador
http://localhost:8081
```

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

