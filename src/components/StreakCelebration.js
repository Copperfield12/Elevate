import React, { useEffect, useRef } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, font, radius } from '../theme';

const CONFETTI_COUNT = 28;
const CONFETTI_COLORS = [colors.terra, colors.gold, colors.sage, colors.indigo, '#e8a97a', '#9ac49f'];

function Particle({ delay }) {
  const x      = useRef(new Animated.Value(0)).current;
  const y      = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity= useRef(new Animated.Value(0)).current;

  const startX  = Math.random() * 320 - 60;
  const endX    = startX + (Math.random() * 120 - 60);
  const endY    = 300 + Math.random() * 200;
  const size    = 6 + Math.random() * 8;
  const color   = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  const isCircle= Math.random() > 0.5;

  useEffect(() => {
    x.setValue(startX);
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(y, { toValue: endY, duration: 1800 + Math.random() * 600, useNativeDriver: true }),
        Animated.timing(x, { toValue: endX, duration: 1800 + Math.random() * 600, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: Math.random() * 4 - 2, duration: 2000, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.delay(1200),
          Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]),
      ]),
    ]).start();
  }, []);

  const spin = rotate.interpolate({ inputRange: [-2, 2], outputRange: ['-360deg', '360deg'] });

  return (
    <Animated.View style={{
      position: 'absolute',
      top: 0,
      left: '50%',
      width: size,
      height: isCircle ? size : size * 0.5,
      borderRadius: isCircle ? size / 2 : 2,
      backgroundColor: color,
      opacity,
      transform: [{ translateX: x }, { translateY: y }, { rotate: spin }],
    }} />
  );
}

const MILESTONES = {
  7:   { emoji: '🔥', title: '7-Day Streak!',  msg: 'One full week of consistency. You\'re building something real.' },
  14:  { emoji: '⚡', title: '2-Week Streak!', msg: 'Two weeks strong. Habits are forming at a deep level now.' },
  21:  { emoji: '🌟', title: '21-Day Streak!', msg: 'Science says it takes 21 days to form a habit. You\'ve done it.' },
  30:  { emoji: '🏆', title: '30-Day Streak!', msg: 'One full month. You\'re in elite company. Keep going.' },
  60:  { emoji: '💎', title: '60-Day Streak!', msg: 'Two months of daily commitment. Extraordinary.' },
  100: { emoji: '🚀', title: '100-Day Streak!',msg: 'Triple digits. This is who you are now.' },
};

export function getMilestone(count) {
  const keys = Object.keys(MILESTONES).map(Number).sort((a, b) => b - a);
  for (const k of keys) {
    if (count === k) return MILESTONES[k];
  }
  return null;
}

export default function StreakCelebration({ visible, streakCount, onClose }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const milestone = getMilestone(streakCount);

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1, tension: 80, friction: 8, useNativeDriver: true,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible]);

  if (!milestone) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.overlay}>
        {/* Confetti particles */}
        {Array.from({ length: CONFETTI_COUNT }, (_, i) => (
          <Particle key={i} delay={i * 40} />
        ))}

        <Animated.View style={[s.card, { transform: [{ scale: scaleAnim }] }]}>
          <LinearGradient colors={[colors.dark, colors.darkMid]} style={s.cardGrad}>
            <Text style={s.emoji}>{milestone.emoji}</Text>
            <Text style={s.title}>{milestone.title}</Text>
            <Text style={s.streak}>{streakCount} days</Text>
            <Text style={s.msg}>{milestone.msg}</Text>

            <View style={s.fireworks}>
              {['🎉', '✨', '🌟', '🎊'].map((e, i) => (
                <Text key={i} style={s.firework}>{e}</Text>
              ))}
            </View>

            <TouchableOpacity style={s.btn} onPress={onClose} activeOpacity={0.85}>
              <LinearGradient colors={[colors.terra, '#d4823a']} style={s.btnGrad}>
                <Text style={s.btnTxt}>Keep it going! 🔥</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  card:    { width: 300, borderRadius: radius.xxl, overflow: 'hidden' },
  cardGrad:{ padding: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  emoji:   { fontSize: 64, marginBottom: 12 },
  title:   { fontFamily: font.serif, fontSize: 30, color: '#fff', marginBottom: 4, textAlign: 'center' },
  streak:  { fontFamily: font.serifLight, fontSize: 48, color: '#e8a97a', lineHeight: 56, marginBottom: 12 },
  msg:     { fontSize: 14, color: 'rgba(255,255,255,0.65)', textAlign: 'center', lineHeight: 21, marginBottom: 20 },
  fireworks: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  firework:  { fontSize: 24 },
  btn:     { width: '100%', borderRadius: radius.lg, overflow: 'hidden' },
  btnGrad: { paddingVertical: 14, alignItems: 'center' },
  btnTxt:  { fontFamily: font.sansMed, fontSize: 15, color: '#fff' },
});
