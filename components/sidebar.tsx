import { View, Text, Pressable, Platform } from "react-native";
import { useRouter, usePathname } from "expo-router";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface SidebarItem {
  name: string;
  title: string;
  icon: any;
  path: string;
}

const sidebarItems: SidebarItem[] = [
  { name: "home", title: "Início", icon: "house.fill", path: "/" },
  { name: "expenses", title: "Despesas", icon: "paperplane.fill", path: "/expenses" },
  { name: "add", title: "Adicionar", icon: "paperplane.fill", path: "/add" },
  { name: "reports", title: "Relatórios", icon: "chart.bar", path: "/reports" },
  { name: "settings", title: "Configurações", icon: "paperplane.fill", path: "/settings" },
];

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const colors = useColors();

  const handlePress = (path: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(path as any);
  };

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/" || pathname === "/(tabs)";
    }
    return pathname.includes(path);
  };

  return (
    <View className="w-64 h-full bg-surface border-r border-border">
      {/* Logo/Header */}
      <View className="p-6 border-b border-border">
        <Text className="text-2xl font-bold text-foreground">
          Controle de Gastos
        </Text>
        <Text className="text-sm text-muted mt-1">
          Gerencie suas finanças
        </Text>
      </View>

      {/* Navigation Items */}
      <View className="flex-1 p-4">
        {sidebarItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Pressable
              key={item.name}
              onPress={() => handlePress(item.path)}
              style={({ pressed, hovered }: any) => [
                {
                  opacity: pressed ? 0.7 : hovered ? 0.9 : 1,
                },
              ]}
              className={cn(
                "flex-row items-center px-4 py-3 rounded-lg mb-2",
                active && "bg-primary"
              )}
            >
              <IconSymbol
                name={item.icon}
                size={24}
                color={active ? colors.background : colors.foreground}
              />
              <Text
                className={cn(
                  "ml-3 text-base font-medium",
                  active ? "text-background" : "text-foreground"
                )}
              >
                {item.title}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Footer */}
      <View className="p-4 border-t border-border">
        <Text className="text-xs text-muted text-center">
          Versão 1.0.0
        </Text>
      </View>
    </View>
  );
}
