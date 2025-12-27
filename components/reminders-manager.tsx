import { useEffect } from "react";
import { useReminders } from "@/hooks/use-reminders";
import { useExpenses } from "@/hooks/use-expenses";

/**
 * Component that manages expense reminders in the background
 * Should be mounted at the app root level
 */
export function RemindersManager() {
  const { expenses } = useExpenses();
  const { remindersEnabled, scheduleReminders } = useReminders();

  // Schedule reminders whenever expenses change or reminders are enabled
  useEffect(() => {
    if (remindersEnabled && expenses.length > 0) {
      scheduleReminders(expenses);
    }
  }, [expenses, remindersEnabled, scheduleReminders]);

  return null; // This component doesn't render anything
}
