import { router } from 'expo-router';

import { Group, Row, Screen } from '@/components/ui';
import { CLIENT_LEGAL_DOCS } from '@/lib/legal';

export default function Legal() {
  return (
    <Screen title="Informations légales">
      <Group>
        {CLIENT_LEGAL_DOCS.map((doc) => (
          <Row
            key={doc.key}
            label={doc.title}
            sub={doc.summary}
            onPress={() => router.push({ pathname: '/account/document', params: { key: doc.key } })}
          />
        ))}
      </Group>
    </Screen>
  );
}
