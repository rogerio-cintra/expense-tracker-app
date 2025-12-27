import { useState, useEffect, useCallback } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import type { Expense } from "@/types/expense";

const REMINDERS_ENABLED_KEY = "@expense_tracker:reminders_enabled";
const REMINDER_DAYS_KEY = "@expense_tracker:reminder_days";
const DEFAULT_REMINDER_DAYS = 3; // Avisar 3 dias antes do vencimento

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useReminders() {
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [reminderDays, setReminderDays] = useState(DEFAULT_REMINDER_DAYS);
  const [loading, setLoading] = useState(true);

  // Load settings
  const loadSettings = useCallback(async () => {
    try {
      const enabled = await AsyncStorage.getItem(REMINDERS_ENABLED_KEY);
      const days = await AsyncStorage.getItem(REMINDER_DAYS_KEY);

      if (enabled !== null) {
        setRemindersEnabled(enabled === "true");
      }

      if (days !== null) {
        setReminderDays(parseInt(days, 10));
      }
    } catch (error) {
      console.error("Failed to load reminder settings:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save settings
  const saveSettings = useCallback(async (enabled: boolean, days: number) => {
    try {
      await AsyncStorage.setItem(REMINDERS_ENABLED_KEY, enabled.toString());
      await AsyncStorage.setItem(REMINDER_DAYS_KEY, days.toString());
      setRemindersEnabled(enabled);
      setReminderDays(days);
    } catch (error) {
      console.error("Failed to save reminder settings:", error);
    }
  }, []);

  // Request notification permissions
  const requestPermissions = useCallback(async () => {
    if (Platform.OS === "web") {
      return true;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === "granted";
  }, []);

  // Calculate days until due date
  const getDaysUntilDue = (expense: Expense): number | null => {
    if (expense.status === "pago") {
      return null; // Já foi pago
    }

    const dueDate = new Date(expense.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  };

  // Check if expense needs reminder
  const needsReminder = (expense: Expense): boolean => {
    if (!remindersEnabled || expense.status === "pago") {
      return false;
    }

    const daysUntil = getDaysUntilDue(expense);
    if (daysUntil === null) {
      return false;
    }

    // Lembrar se estiver entre 0 e reminderDays dias do vencimento
    return daysUntil >= 0 && daysUntil <= reminderDays;
  };

  // Schedule notification for expense
  const scheduleNotification = useCallback(
    async (expense: Expense) => {
      if (Platform.OS === "web") {
        return; // Notificações não suportadas na web
      }

      if (!remindersEnabled || expense.status === "pago") {
        return;
      }

      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        console.log("Notification permission not granted");
        return;
      }

      const daysUntil = getDaysUntilDue(expense);
      if (daysUntil === null || daysUntil < 0 || daysUntil > reminderDays) {
        return;
      }

      const dueDate = new Date(expense.date);
      const notificationDate = new Date(dueDate);
      notificationDate.setDate(notificationDate.getDate() - reminderDays);
      notificationDate.setHours(9, 0, 0, 0); // 9h da manhã

      // Se a data de notificação já passou, notificar imediatamente
      const now = new Date();
      const trigger: Notifications.NotificationTriggerInput =
        notificationDate > now
          ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: notificationDate }
          : { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 };

      const total = expense.personalValue + expense.companyValue;
      const formattedValue = total.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });

      const title =
        daysUntil === 0
          ? "⚠️ Conta vence hoje!"
          : daysUntil === 1
            ? "⏰ Conta vence amanhã!"
            : `📅 Conta vence em ${daysUntil} dias`;

      const body = `${expense.description} - ${formattedValue}\nResponsável: ${expense.responsible}`;

      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            data: { expenseId: expense.id },
            sound: true,
            priority: Notifications.AndroidNotificationPriority.HIGH,
          },
          trigger,
        });

        console.log(`Notification scheduled for expense: ${expense.description}`);
      } catch (error) {
        console.error("Failed to schedule notification:", error);
      }
    },
    [remindersEnabled, reminderDays, requestPermissions]
  );

  // Cancel all scheduled notifications
  const cancelAllNotifications = useCallback(async () => {
    if (Platform.OS === "web") {
      return;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log("All notifications cancelled");
    } catch (error) {
      console.error("Failed to cancel notifications:", error);
    }
  }, []);

  // Schedule reminders for all pending expenses
  const scheduleReminders = useCallback(
    async (expenses: Expense[]) => {
      if (!remindersEnabled || Platform.OS === "web") {
        return;
      }

      // Cancel existing notifications
      await cancelAllNotifications();

      // Schedule new notifications
      const pendingExpenses = expenses.filter((exp) => needsReminder(exp));

      for (const expense of pendingExpenses) {
        await scheduleNotification(expense);
      }

      console.log(`Scheduled ${pendingExpenses.length} reminders`);
    },
    [remindersEnabled, needsReminder, scheduleNotification, cancelAllNotifications]
  );

  // Get expenses that need reminders
  const getUpcomingExpenses = useCallback(
    (expenses: Expense[]) => {
      return expenses
        .filter((exp) => needsReminder(exp))
        .sort((a, b) => {
          const daysA = getDaysUntilDue(a) || 999;
          const daysB = getDaysUntilDue(b) || 999;
          return daysA - daysB;
        });
    },
    [needsReminder]
  );

  // Toggle reminders
  const toggleReminders = useCallback(
    async (enabled: boolean) => {
      await saveSettings(enabled, reminderDays);

      if (!enabled) {
        await cancelAllNotifications();
      }
    },
    [reminderDays, saveSettings, cancelAllNotifications]
  );

  // Update reminder days
  const updateReminderDays = useCallback(
    async (days: number) => {
      await saveSettings(remindersEnabled, days);
    },
    [remindersEnabled, saveSettings]
  );

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return {
    remindersEnabled,
    reminderDays,
    loading,
    toggleReminders,
    updateReminderDays,
    scheduleReminders,
    scheduleNotification,
    getUpcomingExpenses,
    getDaysUntilDue,
    needsReminder,
  };
}
