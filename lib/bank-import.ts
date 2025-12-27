import type { Expense, ExpenseCategory, ExpenseResponsible } from "@/types/expense";

export interface BankTransaction {
  date: string;
  description: string;
  value: number;
  type: "debit" | "credit";
}

export interface ParsedTransaction extends BankTransaction {
  suggestedCategory: ExpenseCategory;
  suggestedResponsible: ExpenseResponsible;
  confidence: number;
}

/**
 * Parse CSV file content into bank transactions
 * Supports common Brazilian bank CSV formats
 */
export function parseCSV(content: string): BankTransaction[] {
  const lines = content.trim().split("\n");
  if (lines.length === 0) return [];

  // Remove header line (first line)
  const dataLines = lines.slice(1);

  const transactions: BankTransaction[] = [];

  for (const line of dataLines) {
    // Handle CSV with quotes and commas
    const values = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);

    if (values.length < 3) continue;

    try {
      // Try different CSV formats
      // Format 1: Date, Description, Value, Type
      // Format 2: Date, Description, Debit, Credit
      // Format 3: Date, Value, Description

      let date = "";
      let description = "";
      let value = 0;
      let type: "debit" | "credit" = "debit";

      // Clean values (remove quotes)
      const cleanValues = values.map((v) => v.replace(/^"|"$/g, "").trim());

      // Try to parse date (first column usually)
      const dateStr = cleanValues[0];
      if (dateStr.includes("/") || dateStr.includes("-")) {
        date = parseBrazilianDate(dateStr);
      }

      // Try to identify format
      if (cleanValues.length === 4) {
        // Format 1: Date, Description, Value, Type
        description = cleanValues[1];
        value = parseValue(cleanValues[2]);
        type = cleanValues[3].toLowerCase().includes("credit") ? "credit" : "debit";
      } else if (cleanValues.length >= 3) {
        // Format 2 or 3
        description = cleanValues[1] || cleanValues[2];
        const val1 = parseValue(cleanValues[1]);
        const val2 = parseValue(cleanValues[2]);

        if (val1 > 0) {
          value = val1;
          description = cleanValues[2] || cleanValues[1];
        } else if (val2 > 0) {
          value = val2;
          description = cleanValues[1] || cleanValues[2];
        }

        // Determine type based on value or description
        if (
          description.toLowerCase().includes("pagamento") ||
          description.toLowerCase().includes("compra") ||
          description.toLowerCase().includes("débito")
        ) {
          type = "debit";
        } else if (
          description.toLowerCase().includes("crédito") ||
          description.toLowerCase().includes("depósito") ||
          description.toLowerCase().includes("transferência recebida")
        ) {
          type = "credit";
        }
      }

      if (date && description && value > 0) {
        transactions.push({
          date,
          description,
          value,
          type,
        });
      }
    } catch (error) {
      console.error("Error parsing line:", line, error);
      continue;
    }
  }

  return transactions;
}

/**
 * Parse Brazilian date format (DD/MM/YYYY or DD-MM-YYYY)
 */
function parseBrazilianDate(dateStr: string): string {
  const parts = dateStr.split(/[/-]/);
  if (parts.length !== 3) return new Date().toISOString();

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
  const year = parseInt(parts[2], 10);

  const date = new Date(year, month, day);
  return date.toISOString();
}

/**
 * Parse value string to number
 * Handles Brazilian format (1.234,56) and US format (1,234.56)
 */
function parseValue(valueStr: string): number {
  if (!valueStr) return 0;

  // Remove currency symbols and spaces
  let cleaned = valueStr.replace(/[R$\s]/g, "");

  // Detect format based on last separator
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");

  if (lastComma > lastDot) {
    // Brazilian format: 1.234,56
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  } else {
    // US format: 1,234.56
    cleaned = cleaned.replace(/,/g, "");
  }

  const value = parseFloat(cleaned);
  return isNaN(value) ? 0 : Math.abs(value);
}

/**
 * Suggest category based on transaction description
 */
export function suggestCategory(description: string): {
  category: ExpenseCategory;
  confidence: number;
} {
  const desc = description.toLowerCase();

  // Alimentação
  if (
    desc.includes("mercado") ||
    desc.includes("supermercado") ||
    desc.includes("padaria") ||
    desc.includes("restaurante") ||
    desc.includes("lanchonete") ||
    desc.includes("ifood") ||
    desc.includes("rappi") ||
    desc.includes("uber eats")
  ) {
    return { category: "Alimentação", confidence: 0.9 };
  }

  // Transporte
  if (
    desc.includes("uber") ||
    desc.includes("99") ||
    desc.includes("taxi") ||
    desc.includes("combustível") ||
    desc.includes("gasolina") ||
    desc.includes("posto") ||
    desc.includes("estacionamento") ||
    desc.includes("pedágio")
  ) {
    return { category: "Transporte", confidence: 0.9 };
  }

  // Moradia
  if (
    desc.includes("aluguel") ||
    desc.includes("condomínio") ||
    desc.includes("água") ||
    desc.includes("luz") ||
    desc.includes("energia") ||
    desc.includes("internet") ||
    desc.includes("telefone") ||
    desc.includes("gás")
  ) {
    return { category: "Moradia", confidence: 0.9 };
  }

  // Saúde
  if (
    desc.includes("farmácia") ||
    desc.includes("drogaria") ||
    desc.includes("hospital") ||
    desc.includes("clínica") ||
    desc.includes("médico") ||
    desc.includes("dentista") ||
    desc.includes("laboratório")
  ) {
    return { category: "Saúde", confidence: 0.9 };
  }

  // Educação
  if (
    desc.includes("escola") ||
    desc.includes("faculdade") ||
    desc.includes("curso") ||
    desc.includes("livro") ||
    desc.includes("material escolar")
  ) {
    return { category: "Educação", confidence: 0.9 };
  }

  // Lazer
  if (
    desc.includes("cinema") ||
    desc.includes("teatro") ||
    desc.includes("show") ||
    desc.includes("streaming") ||
    desc.includes("netflix") ||
    desc.includes("spotify") ||
    desc.includes("jogo")
  ) {
    return { category: "Lazer", confidence: 0.8 };
  }

  // Vestuário
  if (
    desc.includes("roupa") ||
    desc.includes("calçado") ||
    desc.includes("sapato") ||
    desc.includes("loja de roupa")
  ) {
    return { category: "Vestuário", confidence: 0.8 };
  }

  // Serviços
  if (
    desc.includes("salão") ||
    desc.includes("barbeiro") ||
    desc.includes("cabeleireiro") ||
    desc.includes("manicure") ||
    desc.includes("lavanderia")
  ) {
    return { category: "Serviços", confidence: 0.8 };
  }

  // Default to Outros with low confidence
  return { category: "Outros", confidence: 0.3 };
}

/**
 * Suggest responsible based on transaction description
 */
export function suggestResponsible(description: string): {
  responsible: ExpenseResponsible;
  confidence: number;
} {
  const desc = description.toLowerCase();

  // Try to detect from description
  if (desc.includes("camila")) {
    return { responsible: "Camila", confidence: 0.9 };
  }
  if (desc.includes("rogério") || desc.includes("rogerio")) {
    return { responsible: "Rogério", confidence: 0.9 };
  }

  // Default to Camila with low confidence
  return { responsible: "Camila", confidence: 0.3 };
}

/**
 * Convert bank transactions to parsed transactions with suggestions
 */
export function enrichTransactions(transactions: BankTransaction[]): ParsedTransaction[] {
  return transactions.map((transaction) => {
    const { category, confidence: categoryConfidence } = suggestCategory(transaction.description);
    const { responsible, confidence: responsibleConfidence } = suggestResponsible(
      transaction.description
    );

    return {
      ...transaction,
      suggestedCategory: category,
      suggestedResponsible: responsible,
      confidence: Math.min(categoryConfidence, responsibleConfidence),
    };
  });
}

/**
 * Convert parsed transaction to Expense
 */
export function transactionToExpense(transaction: ParsedTransaction): Omit<Expense, "id"> {
  return {
    description: transaction.description,
    personalValue: transaction.value,
    companyValue: 0,
    date: transaction.date,
    responsible: transaction.suggestedResponsible,
    status: "pendente",
    category: transaction.suggestedCategory,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
