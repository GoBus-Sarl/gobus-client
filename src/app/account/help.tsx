import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Group, Row, Screen, SectionTitle, T } from '@/components/ui';

const contacts = [
  ['E-mail', 'contact@gobus.voyage', 'mailto:contact@gobus.voyage'],
  ['Téléphone', '07 06 18 96 60', 'tel:+2250706189660'],
  ['Site', 'gobus.voyage', 'https://gobus.voyage'],
] as const;

const faq = [
  ['Comment recevoir mon billet ?', 'Après confirmation du paiement, ouvrez Mes billets. Vos billets sont aussi envoyés par e-mail.'],
  ['Mon paiement est débité mais je n’ai pas de billet', 'Consultez Paiements. Si le statut ne change pas, contactez l’assistance avec la référence du paiement.'],
  ['Comment annuler ma réservation ?', 'Ouvrez un billet à venir et choisissez Annuler la réservation.'],
  ['Le QR code ne se scanne pas', 'Augmentez la luminosité de l’écran et vérifiez que votre billet est valide. Un QR ne fonctionne qu’une seule fois.'],
] as const;

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ minHeight: 44, paddingVertical: 12 }}>
        <T weight="500">{q}</T>
      </Pressable>
      {open ? (
        <T tone="muted" style={{ paddingBottom: 12 }}>
          {a}
        </T>
      ) : null}
    </View>
  );
}

export default function Help() {
  return (
    <Screen title="Aide et contact">
      <Group>
        {contacts.map(([label, text, href]) => (
          <Row key={label} label={label} value={<T tone="accent">{text}</T>} onPress={() => Linking.openURL(href)} accessibilityLabel={`${label} : ${text}`} />
        ))}
      </Group>
      <View style={{ marginTop: 24 }}>
        <SectionTitle>Questions fréquentes</SectionTitle>
        <Group>
          {faq.map(([q, a]) => (
            <Faq key={q} q={q} a={a} />
          ))}
        </Group>
      </View>
    </Screen>
  );
}
