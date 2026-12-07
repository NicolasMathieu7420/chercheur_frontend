import React, { createContext, useContext } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';
import { IconProp, renderIcon } from './icon';

export type PressableCardSize = 'sm' | 'md' | 'lg';

/**
 * full : toute la largeur (défaut).
 * half : la moitié de la largeur — deux cartes par ligne.
 * quarter : le quart de la largeur — quatre tuiles par ligne (icône + titre court).
 */
export type PressableCardWidth = 'full' | 'half' | 'quarter';

export interface PressableCardProps extends Omit<PressableProps, 'style' | 'children'> {
  /**
   * sm : ligne compacte (icône + titre), pour les listes et réglages.
   * md : carte standard (icône, titre, sous-titre), pour les grilles. Défaut.
   * lg : carte mise en avant (grande icône, titre, sous-titre, description, action).
   */
  size?: PressableCardSize;
  title: string;
  subtitle?: string;
  /** Texte long, affiché seulement en taille lg. */
  description?: string;
  /** Icône dans une pastille teintée. Élément ou ({ color, size }) => élément. */
  icon?: IconProp;
  /** Petit libellé en haut à droite (« Nouveau », « 3 »…). */
  badge?: string;
  /** Libellé d'action en bas de la carte lg (défaut : « Ouvrir »). */
  actionLabel?: string;
  /** Carte sélectionnée : contour et fond en couleur primaire. */
  selected?: boolean;
  disabled?: boolean;
  /** Largeur de la carte. À placer dans un <PressableCardRow> pour aligner et espacer. */
  width?: PressableCardWidth;
  style?: StyleProp<ViewStyle>;
}

/* ---------- Rangée : aligne les cartes half / quarter avec un écart régulier ---------- */

const RowGapContext = createContext<number | null>(null);

export interface PressableCardRowProps {
  /** Écart entre les cartes, en px (défaut 12). */
  gap?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Conteneur qui place les cartes côte à côte et passe à la ligne :
 *   <PressableCardRow>
 *     <PressableCard width="half" … /> <PressableCard width="half" … />
 *     <PressableCard width="quarter" … /> ×4
 *   </PressableCardRow>
 */
export function PressableCardRow({ gap = 12, children, style }: PressableCardRowProps) {
  return (
    <RowGapContext.Provider value={gap}>
      <View style={[styles.wrap, { margin: -gap / 2 }, style]}>{children}</View>
    </RowGapContext.Provider>
  );
}

const WIDTH_PERCENT = { full: '100%', half: '50%', quarter: '25%' } as const;

const SIZES = {
  sm: { pad: 12, iconBox: 32, icon: 18, radius: 'md', title: 'label', gap: 12 },
  md: { pad: 16, iconBox: 44, icon: 22, radius: 'lg', title: 'h3', gap: 12 },
  lg: { pad: 24, iconBox: 56, icon: 28, radius: 'lg', title: 'h2', gap: 16 },
} as const;

/**
 * Carte entièrement cliquable, en trois tailles.
 * Le style s'adapte au mode :
 *  - clair : surface blanche + ombre douce, l'ombre se renforce à l'appui ;
 *  - sombre : pas d'ombre (invisible sur fond sombre) mais un contour, et la carte
 *    s'éclaire en teinte primaire à l'appui.
 */
export function PressableCard({
  size = 'md', title, subtitle, description, icon, badge, actionLabel = 'Ouvrir',
  selected = false, disabled = false, width = 'full', style, ...rest
}: PressableCardProps) {
  const rowGap = useContext(RowGapContext);
  const t = useTheme();
  const c = t.colors;
  const s = SIZES[size];
  const dark = t.scheme === 'dark';

  const restStyle: ViewStyle = dark
    ? { backgroundColor: c.surface, borderColor: c.border }
    : { backgroundColor: c.surface, borderColor: 'transparent', ...t.shadows.sm };

  const pressedStyle: ViewStyle = dark
    ? { backgroundColor: c.primarySoft, borderColor: c.primary }
    : { backgroundColor: c.surface, borderColor: c.border, ...t.shadows.md };

  const selectedStyle: ViewStyle = { backgroundColor: c.primarySoft, borderColor: c.primary };

  const iconBubble = icon != null ? (
    <View
      style={{
        width: s.iconBox, height: s.iconBox,
        borderRadius: size === 'sm' ? t.radius.sm : t.radius.md,
        backgroundColor: selected || dark ? c.primary : c.primarySoft,
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      {renderIcon(icon, selected || dark ? c.onPrimary : c.primary, s.icon)}
    </View>
  ) : null;

  const badgeEl = badge ? (
    <View style={[styles.badge, { backgroundColor: dark ? c.primary : c.primarySoft, borderRadius: t.radius.full }]}>
      <Text variant="caption" style={{ color: dark ? c.onPrimary : c.primary, fontFamily: t.fontFamily.semibold }}>
        {badge}
      </Text>
    </View>
  ) : null;

  const isQuarter = width === 'quarter';
  // Le quart de largeur est trop étroit pour les tailles md / lg : on passe en tuile compacte.
  const tile = isQuarter ? { pad: 10, iconBox: 36, icon: 20 } : null;
  const inRow = width !== 'full' || rowGap != null;

  const chevron = <Text style={{ color: c.textMuted, fontSize: size === 'sm' ? 18 : 20 }}>›</Text>;

  const card = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle, badge].filter(Boolean).join(', ')}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { padding: tile ? tile.pad : s.pad, borderRadius: t.radius[tile ? 'md' : s.radius], gap: tile ? 8 : s.gap },
        tile && styles.tile,
        inRow && { flexGrow: 1 },
        restStyle,
        pressed && pressedStyle,
        selected && selectedStyle,
        pressed && { transform: [{ scale: 0.98 }] },
        disabled && { opacity: 0.45 },
        style,
      ]}
      {...rest}
    >
      {tile ? (
        <>
          {icon != null ? (
            <View
              style={{
                width: tile.iconBox, height: tile.iconBox, borderRadius: t.radius.md,
                backgroundColor: selected || dark ? c.primary : c.primarySoft,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              {renderIcon(icon, selected || dark ? c.onPrimary : c.primary, tile.icon)}
            </View>
          ) : null}
          <Text variant="label" align="center" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.85} style={{ fontSize: 13, lineHeight: 17 }}>
            {title}
          </Text>
          {badge ? (
            <View
              style={[
                styles.tileBadge,
                { backgroundColor: c.danger, borderColor: c.surface, borderRadius: t.radius.full },
              ]}
            >
              <Text style={{ color: c.onDanger, fontSize: 11, lineHeight: 14, fontFamily: t.fontFamily.bold }}>{badge}</Text>
            </View>
          ) : null}
        </>
      ) : size === 'sm' ? (
        <View style={[styles.row, { gap: s.gap }]}>
          {iconBubble}
          <View style={styles.flex}>
            <Text variant="label" numberOfLines={1}>{title}</Text>
            {subtitle ? <Text variant="bodySm" color="textMuted" numberOfLines={1}>{subtitle}</Text> : null}
          </View>
          {badgeEl}
          {chevron}
        </View>
      ) : (
        <>
          <View style={[styles.row, { alignItems: 'flex-start' }]}>
            {iconBubble}
            <View style={styles.flex} />
            {badgeEl}
          </View>
          <View style={{ gap: 4 }}>
            <Text variant={s.title} numberOfLines={2}>{title}</Text>
            {subtitle ? <Text variant="bodySm" color="textMuted" numberOfLines={size === 'md' ? 2 : undefined}>{subtitle}</Text> : null}
          </View>
          {size === 'lg' && description ? <Text color="textMuted">{description}</Text> : null}
          {size === 'lg' ? (
            <View style={[styles.row, { gap: 6, marginTop: 4 }]}>
              <Text style={{ color: c.primary, fontFamily: t.fontFamily.semibold }}>{actionLabel}</Text>
              <Text style={{ color: c.primary, fontSize: 18 }}>→</Text>
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );

  if (width === 'full' && rowGap == null) return card;
  return (
    <View style={{ width: WIDTH_PERCENT[width], padding: rowGap != null ? rowGap / 2 : 0 }}>
      {card}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1, minWidth: 0 },
  badge: { paddingHorizontal: 8, paddingVertical: 2 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch' },
  tile: { alignItems: 'center', justifyContent: 'center', minHeight: 96 },
  tileBadge: {
    position: 'absolute', top: 6, right: 6, minWidth: 18, height: 18, paddingHorizontal: 4,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2,
  },
});
