import React, { useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { observer } from 'mobx-react-lite';
import { LinearGradient } from 'expo-linear-gradient';
import { userService, UserRanking } from '../../../services/userService';
import { authViewModel } from '../../auth/viewModels/AuthViewModel';
import { Screen, Card, Display, Body, Label, formatNumber, hexA } from '../../../components/ui/primitives';
import theme from '../../../constants/theme';

const c = theme.colors;
const MEDAL = [c.gold, '#D9E2EC', '#E0A56B'];

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const LeaderboardView: React.FC = observer(() => {
  const [rankings, setRankings] = useState<UserRanking[]>([]);
  const myId = authViewModel.user?.id;

  useFocusEffect(
    useCallback(() => {
      userService.getUserRankings().then(setRankings);
    }, [])
  );

  const top = rankings.slice(0, 3);
  const rest = rankings.slice(3);
  const leader = rankings[0]?.steps || 1;
  // podium order: 2nd, 1st, 3rd
  const podium = [top[1], top[0], top[2]].filter(Boolean) as UserRanking[];

  return (
    <Screen glow={c.gold}>
      <Label>Today</Label>
      <Display size={30} style={{ marginTop: 6, marginBottom: 24 }}>
        Leaderboard
      </Display>

      <View style={styles.podium}>
        {podium.map((r) => {
          const place = r.position;
          const col = MEDAL[place - 1];
          const isMe = r.id === myId;
          const h = place === 1 ? 150 : place === 2 ? 118 : 96;
          return (
            <View key={r.id} style={styles.podiumCol}>
              <View
                style={[
                  styles.podiumAvatar,
                  place === 1 && { width: 72, height: 72, borderRadius: 36 },
                  { borderColor: col, shadowColor: col },
                ]}
              >
                <Display size={place === 1 ? 22 : 17} color={isMe ? c.primary : c.text}>
                  {isMe ? 'You' : initials(r.name)}
                </Display>
              </View>
              <Body size={13} weight="semibold" color={c.text} numberOfLines={1} style={{ marginTop: 10 }}>
                {isMe ? 'You' : r.name.split(' ')[0]}
              </Body>
              <Body size={12} color={c.textLight}>
                {formatNumber(r.steps)}
              </Body>
              <LinearGradient
                colors={[hexA(col, 0.35), hexA(col, 0.04)]}
                style={[styles.step, { height: h, borderColor: hexA(col, 0.4) }]}
              >
                <Display size={place === 1 ? 34 : 26} color={col}>
                  {place}
                </Display>
              </LinearGradient>
            </View>
          );
        })}
      </View>

      <Card style={{ marginTop: 18, paddingVertical: 6 }}>
        {rest.map((r, i) => {
          const isMe = r.id === myId;
          return (
            <View
              key={r.id}
              style={[styles.row, i > 0 && styles.rowBorder, isMe && styles.rowMe]}
            >
              <Display size={14} color={c.textLight} style={{ width: 30 }}>
                {r.position}
              </Display>
              <View style={[styles.miniAvatar, isMe && { backgroundColor: c.primary }]}>
                <Body size={12} weight="bold" color={isMe ? c.onAccent : c.text}>
                  {initials(r.name)}
                </Body>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Body weight="semibold" color={isMe ? c.primary : c.text}>
                  {isMe ? 'You' : r.name}
                </Body>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      { width: `${Math.round((r.steps / leader) * 100)}%`, backgroundColor: isMe ? c.primary : '#3A4553' },
                    ]}
                  />
                </View>
              </View>
              <Body weight="semibold" color={c.textSecondary} style={{ marginLeft: 12 }}>
                {formatNumber(r.steps)}
              </Body>
            </View>
          );
        })}
      </Card>

      <Body size={12} color={c.textLight} style={{ textAlign: 'center', marginTop: 16 }}>
        Friends shown here are simulated until the social API is connected.
      </Body>
    </Screen>
  );
});

const styles = StyleSheet.create({
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  podiumCol: { flex: 1, alignItems: 'center' },
  podiumAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    backgroundColor: c.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  step: {
    width: '100%',
    marginTop: 12,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 0,
    alignItems: 'center',
    paddingTop: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4 },
  rowBorder: { borderTopWidth: 1, borderTopColor: c.border },
  rowMe: { backgroundColor: 'rgba(59,232,240,0.06)', borderRadius: 14, paddingHorizontal: 10 },
  miniAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: c.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 8, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});

export default LeaderboardView;
