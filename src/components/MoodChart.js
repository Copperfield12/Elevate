import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, font, radius } from '../theme';

const MOOD_COLORS = {
  1: '#e07a7a',
  2: '#e0a87a',
  3: colors.gold,
  4: colors.sageMid,
  5: colors.sage,
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getWeekData(moodLog) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const dayName = DAY_LABELS[d.getDay() === 0 ? 6 : d.getDay() - 1];
    const entry = moodLog[key] || null;
    days.push({ key, label: dayName, entry, isToday: i === 0 });
  }
  return days;
}

function Bar({ entry, isToday, delay }) {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: entry ? (entry.value / 5) : 0,
        duration: 600,
        delay,
        useNativeDriver: false,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [entry]);

  const barHeight = heightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 56],
  });

  const barColor = entry ? MOOD_COLORS[entry.value] : colors.border;

  return (
    <Animated.View style={[bs.barCol, { opacity: opacityAnim }]}>
      <View style={bs.barTrack}>
        <Animated.View style={[
          bs.barFill,
          { height: barHeight, backgroundColor: barColor },
          isToday && bs.barToday,
        ]} />
      </View>
      <Text style={[bs.dayLabel, isToday && bs.dayLabelToday]}>
        {entry?.emoji ?? '·'}
      </Text>
    </Animated.View>
  );
}

const bs = StyleSheet.create({
  barCol:    { flex: 1, alignItems: 'center', gap: 6 },
  barTrack:  { width: 28, height: 56, backgroundColor: colors.border, borderRadius: radius.xs, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill:   { width: '100%', borderRadius: radius.xs },
  barToday:  { opacity: 1 },
  dayLabel:  { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
  dayLabelToday: { color: colors.terra, fontFamily: font.sansMed },
});

export default function MoodChart({ moodLog }) {
  const days = getWeekData(moodLog || {});
  const logged = days.filter(d => d.entry).length;
  const avgVal = logged
    ? days.filter(d => d.entry).reduce((s, d) => s + d.entry.value, 0) / logged
    : 0;
  const avgMood = avgVal >= 4.5 ? 'Great week 😄'
    : avgVal >= 3.5 ? 'Good week 🙂'
    : avgVal >= 2.5 ? 'Mixed week 😐'
    : avgVal >= 1.5 ? 'Tough week 😕'
    : logged === 0  ? 'Start logging your mood'
    : 'Rough week 😔';

  return (
    <View style={s.wrap}>
      <View style={s.topRow}>
        <Text style={s.title}>7-Day Mood</Text>
        <Text style={s.summary}>{avgMood}</Text>
      </View>

      {/* Y-axis labels */}
      <View style={s.chartArea}>
        <View style={s.yLabels}>
          {['😄','🙂','😐','😕','😔'].map((e, i) => (
            <Text key={i} style={s.yLabel}>{e}</Text>
          ))}
        </View>
        <View style={s.bars}>
          {days.map((day, i) => (
            <Bar key={day.key} entry={day.entry} isToday={day.isToday} delay={i * 60} />
          ))}
        </View>
      </View>

      {/* X-axis labels */}
      <View style={s.xLabels}>
        <View style={s.xSpacer} />
        {days.map(day => (
          <Text key={day.key} style={[s.xLabel, day.isToday && s.xLabelToday]}>
            {day.label}
          </Text>
        ))}
      </View>

      {logged === 0 && (
        <Text style={s.emptyHint}>Log your mood daily to see your trend here</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: colors.border },
  topRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title:    { fontSize: 13, fontFamily: font.sansMed, color: colors.text },
  summary:  { fontSize: 12, color: colors.textMuted },
  chartArea:{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: 6 },
  yLabels:  { width: 24, gap: 0, height: 56, justifyContent: 'space-between', alignItems: 'center', marginRight: 8 },
  yLabel:   { fontSize: 10, lineHeight: 12 },
  bars:     { flex: 1, flexDirection: 'row', alignItems: 'flex-end', height: 56, gap: 4 },
  xLabels:  { flexDirection: 'row' },
  xSpacer:  { width: 32 },
  xLabel:   { flex: 1, fontSize: 9, color: colors.textMuted, textAlign: 'center', letterSpacing: 0.3 },
  xLabelToday: { color: colors.terra, fontFamily: font.sansMed },
  emptyHint: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
});
