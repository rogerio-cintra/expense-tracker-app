import { View, type ViewProps } from "react-native";
import { cn } from "@/lib/utils";
import { useResponsive } from "@/hooks/use-responsive";

export interface ResponsiveContainerProps extends ViewProps {
  /**
   * Tailwind className para o container
   */
  className?: string;
  /**
   * Se deve aplicar largura máxima em desktop
   */
  maxWidth?: boolean;
  /**
   * Se deve centralizar o conteúdo
   */
  center?: boolean;
}

/**
 * Container responsivo que adapta o layout para desktop e mobile
 * Em desktop: aplica largura máxima de 1400px, centraliza e adiciona padding horizontal
 * Em mobile: ocupa largura total sem padding extra
 */
export function ResponsiveContainer({
  children,
  className,
  maxWidth = true,
  center = true,
  ...props
}: ResponsiveContainerProps) {
  const { isDesktop } = useResponsive();

  return (
    <View
      className={cn(
        "w-full",
        isDesktop && maxWidth && "max-w-[1400px]",
        isDesktop && center && "mx-auto",
        isDesktop && "px-8",
        className
      )}
      {...props}
    >
      {children}
    </View>
  );
}
