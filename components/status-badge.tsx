import { View, Text } from "react-native";
import { ExpenseStatus } from "@/types/expense";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: ExpenseStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusStyles = () => {
    switch (status) {
      case "pago":
        return "bg-success/20 border-success";
      case "pendente":
        return "bg-warning/20 border-warning";
      case "atrasado":
        return "bg-error/20 border-error";
      default:
        return "bg-muted/20 border-muted";
    }
  };

  const getTextStyles = () => {
    switch (status) {
      case "pago":
        return "text-success";
      case "pendente":
        return "text-warning";
      case "atrasado":
        return "text-error";
      default:
        return "text-muted";
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case "pago":
        return "Pago";
      case "pendente":
        return "Pendente";
      case "atrasado":
        return "Atrasado";
      default:
        return status;
    }
  };

  return (
    <View
      className={cn(
        "px-2 py-1 rounded-full border",
        getStatusStyles(),
        className
      )}
    >
      <Text className={cn("text-xs font-semibold", getTextStyles())}>
        {getStatusLabel()}
      </Text>
    </View>
  );
}
