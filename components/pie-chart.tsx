import { View, Text } from "react-native";
import Svg, { G, Circle, Path } from "react-native-svg";
import { useColors } from "@/hooks/use-colors";

interface PieChartData {
  label: string;
  value: number;
  color: string;
  percentage: number;
}

interface PieChartProps {
  data: PieChartData[];
  size?: number;
  strokeWidth?: number;
}

export function PieChart({ data, size = 200, strokeWidth = 30 }: PieChartProps) {
  const colors = useColors();
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  // Filtrar dados com valor > 0
  const validData = data.filter((item) => item.value > 0);

  if (validData.length === 0) {
    return (
      <View style={{ width: size, height: size }} className="items-center justify-center">
        <Text className="text-muted text-center">Sem dados para exibir</Text>
      </View>
    );
  }

  let currentAngle = -90; // Começar do topo

  return (
    <View>
      <Svg width={size} height={size}>
        <G rotation={0} origin={`${center}, ${center}`}>
          {validData.map((item, index) => {
            const angle = (item.percentage / 100) * 360;
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;

            // Converter ângulos para radianos
            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;

            // Calcular pontos do arco
            const x1 = center + radius * Math.cos(startRad);
            const y1 = center + radius * Math.sin(startRad);
            const x2 = center + radius * Math.cos(endRad);
            const y2 = center + radius * Math.sin(endRad);

            // Determinar se é um arco grande (> 180°)
            const largeArcFlag = angle > 180 ? 1 : 0;

            // Criar o caminho do arco
            const pathData = [
              `M ${center} ${center}`,
              `L ${x1} ${y1}`,
              `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
              `Z`,
            ].join(" ");

            currentAngle = endAngle;

            return <Path key={index} d={pathData} fill={item.color} />;
          })}

          {/* Círculo central branco para criar efeito de donut */}
          <Circle cx={center} cy={center} r={radius - strokeWidth} fill={colors.background} />
        </G>
      </Svg>

      {/* Legenda */}
      <View className="mt-4 gap-2">
        {validData.map((item, index) => (
          <View key={index} className="flex-row items-center gap-2">
            <View
              style={{ backgroundColor: item.color }}
              className="w-4 h-4 rounded-full"
            />
            <Text className="text-foreground text-sm flex-1">{item.label}</Text>
            <Text className="text-foreground text-sm font-semibold">
              {item.percentage.toFixed(1)}%
            </Text>
            <Text className="text-muted text-sm">
              R$ {item.value.toFixed(2)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
