import React from 'react';
import { View, Pressable, Text, StyleSheet, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import theme, { fonts } from '../../constants/theme';

const ICONS: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  Today: 'shoe-print',
  Workouts: 'lightning-bolt',
  Ranks: 'podium',
  Profile: 'account-circle-outline',
};

/** Floating glass pill tab bar. The active tab expands and lights up. */
const TabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={route.name}
              style={[styles.item, focused && styles.itemActive]}
            >
              <MaterialCommunityIcons
                name={ICONS[route.name] ?? 'circle'}
                size={20}
                color={focused ? theme.colors.onAccent : theme.colors.textSecondary}
              />
              {focused && <Text style={styles.label}>{route.name}</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    gap: 6,
    padding: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(16,21,28,0.86)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)' } as any) : {}),
  },
  item: {
    height: 46,
    minWidth: 52,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  itemActive: {
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  label: { fontFamily: fonts.bodyBold, fontSize: 13, color: theme.colors.onAccent },
});

export default TabBar;
