/**
 * Écran de démonstration du UI Kit.
 * À placer à la racine du projet Expo (à côté du dossier ui-kit/), à la place de App.tsx.
 */
import React, { useState } from 'react';
import { ScrollView, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ThemeProvider, useTheme, useThemeMode, useUIKitFonts,
  Text, Button, Input, Textarea, Select, Card,
} from './ui-kit';

export default function App() {
  const [fontsLoaded] = useUIKitFonts();
  if (!fontsLoaded) return null;
  return (
    <ThemeProvider>
      <Demo />
    </ThemeProvider>
  );
}

function Demo() {
  const t = useTheme();
  const { scheme, toggle } = useThemeMode();
  const [email, setEmail] = useState('marie@exemple');
  const [role, setRole] = useState<string | null>(null);
  const emailError = email && !/^\S+@\S+\.\S+$/.test(email) ? 'Adresse e-mail incomplète.' : undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={t.colors.bg} />
      <ScrollView contentContainerStyle={{ padding: t.spacing[6], gap: t.spacing[8] }}>
        <View style={{ gap: t.spacing[2] }}>
          <Text variant="display">UI Kit</Text>
          <Text variant="bodyLg" color="textMuted">Boutons, typographie, champs et cartes — mode clair et sombre.</Text>
          <Button variant="secondary" size="sm" onPress={toggle}>
            {scheme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
          </Button>
        </View>

        <Section title="Typographie">
          <Text variant="h1">Titre h1</Text>
          <Text variant="h2">Titre h2</Text>
          <Text variant="h3">Titre h3</Text>
          <Text>Le texte courant de l'interface, en Manrope 16/24.</Text>
          <Text variant="bodySm" color="textMuted">Texte d'aide et métadonnées.</Text>
          <Text variant="caption">LÉGENDE</Text>
          <Text variant="code">const theme = '{scheme}';</Text>
        </Section>

        <Section title="Boutons">
          <Row>
            <Button>Enregistrer</Button>
            <Button variant="secondary">Annuler</Button>
          </Row>
          <Row>
            <Button variant="ghost">Plus tard</Button>
            <Button variant="danger">Supprimer</Button>
          </Row>
          <Row>
            <Button size="sm">Petit</Button>
            <Button size="md">Moyen</Button>
            <Button size="lg">Grand</Button>
          </Row>
          <Row>
            <Button loading>Envoi</Button>
            <Button disabled>Désactivé</Button>
          </Row>
          <Button fullWidth size="lg" rightIcon={({ color }) => <Text style={{ color }}>→</Text>}>Continuer</Button>
        </Section>

        <Section title="Champs">
          <Input label="Nom complet" placeholder="Marie Dupont" hint="Tel qu'il apparaîtra sur votre profil." />
          <Input
            label="E-mail" required keyboardType="email-address" autoCapitalize="none"
            value={email} onChangeText={setEmail} error={emailError}
          />
          <Select
            label="Rôle" value={role} onChange={setRole} placeholder="Choisir un rôle"
            options={[{ value: 'viewer', label: 'Lecteur' }, { value: 'editor', label: 'Éditeur' }, { value: 'admin', label: 'Administrateur' }]}
          />
          <Textarea label="Message" placeholder="Décrivez votre demande…" hint="500 caractères maximum." rows={3} />
          <Input label="Identifiant" value="mdupont" disabled hint="Non modifiable." />
        </Section>

        <Section title="Cartes">
          <Card
            eyebrow="Projet" title="Refonte du site" subtitle="Mis à jour il y a 2 h"
            footer={<><Button variant="secondary" size="sm">Archiver</Button><Button size="sm">Ouvrir</Button></>}
          >
            Nouvelle page d'accueil, mode sombre et composants partagés.
          </Card>
          <Card variant="elevated" title="Abonnement Pro" subtitle="12 € / mois">
            Projets illimités, export et support prioritaire.
          </Card>
          <Card variant="filled" title="Créer un projet" subtitle="Carte appuyable" onPress={() => {}} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing[4] }}>
      <Text variant="caption">{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}
