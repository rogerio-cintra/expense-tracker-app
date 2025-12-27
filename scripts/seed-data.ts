import AsyncStorage from "@react-native-async-storage/async-storage";
import expensesData from "../../expenses_data.json";

const EXPENSES_KEY = "@expenses";

interface ImportedExpense {
  description: string;
  personalValue: number;
  companyValue: number;
  date: string;
  responsible: string;
  status: "pago" | "pendente" | "atrasado";
}

interface Expense {
  id: string;
  description: string;
  personalValue: number;
  companyValue: number;
  date: string;
  responsible: string;
  status: "pago" | "pendente" | "atrasado";
  createdAt: string;
  updatedAt: string;
}

async function seedExpenses() {
  try {
    console.log("Iniciando importação de despesas...");
    
    const expenses: Expense[] = (expensesData as ImportedExpense[]).map((item, index) => {
      const now = new Date().toISOString();
      return {
        id: `imported_${Date.now()}_${index}`,
        description: item.description,
        personalValue: item.personalValue,
        companyValue: item.companyValue,
        date: item.date,
        responsible: item.responsible as any,
        status: item.status,
        createdAt: now,
        updatedAt: now,
      };
    });

    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    
    console.log(`✅ ${expenses.length} despesas importadas com sucesso!`);
    console.log("\nResumo:");
    console.log(`- Total de despesas: ${expenses.length}`);
    
    const totalValue = expenses.reduce(
      (sum, exp) => sum + exp.personalValue + exp.companyValue,
      0
    );
    console.log(`- Valor total: R$ ${totalValue.toFixed(2)}`);
    
    const byStatus = expenses.reduce((acc, exp) => {
      acc[exp.status] = (acc[exp.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    console.log(`- Pagas: ${byStatus.pago || 0}`);
    console.log(`- Pendentes: ${byStatus.pendente || 0}`);
    console.log(`- Atrasadas: ${byStatus.atrasado || 0}`);
    
  } catch (error) {
    console.error("❌ Erro ao importar despesas:", error);
    throw error;
  }
}

// Executar se for chamado diretamente
if (require.main === module) {
  seedExpenses()
    .then(() => {
      console.log("\n✨ Importação concluída!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n❌ Falha na importação:", error);
      process.exit(1);
    });
}

export { seedExpenses };
