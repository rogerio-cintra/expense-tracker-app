# Design do Aplicativo de Controle de Gastos

## Visão Geral

O aplicativo será uma ferramenta para controle de gastos e despesas domésticas e do dia a dia, baseado na planilha do Google Sheets que o usuário utiliza desde 2020. O design seguirá as diretrizes do Apple Human Interface Guidelines (HIG) para proporcionar uma experiência nativa iOS, com orientação retrato (9:16) e otimizado para uso com uma mão.

## Lista de Telas

### 1. Tela Inicial (Home)
**Conteúdo Principal:**
- Resumo financeiro do mês atual (total de gastos, gastos pagos, gastos pendentes)
- Lista das últimas despesas lançadas (5-10 itens mais recentes)
- Indicadores visuais de status (pago, pendente, atrasado)
- Botão de ação flutuante (FAB) para adicionar nova despesa

**Funcionalidade:**
- Visualização rápida do status financeiro
- Acesso rápido às despesas recentes
- Navegação para adicionar nova despesa

### 2. Tela de Despesas (Lista Completa)
**Conteúdo Principal:**
- Lista completa de todas as despesas
- Filtros por data, responsável, status de pagamento
- Barra de busca para encontrar despesas específicas
- Cards de despesa com informações resumidas (descrição, valor, data, status)

**Funcionalidade:**
- Visualização de todas as despesas
- Filtros e busca para encontrar despesas específicas
- Toque no card para ver detalhes ou editar

### 3. Tela de Adicionar/Editar Despesa
**Conteúdo Principal:**
- Formulário com campos:
  - Descrição da despesa
  - Valor (pessoal/empresa)
  - Data da transação
  - Responsável (Casa Camila, Casa Rogério, Cartões Camila, Cartões Rogério)
  - Status de pagamento (Pago, Pendente, Atrasado)
  - Observações (opcional)
- Botões de ação (Salvar, Cancelar)

**Funcionalidade:**
- Adicionar nova despesa
- Editar despesa existente
- Validação de campos obrigatórios

### 4. Tela de Relatórios
**Conteúdo Principal:**
- Seletor de período (mês/ano)
- Gráficos visuais:
  - Total de gastos por mês
  - Gastos por responsável
  - Gastos por status (pago/pendente)
- Resumo em números:
  - Total do período
  - Média mensal
  - Maior despesa
  - Menor despesa

**Funcionalidade:**
- Visualização de relatórios financeiros
- Análise de gastos por período
- Identificação de padrões de gastos

### 5. Tela de Configurações
**Conteúdo Principal:**
- Opções de personalização:
  - Tema (claro/escuro)
  - Moeda padrão
- Gerenciamento de dados:
  - Exportar dados
  - Importar dados
- Informações do aplicativo:
  - Versão
  - Sobre

**Funcionalidade:**
- Personalização do aplicativo
- Gerenciamento de dados
- Informações do aplicativo

## Fluxos Principais de Usuário

### Fluxo 1: Adicionar Nova Despesa
1. Usuário toca no botão FAB na tela inicial
2. Aplicativo abre a tela de adicionar despesa
3. Usuário preenche os campos obrigatórios (descrição, valor, data, responsável, status)
4. Usuário toca em "Salvar"
5. Aplicativo valida os dados e salva a despesa
6. Aplicativo retorna à tela inicial com a nova despesa adicionada

### Fluxo 2: Visualizar e Editar Despesa
1. Usuário toca em um card de despesa na lista
2. Aplicativo abre a tela de editar despesa com os dados preenchidos
3. Usuário modifica os campos desejados
4. Usuário toca em "Salvar"
5. Aplicativo atualiza a despesa
6. Aplicativo retorna à tela anterior com a despesa atualizada

### Fluxo 3: Filtrar Despesas
1. Usuário navega para a tela de despesas
2. Usuário toca no botão de filtros
3. Aplicativo exibe opções de filtro (data, responsável, status)
4. Usuário seleciona os filtros desejados
5. Aplicativo atualiza a lista com as despesas filtradas

### Fluxo 4: Visualizar Relatórios
1. Usuário navega para a tela de relatórios
2. Usuário seleciona o período desejado (mês/ano)
3. Aplicativo carrega e exibe os dados do período
4. Usuário visualiza gráficos e resumos financeiros

## Escolhas de Cores

O aplicativo utilizará uma paleta de cores que transmite confiança, clareza e organização, essencial para um aplicativo financeiro:

- **Primary (Azul)**: `#0a7ea4` - Cor principal para botões e elementos de destaque
- **Background (Claro)**: `#ffffff` - Fundo principal no modo claro
- **Background (Escuro)**: `#151718` - Fundo principal no modo escuro
- **Surface (Claro)**: `#f5f5f5` - Cards e superfícies elevadas no modo claro
- **Surface (Escuro)**: `#1e2022` - Cards e superfícies elevadas no modo escuro
- **Foreground (Claro)**: `#11181C` - Texto principal no modo claro
- **Foreground (Escuro)**: `#ECEDEE` - Texto principal no modo escuro
- **Success (Verde)**: `#22C55E` (claro) / `#4ADE80` (escuro) - Status "Pago"
- **Warning (Amarelo)**: `#F59E0B` (claro) / `#FBBF24` (escuro) - Status "Pendente"
- **Error (Vermelho)**: `#EF4444` (claro) / `#F87171` (escuro) - Status "Atrasado"

## Princípios de Design

1. **Simplicidade**: Interface limpa e intuitiva, sem elementos desnecessários
2. **Clareza**: Informações financeiras apresentadas de forma clara e legível
3. **Feedback Visual**: Indicadores visuais claros para status de pagamento e ações do usuário
4. **Acessibilidade**: Contraste adequado, tamanhos de fonte legíveis, áreas de toque generosas
5. **Consistência**: Padrões visuais e de interação consistentes em todo o aplicativo
6. **Performance**: Carregamento rápido e transições suaves

## Componentes Principais

1. **ExpenseCard**: Card de despesa com informações resumidas
2. **ExpenseForm**: Formulário para adicionar/editar despesas
3. **FilterSheet**: Bottom sheet com opções de filtro
4. **SummaryCard**: Card com resumo financeiro
5. **ChartView**: Componente para exibir gráficos
6. **StatusBadge**: Badge visual para status de pagamento
7. **FAB**: Botão de ação flutuante para adicionar despesa

## Navegação

O aplicativo utilizará uma estrutura de navegação por abas (Tab Bar) na parte inferior da tela:

1. **Home** (ícone: casa) - Tela inicial com resumo
2. **Despesas** (ícone: lista) - Lista completa de despesas
3. **Adicionar** (ícone: mais) - Adicionar nova despesa
4. **Relatórios** (ícone: gráfico) - Relatórios e análises
5. **Configurações** (ícone: engrenagem) - Configurações do aplicativo

## Armazenamento de Dados

O aplicativo utilizará **AsyncStorage** para armazenamento local dos dados, garantindo que as informações estejam disponíveis offline. A estrutura de dados será baseada na planilha do Google Sheets, com os seguintes campos:

- `id`: Identificador único da despesa
- `description`: Descrição da despesa
- `personalValue`: Valor pessoal
- `companyValue`: Valor da empresa
- `date`: Data da transação
- `responsible`: Responsável pela despesa
- `status`: Status de pagamento (pago, pendente, atrasado)
- `notes`: Observações adicionais
- `createdAt`: Data de criação do registro
- `updatedAt`: Data de última atualização

## Considerações de UX

1. **Entrada de Dados Rápida**: Formulário otimizado com valores padrão e sugestões
2. **Feedback Imediato**: Confirmações visuais e hápticas para ações do usuário
3. **Prevenção de Erros**: Validação de campos e confirmações para ações destrutivas
4. **Recuperação de Erros**: Mensagens claras e opções de correção
5. **Modo Offline**: Todas as funcionalidades disponíveis sem conexão à internet
