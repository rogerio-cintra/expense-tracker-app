import { useState, useCallback } from "react";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useExpenses } from "./use-expenses";
import { useBudget } from "./use-budget";
import { Expense } from "@/types/expense";
import { BudgetSettings } from "@/types/budget";

const LAST_BACKUP_KEY = "@expense_tracker:last_backup";

interface BackupData {
  version: string;
  timestamp: string;
  expenses: Expense[];
  budgetSettings: BudgetSettings;
}

export function useBackup() {
  const { expenses, refreshExpenses } = useExpenses();
  const { settings: budgetSettings } = useBudget();
  const [lastBackupDate, setLastBackupDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadLastBackupDate = useCallback(async () => {
    try {
      const date = await AsyncStorage.getItem(LAST_BACKUP_KEY);
      setLastBackupDate(date);
    } catch (error) {
      console.error("Erro ao carregar data do último backup:", error);
    }
  }, []);

  const createBackup = useCallback(async (): Promise<string> => {
    const backupData: BackupData = {
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      expenses,
      budgetSettings,
    };

    return JSON.stringify(backupData, null, 2);
  }, [expenses, budgetSettings]);

  const exportBackup = useCallback(async () => {
    if (Platform.OS === "web") {
      Alert.alert(
        "Não Disponível",
        "Backup não está disponível na versão web. Use o aplicativo móvel."
      );
      return;
    }

    try {
      setLoading(true);

      const backupJson = await createBackup();
      const fileName = `controle-gastos-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, backupJson, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "application/json",
          dialogTitle: "Salvar Backup",
          UTI: "public.json",
        });
      }

      // Salvar data do último backup
      const now = new Date().toISOString();
      await AsyncStorage.setItem(LAST_BACKUP_KEY, now);
      setLastBackupDate(now);

      Alert.alert("Sucesso", "Backup criado com sucesso!");
    } catch (error) {
      console.error("Erro ao criar backup:", error);
      Alert.alert("Erro", "Não foi possível criar o backup.");
    } finally {
      setLoading(false);
    }
  }, [createBackup]);

  const importBackup = useCallback(
    async (backupJson: string) => {
      try {
        setLoading(true);

        const backupData: BackupData = JSON.parse(backupJson);

        // Validar estrutura do backup
        if (
          !backupData.version ||
          !backupData.timestamp ||
          !Array.isArray(backupData.expenses)
        ) {
          throw new Error("Formato de backup inválido");
        }

        // Importar despesas
        await AsyncStorage.setItem(
          "@expense_tracker:expenses",
          JSON.stringify(backupData.expenses)
        );

        // Importar configurações de metas
        if (backupData.budgetSettings) {
          await AsyncStorage.setItem(
            "@expense_tracker:budget_settings",
            JSON.stringify(backupData.budgetSettings)
          );
        }

        // Recarregar dados
        await refreshExpenses();

        Alert.alert(
          "Sucesso",
          `Backup restaurado com sucesso! ${backupData.expenses.length} despesas importadas.`
        );
      } catch (error) {
        console.error("Erro ao importar backup:", error);
        Alert.alert(
          "Erro",
          "Não foi possível restaurar o backup. Verifique se o arquivo é válido."
        );
      } finally {
        setLoading(false);
      }
    },
    [refreshExpenses]
  );

  return {
    lastBackupDate,
    loading,
    loadLastBackupDate,
    exportBackup,
    importBackup,
    createBackup,
  };
}
