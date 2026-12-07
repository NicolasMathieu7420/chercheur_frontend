import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

export interface CardProps extends ViewProps {
  /** outlined (défaut) : contour. elevated : ombre. filled : fond en retrait. */
  variant?: 'outlined' | 'elevated' | 'filled';
  /** sm = 16, md = 24 (défaut), lg = 32. */
  padding?: 'sm' | 'md' | 'lg';
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** En haut à droite (en général un Button ghost sm). */
  actions?: React.ReactNode;
  /** Pied de carte : boutons alignés à droite. */
  footer?: React.ReactNode;
  /** Visuel pleine largeur en haut (Image…). */
  media?: React.ReactNode;
  /** Rend toute la carte appuyable. Ne mettez alors pas d'autres boutons dedans. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const PAD = { sm: 16, md: 24, lg: 32 } as const;

export function Card({
  variant = 'outlined', padding = 'md', eyebrow, title, subtitle, actions, footer, media,
  onPress, style, children, ...rest
}: CardProps) {
  const t = useTheme();
  const c = t.colors;
  const p = PAD[padding];

  const surface: ViewStyle = {
    outlined: { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1 },
    elevated: { backgroundColor: c.surface, borderColor: 'transparent', borderWidth: 1, ...t.shadows.sm },
    filled: { backgroundColor: c.surfaceSunken, borderColor: 'transparent', borderWidth: 1 },
  }[variant];

  const hasHeader = !!(eyebrow || title || subtitle || actions);

  const content = (
    <>
      {media ? <View style={styles.media}>{media}</View> : null}
      {hasHeader ? (
        <View style={[styles.header, { paddingHorizontal: p, paddingTop: p }]}>
          <View style={{ flex: 1, gap: 4 }}>
            {eyebrow ? (
              <Text variant="caption" color="primary" style={{ fontFamily: t.fontFamily.semibold, textTransform: 'uppercase' }}>
                {eyebrow}
              </Text>
            ) : null}
            {title ? <Text variant="h3" style={{ fontFamily: t.fontFamily.bold }}>{title}</Text> : null}
            {subtitle ? <Text variant="bodySm" color="textMuted">{subtitle}</Text> : null}
          </View>
          {actions ? <View style={styles.actions}>{actions}</View> : null}
        </View>
      ) : null}
      {children != null ? (
        <View style={{ padding: p, paddingTop: hasHeader ? 12 : p }}>
          {typeof children === 'string' ? <Text>{children}</Text> : children}
        </View>
      ) : hasHeader ? <View style={{ height: p }} /> : null}
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingHorizontal: p, paddingVertical: 16, borderTopColor: variant === 'filled' ? c.borderStrong : c.border },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </>
  );

  const base: StyleProp<ViewStyle> = [styles.card, { borderRadius: t.radius.lg }, surface, style];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={({ pressed }) => [base, pressed && { ...t.shadows.md, borderColor: c.borderStrong, transform: [{ scale: 0.99 }] }]}
        {...rest}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={base} {...rest}>{content}</View>;
}

const styles = StyleSheet.create({
  // Pas d'overflow:'hidden' ici : il couperait l'ombre sur iOS.
  card: { alignSelf: 'stretch' },
  media: { overflow: 'hidden', borderTopLeftRadius: 15, borderTopRightRadius: 15 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  actions: { flexDirection: 'row', gap: 8 },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8, borderTopWidth: 1 },
});
