import { useEffect, useState } from "react";
import { View, Text, Pressable, ActivityIndicator, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { storage } from "@/lib/storage";
import { Expense } from "@/types/expense";
import expensesData from "../expenses_data.json";

const SEED_FLAG_KEY = "@expenses_seeded";

interface ImportedExpense {
  description: string;
  personalValue: number;
  companyValue: number;
  date: string;
  responsible: string;
  status: "pago" | "pendente" | "atrasado";
}

export function DataSeeder({ onComplete }: { onComplete?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [seeded, setSeeded] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkIfSeeded();
  }, []);

  const checkIfSeeded = async () => {
    try {
      const flag = await AsyncStorage.getItem(SEED_FLAG_KEY);
      setSeeded(flag === "true");
    } catch (err) {
      console.error("Error checking seed flag:", err);
      setSeeded(false);
    }
  };

  const handleSeedData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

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
          category: "Outros",
          createdAt: now,
          updatedAt: now,
        };
      });

      await storage.saveExpenses(expenses);
      await AsyncStorage.setItem(SEED_FLAG_KEY, "true");

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      setSeeded(true);
      onComplete?.();
    } catch (err) {
      console.error("Error seeding data:", err);
      setError("Erro ao importar dados. Tente novamente.");
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearAndReseed = async () => {
    try {
      setLoading(true);
      setError(null);

      await storage.clearAllExpenses();
      await AsyncStorage.removeItem(SEED_FLAG_KEY);
      
      // Aguardar um pouco antes de importar novamente
      await new Promise(resolve => setTimeout(resolve, 500));
      
      await handleSeedData();
    } catch (err) {
      console.error("Error clearing and reseeding:", err);
      setError("Erro ao limpar e reimportar dados.");
    } finally {
      setLoading(false);
    }
  };

  if (seeded === null) {
    return null;
  }

  if (seeded) {
    return (
      <View className="bg-success/10 rounded-2xl p-4 border border-success/30">
        <Text className="text-sm text-success font-medium mb-2">
          ✓ Dados da planilha já foram importados
        </Text>
        <Pressable
          onPress={handleClearAndReseed}
          disabled={loading}
          style={({ pressed }) => [
            {
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <View className="bg-surface rounded-xl px-4 py-2 border border-border mt-2">
            <Text className="text-sm text-foreground text-center">
              {loading ? "Reimportando..." : "Reimportar dados"}
            </Text>
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="bg-primary/10 rounded-2xl p-4 border border-primary/30">
      <Text className="text-base font-semibold text-foreground mb-2">
        Importar Dados da Planilha
      </Text>
      <Text className="text-sm text-muted mb-4">
        Importe {(expensesData as ImportedExpense[]).length} despesas da sua planilha do Google Sheets
      </Text>

      {error && (
        <Text className="text-sm text-error mb-3">
          {error}
        </Text>
      )}

      <Pressable
        onPress={handleSeedData}
        disabled={loading}
        style={({ pressed }) => [
          {
            transform: [{ scale: pressed ? 0.97 : 1 }],
            opacity: loading ? 0.5 : 1,
          },
        ]}
      >
        <View className="bg-primary rounded-xl py-3 items-center flex-row justify-center">
          {loading && <ActivityIndicator color="white" style={{ marginRight: 8 }} />}
          <Text className="text-background font-bold text-base">
            {loading ? "Importando..." : "Importar Agora"}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}
