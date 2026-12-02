import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Animated, Easing } from 'react-native';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { homeViewModel } from '../viewModels/HomeViewModel';
import { Activity } from '../models/Activity';
import Button from '../../../components/Button';
import { Screen, Card, Display, Body, Label, Chip, SectionHeader, hexA } from '../../../components/ui/primitives';
import theme from '../../../constants/theme';

const c = theme.colors;

export const CATEGORY_ICON: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  Run: 'run-fast',
  Walk: 'walk',
  Strength: 'dumbbell',
  Mobility: 'yoga',
  Cycle: 'bike',
};
export const INTENSITY: Record<Activity['priority'], { label: string; color: string }> = {
  low: { label: 'Easy', color: c.violet },
  medium: { label: 'Moderate', color: c.lime },
  high: { label: 'Hard', color: c.coral },
};

const fmt = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = `${m}`.padStart(2, '0');
  const ss = `${sec}`.padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

const useElapsed = (start?: Date) => {
  const calc = () => (start ? Math.max(Math.floor((Date.now() - new Date(start).getTime()) / 1000), 0) : 0);
  const [s, setS] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setS(calc()), 1000);
    return () => clearInterval(id);
  }, [start]);
  return s;
};

const PulseDot: React.FC<{ color: string }> = ({ color }) => {
  // One Animated.Value for the component's lifetime, created on first render only
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.loop(
      Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true })
    ).start();
  }, []);
  return (
    <View style={{ width: 10, height: 10 }}>
      <Animated.View
        style={[
          styles.pulse,
          { backgroundColor: color, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }) },
          { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }] },
        ]}
      />
      <View style={[styles.pulse, { backgroundColor: color }]} />
    </View>
  );
};

const LiveCard: React.FC<{ activity: Activity }> = ({ activity }) => {
  const elapsed = useElapsed(activity.startTime);
  return (
    <Card accent={c.lime} style={{ marginBottom: 12 }}>
      <View style={styles.liveTop}>
        <PulseDot color={c.lime} />
        <Label color={c.lime} style={{ marginLeft: 8 }}>
          Live now
        </Label>
      </View>
      <Body size={17} weight="semibold" color={c.text} style={{ marginTop: 12 }}>
        {activity.title}
      </Body>
      <Display size={48} color={c.lime} style={{ marginTop: 6, letterSpacing: -1 }}>
        {fmt(elapsed)}
      </Display>
      <Button
        title="Finish workout"
        type="outline"
        onPress={() => homeViewModel.stopActivity(activity.id)}
        icon={<Feather name="square" size={14} color={c.text} />}
        style={{ marginTop: 16, alignSelf: 'flex-start' }}
      />
    </Card>
  );
};

const WorkoutRow: React.FC<{ activity: Activity; action?: React.ReactNode; meta?: string }> = ({
  activity,
  action,
  meta,
}) => {
  const it = INTENSITY[activity.priority];
  return (
    <Card style={styles.row}>
      <View style={[styles.icon, { backgroundColor: hexA(it.color, 0.14) }]}>
        <MaterialCommunityIcons name={CATEGORY_ICON[activity.category] ?? 'lightning-bolt'} size={22} color={it.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Body weight="semibold" color={c.text}>
          {activity.title}
        </Body>
        <View style={styles.metaRow}>
          <Chip text={it.label} color={it.color} />
          {!!meta && (
            <Body size={12} color={c.textLight}>
              {meta}
            </Body>
          )}
        </View>
      </View>
      {action}
    </Card>
  );
};

const ActivityTrackerView = observer(() => {
  const navigation = useNavigation<any>();
  const { activities, isLoading } = homeViewModel;

  useEffect(() => {
    homeViewModel.fetchActivities();
  }, []);

  const live = activities.filter((a) => a.status === 'in_progress');
  const next = activities.filter((a) => a.status === 'pending');
  const done = activities.filter((a) => a.status === 'completed');
  const totalMin = done.reduce(
    (m, a) => m + (a.endTime ? (new Date(a.endTime).getTime() - new Date(a.startTime).getTime()) / 60000 : 0),
    0
  );

  return (
    <Screen glow={c.lime}>
      <View style={styles.header}>
        <View>
          <Label>{done.length} done · {Math.round(totalMin)} active min</Label>
          <Display size={30} style={{ marginTop: 6 }}>
            Workouts
          </Display>
        </View>
        <Pressable
          onPress={() => navigation.navigate('CreateActivity')}
          style={styles.add}
          accessibilityLabel="Add workout"
        >
          <Feather name="plus" size={22} color={c.onAccent} />
        </Pressable>
      </View>

      {live.map((a) => (
        <LiveCard key={a.id} activity={a} />
      ))}

      <SectionHeader title="Up next" />
      {next.length === 0 && !isLoading ? (
        <Body color={c.textLight}>Nothing planned. Tap + to add a workout.</Body>
      ) : (
        next.map((a) => (
          <WorkoutRow
            key={a.id}
            activity={a}
            meta={a.description}
            action={
              <Pressable
                onPress={() => homeViewModel.startActivity(a.id)}
                style={styles.play}
                accessibilityLabel={`Start ${a.title}`}
              >
                <Feather name="play" size={16} color={c.primary} />
              </Pressable>
            }
          />
        ))
      )}

      <SectionHeader title="Done" />
      {done.length === 0 ? (
        <Body color={c.textLight}>Finished workouts land here.</Body>
      ) : (
        done.map((a) => {
          const mins = a.endTime
            ? Math.round((new Date(a.endTime).getTime() - new Date(a.startTime).getTime()) / 60000)
            : 0;
          return (
            <WorkoutRow
              key={a.id}
              activity={a}
              meta={`${mins} min`}
              action={<Feather name="check-circle" size={20} color={c.lime} />}
            />
          );
        })
      )}
    </Screen>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22 },
  add: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: c.primary,
    shadowOpacity: 0.6,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  liveTop: { flexDirection: 'row', alignItems: 'center' },
  pulse: { position: 'absolute', width: 10, height: 10, borderRadius: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10, padding: 14 },
  icon: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' },
  play: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59,232,240,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ActivityTrackerView;
