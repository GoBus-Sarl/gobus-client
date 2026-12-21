import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Children, Fragment, isValidElement, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { methods } from '@/lib/format';
import { useTheme } from '@/theme/theme';
import { radius, type } from '@/theme/tokens';
import { Icon } from './icon';
import { OfflineBanner } from './offline';

/* ---------- Text ---------- */

type Tone = 'ink' | 'muted' | 'accent' | 'danger' | 'onAccent';
export function T({
  children,
  variant = 'body',
  tone = 'ink',
  weight,
  style,
  ...rest
}: {
  children: ReactNode;
  variant?: keyof typeof type;
  tone?: Tone;
  weight?: TextStyle['fontWeight'];
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  accessibilityRole?: 'header' | 'text' | 'alert';
}) {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[type[variant], { color: colors[tone], fontVariant: ['tabular-nums'] }, weight ? { fontWeight: weight } : null, style]}>
      {children}
    </Text>
  );
}

/* ---------- Brand ---------- */

const brand = {
  full: { light: require('@/assets/images/brand/gobus-full.webp'), dark: require('@/assets/images/brand/gobus-full-dark.webp'), w: 184, ratio: 552 / 446 },
  horizontal: { light: require('@/assets/images/brand/gobus-horizontal.webp'), dark: require('@/assets/images/brand/gobus-horizontal-dark.webp'), w: 144, ratio: 432 / 103 },
};
export function Brand({ full = false }: { full?: boolean }) {
  const { scheme } = useTheme();
  const b = full ? brand.full : brand.horizontal;
  return (
    <Image
      source={b[scheme]}
      style={{ width: b.w, height: b.w / b.ratio }}
      contentFit="contain"
      accessibilityLabel={full ? 'GoBus — Le voyage commence ici' : 'GoBus'}
    />
  );
}

/* ---------- Buttons ---------- */

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
  align = 'center',
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'secondaryDanger';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  align?: 'center' | 'flex-end';
}) {
  const { colors } = useTheme();
  const solid = variant === 'primary' || variant === 'destructive';
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        solid ? s.primary : s.secondary,
        { justifyContent: align },
        solid && {
          backgroundColor: off
            ? colors.edge
            : variant === 'destructive'
              ? colors.danger
              : pressed
                ? colors.pressed
                : colors.accent,
        },
        !solid && pressed && { backgroundColor: colors.active },
        variant === 'outline' && [s.outline, { borderColor: off ? colors.edge : colors.accent }],
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={solid ? colors.muted : colors.accent} />
      ) : (
        <Text
          style={[
            solid ? s.primaryText : s.secondaryText,
            {
              color: solid
                ? off
                  ? colors.muted
                  : colors.onAccent
                : variant === 'secondaryDanger'
                  ? colors.danger
                  : disabled
                    ? colors.muted
                    : colors.accent,
            },
          ]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  color,
  style,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [s.iconButton, pressed && { backgroundColor: colors.surface }, style]}>
      <Icon name={icon} size={20} color={disabled ? colors.muted : (color ?? colors.accent)} />
    </Pressable>
  );
}

/* ---------- Groups & rows ---------- */

/** Rounded surface whose children are separated by hairlines. */
export function Group({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const items = Children.toArray(children).flatMap((c) =>
    isValidElement(c) && c.type === Fragment ? Children.toArray((c.props as { children?: ReactNode }).children) : [c],
  );
  return (
    <View style={[s.group, { backgroundColor: colors.surface }, style]}>
      {items.map((child, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.edge } : null}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function Row({
  label,
  sub,
  value,
  onPress,
  danger,
  icon,
  selected,
  accessibilityLabel,
}: {
  label: ReactNode;
  sub?: ReactNode;
  value?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  icon?: ReactNode;
  selected?: boolean;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const content = (
    <>
      {icon}
      <View style={{ flex: 1, minWidth: 0 }}>
        {typeof label === 'string' ? <T tone={danger ? 'danger' : 'ink'}>{label}</T> : label}
        {sub ? typeof sub === 'string' ? <T variant="small" tone="muted" style={{ marginTop: 4 }}>{sub}</T> : sub : null}
      </View>
      {value !== undefined && value !== null ? (
        <View style={{ flexShrink: 0, alignItems: 'flex-end' }}>
          {typeof value === 'string' || typeof value === 'number' ? <T>{value}</T> : value}
        </View>
      ) : null}
      {onPress && !selected ? <Icon name="next" size={16} color={colors.muted} /> : null}
      {selected ? <Icon name="check" size={18} color={colors.accent} /> : null}
    </>
  );
  if (!onPress) return <View style={s.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected !== undefined ? { selected } : undefined}
      onPress={onPress}
      style={({ pressed }) => [s.row, (pressed || selected) && { backgroundColor: colors.active }]}>
      {content}
    </Pressable>
  );
}

export function SectionTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <T variant="section" accessibilityRole="header" style={[{ marginBottom: 8 }, style]}>
      {children}
    </T>
  );
}

/* ---------- Segmented control ---------- */

export function Segments({
  items,
  current,
  onChange,
  label,
}: {
  items: readonly string[];
  current: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const { colors } = useTheme();
  return (
    <View accessibilityLabel={label} style={[s.segments, { backgroundColor: colors.surface }]}>
      {items.map((item) => {
        const on = item === current;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(item)}
            style={[s.segment, on && { backgroundColor: colors.paper }]}>
            <T variant="small" weight="500" tone={on ? 'ink' : 'muted'} numberOfLines={1}>
              {item}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Form field ---------- */

export function Field({
  label,
  value,
  onChangeText,
  error,
  prefix,
  secure,
  ...input
}: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  error?: string;
  prefix?: string;
  secure?: boolean;
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'secureTextEntry'>) {
  const { colors } = useTheme();
  const [show, setShow] = useState(false);
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
      <T variant="small" tone="muted">
        {label}
      </T>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 8 }}>
        {prefix ? <T tone="muted" style={{ fontSize: 16 }}>{prefix}</T> : null}
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure && !show}
          placeholderTextColor={colors.muted}
          selectionColor={colors.accent}
          style={{ flex: 1, minWidth: 0, height: 40, fontSize: 16, color: colors.ink, paddingHorizontal: 2 }}
          {...input}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: show }}
            onPress={() => setShow(!show)}
            style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
            <T variant="small" tone="accent" weight="500">
              {show ? 'Masquer' : 'Afficher'}
            </T>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <T variant="small" tone="danger" accessibilityRole="alert" style={{ paddingBottom: 8 }}>
          {error}
        </T>
      ) : null}
    </View>
  );
}

export function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <T variant="small" tone="danger" accessibilityRole="alert" style={{ marginTop: 8 }}>
      {children}
    </T>
  );
}

/* ---------- Empty / status blocks ---------- */

export function Empty({ heading, body, children }: { heading: string; body?: string; children?: ReactNode }) {
  return (
    <View style={{ alignSelf: 'center', maxWidth: 330, width: '100%', paddingVertical: 56 }}>
      <T variant="heading" style={{ textAlign: 'center' }} accessibilityRole="header">
        {heading}
      </T>
      {body ? (
        <T tone="muted" style={{ marginTop: 8, textAlign: 'center' }}>
          {body}
        </T>
      ) : null}
      {children ? <View style={{ marginTop: 20, gap: 4 }}>{children}</View> : null}
    </View>
  );
}

export function Loading() {
  const { colors } = useTheme();
  return <ActivityIndicator style={{ marginTop: 48 }} color={colors.accent} />;
}

/* ---------- Screen scaffold ---------- */

/**
 * Page layout from the design: optional back bar, 32 px title, 20 px gutters,
 * optional sticky bottom action bar, and extra bottom space on tab screens.
 */
export function Screen({
  title,
  back = true,
  onBack,
  headerRight,
  children,
  bottom,
  tab = false,
  scroll = true,
  contentStyle,
}: {
  title?: string;
  back?: boolean;
  onBack?: () => void;
  headerRight?: ReactNode;
  children: ReactNode;
  bottom?: ReactNode;
  tab?: boolean;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  const body = (
    <>
      {title ? (
        <T variant="title" accessibilityRole="header" style={{ marginBottom: 16 }}>
          {title}
        </T>
      ) : null}
      {children}
    </>
  );
  const padding: ViewStyle = {
    paddingHorizontal: 20,
    paddingTop: back ? 8 : Math.max(40, insets.top + 16),
    paddingBottom: tab ? 112 : bottom ? 16 : Math.max(24, insets.bottom + 16),
  };
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.paper }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {back ? (
        <View style={[s.backBar, { paddingTop: Math.max(4, insets.top), backgroundColor: colors.paper }]}>
          <IconButton icon="back" label="Retour" onPress={goBack} />
          {headerRight}
        </View>
      ) : (
        <View style={{ height: 0 }} />
      )}
      <OfflineBanner />
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[padding, contentStyle]}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="never">
          {body}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padding, contentStyle]}>{body}</View>
      )}
      {bottom ? (
        <View
          style={[
            s.bottomBar,
            { borderTopColor: colors.edge, backgroundColor: colors.paper, paddingBottom: Math.max(20, insets.bottom) },
          ]}>
          {bottom}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

/* ---------- Bottom sheet ---------- */

export function Sheet({
  visible,
  heading,
  onClose,
  children,
}: {
  visible: boolean;
  heading: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          accessibilityLabel="Fermer"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]}
        />
        <View
          accessibilityViewIsModal
          style={[s.sheet, { backgroundColor: colors.paper, paddingBottom: Math.max(20, insets.bottom) }]}>
          <View style={[s.grabber, { backgroundColor: colors.edge }]} />
          <View style={s.sheetHeader}>
            <T variant="heading" accessibilityRole="header" style={{ flex: 1 }}>
              {heading}
            </T>
            <IconButton icon="close" label="Fermer" onPress={onClose} color={colors.ink} />
          </View>
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* ---------- Small domain bits ---------- */

export function CompanyBadge({ name }: { name: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0, flexShrink: 1 }}>
      <View style={[s.companyMark, { backgroundColor: colors.active }]}>
        <T variant="tiny" tone="accent" weight="600">
          {name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 3)}
        </T>
      </View>
      <T variant="small" numberOfLines={1} style={{ flexShrink: 1 }}>
        {name}
      </T>
    </View>
  );
}

export function MethodLogo({ label }: { label: string }) {
  const { colors } = useTheme();
  const m = methods.find((x) => x.label === label);
  return (
    <View style={[s.methodLogo, { backgroundColor: colors.edge }]}>
      {m ? (
        <Image
          source={m.logo}
          style={{ width: '100%', height: '100%', transform: [{ scale: 'zoom' in m && m.zoom ? 1.28 : 1 }] }}
          contentFit="cover"
          accessible={false}
        />
      ) : (
        <T variant="tiny" weight="600">
          {label.slice(0, 2).toUpperCase()}
        </T>
      )}
    </View>
  );
}

export function Step({ n }: { n: 1 | 2 | 3 }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 16 }}>
      <T variant="small" tone="muted" style={{ marginBottom: 8 }}>
        Étape {n} sur 3
      </T>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={{ height: 4, flex: 1, borderRadius: 2, backgroundColor: n >= i ? colors.accent : colors.edge }} />
        ))}
      </View>
    </View>
  );
}

export function Dot({ color, size = 6 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

export const s = StyleSheet.create({
  primary: {
    minHeight: 52,
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  primaryText: { fontSize: 17, lineHeight: 20, fontWeight: '600', textAlign: 'center' },
  secondary: {
    minHeight: 44,
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  outline: { minHeight: 52, borderWidth: 1.5, borderRadius: radius.lg },
  secondaryText: { fontSize: 15, lineHeight: 20, fontWeight: '600', textAlign: 'center' },
  iconButton: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  group: { borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 16, paddingVertical: 10 },
  segments: { flexDirection: 'row', borderRadius: radius.md, padding: 4 },
  segment: { flex: 1, minHeight: 44, minWidth: 0, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  backBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 12 },
  bottomBar: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 20, paddingTop: 12 },
  sheet: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingHorizontal: 20, paddingTop: 8, maxHeight: '90%' },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: 8 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  companyMark: { width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  methodLogo: { width: 36, height: 36, borderRadius: 6, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
