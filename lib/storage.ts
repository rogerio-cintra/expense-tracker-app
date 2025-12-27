import AsyncStorage from "@react-native-async-storage/async-storage";
import { Expense } from "@/types/expense";

const EXPENSES_KEY = "@expenses";

export const storage = {
  async getExpenses(): Promise<Expense[]> {
    try {
      const data = await AsyncStorage.getItem(EXPENSES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error loading expenses:", error);
      return [];
    }
  },

  async saveExpenses(expenses: Expense[]): Promise<void> {
    try {
      await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error("Error saving expenses:", error);
      throw error;
    }
  },

  async addExpense(expense: Expense): Promise<void> {
    try {
      const expenses = await this.getExpenses();
      expenses.push(expense);
      await this.saveExpenses(expenses);
    } catch (error) {
      console.error("Error adding expense:", error);
      throw error;
    }
  },

  async updateExpense(updatedExpense: Expense): Promise<void> {
    try {
      const expenses = await this.getExpenses();
      const index = expenses.findIndex((e) => e.id === updatedExpense.id);
      if (index !== -1) {
        expenses[index] = updatedExpense;
        await this.saveExpenses(expenses);
      }
    } catch (error) {
      console.error("Error updating expense:", error);
      throw error;
    }
  },

  async deleteExpense(id: string): Promise<void> {
    try {
      const expenses = await this.getExpenses();
      const filtered = expenses.filter((e) => e.id !== id);
      await this.saveExpenses(filtered);
    } catch (error) {
      console.error("Error deleting expense:", error);
      throw error;
    }
  },

  async clearAllExpenses(): Promise<void> {
    try {
      await AsyncStorage.removeItem(EXPENSES_KEY);
    } catch (error) {
      console.error("Error clearing expenses:", error);
      throw error;
    }
  },
};
