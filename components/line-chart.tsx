import { View, Text, Dimensions } from "react-native";
import { Svg, Line, Circle, Text as SvgText, Polyline } from "react-native-svg";
import { useColors } from "@/hooks/use-colors";

interface DataPoint {
  label: string;
  value: number;
}

interface LineChartProps {
  data: DataPoint[];
  title?: string;
  height?: number;
}

export function LineChart({ data, title, height = 250 }: LineChartProps) {
  const colors = useColors();
  const screenWidth = Dimensions.get("window").width;
  const chartWidth = screenWidth - 64; // padding
  const chartHeight = height - 60; // espaço para labels
  const padding = 40;

  if (data.length === 0) {
    return (
      <View className="bg-surface rounded-2xl p-4 border border-border items-center justify-center" style={{ height }}>
        <Text className="text-muted">Sem dados para exibir</Text>
      </View>
    );
  }

  // Calcular valores máximo e mínimo
  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values, 0);
  const minValue = Math.min(...values, 0);
  const valueRange = maxValue - minValue || 1;

  // Calcular pontos do gráfico
  const points = data.map((point, index) => {
    const x = padding + (index * (chartWidth - padding * 2)) / (data.length - 1 || 1);
    const y =
      padding +
      chartHeight -
      ((point.value - minValue) / valueRange) * (chartHeight - padding);
    return { x, y, value: point.value, label: point.label };
  });

  // Criar string de pontos para a polyline
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <View className="bg-surface rounded-2xl p-4 border border-border">
      {title && (
        <Text className="text-lg font-bold text-foreground mb-4">{title}</Text>
      )}

      <Svg width={chartWidth} height={height}>
        {/* Linha de base */}
        <Line
          x1={padding}
          y1={padding + chartHeight}
          x2={chartWidth - padding}
          y2={padding + chartHeight}
          stroke={colors.border}
          strokeWidth="1"
        />

        {/* Linha do gráfico */}
        <Polyline
          points={polylinePoints}
          fill="none"
          stroke={colors.primary}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pontos e labels */}
        {points.map((point, index) => (
          <View key={index}>
            {/* Círculo no ponto */}
            <Circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill={colors.primary}
              stroke="#fff"
              strokeWidth="2"
            />

            {/* Label do mês */}
            <SvgText
              x={point.x}
              y={padding + chartHeight + 20}
              fontSize="10"
              fill={colors.muted}
              textAnchor="middle"
            >
              {point.label}
            </SvgText>

            {/* Valor */}
            <SvgText
              x={point.x}
              y={point.y - 10}
              fontSize="11"
              fill={colors.foreground}
              textAnchor="middle"
              fontWeight="600"
            >
              {point.value.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </SvgText>
          </View>
        ))}
      </Svg>
    </View>
  );
}
