import React, { useState } from 'react';
import { View, StyleSheet, Switch, Pressable } from 'react-native';
import { observer } from 'mobx-react-lite';
import { Feather } from '@expo/vector-icons';
import { authService } from '../../auth/services/authService';
import { authViewModel } from '../../auth/viewModels/AuthViewModel';
import { useStepCounter } from '../../../providers/StepCounterProvider';
import ActivityRings from '../../../components/ui/ActivityRings';
import Button from '../../../components/Button';
import { Screen, Card, Display, Body, Label, Chip, SectionHeader, formatNumber } from '../../../components/ui/primitives';
import theme from '../../../constants/theme';

const c = theme.colors;

const ProfileView: React.FC = observer(() => {
  const { weeklyData, weeklyAverage, todayData } = useStepCounter();
  const [notifications, setNotifications] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const user = authViewModel.user;

  const weekTotal = weeklyData.reduce((s, d) => s + d.steps, 0);
  const goalDays = weeklyData.filter((d) => d.steps >= 10000).length;
  const weekKm = weeklyData.reduce((s, d) => s + d.distance, 0);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await authService.logout();
    } finally {
      authViewModel.logout();
      setSigningOut(false);
    }
  };

  return (
    <Screen glow={c.violet}>
      <View style={styles.hero}>
        <ActivityRings
          size={128}
          stroke={9}
          gap={3}
          rings={[
            { progress: todayData.steps / 10000, from: c.primary, to: c.primaryLight },
            { progress: todayData.duration / 90, from: c.lime, to: '#ECFFB8' },
            { progress: todayData.distance / 6, from: c.violet, to: '#D7D0FF' },
          ]}
        >
          <Display size={30}>{(user?.name || 'U').charAt(0).toUpperCase()}</Display>
        </ActivityRings>
        <Display size={24} style={{ marginTop: 14 }}>
          {user?.name || 'Your profile'}
        </Display>
        <Body size={14} color={c.textLight}>
          {user?.email}
        </Body>
        {authViewModel.isDemo && <Chip text="DEMO ACCOUNT" color={c.violet} style={{ alignSelf: 'center', marginTop: 10 }} />}
      </View>

      <View style={styles.stats}>
        <Stat value={formatNumber(weekTotal)} label="Steps this week" />
        <Stat value={`${goalDays}/7`} label="Goal days" />
        <Stat value={weekKm.toFixed(1)} label="Km walked" />
      </View>

      <SectionHeader title="Goals" />
      <Card>
        <Row icon="target" title="Daily step goal" value="10,000" />
        <Row icon="activity" title="Weekly average" value={formatNumber(weeklyAverage)} border />
      </Card>

      <SectionHeader title="Preferences" />
      <Card>
        <View style={styles.row}>
          <Feather name="bell" size={18} color={c.textSecondary} />
          <Body color={c.text} weight="medium" style={{ flex: 1, marginLeft: 14 }}>
            Daily reminders
          </Body>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#2A333F', true: c.primaryDark }}
            thumbColor={notifications ? c.primary : '#8B95A1'}
          />
        </View>
        <Row icon="moon" title="Appearance" value="Dark" border />
        <Row icon="shield" title="Privacy" value="Friends only" border />
      </Card>

      <Button
        title="Sign out"
        type="danger"
        onPress={signOut}
        loading={signingOut}
        fullWidth
        icon={<Feather name="log-out" size={16} color={c.error} />}
        style={{ marginTop: 28 }}
      />
      <Body size={12} color={c.textLight} style={{ textAlign: 'center', marginTop: 16 }}>
        Activity Tracker · built with React Native & Expo
      </Body>
    </Screen>
  );
});

const Stat: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <Card style={styles.stat}>
    <Display size={20}>{value}</Display>
    <Label size={9} style={{ marginTop: 6 }}>
      {label}
    </Label>
  </Card>
);

const Row: React.FC<{ icon: keyof typeof Feather.glyphMap; title: string; value: string; border?: boolean }> = ({
  icon,
  title,
  value,
  border,
}) => (
  <Pressable style={[styles.row, border && styles.border]}>
    <Feather name={icon} size={18} color={c.textSecondary} />
    <Body color={c.text} weight="medium" style={{ flex: 1, marginLeft: 14 }}>
      {title}
    </Body>
    <Body size={14} color={c.textLight}>
      {value}
    </Body>
    <Feather name="chevron-right" size={16} color={c.textLight} style={{ marginLeft: 6 }} />
  </Pressable>
);

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: 8 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 24 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  border: { borderTopWidth: 1, borderTopColor: c.border },
});

export default ProfileView;
