import { Icon } from '@/components/icon';
import { Group, Row, Screen } from '@/components/ui';
import { useTheme } from '@/theme/theme';

export default function Language() {
  const { colors } = useTheme();
  return (
    <Screen title="Langue">
      <Group>
        <Row label="Français" value={<Icon name="check" size={18} color={colors.accent} />} />
      </Group>
    </Screen>
  );
}
