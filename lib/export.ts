import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Expense } from "@/types/expense";

export async function exportToCSV(expenses: Expense[]): Promise<void> {
  const headers = [
    "ID",
    "Descrição",
    "Valor Pessoal",
    "Valor Empresa",
    "Total",
    "Data",
    "Responsável",
    "Status",
    "Categoria",
    "Observações",
    "Criado em",
    "Atualizado em",
  ];

  const rows = expenses.map((expense) => [
    expense.id,
    `"${expense.description.replace(/"/g, '""')}"`,
    expense.personalValue.toFixed(2),
    expense.companyValue.toFixed(2),
    (expense.personalValue + expense.companyValue).toFixed(2),
    new Date(expense.date).toLocaleDateString("pt-BR"),
    expense.responsible,
    expense.status,
    expense.category,
    expense.notes ? `"${expense.notes.replace(/"/g, '""')}"` : "",
    new Date(expense.createdAt).toLocaleString("pt-BR"),
    new Date(expense.updatedAt).toLocaleString("pt-BR"),
  ]);

  const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

  const fileName = `despesas_${new Date().toISOString().split("T")[0]}.csv`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, csvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "text/csv",
      dialogTitle: "Exportar Despesas",
      UTI: "public.comma-separated-values-text",
    });
  } else {
    throw new Error("Compartilhamento não disponível neste dispositivo");
  }
}

export async function exportToExcel(expenses: Expense[]): Promise<void> {
  // Para Excel, vamos usar o formato CSV com extensão .xlsx
  // Em uma implementação real, você usaria uma biblioteca como xlsx
  const headers = [
    "ID",
    "Descrição",
    "Valor Pessoal",
    "Valor Empresa",
    "Total",
    "Data",
    "Responsável",
    "Status",
    "Categoria",
    "Observações",
    "Criado em",
    "Atualizado em",
  ];

  const rows = expenses.map((expense) => [
    expense.id,
    expense.description,
    expense.personalValue.toFixed(2),
    expense.companyValue.toFixed(2),
    (expense.personalValue + expense.companyValue).toFixed(2),
    new Date(expense.date).toLocaleDateString("pt-BR"),
    expense.responsible,
    expense.status,
    expense.category,
    expense.notes || "",
    new Date(expense.createdAt).toLocaleString("pt-BR"),
    new Date(expense.updatedAt).toLocaleString("pt-BR"),
  ]);

  // Formato TSV (Tab Separated Values) funciona melhor com Excel
  const tsvContent = [headers.join("\t"), ...rows.map((row) => row.join("\t"))].join("\n");

  const fileName = `despesas_${new Date().toISOString().split("T")[0]}.xls`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, tsvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "application/vnd.ms-excel",
      dialogTitle: "Exportar Despesas",
    });
  } else {
    throw new Error("Compartilhamento não disponível neste dispositivo");
  }
}
