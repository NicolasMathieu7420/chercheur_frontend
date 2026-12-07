import React from 'react';

/**
 * Une icône peut être un élément, ou une fonction qui reçoit la couleur et la taille
 * à utiliser — pratique avec @expo/vector-icons :
 *   leftIcon={({ color, size }) => <Feather name="plus" color={color} size={size} />}
 */
export type IconProp = React.ReactNode | ((p: { color: string; size: number }) => React.ReactNode);

export function renderIcon(icon: IconProp, color: string, size: number): React.ReactNode {
  return typeof icon === 'function' ? icon({ color, size }) : icon;
}
