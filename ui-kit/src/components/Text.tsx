import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ThemeColors, TypographyVariant } from '../theme/tokens';

export interface TextProps extends RNTextProps {
  /** Style de l'échelle typographique. Défaut : 'body'. */
  variant?: TypographyVariant;
  /** Couleur du thème. Défaut : 'text' ('textMuted' pour caption). */
  color?: keyof ThemeColors;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

/** Texte du kit : police, taille et couleur viennent du thème. */
export function Text({ variant = 'body', color, align, style, ...rest }: TextProps) {
  const t = useTheme();
  const c = color ?? (variant === 'caption' ? 'textMuted' : 'text');
  return (
    <RNText
      accessibilityRole={variant === 'display' || variant.startsWith('h') ? 'header' : undefined}
      style={[t.typography[variant], { color: t.colors[c], textAlign: align }, style]}
      {...rest}
    />
  );
}
