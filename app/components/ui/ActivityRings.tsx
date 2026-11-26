import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { hexA } from './primitives';

export interface Ring {
  /** 0..1 (values above 1 are clamped visually) */
  progress: number;
  from: string;
  to: string;
}

interface Props {
  rings: Ring[];
  size?: number;
  stroke?: number;
  gap?: number;
  children?: React.ReactNode;
}

/** Animates 0 → 1 once on mount (and again when `key` changes). */
export function useIntro(duration = 1400, delay = 150) {
  const v = useRef(new Animated.Value(0)).current;
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = v.addListener(({ value }) => setT(value));
    Animated.timing(v, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => v.removeListener(id);
  }, []);
  return t;
}

/**
 * Concentric neon progress rings (outer = first ring).
 * Each ring gets a soft glow underlay and a gradient stroke.
 */
const ActivityRings: React.FC<Props> = ({ rings, size = 260, stroke = 18, gap = 6, children }) => {
  const t = useIntro();
  const centre = size / 2;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          {rings.map((r, i) => (
            <LinearGradient key={i} id={`ring${i}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={r.from} />
              <Stop offset="1" stopColor={r.to} />
            </LinearGradient>
          ))}
        </Defs>
        <G rotation={-90} origin={`${centre}, ${centre}`}>
          {rings.map((r, i) => {
            const radius = centre - stroke * 0.8 - 2 - i * (stroke + gap);
            const circ = 2 * Math.PI * radius;
            const p = Math.min(Math.max(r.progress, 0), 1) * t;
            const dash = Math.max(p * circ, 0.001);
            return (
              <G key={i}>
                {/* track */}
                <Circle cx={centre} cy={centre} r={radius} stroke={hexA(r.from, 0.12)} strokeWidth={stroke} fill="none" />
                {/* glow underlay */}
                <Circle
                  cx={centre}
                  cy={centre}
                  r={radius}
                  stroke={hexA(r.from, 0.16)}
                  strokeWidth={stroke * 1.6}
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circ}`}
                  fill="none"
                />
                {/* progress */}
                <Circle
                  cx={centre}
                  cy={centre}
                  r={radius}
                  stroke={`url(#ring${i})`}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circ}`}
                  fill="none"
                />
              </G>
            );
          })}
        </G>
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.centre]} pointerEvents="none">
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centre: { alignItems: 'center', justifyContent: 'center' },
});

export default ActivityRings;
