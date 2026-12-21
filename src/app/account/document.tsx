import * as Linking from 'expo-linking';
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Empty, Screen, SectionTitle, T } from '@/components/ui';
import { legalDoc } from '@/lib/legal';
import { useTheme } from '@/theme/theme';

const updatedFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Emails and phone numbers in the texts become tappable links. */
function Paragraph({ text }: { text: string }) {
  const { colors } = useTheme();
  const parts = text.split(/([\w.+-]+@[\w-]+\.[\w.]+|\+225(?:\s?\d{2}){5})/g);
  return (
    <T style={{ fontSize: 17, lineHeight: 26 }}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Text
            key={i}
            accessibilityRole="link"
            onPress={() => Linking.openURL(part.includes('@') ? `mailto:${part}` : `tel:${part.replace(/\s/g, '')}`)}
            style={{ color: colors.accent, textDecorationLine: 'underline' }}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </T>
  );
}

export default function LegalDocument() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const doc = legalDoc(key);

  if (!doc) {
    return (
      <Screen>
        <Empty heading="Document introuvable" />
      </Screen>
    );
  }

  return (
    <Screen title={doc.title}>
      <T tone="muted" style={{ marginTop: -8, marginBottom: 20 }}>
        Mis à jour le {updatedFmt.format(new Date(doc.updatedAt))}
      </T>
      <View style={{ gap: 24 }}>
        {doc.sections.map((section) => (
          <View key={section.heading} style={{ gap: 10 }}>
            <SectionTitle style={{ marginBottom: 0 }}>{section.heading}</SectionTitle>
            {section.body.map((p, i) => (
              <Paragraph key={i} text={p} />
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}
