# UI Kit — React Native (Expo)

Version React Native du UI Kit : mêmes couleurs, polices, espacements et composants que le design system, avec mode clair / sombre automatique. 100 % JavaScript : fonctionne dans **Expo Go**, sans build natif.

## Contenu

```
ui-kit/
├── index.ts                  ← point d'entrée : import { Button } from './ui-kit'
├── src/
│   ├── theme/
│   │   ├── tokens.ts         ← couleurs clair/sombre, typo, espacements, rayons, ombres
│   │   ├── ThemeProvider.tsx ← ThemeProvider, useTheme, useThemeMode, useThemedStyles
│   │   └── fonts.ts          ← useUIKitFonts (Manrope + JetBrains Mono)
│   └── components/
│       ├── Text.tsx  Button.tsx  Input.tsx  Textarea.tsx  Select.tsx  Card.tsx
│       └── Field.tsx  icon.ts   (internes)
├── example/App.tsx           ← écran de démo de tous les composants
└── .vscode/                  ← snippets, extensions et réglages recommandés
```

## Installation

1. Copiez le dossier `ui-kit/` à la racine de votre projet Expo.
2. Installez les polices (et `react-native-safe-area-context` si vous lancez l'exemple) :

   ```bash
   npx expo install expo-font @expo-google-fonts/manrope @expo-google-fonts/jetbrains-mono react-native-safe-area-context
   ```

3. Enveloppez l'app dans le `ThemeProvider` et chargez les polices :

   ```tsx
   import { ThemeProvider, useUIKitFonts } from './ui-kit';

   export default function App() {
     const [fontsLoaded] = useUIKitFonts();
     if (!fontsLoaded) return null;
     return (
       <ThemeProvider>
         <RootNavigator />
       </ThemeProvider>
     );
   }
   ```

4. Pour que l'app suive le mode sombre du téléphone, vérifiez dans `app.json` :

   ```json
   { "expo": { "userInterfaceStyle": "automatic" } }
   ```

Pour voir la démo : copiez `example/App.tsx` à la racine du projet (à la place de votre `App.tsx`), puis `npx expo start`.

## Dans VS Code

- Ouvrez le dossier du projet. Copiez `ui-kit/.vscode/` à la racine du projet (ou fusionnez avec le vôtre) : VS Code proposera les extensions Expo Tools, React Native Tools, ESLint et Prettier.
- **Snippets** : tapez `uibutton`, `uitext`, `uiinput`, `uiselect`, `uicard`, `uistyles` ou `uiimport` dans un fichier `.tsx`. Les variantes se choisissent dans une liste.
- Tout est typé : survolez une prop (`variant`, `size`…) pour voir sa documentation, et l'autocomplétion propose les valeurs possibles.
- Alias facultatif pour importer `@/ui-kit` de partout, dans `tsconfig.json` :

  ```json
  { "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./*"] } } }
  ```

## Thème clair / sombre

```tsx
import { useTheme, useThemeMode, useThemedStyles } from './ui-kit';

const t = useTheme();                    // t.colors.surface, t.spacing[4], t.radius.lg…
const { scheme, mode, setMode, toggle } = useThemeMode();
setMode('system');                       // 'system' | 'light' | 'dark'

const styles = useThemedStyles((t) => ({
  box: { backgroundColor: t.colors.surface, padding: t.spacing[4], borderRadius: t.radius.lg },
}));
```

Règle d'or : aucune couleur en dur dans les écrans — toujours `t.colors.*`. Le texte sur une couleur pleine utilise son `on*` (`onPrimary` sur `primary`).

| Rôle | Jetons |
| --- | --- |
| Fonds | `bg` → `surface` → `surfaceSunken` |
| Texte | `text`, `textMuted` |
| Contours | `border` (décoratif), `borderStrong` (champs, boutons) |
| Marque | `primary`, `primaryHover`, `onPrimary`, `primarySoft` |
| Danger | `danger`, `dangerHover`, `onDanger` |

Le mode choisi n'est pas sauvegardé entre deux lancements ; pour le garder, stockez `mode` (AsyncStorage) et passez-le en `initialMode`.

## Composants

### Text

```tsx
<Text variant="h1">Titre</Text>
<Text variant="bodySm" color="textMuted">Aide</Text>
```

Variantes : `display`, `h1`, `h2`, `h3`, `bodyLg`, `body` (défaut), `bodySm`, `label`, `caption`, `code`. Utilisez toujours `Text` du kit plutôt que celui de React Native, pour avoir la bonne police.

### Button

```tsx
<Button onPress={save}>Enregistrer</Button>
<Button variant="secondary" size="sm">Annuler</Button>
<Button variant="danger" loading={deleting}>Supprimer</Button>
<Button leftIcon={({ color, size }) => <Feather name="plus" color={color} size={size} />}>Nouveau</Button>
```

`variant` : `primary` (une seule par écran), `secondary`, `ghost`, `danger`. `size` : `sm` 32, `md` 40, `lg` 48. Aussi `loading`, `disabled`, `fullWidth`. Un bouton sans libellé (icône seule) doit avoir un `accessibilityLabel`.

### Input · Textarea

```tsx
<Input label="E-mail" value={email} onChangeText={setEmail} error={emailError} keyboardType="email-address" />
<Textarea label="Message" rows={4} hint="500 caractères maximum." />
```

`label`, `hint`, `error` (remplace l'aide, contour rouge), `required`, `disabled`, `leftIcon`, `rightIcon`, `size`. Toutes les props de `TextInput` passent.

### Select

```tsx
<Select
  label="Rôle" value={role} onChange={setRole} placeholder="Choisir un rôle"
  options={[{ value: 'viewer', label: 'Lecteur' }, { value: 'admin', label: 'Administrateur' }]}
/>
```

Ouvre une fenêtre modale avec les options (pas de module natif, donc compatible Expo Go).

### Card

```tsx
<Card
  eyebrow="Projet" title="Refonte du site" subtitle="Mis à jour il y a 2 h"
  footer={<Button size="sm">Ouvrir</Button>}
>
  Nouvelle page d'accueil et mode sombre.
</Card>
<Card variant="elevated" title="Abonnement Pro" />
<Card variant="filled" title="Créer un projet" onPress={create} />
```

`variant` : `outlined` (défaut), `elevated` (ombre), `filled`. `padding` : `sm`, `md`, `lg`. Avec `onPress`, toute la carte est appuyable — n'y mettez pas d'autres boutons.

## Différences avec la version web

- Pas d'état « survol » sur mobile : il est remplacé par l'état appuyé.
- La graisse des polices vient du fichier chargé (`fontFamily`), pas de `fontWeight`, pour qu'Android affiche bien Manrope.
- Les ombres utilisent `shadow*` sur iOS et `elevation` sur Android.
