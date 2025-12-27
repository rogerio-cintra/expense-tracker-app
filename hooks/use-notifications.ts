import { useState, useEffect, useCallback } from "react";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const NOTIFICATIONS_ENABLED_KEY = "@notifications_enabled";

// Configurar comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useNotifications() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    loadNotificationSettings();
    requestPermissions();
  }, []);

  const loadNotificationSettings = async () => {
    try {
      const enabled = await AsyncStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
      setNotificationsEnabled(enabled !== "false");
    } catch (error) {
      console.error("Erro ao carregar configurações de notificação:", error);
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === "web") {
      setPermissionGranted(false);
      return;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      setPermissionGranted(finalStatus === "granted");
    } catch (error) {
      console.error("Erro ao solicitar permissões de notificação:", error);
      setPermissionGranted(false);
    }
  };

  const toggleNotifications = async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, enabled.toString());
      setNotificationsEnabled(enabled);
    } catch (error) {
      console.error("Erro ao salvar configuração de notificação:", error);
    }
  };

  const scheduleNotification = useCallback(
    async (title: string, body: string, data?: any) => {
      if (!notificationsEnabled || !permissionGranted || Platform.OS === "web") {
        return;
      }

      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            data,
            sound: true,
          },
          trigger: null, // Notificação imediata
        });
      } catch (error) {
        console.error("Erro ao agendar notificação:", error);
      }
    },
    [notificationsEnabled, permissionGranted]
  );

  const checkBudgetAndNotify = useCallback(
    async (
      categoryName: string,
      spent: number,
      limit: number,
      percentage: number
    ) => {
      if (!notificationsEnabled || !permissionGranted) {
        return;
      }

      const formattedSpent = spent.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
      const formattedLimit = limit.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });

      if (percentage >= 100) {
        await scheduleNotification(
          "⚠️ Meta Ultrapassada!",
          `Você ultrapassou a meta de ${categoryName}! Gasto: ${formattedSpent} de ${formattedLimit}`,
          { category: categoryName, type: "over_budget" }
        );
      } else if (percentage >= 80) {
        await scheduleNotification(
          "⚡ Atenção à Meta",
          `Você está próximo da meta de ${categoryName}! Gasto: ${formattedSpent} de ${formattedLimit} (${Math.round(percentage)}%)`,
          { category: categoryName, type: "near_budget" }
        );
      }
    },
    [notificationsEnabled, permissionGranted, scheduleNotification]
  );

  return {
    notificationsEnabled,
    permissionGranted,
    toggleNotifications,
    scheduleNotification,
    checkBudgetAndNotify,
    requestPermissions,
  };
}
