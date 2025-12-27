import { View, Text, Pressable, Image, Alert, Platform } from "react-native";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface ImageAttachmentsProps {
  attachments: string[];
  onAttachmentsChange: (attachments: string[]) => void;
  maxImages?: number;
}

export function ImageAttachments({
  attachments,
  onAttachmentsChange,
  maxImages = 5,
}: ImageAttachmentsProps) {
  const colors = useColors();
  const [loading, setLoading] = useState(false);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permissão Necessária",
        "Precisamos de permissão para acessar suas fotos."
      );
      return false;
    }
    return true;
  };

  const requestCameraPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permissão Necessária",
        "Precisamos de permissão para usar a câmera."
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    if (attachments.length >= maxImages) {
      Alert.alert("Limite Atingido", `Você pode anexar no máximo ${maxImages} imagens.`);
      return;
    }

    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onAttachmentsChange([...attachments, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível selecionar a imagem.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const takePhoto = async () => {
    if (attachments.length >= maxImages) {
      Alert.alert("Limite Atingido", `Você pode anexar no máximo ${maxImages} imagens.`);
      return;
    }

    const hasPermission = await requestCameraPermissions();
    if (!hasPermission) return;

    setLoading(true);
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onAttachmentsChange([...attachments, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível tirar a foto.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const newAttachments = attachments.filter((_, i) => i !== index);
    onAttachmentsChange(newAttachments);
  };

  const showOptions = () => {
    Alert.alert("Adicionar Comprovante", "Escolha uma opção:", [
      {
        text: "Tirar Foto",
        onPress: takePhoto,
      },
      {
        text: "Escolher da Galeria",
        onPress: pickImage,
      },
      {
        text: "Cancelar",
        style: "cancel",
      },
    ]);
  };

  return (
    <View>
      <Text className="text-base font-semibold text-foreground mb-2">
        Comprovantes {attachments.length > 0 && `(${attachments.length}/${maxImages})`}
      </Text>

      <View className="flex-row flex-wrap gap-2">
        {attachments.map((uri, index) => (
          <View key={index} className="relative">
            <Image
              source={{ uri }}
              className="w-20 h-20 rounded-lg"
              resizeMode="cover"
            />
            <Pressable
              onPress={() => removeImage(index)}
              style={({ pressed }) => [
                {
                  position: "absolute",
                  top: -8,
                  right: -8,
                  backgroundColor: colors.error,
                  borderRadius: 12,
                  width: 24,
                  height: 24,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <IconSymbol name="xmark" size={14} color="#fff" />
            </Pressable>
          </View>
        ))}

        {attachments.length < maxImages && (
          <Pressable
            onPress={showOptions}
            disabled={loading}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.7 : loading ? 0.5 : 1,
              },
            ]}
          >
            <View className="w-20 h-20 rounded-lg border-2 border-dashed border-border items-center justify-center bg-surface">
              <IconSymbol name="paperplane.fill" size={24} color={colors.muted} />
              <Text className="text-xs text-muted mt-1">Adicionar</Text>
            </View>
          </Pressable>
        )}
      </View>

      {attachments.length === 0 && (
        <Text className="text-sm text-muted mt-2">
          Anexe fotos de notas fiscais, recibos ou comprovantes
        </Text>
      )}
    </View>
  );
}
