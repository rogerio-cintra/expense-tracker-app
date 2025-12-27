import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { Sidebar } from "@/components/sidebar";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isDesktop } = useResponsive();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  // Em desktop, renderiza layout com sidebar
  if (isDesktop) {
    return (
      <View className="flex-1 flex-row">
        <Sidebar />
        <View className="flex-1">
          <Tabs
            screenOptions={{
              tabBarActiveTintColor: colors.tint,
              headerShown: false,
              tabBarButton: HapticTab,
              tabBarStyle: {
                display: "none", // Esconde tab bar em desktop
              },
            }}
          >
            <Tabs.Screen
              name="index"
              options={{
                title: "Início",
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
              }}
            />
            <Tabs.Screen
              name="expenses"
              options={{
                title: "Despesas",
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="list.bullet" color={color} />,
              }}
            />
            <Tabs.Screen
              name="add"
              options={{
                title: "Adicionar",
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="plus.circle.fill" color={color} />,
              }}
            />
            <Tabs.Screen
              name="reports"
              options={{
                title: "Relatórios",
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.bar.fill" color={color} />,
              }}
            />
            <Tabs.Screen
              name="settings"
              options={{
                title: "Configurações",
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="gear" color={color} />,
              }}
            />
          </Tabs>
        </View>
      </View>
    );
  }

  // Em mobile, renderiza layout normal com tab bar
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: "Despesas",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="list.bullet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: "Adicionar",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="plus.circle.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: "Relatórios",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.bar.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Configurações",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="gear" color={color} />,
        }}
      />
    </Tabs>
  );
}
