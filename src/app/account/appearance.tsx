import { View } from 'react-native';

import { Group, Row, Screen, T } from '@/components/ui';
import { useTheme, type ThemePreference } from '@/theme/theme';
import { palettes } from '@/theme/tokens';

function Preview({ name, scheme }: { name: string; scheme: 'light' | 'dark' }) {
  const c = palettes[scheme];
  return (
    <View style={{ flex: 1, borderRadius: 10, borderWidth: 1, borderColor: c.edge, backgroundColor: c.paper, padding: 12 }}>
      <T variant="small" weight="600" style={{ color: c.ink }}>
        {name}
      </T>
      <View style={{ marginTop: 8, gap: 6, borderRadius: 6, backgroundColor: c.surface, padding: 8 }}>
        <View style={{ height: 6, width: '50%', borderRadius: 3, backgroundColor: c.muted }} />
        <View style={{ height: 6, width: '75%', borderRadius: 3, backgroundColor: c.muted }} />
      </View>
      <View style={{ marginTop: 8, height: 12, borderRadius: 3, backgroundColor: c.accent }} />
    </View>
  );
}

const options: ThemePreference[] = ['Automatique', 'Clair', 'Sombre'];

export default function Appearance() {
  const { preference, setPreference } = useTheme();
  return (
    <Screen title="Apparence">
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }} accessible={false}>
        <Preview name="Clair" scheme="light" />
        <Preview name="Sombre" scheme="dark" />
      </View>
      <Group>
        {options.map((v) => (
          <Row
            key={v}
            label={
              <T>
                {v}
                {v === 'Automatique' ? <T variant="small" tone="muted">{'  '}Suit le téléphone</T> : null}
              </T>
            }
            accessibilityLabel={v}
            selected={preference === v}
            onPress={() => setPreference(v)}
          />
        ))}
      </Group>
    </Screen>
  );
}
