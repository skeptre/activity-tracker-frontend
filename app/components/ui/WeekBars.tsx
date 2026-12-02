import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import theme, { fonts } from '../../constants/theme';
import { hexA } from './primitives';
import { useIntro } from './ActivityRings';
import { localDateKey } from '../../services/stepMath';

interface Day {
  date: string; // YYYY-MM-DD
  steps: number;
}

const DAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Seven-day bar chart with a dashed goal line; today glows. */
const WeekBars: React.FC<{ days: Day[]; goal: number; height?: number }> = ({ days, goal, height = 140 }) => {
  const t = useIntro(1100, 350);
  const max = Math.max(goal * 1.15, ...days.map((d) => d.steps), 1);
  const goalY = (goal / max) * height;
  const todayStr = localDateKey();

  return (
    <View>
      <View style={[styles.chart, { height }]}>
        <View style={[styles.goalLine, { bottom: goalY }]}>
          <Text style={styles.goalText}>{Math.round(goal / 1000)}k goal</Text>
        </View>
        {days.map((d, i) => {
          const isToday = d.date === todayStr;
          const hit = d.steps >= goal;
          const h = Math.max((d.steps / max) * height * t, 4);
          const col = isToday ? theme.colors.primary : hit ? theme.colors.lime : '#2A333F';
          return (
            <View key={d.date + i} style={styles.col}>
              <View style={[styles.barWrap, { height }]}>
                <LinearGradient
                  colors={isToday || hit ? [col, hexA(col, 0.35)] : ['#323C49', '#1A2029']}
                  style={[
                    styles.bar,
                    { height: h },
                    isToday && {
                      shadowColor: col,
                      shadowOpacity: 0.8,
                      shadowRadius: 14,
                      shadowOffset: { width: 0, height: 0 },
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        {days.map((d, i) => {
          const dow = new Date(d.date + 'T12:00:00').getDay();
          const isToday = d.date === todayStr;
          return (
            <Text key={i} style={[styles.dayLabel, isToday && { color: theme.colors.primary }]}>
              {DAY[dow]}
            </Text>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  col: { flex: 1, alignItems: 'center' },
  barWrap: { justifyContent: 'flex-end', width: '100%', alignItems: 'center' },
  bar: { width: 22, borderRadius: 8 },
  goalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.18)',
    zIndex: 2,
  },
  goalText: {
    position: 'absolute',
    right: 0,
    top: -18,
    fontFamily: fonts.bodySemibold,
    fontSize: 10,
    color: theme.colors.textLight,
    letterSpacing: 0.8,
  },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: theme.colors.textLight,
  },
});

export default WeekBars;
