import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ThemeColors } from '../theme/tokens';
import { Text } from './Text';

/** Une couleur à afficher : un jeton du thème, ou une couleur libre { name, value }. */
export type PaletteColor = keyof ThemeColors | { name: string; value: string; label?: string };

export interface PaletteGroup {
  title: string;
  colors: PaletteColor[];
}

export interface ColorPaletteProps {
  /**
   * Groupes à afficher. Par défaut : toutes les couleurs du thème courant,
   * rangées par rôle (Fonds, Texte, Contours, Marque, Danger), plus les nuances de bleu et de jaune.
   */
  groups?: PaletteGroup[];
  /** Raccourci : une seule liste de couleurs, sans titre de groupe. */
  colors?: PaletteColor[];
  /** grid : pastilles en colonnes. list : une ligne par couleur. Défaut : grid. */
  layout?: 'grid' | 'list';
  /** Nombre de colonnes en mode grid (défaut 3). */
  columns?: number;
  /** Taille des pastilles : sm 40, md 56 (défaut), lg 72. */
  size?: 'sm' | 'md' | 'lg';
  /** Affiche la valeur hexadécimale sous le nom (défaut true). */
  showValues?: boolean;
  /** Nom de la couleur sélectionnée (mode sélecteur). */
  selected?: string | null;
  /** Rend les pastilles appuyables : reçoit le nom et la valeur. */
  onSelect?: (name: string, value: string) => void;
  style?: StyleProp<ViewStyle>;
}

/** Libellés lisibles des jetons du thème. */
const TOKEN_LABELS: Record<keyof ThemeColors, string> = {
  bg: 'Fond de page',
  surface: 'Surface',
  surfaceSunken: 'Surface en retrait',
  border: 'Contour',
  borderStrong: 'Contour fort',
  text: 'Texte',
  textMuted: 'Texte secondaire',
  primary: 'Primaire',
  primaryHover: 'Primaire appuyé',
  onPrimary: 'Sur primaire',
  primarySoft: 'Primaire doux',
  danger: 'Danger',
  dangerHover: 'Danger appuyé',
  onDanger: 'Sur danger',
  focus: 'Focus',
  overlay: 'Voile',
};

/** Quatre nuances de bleu, du plus clair au plus foncé (valeurs fixes, identiques en clair et en sombre). */
export const BLUE_SHADES: PaletteColor[] = [
  { name: 'blue-100', value: '#d6e6fb', label: 'Bleu glacier' },
  { name: 'blue-300', value: '#7fb0ee', label: 'Bleu ciel' },
  { name: 'blue-500', value: '#2f6fce', label: 'Bleu' },
  { name: 'blue-800', value: '#163a6b', label: 'Bleu nuit' },
];

/** Quatre nuances de jaune, du plus clair au plus foncé (valeurs fixes, identiques en clair et en sombre). */
export const YELLOW_SHADES: PaletteColor[] = [
  { name: 'yellow-100', value: '#fdf3c4', label: 'Jaune pâle' },
  { name: 'yellow-300', value: '#f8d95a', label: 'Jaune soleil' },
  { name: 'yellow-500', value: '#e0ad12', label: 'Jaune or' },
  { name: 'yellow-800', value: '#7a5a06', label: 'Jaune ocre' },
];

/** Cinq nuances de violet, du plus clair au plus foncé (valeurs fixes, identiques en clair et en sombre). */
export const PURPLE_SHADES: PaletteColor[] = [
  { name: 'purple-100', value: '#855AD6', label: 'Violet' },
  { name: 'purple-300', value: '#846EA6', label: 'Violet rose' },
  { name: 'purple-500', value: '#CFB0CF', label: 'Rose' },
  { name: 'purple-800', value: '#9166A1', label: 'Violet clair' },
  { name: 'purple-900', value: '#211545', label: 'Violet fonce' },
];

export const DEFAULT_PALETTE_GROUPS: PaletteGroup[] = [
  { title: 'Fonds', colors: ['bg', 'surface', 'surfaceSunken', 'overlay'] },
  { title: 'Texte', colors: ['text', 'textMuted'] },
  { title: 'Contours', colors: ['border', 'borderStrong', 'focus'] },
  { title: 'Marque', colors: ['primary', 'primaryHover', 'onPrimary', 'primarySoft'] },
  { title: 'Danger', colors: ['danger', 'dangerHover', 'onDanger'] },
  { title: 'Bleus', colors: BLUE_SHADES },
  { title: 'Jaunes', colors: YELLOW_SHADES },
];

const SWATCH = { sm: 40, md: 56, lg: 72 } as const;
const GAP = 12;

/** Luminance relative (WCAG) d'une couleur #rgb / #rrggbb / rgba(). */
function luminance(color: string): number {
  let r = 0, g = 0, b = 0;
  const hex = color.trim().replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    [r, g, b] = hex.split('').map((c) => parseInt(c + c, 16));
  } else if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) {
    r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16);
  } else {
    const m = color.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
    if (m) { r = +m[1]; g = +m[2]; b = +m[3]; }
  }
  const lin = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Noir ou blanc, selon ce qui se lit le mieux sur la couleur donnée. */
function readableOn(color: string): string {
  return luminance(color) > 0.18 ? '#111413' : '#ffffff';
}

function resolve(c: PaletteColor, colors: ThemeColors) {
  if (typeof c === 'string') return { name: c, value: colors[c], label: TOKEN_LABELS[c] ?? c };
  return { name: c.name, value: c.value, label: c.label ?? c.name };
}

/**
 * Affiche une palette de couleurs : par défaut celle du thème courant (elle change
 * avec le mode clair / sombre). Avec onSelect, elle sert de sélecteur de couleur.
 */
export function ColorPalette({
  groups, colors, layout = 'grid', columns = 3, size = 'md', showValues = true,
  selected, onSelect, style,
}: ColorPaletteProps) {
  const t = useTheme();
  const c = t.colors;
  const list: PaletteGroup[] = colors ? [{ title: '', colors }] : groups ?? DEFAULT_PALETTE_GROUPS;
  const s = SWATCH[size];

  return (
    <View style={[{ gap: t.spacing[6] }, style]} accessibilityRole={onSelect ? 'radiogroup' : undefined}>
      {list.map((group, gi) => (
        <View key={group.title || gi} style={{ gap: t.spacing[3] }}>
          {group.title ? <Text variant="caption">{group.title.toUpperCase()}</Text> : null}

          <View style={layout === 'grid' ? [styles.grid, { marginHorizontal: -GAP / 2 }] : { gap: t.spacing[2] }}>
            {group.colors.map((entry) => {
              const { name, value, label } = resolve(entry, c);
              const isSel = selected === name;
              const swatch = (
                <View
                  style={[
                    styles.swatch,
                    {
                      width: layout === 'grid' ? '100%' : s,
                      height: s,
                      borderRadius: t.radius.md,
                      backgroundColor: value,
                      borderColor: isSel ? c.focus : c.border,
                      borderWidth: isSel ? 2 : 1,
                    },
                  ]}
                >
                  {isSel ? <Text style={{ color: readableOn(value), fontFamily: t.fontFamily.bold }}>✓</Text> : null}
                </View>
              );
              const caption = (
                <View style={{ flexShrink: 1, gap: 2 }}>
                  <Text variant="label" numberOfLines={1}>{label}</Text>
                  {showValues ? (
                    <Text variant="code" color="textMuted" numberOfLines={1} style={{ fontSize: 12, lineHeight: 16 }}>
                      {value}
                    </Text>
                  ) : null}
                </View>
              );
              const inner = layout === 'grid'
                ? <View style={{ gap: t.spacing[2] }}>{swatch}{caption}</View>
                : <View style={[styles.row, { gap: t.spacing[3] }]}>{swatch}{caption}</View>;

              const itemStyle: ViewStyle = layout === 'grid'
                ? { width: `${100 / columns}%`, padding: GAP / 2 }
                : {};

              if (!onSelect) {
                return <View key={name} style={itemStyle}>{inner}</View>;
              }
              return (
                <Pressable
                  key={name}
                  onPress={() => onSelect(name, value)}
                  accessibilityRole="radio"
                  accessibilityLabel={`${label}, ${value}`}
                  accessibilityState={{ checked: isSel }}
                  style={({ pressed }) => [itemStyle, { opacity: pressed ? 0.7 : 1 }]}
                >
                  {inner}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  row: { flexDirection: 'row', alignItems: 'center' },
  swatch: { alignItems: 'center', justifyContent: 'center' },
});
