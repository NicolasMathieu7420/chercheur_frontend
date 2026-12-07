import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Text } from "./Text";

export interface FieldProps {
  /** Libellé toujours visible au-dessus du champ. */
  label?: string;
  /** Texte d'aide sous le champ. */
  hint?: string;
  /** Message d'erreur : remplace hint et passe le champ en rouge. */
  error?: string;
  /** Ajoute un astérisque au libellé. */
  required?: boolean;
  disabled?: boolean;
  /** Style du conteneur (libellé + champ + message). */
  containerStyle?: StyleProp<ViewStyle>;
}

/** Enveloppe commune : libellé, contrôle, message. */
export function Field({
  label,
  hint,
  error,
  required,
  disabled,
  containerStyle,
  children,
}: FieldProps & { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={[{ gap: 6, alignSelf: "stretch" }, containerStyle]}>
      {label ? (
        <Text variant="label" color={disabled ? "textMuted" : "text"}>
          {label}
          {required ? (
            <Text variant="label" color="danger">
              {" "}
              *
            </Text>
          ) : null}
        </Text>
      ) : null}
      {children}
      {error ? (
        <Text
          variant="bodySm"
          color="danger"
          accessibilityLiveRegion="polite"
          style={{ fontFamily: t.fontFamily.medium }}
        >
          {error}
        </Text>
      ) : hint ? (
        <Text variant="bodySm" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/** Couleurs de contour selon l'état, partagées par Input, Textarea et Select. */
export function useControlColors(state: {
  focused: boolean;
  error?: string;
  disabled?: boolean;
}) {
  const c = useTheme().colors;
  const borderColor = state.error
    ? c.danger
    : state.focused
      ? c.focus
      : c.borderStrong;
  return {
    borderColor,
    borderWidth: state.focused ? 2 : 1,
    backgroundColor: state.disabled ? c.surfaceSunken : c.inputBackground,
    textColor: state.disabled ? c.textMuted : c.text,
    placeholderColor: c.text,
    iconColor: c.textMuted,
  };
}
