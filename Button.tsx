import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from "react-native-reanimated";
import { useTheme } from "./theme/ThemeContext"; // ajusta el import a donde viva tu ThemeContext
import { radius, motion } from "./tokens";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = "primary" | "danger" | "ghost";

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /**
   * primary (relleno, color de marca) · danger (relleno, semantic.danger) · ghost (texto, sin relleno)
   * Reemplaza al `color={colors.x}` del Button nativo de RN — ese componente
   * no acepta borderRadius y se ve distinto por plataforma, por eso no se usa.
   */
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
}

/**
 * Botón estándar — el único que debería usarse en vez del `Button` nativo de
 * react-native. Ver arcd_kit/README.md#botones.
 *
 * Radio y curva de esquina tomados de referencia del estilo de controles de
 * Apple: esquina "continua" (superelipse, no arco circular) + radio ligero.
 * Mismo radio en todas las apps nativas — es lo que las hace sentir de la misma familia
 * aunque cada una tenga su propio `primary`.
 *
 * El feedback de press es un scale con `motion.spring.press` (Reanimated) —
 * mismo spring en todas las apps nativas, ver `## Motion` en el README.
 */
export default function Button({
  title,
  onPress,
  disabled,
  loading,
  variant = "primary",
  style
}: Props) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const background =
    variant === "primary"
      ? colors.primary
      : variant === "danger"
        ? colors.danger
        : "transparent";
  // onPrimary: blanco u oscuro según el contraste con el color de marca (teal lleva texto oscuro; Varo fija blanco)
  const textColor =
    variant === "primary" ? colors.onPrimary : variant === "danger" ? "#FFFFFF" : colors.textSecondary;
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={isDisabled}
      onPressIn={() => {
        scale.value = withSpring(0.96, motion.spring.press);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, motion.spring.press);
      }}
      style={[
        styles.base,
        { backgroundColor: background },
        isDisabled && styles.disabled,
        animatedStyle,
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.sm,
    borderCurve: "continuous", // esquina "continua" tipo iOS (RN 0.71+), no-op en Android
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center"
  },
  text: {
    fontSize: 16,
    fontWeight: "600"
  },
  disabled: {
    opacity: 0.5
  }
});
