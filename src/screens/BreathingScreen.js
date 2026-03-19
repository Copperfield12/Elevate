import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, font, radius, shadow } from '../theme';

const MODES = [
  {
    id: 'box',
    name: 'Box Breathing',
    desc: 'Calm the nervous system',
    phases: [
      { label: 'Inhale',  duration: 4000, scale: 1.0 },
      { label: 'Hold',    duration: 4000, scale: 1.0 },
      { label: 'Exhale',  duration: 4000, scale: 0.0 },
      { label: 'Hold',    duration: 4000, scale: 0.0 },
    ],
    color: colors.indigo,
    colorLight: colors.indigoLight,
  },
  {
    id: '478',
    name: '4-7-8 Breathing',
    desc: 'Sleep & anxiety relief',
    phases: [
      { label: 'Inhale',  duration: 4000,  scale: 1.0 },
      { label: 'Hold',    duration: 7000,  scale: 1.0 },
      { label: 'Exhale',  duration: 8000,  scale: 0.0 },
    ],
    color: colors.sage,
    colorLight: colors.sageLight,
  },
  {
    id: 'calm',
    name: 'Calm Breathing',
    desc: 'Simple stress relief',
    phases: [
      { label: 'Inhale',  duration: 5000, scale: 1.0 },
      { label: 'Exhale',  duration: 5000, scale: 0.0 },
    ],
    color: colors.terra,
    colorLight: colors.terraLight,
  },
];

export default function BreathingScreen({ onClose }) {
  const [selectedMode, setSelectedMode] = useState(null);
  const [running,      setRunning]      = useState(false);
  const [phase,        setPhase]        = useState(0);
  const [cycles,       setCycles]       = useState(0);
  const [phaseLabel,   setPhaseLabel]   = useState('');
  const [countdown,    setCountdown]    = useState(0);

  const circleAnim  = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timerRef    = useRef(null);
  const phaseRef    = useRef(0);
  const cycleRef    = useRef(0);
  const runRef      = useRef(false);

  useEffect(() => {
    Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    return () => {
      clearTimeout(timerRef.current);
      runRef.current = false;
    };
  }, []);

  function startMode(mode) {
    setSelectedMode(mode);
    setPhase(0);
    setCycles(0);
    phaseRef.current = 0;
    cycleRef.current = 0;
  }

  function startBreathing() {
    if (!selectedMode) return;
    setRunning(true);
    runRef.current = true;
    runPhase(selectedMode, 0);
  }

  function runPhase(mode, phaseIdx) {
    if (!runRef.current) return;
    const p = mode.phases[phaseIdx];
    setPhase(phaseIdx);
    setPhaseLabel(p.label);

    // Haptic on phase change
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Countdown timer
    let secs = Math.round(p.duration / 1000);
    setCountdown(secs);
    const countInterval = setInterval(() => {
      secs--;
      setCountdown(secs);
      if (secs <= 0) clearInterval(countInterval);
    }, 1000);

    // Animate circle
    const toValue = p.scale;
    Animated.timing(circleAnim, {
      toValue,
      duration: p.duration,
      easing: p.label === 'Hold' ? Easing.linear : Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start(({ finished }) => {
      clearInterval(countInterval);
      if (!finished || !runRef.current) return;

      const next = (phaseIdx + 1) % mode.phases.length;
      if (next === 0) {
        cycleRef.current += 1;
        setCycles(cycleRef.current);
      }
      runPhase(mode, next);
    });
  }

  function stopBreathing() {
    runRef.current = false;
    setRunning(false);
    circleAnim.stopAnimation();
    Animated.timing(circleAnim, { toValue: 0, duration: 600, useNativeDriver: true }).start();
    setPhaseLabel('');
    setCountdown(0);
  }

  const mode = selectedMode;
  const circleScale = circleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 1.0],
  });

  // Mode selection screen
  if (!selectedMode) {
    return (
      <Animated.View style={[s.root, { opacity: opacityAnim }]}>
        <LinearGradient colors={[colors.dark, colors.darkMid, colors.darkDeep]} style={s.header}>
          <TouchableOpacity style={s.closeBtn} onPress={onClose}>
            <Text style={s.closeTxt}>✕</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Breathing</Text>
          <Text style={s.headerSub}>Choose a technique to begin</Text>
        </LinearGradient>

        <View style={s.modeList}>
          {MODES.map(m => (
            <TouchableOpacity key={m.id} style={s.modeCard} onPress={() => startMode(m)} activeOpacity={0.8}>
              <View style={[s.modeDot, { backgroundColor: m.color }]} />
              <View style={s.modeInfo}>
                <Text style={s.modeName}>{m.name}</Text>
                <Text style={s.modeDesc}>{m.desc}</Text>
                <Text style={s.modeTiming}>
                  {m.phases.map(p => Math.round(p.duration/1000)).join('-')} sec
                </Text>
              </View>
              <Text style={[s.modeArrow, { color: m.color }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.tips}>
          <Text style={s.tipsTitle}>Tips for best results</Text>
          <Text style={s.tipsTxt}>Find a quiet place · Sit comfortably · Breathe through your nose</Text>
        </View>
      </Animated.View>
    );
  }

  // Breathing exercise screen
  return (
    <Animated.View style={[s.root, { opacity: opacityAnim }]}>
      <LinearGradient colors={[colors.dark, colors.darkMid, colors.darkDeep]} style={s.fullBg}>
        {/* Header */}
        <View style={s.exHeader}>
          <TouchableOpacity onPress={() => { stopBreathing(); setSelectedMode(null); }} style={s.backBtn}>
            <Text style={s.backTxt}>←</Text>
          </TouchableOpacity>
          <View style={s.exHeaderCenter}>
            <Text style={s.exTitle}>{mode.name}</Text>
            {cycles > 0 && <Text style={s.cyclesTxt}>{cycles} {cycles === 1 ? 'cycle' : 'cycles'} complete</Text>}
          </View>
          <TouchableOpacity onPress={onClose} style={s.backBtn}>
            <Text style={s.backTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Main circle */}
        <View style={s.circleWrap}>
          {/* Outer ring */}
          <View style={[s.outerRing, { borderColor: mode.color + '30' }]} />
          {/* Middle ring */}
          <View style={[s.middleRing, { borderColor: mode.color + '50' }]} />
          {/* Animated fill circle */}
          <Animated.View style={[
            s.breathCircle,
            { backgroundColor: mode.color + 'cc', transform: [{ scale: circleScale }] }
          ]} />
          {/* Inner content */}
          <View style={s.circleContent}>
            {running ? (
              <>
                <Text style={s.phaseLabel}>{phaseLabel}</Text>
                <Text style={s.countdown}>{countdown}</Text>
              </>
            ) : (
              <Text style={s.readyTxt}>Ready</Text>
            )}
          </View>
        </View>

        {/* Phase indicators */}
        {running && (
          <View style={s.phaseRow}>
            {mode.phases.map((p, i) => (
              <View key={i} style={[
                s.phaseChip,
                { borderColor: mode.color + '44' },
                i === phase && { backgroundColor: mode.color + '33', borderColor: mode.color },
              ]}>
                <Text style={[s.phaseChipTxt, i === phase && { color: mode.color }]}>
                  {p.label} {Math.round(p.duration/1000)}s
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* CTA */}
        <View style={s.ctaWrap}>
          {!running ? (
            <TouchableOpacity style={s.startBtn} onPress={startBreathing} activeOpacity={0.85}>
              <LinearGradient colors={[mode.color, mode.color + 'bb']} style={s.startGrad}>
                <Text style={s.startTxt}>Begin</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={s.stopBtn} onPress={stopBreathing} activeOpacity={0.85}>
              <Text style={s.stopTxt}>Stop</Text>
            </TouchableOpacity>
          )}
          {!running && (
            <Text style={s.modeTip}>{mode.desc} · {mode.phases.map(p => Math.round(p.duration/1000)).join('-')}s pattern</Text>
          )}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const CIRCLE = 220;
const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.dark },
  fullBg: { flex: 1 },

  header:    { paddingTop: 56, paddingBottom: 28, paddingHorizontal: 24 },
  closeBtn:  { position: 'absolute', top: 56, right: 24, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  closeTxt:  { color: 'rgba(255,255,255,0.7)', fontSize: 16 },
  headerTitle: { fontFamily: font.serif, fontSize: 28, color: '#fff', marginTop: 8 },
  headerSub:   { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 4 },

  modeList: { padding: 16, gap: 12 },
  modeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modeDot:  { width: 12, height: 12, borderRadius: 6, marginRight: 14 },
  modeInfo: { flex: 1 },
  modeName: { fontSize: 16, fontFamily: font.sansMed, color: '#fff', marginBottom: 3 },
  modeDesc: { fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 4 },
  modeTiming: { fontSize: 11, color: 'rgba(255,255,255,0.3)', letterSpacing: 0.5 },
  modeArrow:  { fontSize: 22, opacity: 0.8 },

  tips:     { margin: 16, padding: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: radius.md },
  tipsTitle: { fontSize: 12, fontFamily: font.sansMed, color: 'rgba(255,255,255,0.5)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  tipsTxt:   { fontSize: 13, color: 'rgba(255,255,255,0.35)', lineHeight: 20 },

  exHeader:       { flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 56 : 28, paddingHorizontal: 16, paddingBottom: 16 },
  backBtn:        { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  backTxt:        { color: 'rgba(255,255,255,0.7)', fontSize: 16 },
  exHeaderCenter: { flex: 1, alignItems: 'center' },
  exTitle:        { fontFamily: font.serif, fontSize: 20, color: '#fff' },
  cyclesTxt:      { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 },

  circleWrap:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  outerRing:   { position: 'absolute', width: CIRCLE + 80, height: CIRCLE + 80, borderRadius: (CIRCLE + 80) / 2, borderWidth: 1 },
  middleRing:  { position: 'absolute', width: CIRCLE + 40, height: CIRCLE + 40, borderRadius: (CIRCLE + 40) / 2, borderWidth: 1 },
  breathCircle:{ width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 },
  circleContent: { position: 'absolute', alignItems: 'center' },
  phaseLabel:  { fontFamily: font.sans, fontSize: 16, color: 'rgba(255,255,255,0.7)', letterSpacing: 1, textTransform: 'uppercase' },
  countdown:   { fontFamily: font.serifLight, fontSize: 64, color: '#fff', lineHeight: 70, marginTop: 4 },
  readyTxt:    { fontFamily: font.serif, fontSize: 24, color: 'rgba(255,255,255,0.5)' },

  phaseRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 24, paddingBottom: 16 },
  phaseChip:    { borderWidth: 1, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 6 },
  phaseChipTxt: { fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: font.sansMed },

  ctaWrap:  { paddingHorizontal: 32, paddingBottom: Platform.OS === 'ios' ? 44 : 28 },
  startBtn: { borderRadius: radius.lg, overflow: 'hidden', marginBottom: 12 },
  startGrad:{ paddingVertical: 16, alignItems: 'center' },
  startTxt: { fontFamily: font.sansMed, fontSize: 17, color: '#fff', letterSpacing: 0.5 },
  stopBtn:  { paddingVertical: 16, alignItems: 'center', borderRadius: radius.lg, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)' },
  stopTxt:  { fontFamily: font.sansMed, fontSize: 16, color: 'rgba(255,255,255,0.6)' },
  modeTip:  { fontSize: 12, color: 'rgba(255,255,255,0.3)', textAlign: 'center', lineHeight: 18 },
});
