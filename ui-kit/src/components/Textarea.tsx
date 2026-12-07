import React, { forwardRef, useState } from 'react';
import { TextInput, TextInputProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Field, FieldProps, useControlColors } from './Field';

export interface TextareaProps extends FieldProps, Omit<TextInputProps, 'editable' | 'multiline'> {
  /** Hauteur initiale en lignes (défaut 4). */
  rows?: number;
}

export const Textarea = forwardRef<TextInput, TextareaProps>(function Textarea(
  { label, hint, error, required, disabled, containerStyle, rows = 4, style, onFocus, onBlur, ...rest },
  ref,
) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const k = useControlColors({ focused, error, disabled });
  const pad = 12 - (k.borderWidth - 1);
  const lineHeight = 22;

  return (
    <Field label={label} hint={hint} error={error} required={required} disabled={disabled} containerStyle={containerStyle}>
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        editable={!disabled}
        placeholderTextColor={k.placeholderColor}
        selectionColor={t.colors.primary}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[
          {
            minHeight: rows * lineHeight + 20,
            borderRadius: t.radius.sm,
            borderColor: k.borderColor,
            borderWidth: k.borderWidth,
            backgroundColor: k.backgroundColor,
            color: k.textColor,
            paddingHorizontal: pad,
            paddingTop: 10 - (k.borderWidth - 1),
            paddingBottom: 10 - (k.borderWidth - 1),
            fontFamily: t.fontFamily.regular,
            fontSize: 15,
            lineHeight,
          },
          style,
        ]}
        {...rest}
      />
    </Field>
  );
});
