import { View, Text, ScrollView, Pressable, Platform, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useNotifications } from "@/hooks/use-notifications";
import { useBackup } from "@/hooks/use-backup";
import { useReminders } from "@/hooks/use-reminders";
import { storage } from "@/lib/storage";
import { useRouter } from "expo-router";
import { Switch } from "react-native";

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const { notificationsEnabled, permissionGranted, toggleNotifications, requestPermissions } =
    useNotifications();
  const { lastBackupDate, loading: backupLoading, exportBackup } = useBackup();
  const {
    remindersEnabled,
    reminderDays,
    toggleReminders,
    updateReminderDays,
  } = useReminders();

  const handleClearData = () => {
    Alert.alert(
      "Limpar Dados",
      "Tem certeza que deseja apagar todas as despesas? Esta ação não pode ser desfeita.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Apagar",
          style: "destructive",
          onPress: async () => {
            try {
              await storage.clearAllExpenses();
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
              Alert.alert("Sucesso", "Todos os dados foram apagados.");
            } catch (error) {
              Alert.alert("Erro", "Não foi possível apagar os dados.");
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    destructive = false,
  }: {
    icon: any;
    title: string;
    subtitle?: string;
    onPress: () => void;
    destructive?: boolean;
  }) => (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress();
      }}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="bg-surface rounded-2xl p-4 border border-border flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
          <IconSymbol name={icon} size={20} color={destructive ? colors.error : colors.primary} />
        </View>
        <View className="flex-1">
          <Text className={`text-base font-semibold ${destructive ? "text-error" : "text-foreground"}`}>
            {title}
          </Text>
          {subtitle && <Text className="text-sm text-muted mt-1">{subtitle}</Text>}
        </View>
        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          <View>
            <Text className="text-3xl font-bold text-foreground mb-2">
              Configurações
            </Text>
            <Text className="text-base text-muted">
              Personalize e gerencie o aplicativo
            </Text>
          </View>

          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted uppercase tracking-wide px-1">
              Aparência
            </Text>
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                    <IconSymbol name="gear" size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text className="text-base font-semibold text-foreground">
                      Tema
                    </Text>
                    <Text className="text-sm text-muted mt-1">
                      {colorScheme === "dark" ? "Escuro" : "Claro"}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted uppercase tracking-wide px-1">
              Notificações
            </Text>
            <View className="bg-surface rounded-2xl p-4 border border-border gap-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                    <IconSymbol name="paperplane.fill" size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">
                      Alertas de Metas
                    </Text>
                    <Text className="text-sm text-muted mt-1">
                      {permissionGranted
                        ? "Receba alertas quando atingir suas metas"
                        : "Permissão necessária para notificações"}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationsEnabled && permissionGranted}
                  onValueChange={async (value) => {
                    if (!permissionGranted && value) {
                      await requestPermissions();
                    }
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    toggleNotifications(value);
                  }}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#ffffff"
                />
              </View>

              <View className="pt-4 border-t border-border">
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1">
                    <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
                      <IconSymbol name="house.fill" size={20} color={colors.primary} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">
                        Lembretes de Vencimento
                      </Text>
                      <Text className="text-sm text-muted mt-1">
                        Avisar sobre contas próximas do vencimento
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={remindersEnabled}
                    onValueChange={(value) => {
                      if (Platform.OS !== "web") {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      toggleReminders(value);
                    }}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor="#ffffff"
                  />
                </View>

                {remindersEnabled && (
                  <View className="mt-4 pl-13">
                    <Text className="text-sm font-medium text-foreground mb-2">
                      Avisar com {reminderDays} {reminderDays === 1 ? "dia" : "dias"} de antecedência
                    </Text>
                    <View className="flex-row gap-2 mt-2">
                      {[1, 2, 3, 5, 7].map((days) => (
                        <Pressable
                          key={days}
                          onPress={() => {
                            if (Platform.OS !== "web") {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            }
                            updateReminderDays(days);
                          }}
                          style={({ pressed }) => [
                            {
                              paddingHorizontal: 16,
                              paddingVertical: 8,
                              borderRadius: 8,
                              backgroundColor:
                                reminderDays === days ? colors.primary : colors.surface,
                              borderWidth: 1,
                              borderColor: reminderDays === days ? colors.primary : colors.border,
                              opacity: pressed ? 0.7 : 1,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: reminderDays === days ? "#FFFFFF" : colors.foreground,
                              fontWeight: reminderDays === days ? "600" : "400",
                            }}
                          >
                            {days}d
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted uppercase tracking-wide px-1">
              Dados
            </Text>
            <SettingItem
              icon="chart.bar"
              title="Dashboard de Estatísticas"
              subtitle="Visão geral anual e comparações"
              onPress={() => router.push("/dashboard")}
            />

            <SettingItem
              icon="gear"
              title="Configurar Metas"
              subtitle="Defina limites de gastos por categoria"
              onPress={() => router.push("/budget-settings")}
            />

            <SettingItem
              icon="house.fill"
              title="Despesas Recorrentes"
              subtitle="Gerencie contas mensais fixas"
              onPress={() => router.push("/recurring-expenses")}
            />

            <SettingItem
              icon="paperplane.fill"
              title="Importar Extrato Bancário"
              subtitle="Importe transações de arquivos CSV"
              onPress={() => router.push("/import-bank")}
            />

            <SettingItem
              icon="paperplane.fill"
              title="Fazer Backup"
              subtitle={
                lastBackupDate
                  ? `Último backup: ${new Date(lastBackupDate).toLocaleDateString("pt-BR")}`
                  : "Exportar todos os dados"
              }
              onPress={exportBackup}
            />

            <SettingItem
              icon="trash"
              title="Limpar Dados"
              subtitle="Apagar todas as despesas cadastradas"
              onPress={handleClearData}
              destructive
            />
          </View>

          <View className="gap-3">
            <Text className="text-sm font-semibold text-muted uppercase tracking-wide px-1">
              Sobre
            </Text>
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-muted">Versão</Text>
                <Text className="text-sm font-semibold text-foreground">1.0.0</Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Desenvolvido com</Text>
                <Text className="text-sm font-semibold text-foreground">React Native + Expo</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
