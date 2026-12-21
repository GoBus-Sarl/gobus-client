import { router } from 'expo-router';
import { View } from 'react-native';

import { Brand, Button, Screen, T } from '@/components/ui';
import { useAuth } from '@/context/auth';

export default function Welcome() {
  const { markWelcomeSeen } = useAuth();
  const go = (href: '/signup' | '/login' | '/') => {
    markWelcomeSeen();
    if (href === '/') router.replace('/');
    else router.push(href);
  };
  return (
    <Screen back={false}>
      <Brand full />
      <View style={{ marginTop: 32 }}>
        <T variant="title" accessibilityRole="header">
          Voyagez partout en Côte d’Ivoire
        </T>
        <T tone="muted" style={{ marginTop: 12 }}>
          Réservez votre billet et payez par Orange Money, Moov Money, MTN Mobile Money ou Wave.
        </T>
      </View>
      <View style={{ marginTop: 40, gap: 8 }}>
        <Button label="Créer un compte" onPress={() => go('/signup')} />
        <Button variant="secondary" label="J’ai déjà un compte" onPress={() => go('/login')} />
        <Button variant="secondary" label="Continuer sans compte pour voir les voyages" onPress={() => go('/')} />
      </View>
    </Screen>
  );
}
