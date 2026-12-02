import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useStepCounter } from '../../../providers/StepCounterProvider';
import { userService, UserRanking } from '../../../services/userService';
import { authViewModel } from '../../auth/viewModels/AuthViewModel';
import ActivityRings from '../../../components/ui/ActivityRings';
import WeekBars from '../../../components/ui/WeekBars';
import { Screen, Card, Display, Body, Label, Chip, SectionHeader, formatNumber, hexA } from '../../../components/ui/primitives';
import theme, { fonts } from '../../../constants/theme';

const c = theme.colors;
const STEP_GOAL = 10000;
const MINUTES_GOAL = 90;
const DISTANCE_GOAL = 6; // km

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });

const HomeView: React.FC = observer(() => {
  const navigation = useNavigation<any>();
  const { todayData, weeklyData, weeklyAverage, isLoading, refreshData, generateMockData, isPedometerAvailable, hasStepPermission } =
    useStepCounter();
  const [rankings, setRankings] = useState<UserRanking[]>([]);

  const user = authViewModel.user;
  const firstName = user?.name?.split(' ')[0] || 'there';

  // No pedometer (web, emulators): fill the week with realistic demo data once
  useEffect(() => {
    if (!isLoading && !isPedometerAvailable && todayData.steps === 0) generateMockData();
  }, [isLoading, isPedometerAvailable]);

  // Keep the leaderboard in sync with today's steps
  useEffect(() => {
    (async () => {
      if (todayData.steps > 0) await userService.updateSteps(todayData.steps);
      setRankings(await userService.getUserRankings());
    })();
  }, [todayData.steps]);

  const me = rankings.find((r) => r.id === user?.id);
  const remaining = Math.max(STEP_GOAL - todayData.steps, 0);
  const pct = Math.round((todayData.steps / STEP_GOAL) * 100);
  const best = useMemo(() => weeklyData.reduce((m, d) => Math.max(m, d.steps), 0), [weeklyData]);

  return (
    <Screen
      scrollProps={{
        refreshControl: <RefreshControl refreshing={false} onRefresh={refreshData} tintColor={c.primary} />,
      }}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Label>{todayLabel()}</Label>
          <Display size={26} style={{ marginTop: 6 }}>
            {greeting()},{'\n'}
            <Display size={26} color={c.primary}>
              {firstName}
            </Display>
          </Display>
        </View>
        <Pressable onPress={() => navigation.navigate('Profile')} style={styles.avatar} accessibilityLabel="Open profile">
          <Display size={18} color={c.onAccent}>
            {firstName.charAt(0).toUpperCase()}
          </Display>
        </Pressable>
      </View>

      {/* Rings */}
      <Card style={styles.hero}>
        <ActivityRings
          size={280}
          stroke={15}
          gap={5}
          rings={[
            { progress: todayData.steps / STEP_GOAL, from: c.primary, to: c.primaryLight },
            { progress: todayData.duration / MINUTES_GOAL, from: c.lime, to: '#ECFFB8' },
            { progress: todayData.distance / DISTANCE_GOAL, from: c.violet, to: '#D7D0FF' },
          ]}
        >
          <Display size={34} style={{ letterSpacing: -1.2 }}>
            {formatNumber(todayData.steps)}
          </Display>
          <Body size={13} color={c.textLight}>
            of {formatNumber(STEP_GOAL)} steps
          </Body>
          <Chip text={`${pct}%`} style={{ alignSelf: 'center', marginTop: 10 }} />
        </ActivityRings>

        <View style={styles.legend}>
          <Legend color={c.primary} label="Steps" value={formatNumber(todayData.steps)} />
          <Legend color={c.lime} label="Active" value={`${todayData.duration} min`} />
          <Legend color={c.violet} label="Distance" value={`${todayData.distance} km`} />
        </View>
      </Card>

      {!isPedometerAvailable && (
        <View style={styles.demoNote}>
          <Feather name="info" size={13} color={c.textLight} />
          <Body size={12} color={c.textLight}>
            Showing demo data: this device has no step sensor.
          </Body>
        </View>
      )}

      {isPedometerAvailable && !isLoading && !hasStepPermission && (
        <View style={styles.demoNote}>
          <Feather name="alert-circle" size={13} color={c.textLight} />
          <Body size={12} color={c.textLight}>
            Step counting is off. Allow Motion &amp; Fitness (iPhone) or Physical activity (Android) for this app in
            Settings.
          </Body>
        </View>
      )}

      {/* Nudge */}
      <Card accent={remaining > 0 ? c.lime : c.primary} style={styles.nudge}>
        <MaterialCommunityIcons
          name={remaining > 0 ? 'walk' : 'party-popper'}
          size={26}
          color={remaining > 0 ? c.lime : c.primary}
        />
        <View style={{ flex: 1 }}>
          <Body weight="semibold" color={c.text} size={15}>
            {remaining > 0 ? `${formatNumber(remaining)} steps to go` : 'Goal smashed today'}
          </Body>
          <Body size={13}>
            {remaining > 0
              ? `About a ${Math.max(Math.round(remaining / 100), 1)}-minute walk closes your ring.`
              : 'Every step from here is a bonus.'}
          </Body>
        </View>
      </Card>

      {/* Bento stats */}
      <View style={styles.bento}>
        <StatTile icon="fire" color={c.coral} value={formatNumber(todayData.calories)} unit="kcal" label="Burned" />
        <StatTile icon="chart-line" color={c.primary} value={formatNumber(weeklyAverage)} unit="avg" label="Daily, 7 days" />
      </View>

      {/* Week */}
      <SectionHeader title="This week" right={<Body size={12} color={c.textLight}>Best day {formatNumber(best)}</Body>} />
      <Card>
        <WeekBars days={weeklyData} goal={STEP_GOAL} />
      </Card>

      {/* Leaderboard preview */}
      <SectionHeader
        title="Leaderboard"
        right={
          <Pressable onPress={() => navigation.navigate('Ranks')} hitSlop={10}>
            <Body size={13} weight="semibold" color={c.primary}>
              See all
            </Body>
          </Pressable>
        }
      />
      <Card style={{ paddingVertical: 8 }}>
        {me && (
          <Body size={13} style={{ paddingVertical: 8 }}>
            You&apos;re <Body size={13} weight="bold" color={c.primary}>#{me.position}</Body> of {rankings.length} today
          </Body>
        )}
        {rankings.slice(0, 3).map((r) => (
          <View key={r.id} style={styles.rankRow}>
            <Display size={14} color={r.position === 1 ? c.gold : c.textLight} style={{ width: 28 }}>
              {r.position}
            </Display>
            <Body weight="semibold" color={r.id === user?.id ? c.primary : c.text} style={{ flex: 1 }}>
              {r.id === user?.id ? 'You' : r.name}
            </Body>
            <Body weight="medium" color={c.textSecondary}>
              {formatNumber(r.steps)}
            </Body>
          </View>
        ))}
      </Card>
    </Screen>
  );
});

const Legend: React.FC<{ color: string; label: string; value: string }> = ({ color, label, value }) => (
  <View style={{ alignItems: 'center', flex: 1 }}>
    <View style={[styles.dot, { backgroundColor: color, shadowColor: color }]} />
    <Body size={15} weight="bold" color={c.text} style={{ marginTop: 6 }}>
      {value}
    </Body>
    <Label size={10} style={{ marginTop: 2 }}>
      {label}
    </Label>
  </View>
);

const StatTile: React.FC<{
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
  value: string;
  unit: string;
  label: string;
}> = ({ icon, color, value, unit, label }) => (
  <Card style={styles.tile}>
    <View style={[styles.tileIcon, { backgroundColor: hexA(color, 0.14) }]}>
      <MaterialCommunityIcons name={icon} size={18} color={color} />
    </View>
    <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 14 }}>
      <Display size={24}>{value}</Display>
      <Body size={12} color={c.textLight} style={{ marginLeft: 6, fontFamily: fonts.bodySemibold }}>
        {unit}
      </Body>
    </View>
    <Label size={10} style={{ marginTop: 4 }}>
      {label}
    </Label>
  </Card>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: c.primary,
    shadowOpacity: 0.6,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  hero: { alignItems: 'center', paddingTop: 26, paddingBottom: 22 },
  legend: { flexDirection: 'row', marginTop: 22, width: '100%' },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  demoNote: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 10 },
  nudge: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 },
  bento: { flexDirection: 'row', gap: 12, marginTop: 12 },
  tile: { flex: 1 },
  tileIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
});

export default HomeView;
