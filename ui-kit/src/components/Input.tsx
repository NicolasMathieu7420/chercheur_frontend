import React, { forwardRef, useState } from "react";
import { StyleSheet, TextInput, TextInputProps, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { ControlSize } from "../theme/tokens";
import { Field, FieldProps, useControlColors } from "./Field";
import { IconProp, renderIcon } from "./icon";

export interface InputProps
  extends FieldProps, Omit<TextInputProps, "editable"> {
  /** sm = 32, md = 40 (défaut), lg = 48 — mêmes hauteurs que Button. */
  size?: ControlSize;
  leftIcon?: IconProp;
  rightIcon?: IconProp;
  authColors?: boolean;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  {
    label,
    hint,
    error,
    required,
    disabled,
    containerStyle,
    size = "md",
    leftIcon,
    rightIcon,
    style,
    onFocus,
    onBlur,
    authColors = false,
    ...rest
  },
  ref,
) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const k = useControlColors({ focused, error, disabled });
  // Le contour passe de 1 à 2px au focus : on compense le padding pour que le texte ne bouge pas.
  const pad = (size === "lg" ? 16 : 12) - (k.borderWidth - 1);

  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      disabled={disabled}
      containerStyle={containerStyle}
    >
      <View
        style={[
          styles.box,
          {
            height: t.controlHeight[size],
            borderRadius: t.radius.sm,
            borderColor: k.borderColor,
            borderWidth: k.borderWidth,
            backgroundColor:
              authColors && !disabled
                ? focused
                  ? t.colors.primaryHover
                  : t.colors.primary
                : k.backgroundColor,
            paddingHorizontal: pad,
          },
        ]}
      >
        {leftIcon != null && renderIcon(leftIcon, k.iconColor, 18)}
        <TextInput
          ref={ref}
          editable={!disabled}
          placeholderTextColor={k.placeholderColor}
          selectionColor={t.colors.primary}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          accessibilityState={{ disabled }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            {
              color: k.textColor,
              fontFamily: t.fontFamily.regular,
              fontSize: size === "sm" ? 14 : size === "lg" ? 16 : 15,
            },
            style,
          ]}
          {...rest}
        />
        {rightIcon != null && renderIcon(rightIcon, k.iconColor, 18)}
      </View>
    </Field>
  );
});

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: 8 },
  input: { flex: 1, height: "100%", paddingVertical: 0 },
});
