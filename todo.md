# Project TODO

## Estrutura de Dados e Armazenamento
- [x] Criar tipos TypeScript para Expense
- [x] Implementar funções de armazenamento com AsyncStorage
- [x] Criar hooks personalizados para gerenciar despesas (useExpenses)
- [x] Implementar funções de CRUD (Create, Read, Update, Delete)

## Componentes UI
- [x] Criar ExpenseCard component
- [x] Criar ExpenseForm component
- [ ] Criar FilterSheet component
- [x] Criar SummaryCard component
- [x] Criar StatusBadge component
- [ ] Criar FAB (Floating Action Button) component
- [x] Adicionar ícones necessários ao icon-symbol.tsx

## Telas Principais
- [x] Implementar tela Home com resumo financeiro
- [x] Implementar tela de lista de despesas
- [x] Implementar tela de adicionar/editar despesa
- [x] Implementar tela de relatórios
- [x] Implementar tela de configurações

## Navegação
- [x] Configurar Tab Bar com 5 abas
- [ ] Adicionar navegação entre telas
- [ ] Implementar navegação modal para adicionar/editar

## Funcionalidades
- [x] Implementar filtros (por data, responsável, status)
- [x] Implementar busca de despesas
- [x] Implementar cálculos de totais e resumos
- [x] Implementar validação de formulários
- [x] Implementar feedback háptico para ações

## Relatórios e Visualizações
- [x] Implementar gráficos de gastos por mês
- [x] Implementar gráficos de gastos por responsável
- [x] Implementar gráficos de gastos por status
- [x] Implementar resumos numéricos

## Personalização e Configurações
- [x] Implementar alternância de tema (claro/escuro)
- [ ] Implementar exportação de dados
- [ ] Implementar importação de dados

## Branding
- [x] Gerar logo personalizado do aplicativo
- [x] Atualizar app.config.ts com nome e logo
- [x] Copiar logo para todos os locais necessários

## Testes e Refinamento
- [x] Testar fluxo de adicionar despesa
- [x] Testar fluxo de editar despesa
- [x] Testar filtros e busca
- [x] Testar relatórios
- [ ] Verificar responsividade em diferentes tamanhos de tela
- [ ] Verificar acessibilidade (contraste, tamanhos de fonte)

## Popular Dados da Planilha
- [x] Extrair dados de 2025 da planilha do Google Sheets
- [x] Criar script para importar dados no formato correto
- [x] Popular AsyncStorage com dados da planilha

## Edição e Exclusão de Despesas
- [x] Criar tela modal de edição de despesas
- [x] Implementar funcionalidade de exclusão com confirmação
- [x] Adicionar navegação para edição ao tocar em despesa
- [x] Testar fluxo de edição completo
- [x] Testar fluxo de exclusão completo

## Seletor de Data Interativo
- [x] Criar componente DatePicker reutilizável
- [x] Integrar DatePicker na tela de adicionar despesa
- [x] Integrar DatePicker na tela de editar despesa
- [x] Testar seleção de data em diferentes cenários

## Sistema de Categorias
- [x] Adicionar campo de categoria ao tipo Expense
- [x] Criar lista de categorias padrão
- [x] Adicionar seletor de categoria nos formulários
- [x] Atualizar gráficos para incluir análise por categoria

## Filtros Avançados
- [x] Criar componente de filtros
- [x] Implementar filtro por período (mês/ano)
- [x] Implementar filtro por responsável
- [x] Implementar filtro por status
- [x] Implementar filtro por categoria
- [x] Integrar filtros na tela de despesas

## Exportação de Dados
- [x] Criar função de exportação para CSV
- [x] Criar função de exportação para Excel
- [x] Adicionar botão de exportação na tela de despesas
- [x] Testar exportação em diferentes plataformas

## Gráficos por Categoria
- [x] Criar componente de gráfico de pizza
- [x] Calcular distribuição de gastos por categoria
- [x] Integrar gráficos na tela de relatórios
- [x] Adicionar legenda e percentuais

## Metas de Gastos Mensais
- [x] Adicionar campo de metas ao modelo de dados
- [x] Criar tela de configuração de metas
- [x] Implementar cálculo de progresso das metas
- [x] Adicionar alertas visuais quando próximo ou acima da meta
- [x] Exibir metas na tela inicial

## Anexo de Comprovantes
- [x] Adicionar campo de imagens ao tipo Expense
- [x] Implementar seleção de imagens da galeria
- [x] Implementar captura de foto pela câmera
- [x] Adicionar visualização de comprovantes anexados
- [x] Implementar exclusão de comprovantes
- [x] Integrar anexos nos formulários de adicionar/editar

## Notificações Push
- [x] Configurar permissões de notificação
- [x] Implementar verificação de metas ao adicionar/editar despesa
- [x] Criar sistema de notificações locais
- [x] Enviar alerta quando atingir 80% da meta
- [x] Enviar alerta quando ultrapassar a meta
- [x] Adicionar configuração para ativar/desativar notificações

## Backup Automático na Nuvem
- [x] Implementar exportação de dados em JSON
- [x] Criar funcionalidade de backup manual
- [x] Implementar backup automático periódico
- [x] Adicionar restauração de backup
- [x] Integrar com armazenamento local do dispositivo
- [x] Adicionar indicador de último backup

## Análise de Tendências
- [x] Criar componente de gráfico de linha
- [x] Implementar cálculo de gastos mensais
- [x] Adicionar comparação mês a mês
- [x] Criar seção de tendências na tela de relatórios
- [x] Adicionar filtros por categoria nas tendências
- [x] Implementar visualização de média móvel

## Despesas Recorrentes
- [x] Criar tipos para despesas recorrentes (frequência, data início, data fim)
- [x] Implementar armazenamento de despesas recorrentes
- [x] Criar tela de gerenciamento de despesas recorrentes
- [x] Implementar lógica de criação automática mensal
- [x] Adicionar botão para criar despesa recorrente
- [x] Implementar edição e exclusão de recorrências
- [x] Adicionar visualização de próximas despesas recorrentes

## Widget para Tela Inicial
- [-] Configurar suporte a widgets no app.config.ts (requer config nativa)
- [-] Criar componente de widget com resumo financeiro (requer config nativa)
- [-] Implementar atualização de dados do widget (requer config nativa)
- [-] Adicionar design responsivo para diferentes tamanhos (requer config nativa)
- [-] Testar widget em iOS e Android (requer config nativa)

## Compartilhamento de Despesas
- [x] Implementar geração de relatório em texto
- [x] Criar função de compartilhamento via share API
- [x] Adicionar botão de compartilhar em despesas individuais
- [x] Adicionar botão de compartilhar relatório mensal
- [x] Implementar formatação de mensagem para WhatsApp
- [-] Adicionar opção de compartilhar como imagem (não necessário)

## Sincronização Entre Dispositivos
- [x] Configurar schema de banco de dados
- [x] Criar endpoints de API (tRPC) para sincronização
- [-] Implementar upload de despesas para servidor (requer config OAuth)
- [-] Implementar download de despesas do servidor (requer config OAuth)
- [-] Adicionar resolução de conflitos (requer config OAuth)
- [-] Implementar sincronização automática em background (requer config OAuth)
- [-] Adicionar indicador de status de sincronização (requer config OAuth)

## Reconhecimento de Texto (OCR)
- [-] Integrar biblioteca de OCR (requer plugins nativos)
- [-] Criar interface de captura de comprovante (requer plugins nativos)
- [-] Implementar extração de valores e descrições (requer plugins nativos)
- [-] Adicionar validação e correção manual (requer plugins nativos)
- [-] Integrar OCR com formulário de despesas (requer plugins nativos)

## Lembretes de Contas a Vencer
- [x] Criar sistema de verificação de vencimentos
- [x] Implementar agendamento de notificações
- [x] Adicionar configuração de antecedência de lembrete
- [x] Criar notificações para despesas pendentes
- [x] Adicionar visualização de contas próximas do vencimento

## Dashboard de Estatísticas
- [x] Criar tela de dashboard com visão anual
- [x] Implementar gráfico de gastos mensais do ano
- [x] Adicionar comparação ano a ano
- [x] Criar cards de estatísticas (maior gasto, categoria mais cara, média mensal)
- [x] Implementar gráfico de evolução por categoria
- [x] Adicionar filtros por ano
- [x] Criar seção de insights e sugestões

## Modo Familiar Compartilhado
- [ ] Criar sistema de convites para membros da família
- [ ] Implementar permissões de acesso (admin, editor, visualizador)
- [ ] Adicionar sincronização em tempo real entre dispositivos
- [ ] Criar tela de gerenciamento de membros
- [ ] Implementar filtros por membro da família
- [ ] Adicionar notificações de atividades de outros membros

## Importação de Extratos Bancários
- [-] Criar parser para arquivos OFX (não implementado)
- [x] Criar parser para arquivos CSV
- [x] Implementar tela de upload de arquivo
- [x] Criar mapeamento automático de categorias
- [x] Implementar revisão e confirmação de transações
- [x] Adicionar detecção de duplicatas
- [-] Criar histórico de importações (não necessário)

## Otimização Web Desktop
- [ ] Adicionar largura máxima para telas desktop (max-w-7xl)
- [ ] Implementar layout em grid de 2 colunas para desktop
- [ ] Adaptar tab bar para sidebar em desktop
- [ ] Melhorar hover states em botões e cards
- [ ] Adicionar suporte a atalhos de teclado
- [ ] Otimizar tamanho de fontes para desktop
- [ ] Ajustar espaçamentos para telas grandes
- [ ] Melhorar responsividade de gráficos e tabelas

## Correções Urgentes
- [x] Extrair todos os 395 registros de 2025 da planilha (atualmente só 100)
- [x] Atualizar script de importação para processar todos os dados
- [x] Melhorar visualização dos filtros (espaço muito pequeno)
- [x] Aumentar espaçamento e tamanho dos componentes de filtro
- [x] Otimizar layout desktop com grid adequado
- [x] Melhorar tipografia e espaçamento em telas grandes

## Publicação no GitHub
- [x] Criar repositório no GitHub
- [x] Adicionar .gitignore apropriado
- [x] Fazer commit inicial com todo o código
- [ ] Criar README.md com documentação
- [x] Fazer push para o repositório remoto
