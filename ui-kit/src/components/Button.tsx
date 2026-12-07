import React from 'react';
import { ActivityIndicator, Pressable, PressableProps, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ControlSize } from '../theme/tokens';
import { Text } from './Text';
import { IconProp, renderIcon } from './icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  /** primary : action principale (une par écran). secondary : actions courantes. ghost : discret. danger : destructif. */
  variant?: ButtonVariant;
  /** sm = 32, md = 40 (défaut), lg = 48. */
  size?: ControlSize;
  /** Libellé. Omettre pour un bouton icône seule (et fournir accessibilityLabel). */
  children?: React.ReactNode;
  leftIcon?: IconProp;
  rightIcon?: IconProp;
  /** Affiche un indicateur et bloque l'appui. */
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const PAD = { sm: 12, md: 16, lg: 24 } as const;
const FONT = { sm: 13, md: 14, lg: 16 } as const;
const ICON = { sm: 16, md: 18, lg: 20 } as const;

export function Button({
  variant = 'primary', size = 'md', children, leftIcon, rightIcon, loading = false,
  fullWidth = false, disabled, style, ...rest
}: ButtonProps) {
  const t = useTheme();
  const c = t.colors;
  const isDisabled = !!disabled || loading;

  const palette = {
    primary: { bg: c.primary, bgPressed: c.primaryHover, fg: c.onPrimary, border: 'transparent' },
    secondary: { bg: c.surface, bgPressed: c.surfaceSunken, fg: c.text, border: c.borderStrong },
    ghost: { bg: 'transparent', bgPressed: c.surfaceSunken, fg: c.text, border: 'transparent' },
    danger: { bg: c.danger, bgPressed: c.dangerHover, fg: c.onDanger, border: 'transparent' },
  }[variant];

  const iconOnly = children == null;
  const h = t.controlHeight[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={size === 'sm' ? 6 : undefined}
      style={({ pressed }) => [
        styles.base,
        {
          height: h,
          minWidth: h,
          paddingHorizontal: iconOnly ? 0 : PAD[size],
          borderRadius: size === 'sm' ? t.radius.sm : t.radius.md,
          backgroundColor: pressed ? palette.bgPressed : palette.bg,
          borderColor: palette.border,
          opacity: isDisabled && !loading ? 0.45 : 1,
          transform: [{ translateY: pressed ? 1 : 0 }],
        },
        fullWidth && styles.full,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.fg} />
      ) : (
        <>
          {leftIcon != null && <View>{renderIcon(leftIcon, palette.fg, ICON[size])}</View>}
          {!iconOnly && (
            <Text
              numberOfLines={1}
              style={{ color: palette.fg, fontFamily: t.fontFamily.semibold, fontSize: FONT[size], lineHeight: FONT[size] + 6 }}
            >
              {children}
            </Text>
          )}
          {rightIcon != null && <View>{renderIcon(rightIcon, palette.fg, ICON[size])}</View>}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  full: { alignSelf: 'stretch' },
});
