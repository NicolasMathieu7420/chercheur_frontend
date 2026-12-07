import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { ControlSize } from '../theme/tokens';
import { Field, FieldProps, useControlColors } from './Field';
import { Text } from './Text';

export type SelectOption<V extends string = string> = { value: V; label: string; disabled?: boolean };

export interface SelectProps<V extends string = string> extends FieldProps {
  options: Array<V | SelectOption<V>>;
  value?: V | null;
  onChange?: (value: V) => void;
  /** Texte affiché tant que rien n'est choisi. */
  placeholder?: string;
  size?: ControlSize;
}

/**
 * Liste de choix 100 % JavaScript (compatible Expo Go) : un champ qui ouvre
 * une feuille modale avec les options.
 */
export function Select<V extends string = string>({
  label, hint, error, required, disabled, containerStyle,
  options, value, onChange, placeholder = 'Choisir…', size = 'md',
}: SelectProps<V>) {
  const t = useTheme();
  const c = t.colors;
  const [open, setOpen] = useState(false);
  const k = useControlColors({ focused: open, error, disabled });
  const items: SelectOption<V>[] = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const selected = items.find((o) => o.value === value);
  const pad = (size === 'lg' ? 16 : 12) - (k.borderWidth - 1);

  return (
    <Field label={label} hint={hint} error={error} required={required} disabled={disabled} containerStyle={containerStyle}>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label ? `${label} : ${selected?.label ?? placeholder}` : selected?.label ?? placeholder}
        accessibilityHint={error ?? hint}
        accessibilityState={{ disabled, expanded: open }}
        style={[
          styles.box,
          {
            height: t.controlHeight[size],
            borderRadius: t.radius.sm,
            borderColor: k.borderColor,
            borderWidth: k.borderWidth,
            backgroundColor: k.backgroundColor,
            paddingHorizontal: pad,
          },
        ]}
      >
        <Text numberOfLines={1} style={{ flex: 1, color: selected ? k.textColor : k.placeholderColor, fontSize: size === 'sm' ? 14 : 15 }}>
          {selected?.label ?? placeholder}
        </Text>
        <Text style={{ color: k.iconColor, fontSize: 12 }}>▼</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={[styles.backdrop, { backgroundColor: c.overlay }]} onPress={() => setOpen(false)} accessibilityLabel="Fermer">
          <Pressable
            style={[styles.sheet, { backgroundColor: c.surface, borderRadius: t.radius.lg }, t.shadows.md]}
            onPress={() => {}}
          >
            {label ? (
              <Text variant="h3" style={{ paddingHorizontal: t.spacing[4], paddingTop: t.spacing[4], paddingBottom: t.spacing[2] }}>
                {label}
              </Text>
            ) : null}
            <FlatList
              data={items}
              keyExtractor={(o) => o.value}
              renderItem={({ item }) => {
                const isSel = item.value === value;
                return (
                  <Pressable
                    disabled={item.disabled}
                    onPress={() => { onChange?.(item.value); setOpen(false); }}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected: isSel, disabled: item.disabled }}
                    style={({ pressed }) => [
                      styles.option,
                      { paddingHorizontal: t.spacing[4], borderRadius: t.radius.sm },
                      (pressed || isSel) && { backgroundColor: isSel ? c.primarySoft : c.surfaceSunken },
                      item.disabled && { opacity: 0.45 },
                    ]}
                  >
                    <Text
                      style={{ flex: 1, color: isSel ? c.primary : c.text, fontFamily: isSel ? t.fontFamily.semibold : t.fontFamily.regular }}
                    >
                      {item.label}
                    </Text>
                    {isSel ? <Text style={{ color: c.primary }}>✓</Text> : null}
                  </Pressable>
                );
              }}
              contentContainerStyle={{ padding: t.spacing[2] }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </Field>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backdrop: { flex: 1, justifyContent: 'center', padding: 24 },
  sheet: { maxHeight: '70%', overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
});
