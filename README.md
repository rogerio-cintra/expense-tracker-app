# 💰 Controle de Gastos

Aplicativo completo de controle de gastos e despesas domésticas, desenvolvido com React Native, Expo e TypeScript. Funciona perfeitamente em dispositivos móveis (iOS/Android) e navegadores web (desktop/mobile).

## ✨ Funcionalidades

### 📊 Gestão de Despesas
- ✅ Adicionar, editar e excluir despesas
- ✅ Categorização automática (Alimentação, Transporte, Moradia, Saúde, etc.)
- ✅ Status de pagamento (Pago, Pendente, Atrasado)
- ✅ Anexar até 5 comprovantes fotográficos por despesa
- ✅ Importação de extratos bancários CSV
- ✅ Exportação de dados para CSV/Excel

### 🔄 Despesas Recorrentes
- ✅ Cadastro de despesas mensais automáticas
- ✅ Gerenciamento de aluguel, assinaturas e contas fixas
- ✅ Criação automática de lançamentos mensais

### 📈 Relatórios e Análises
- ✅ Dashboard com visão anual completa
- ✅ Gráficos de pizza por categoria
- ✅ Gráficos de linha com evolução temporal
- ✅ Análise de tendências e insights automáticos
- ✅ Comparação mês a mês e ano a ano

### 🎯 Metas e Orçamento
- ✅ Definição de metas mensais por categoria
- ✅ Alertas visuais (verde/amarelo/vermelho)
- ✅ Acompanhamento de progresso em tempo real

### 🔔 Notificações e Lembretes
- ✅ Alertas quando atingir 80% da meta
- ✅ Notificações de contas próximas do vencimento
- ✅ Lembretes configuráveis (1-7 dias de antecedência)

### 🔍 Filtros e Busca
- ✅ Filtros por período, responsável, status e categoria
- ✅ Busca por descrição
- ✅ Visualização organizada e responsiva

### 💾 Backup e Sincronização
- ✅ Backup manual em formato JSON
- ✅ Restauração de dados
- ✅ Armazenamento local com AsyncStorage

### 🎨 Interface
- ✅ Design responsivo (mobile e desktop)
- ✅ Tema claro e escuro
- ✅ Sidebar para navegação desktop
- ✅ Tab bar para navegação mobile
- ✅ Feedback háptico em interações

## 🚀 Tecnologias

- **React Native** 0.81 - Framework mobile
- **Expo SDK 54** - Plataforma de desenvolvimento
- **TypeScript 5.9** - Tipagem estática
- **NativeWind 4** - Tailwind CSS para React Native
- **Expo Router 6** - Navegação baseada em arquivos
- **React 19** - Biblioteca UI
- **AsyncStorage** - Armazenamento local
- **Expo Image Picker** - Captura de fotos
- **Expo Notifications** - Sistema de notificações
- **Expo Sharing** - Compartilhamento de arquivos

## 📦 Instalação

### Pré-requisitos
- Node.js 18+ 
- pnpm 9+
- Expo CLI

### Passos

1. Clone o repositório:
```bash
git clone https://github.com/rogerio-cintra/expense-tracker-app.git
cd expense-tracker-app
```

2. Instale as dependências:
```bash
pnpm install
```

3. Inicie o servidor de desenvolvimento:
```bash
pnpm dev
```

4. Acesse o aplicativo:
   - **Web**: Abra http://localhost:8081 no navegador
   - **Mobile**: Escaneie o QR code com o app Expo Go (iOS/Android)

## 📱 Como Usar

### Importar Dados da Planilha

1. Na tela inicial, clique em "Importar Agora"
2. Todos os 395 registros de 2025 serão importados automaticamente
3. Os dados incluem descrição, valor, data, responsável, status e categoria

### Adicionar Nova Despesa

1. Acesse a aba "Adicionar" (ícone +)
2. Preencha os campos:
   - Descrição
   - Valor
   - Data (use o seletor interativo)
   - Responsável
   - Status de pagamento
   - Categoria
3. Anexe comprovantes (opcional)
4. Clique em "Salvar Despesa"

### Configurar Metas

1. Vá em Configurações → Configurar Metas
2. Defina valores mensais por categoria
3. Acompanhe o progresso na tela inicial

### Visualizar Relatórios

1. Acesse a aba "Relatórios"
2. Visualize gráficos de pizza por categoria
3. Analise tendências com gráfico de linha
4. Veja gastos detalhados por mês

### Exportar Dados

1. Na tela de Despesas, clique no botão de exportação
2. Escolha o formato (CSV ou Excel)
3. O arquivo será salvo e compartilhado

## 🗂️ Estrutura do Projeto

```
expense_tracker/
├── app/                      # Telas do aplicativo
│   ├── (tabs)/              # Navegação por abas
│   │   ├── index.tsx        # Tela inicial
│   │   ├── expenses.tsx     # Lista de despesas
│   │   ├── add.tsx          # Adicionar despesa
│   │   ├── reports.tsx      # Relatórios
│   │   └── settings.tsx     # Configurações
│   ├── dashboard.tsx        # Dashboard de estatísticas
│   ├── edit-expense.tsx     # Editar despesa
│   ├── recurring-expenses.tsx # Despesas recorrentes
│   └── import-bank.tsx      # Importar extratos
├── components/              # Componentes reutilizáveis
│   ├── expense-card.tsx     # Card de despesa
│   ├── expense-filters.tsx  # Filtros avançados
│   ├── pie-chart.tsx        # Gráfico de pizza
│   ├── line-chart.tsx       # Gráfico de linha
│   ├── date-picker.tsx      # Seletor de data
│   └── sidebar.tsx          # Navegação desktop
├── hooks/                   # Hooks personalizados
│   ├── use-expenses.ts      # Gerenciamento de despesas
│   ├── use-budget.ts        # Gerenciamento de metas
│   ├── use-notifications.ts # Sistema de notificações
│   └── use-responsive.ts    # Detecção de tela
├── lib/                     # Utilitários
│   ├── storage.ts           # AsyncStorage
│   ├── export.ts            # Exportação CSV/Excel
│   └── bank-import.ts       # Parser de extratos
├── types/                   # Tipos TypeScript
│   ├── expense.ts           # Tipos de despesas
│   ├── budget.ts            # Tipos de metas
│   └── recurring-expense.ts # Tipos de recorrências
└── tests/                   # Testes unitários
```

## 🧪 Testes

Execute os testes unitários:

```bash
pnpm test
```

Verificar tipos TypeScript:

```bash
pnpm check
```

## 📊 Dados de Exemplo

O aplicativo inclui funcionalidade de importação de 395 registros reais de despesas de 2025, extraídos de uma planilha do Google Sheets. Os dados incluem:

- Descrições detalhadas
- Valores em reais (BRL)
- Datas de lançamento
- Responsáveis (Rogério, Adriana, Ambos)
- Status de pagamento
- Categorias automáticas

## 🎯 Roadmap

- [ ] Sincronização em nuvem entre dispositivos
- [ ] OCR para extração automática de dados de comprovantes
- [ ] Modo família com múltiplos usuários
- [ ] Widgets nativos para tela inicial
- [ ] Reconhecimento de padrões com IA
- [ ] Integração com bancos via Open Banking

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.

## 👤 Autor

**Rogério Cintra**

- GitHub: [@rogerio-cintra](https://github.com/rogerio-cintra)

## 🤝 Contribuindo

Contribuições, issues e feature requests são bem-vindos!

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## ⭐ Mostre seu apoio

Se este projeto te ajudou, dê uma ⭐️!

---

Desenvolvido com ❤️ usando React Native e Expo
