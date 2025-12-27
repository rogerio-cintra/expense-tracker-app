import { View, Text, ScrollView, Pressable, Platform, Alert } from "react-native";
import { useState } from "react";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useExpenses } from "@/hooks/use-expenses";
import { useRouter } from "expo-router";
import {
  parseCSV,
  enrichTransactions,
  transactionToExpense,
  type ParsedTransaction,
} from "@/lib/bank-import";

export default function ImportBankScreen() {
  const router = useRouter();
  const colors = useColors();
  const { addExpense, expenses } = useExpenses();
  const [transactions, setTransactions] = useState<ParsedTransaction[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const handlePickFile = async () => {
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const result = await DocumentPicker.getDocumentAsync({
        type: "text/csv",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      setIsLoading(true);

      const file = result.assets[0];
      const content = await FileSystem.readAsStringAsync(file.uri);

      // Parse CSV
      const bankTransactions = parseCSV(content);
      const enriched = enrichTransactions(bankTransactions);

      // Filter out duplicates (check if similar expense already exists)
      const filtered = enriched.filter((transaction) => {
        const exists = expenses.some((expense) => {
          const sameDate = new Date(expense.date).toDateString() === new Date(transaction.date).toDateString();
          const sameValue = Math.abs(expense.personalValue - transaction.value) < 0.01;
          const similarDescription = expense.description.toLowerCase().includes(transaction.description.toLowerCase().slice(0, 10));
          return sameDate && sameValue && similarDescription;
        });
        return !exists;
      });

      setTransactions(filtered);
      // Select all by default
      setSelectedTransactions(new Set(filtered.map((_, index) => index)));

      if (filtered.length === 0) {
        Alert.alert(
          "Nenhuma transação nova",
          "Todas as transações do arquivo já foram importadas anteriormente."
        );
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Error picking file:", error);
      setIsLoading(false);
      Alert.alert("Erro", "Não foi possível ler o arquivo. Verifique se é um CSV válido.");
    }
  };

  const toggleTransaction = (index: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const newSelected = new Set(selectedTransactions);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedTransactions(newSelected);
  };

  const handleImport = async () => {
    try {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      let importedCount = 0;

      for (const index of selectedTransactions) {
        const transaction = transactions[index];
        const expenseData = transactionToExpense(transaction);
        
        // Convert to ExpenseFormData format
        const formData = {
          description: expenseData.description,
          personalValue: expenseData.personalValue.toString(),
          companyValue: expenseData.companyValue.toString(),
          date: new Date(expenseData.date),
          responsible: expenseData.responsible,
          status: expenseData.status,
          category: expenseData.category,
          notes: "Importado de extrato bancário",
        };
        
        await addExpense(formData);
        importedCount++;
      }

      Alert.alert(
        "Importação concluída",
        `${importedCount} ${importedCount === 1 ? "despesa importada" : "despesas importadas"} com sucesso!`,
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );

      setTransactions([]);
      setSelectedTransactions(new Set());
    } catch (error) {
      console.error("Error importing transactions:", error);
      Alert.alert("Erro", "Não foi possível importar as transações.");
    }
  };

  const TransactionItem = ({
    transaction,
    index,
    isSelected,
  }: {
    transaction: ParsedTransaction;
    index: number;
    isSelected: boolean;
  }) => (
    <Pressable
      onPress={() => toggleTransaction(index)}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        className="bg-surface rounded-2xl p-4 border"
        style={{
          borderColor: isSelected ? colors.primary : colors.border,
          backgroundColor: isSelected ? `${colors.primary}10` : colors.surface,
        }}
      >
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1 mr-2">
            <Text className="text-base font-semibold text-foreground mb-1">
              {transaction.description}
            </Text>
            <Text className="text-sm text-muted">
              {new Date(transaction.date).toLocaleDateString("pt-BR")}
            </Text>
          </View>
          <View
            className="w-6 h-6 rounded-full border-2 items-center justify-center"
            style={{
              borderColor: isSelected ? colors.primary : colors.border,
              backgroundColor: isSelected ? colors.primary : "transparent",
            }}
          >
            {isSelected && <IconSymbol name="paperplane.fill" size={12} color="#FFFFFF" />}
          </View>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-foreground">
            {transaction.value.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </Text>
        </View>

        <View className="flex-row items-center mt-3 gap-2">
          <View
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: `${colors.primary}20` }}
          >
            <Text className="text-xs font-medium" style={{ color: colors.primary }}>
              {transaction.suggestedCategory}
            </Text>
          </View>
          <View
            className="px-3 py-1 rounded-full"
            style={{ backgroundColor: `${colors.muted}20` }}
          >
            <Text className="text-xs font-medium text-muted">
              {transaction.suggestedResponsible}
            </Text>
          </View>
          {transaction.confidence < 0.7 && (
            <View
              className="px-3 py-1 rounded-full"
              style={{ backgroundColor: `${colors.warning}20` }}
            >
              <Text className="text-xs font-medium" style={{ color: colors.warning }}>
                Revisar
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground mb-2">
                Importar Extrato
              </Text>
              <Text className="text-base text-muted">
                Importe transações de arquivos CSV do seu banco
              </Text>
            </View>
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.back();
              }}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                  padding: 8,
                },
              ]}
            >
              <IconSymbol name="chevron.right" size={24} color={colors.muted} />
            </Pressable>
          </View>

          {/* Instructions */}
          <View className="bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-base font-semibold text-foreground mb-3">
              Como importar
            </Text>
            <View className="gap-2">
              <View className="flex-row">
                <Text className="text-sm text-muted mr-2">1.</Text>
                <Text className="text-sm text-foreground flex-1">
                  Baixe o extrato do seu banco em formato CSV
                </Text>
              </View>
              <View className="flex-row">
                <Text className="text-sm text-muted mr-2">2.</Text>
                <Text className="text-sm text-foreground flex-1">
                  Toque em "Selecionar Arquivo" e escolha o CSV
                </Text>
              </View>
              <View className="flex-row">
                <Text className="text-sm text-muted mr-2">3.</Text>
                <Text className="text-sm text-foreground flex-1">
                  Revise as transações e ajuste categorias se necessário
                </Text>
              </View>
              <View className="flex-row">
                <Text className="text-sm text-muted mr-2">4.</Text>
                <Text className="text-sm text-foreground flex-1">
                  Toque em "Importar" para adicionar as despesas
                </Text>
              </View>
            </View>
          </View>

          {/* File Picker Button */}
          {transactions.length === 0 && (
            <Pressable
              onPress={handlePickFile}
              disabled={isLoading}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  paddingVertical: 16,
                  paddingHorizontal: 24,
                  borderRadius: 16,
                  opacity: pressed || isLoading ? 0.7 : 1,
                },
              ]}
            >
              <View className="flex-row items-center justify-center gap-2">
                <IconSymbol name="house.fill" size={20} color="#FFFFFF" />
                <Text className="text-base font-semibold text-white">
                  {isLoading ? "Processando..." : "Selecionar Arquivo CSV"}
                </Text>
              </View>
            </Pressable>
          )}

          {/* Transactions List */}
          {transactions.length > 0 && (
            <>
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-foreground">
                  {transactions.length} {transactions.length === 1 ? "transação encontrada" : "transações encontradas"}
                </Text>
                <Pressable
                  onPress={() => {
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    if (selectedTransactions.size === transactions.length) {
                      setSelectedTransactions(new Set());
                    } else {
                      setSelectedTransactions(new Set(transactions.map((_, i) => i)));
                    }
                  }}
                  style={({ pressed }) => [
                    {
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={{ color: colors.primary, fontWeight: "600" }}>
                    {selectedTransactions.size === transactions.length
                      ? "Desmarcar todas"
                      : "Selecionar todas"}
                  </Text>
                </Pressable>
              </View>

              <View className="gap-3">
                {transactions.map((transaction, index) => (
                  <TransactionItem
                    key={index}
                    transaction={transaction}
                    index={index}
                    isSelected={selectedTransactions.has(index)}
                  />
                ))}
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => {
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setTransactions([]);
                    setSelectedTransactions(new Set());
                  }}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      backgroundColor: colors.surface,
                      paddingVertical: 16,
                      paddingHorizontal: 24,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text
                    className="text-base font-semibold text-center"
                    style={{ color: colors.foreground }}
                  >
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleImport}
                  disabled={selectedTransactions.size === 0}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      backgroundColor: selectedTransactions.size === 0 ? colors.muted : colors.primary,
                      paddingVertical: 16,
                      paddingHorizontal: 24,
                      borderRadius: 16,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text className="text-base font-semibold text-white text-center">
                    Importar ({selectedTransactions.size})
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
