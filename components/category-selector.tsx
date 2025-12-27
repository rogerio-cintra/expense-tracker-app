import { View, Text, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { ExpenseCategory } from "@/types/expense";
import { cn } from "@/lib/utils";

const CATEGORIES: { value: ExpenseCategory; label: string; icon: string }[] = [
  { value: "Alimentação", label: "Alimentação", icon: "🍽️" },
  { value: "Transporte", label: "Transporte", icon: "🚗" },
  { value: "Moradia", label: "Moradia", icon: "🏠" },
  { value: "Saúde", label: "Saúde", icon: "🏥" },
  { value: "Educação", label: "Educação", icon: "📚" },
  { value: "Lazer", label: "Lazer", icon: "🎉" },
  { value: "Vestuário", label: "Vestuário", icon: "👔" },
  { value: "Serviços", label: "Serviços", icon: "🔧" },
  { value: "Outros", label: "Outros", icon: "📦" },
];

interface CategorySelectorProps {
  label: string;
  value: ExpenseCategory;
  onChange: (category: ExpenseCategory) => void;
  className?: string;
}

export function CategorySelector({ label, value, onChange, className }: CategorySelectorProps) {
  return (
    <View className={className}>
      <Text className="text-sm font-semibold text-foreground mb-2">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <Pressable
            key={category.value}
            onPress={() => {
              if (Platform.OS !== "web") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              onChange(category.value);
            }}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <View
              className={cn(
                "px-3 py-2 rounded-xl border flex-row items-center gap-2",
                value === category.value
                  ? "bg-primary border-primary"
                  : "bg-surface border-border"
              )}
            >
              <Text className="text-base">{category.icon}</Text>
              <Text
                className={cn(
                  "text-sm font-medium",
                  value === category.value ? "text-background" : "text-foreground"
                )}
              >
                {category.label}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
