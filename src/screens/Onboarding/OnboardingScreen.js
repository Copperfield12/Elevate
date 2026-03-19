import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions,
  Animated, ScrollView, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, radius, spacing } from '../../theme';

const { width, height } = Dimensions.get('window');

const GOALS = [
  { id: 'mindfulness', emoji: '🧘', label: 'Mindfulness' },
  { id: 'fitness',     emoji: '💪', label: 'Fitness'     },
  { id: 'learning',    emoji: '📚', label: 'Learning'    },
  { id: 'sleep',       emoji: '😴', label: 'Better Sleep' },
  { id: 'stress',      emoji: '🌿', label: 'Less Stress'  },
  { id: 'habits',      emoji: '✅', label: 'Build Habits' },
];

const SUGGESTED_TASKS = [
  { id: 't1', text: 'Morning meditation — 10 min', emoji: '🧘' },
  { id: 't2', text: 'Read for 20 minutes',          emoji: '📖' },
  { id: 't3', text: '30 min walk outside',           emoji: '🚶' },
  { id: 't4', text: 'Drink 8 glasses of water',      emoji: '💧' },
  { id: 't5', text: 'Write 3 things you\'re grateful for', emoji: '🙏' },
  { id: 't6', text: 'No screen 1 hr before bed',    emoji: '📵' },
];

export default function OnboardingScreen({ onComplete }) {
  const [step,         setStep]         = useState(0);
  const [name,         setName]         = useState('');
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [selectedTasks, setSelectedTasks] = useState(['t1', 't3', 't5']);

  const slideAnim  = useRef(new Animated.Value(0)).current;
  const fadeAnim   = useRef(new Animated.Value(1)).current;
  const scaleAnim  = useRef(new Animated.Value(1)).current;

  const totalSteps = 4;

  function animateToStep(next) {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setStep(next);
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 100, friction: 8, useNativeDriver: true }),
      ]).start();
    });
  }

  function next() {
    if (step < totalSteps - 1) animateToStep(step + 1);
    else finish();
  }

  function toggleGoal(id) {
    setSelectedGoals(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  }

  function toggleTask(id) {
    setSelectedTasks(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  }

  async function finish() {
    await AsyncStorage.setItem('elevate:onboarded', 'true');
    await AsyncStorage.setItem('elevate:user_name_override', name.trim() || '');
    await AsyncStorage.setItem('elevate:goals', JSON.stringify(selectedGoals));
    // Override tasks with selected ones
    const tasks = SUGGESTED_TASKS
      .filter(t => selectedTasks.includes(t.id))
      .map(t => ({ id: t.id, text: t.text, done: false, category: 'general' }));
    if (tasks.length > 0) {
      await AsyncStorage.setItem('elevate:tasks', JSON.stringify(tasks));
    }
    onComplete();
  }

  const canAdvance = step === 0
    ? name.trim().length > 0
    : step === 1
    ? selectedGoals.length > 0
    : step === 2
    ? selectedTasks.length > 0
    : true;

  return (
    <View style={styles.root}>
      {/* Dark gradient background */}
      <LinearGradient
        colors={['#1e1a16', '#2b2420', '#252233']}
        style={StyleSheet.absoluteFill}
      />
      {/* Ambient blobs */}
      <View style={[styles.blob, styles.blobTL]} />
      <View style={[styles.blob, styles.blobBR]} />

      {/* Progress dots */}
      <View style={styles.dots}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View key={i} style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]} />
        ))}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>

          {/* STEP 0 — Welcome + name */}
          {step === 0 && (
            <View style={styles.stepWrap}>
              <Text style={styles.stepEmoji}>✦</Text>
              <Text style={styles.stepTitle}>Welcome to{'\n'}<Text style={styles.stepTitleAccent}>Elevate</Text></Text>
              <Text style={styles.stepSub}>Your personal growth companion. Let's set you up in 60 seconds.</Text>
              <Text style={styles.inputLabel}>What should we call you?</Text>
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setName}
                placeholder="Your first name"
                placeholderTextColor="rgba(255,255,255,0.25)"
                autoFocus
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => canAdvance && next()}
              />
            </View>
          )}

          {/* STEP 1 — Goals */}
          {step === 1 && (
            <View style={styles.stepWrap}>
              <Text style={styles.stepEmoji}>🎯</Text>
              <Text style={styles.stepTitle}>What are you{'\n'}<Text style={styles.stepTitleAccent}>working on?</Text></Text>
              <Text style={styles.stepSub}>Choose all that apply. Your coach will personalise advice based on these.</Text>
              <View style={styles.goalGrid}>
                {GOALS.map(g => (
                  <TouchableOpacity
                    key={g.id}
                    style={[styles.goalPill, selectedGoals.includes(g.id) && styles.goalPillActive]}
                    onPress={() => toggleGoal(g.id)}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.goalEmoji}>{g.emoji}</Text>
                    <Text style={[styles.goalLabel, selectedGoals.includes(g.id) && styles.goalLabelActive]}>{g.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* STEP 2 — First tasks */}
          {step === 2 && (
            <View style={styles.stepWrap}>
              <Text style={styles.stepEmoji}>✅</Text>
              <Text style={styles.stepTitle}>Pick your{'\n'}<Text style={styles.stepTitleAccent}>daily habits</Text></Text>
              <Text style={styles.stepSub}>Start small. These become your daily tasks — you can always add more.</Text>
              <ScrollView style={styles.taskScroll} showsVerticalScrollIndicator={false}>
                {SUGGESTED_TASKS.map(t => {
                  const active = selectedTasks.includes(t.id);
                  return (
                    <TouchableOpacity
                      key={t.id}
                      style={[styles.taskRow, active && styles.taskRowActive]}
                      onPress={() => toggleTask(t.id)}
                      activeOpacity={0.75}
                    >
                      <View style={[styles.taskCheck, active && styles.taskCheckActive]}>
                        {active && <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>✓</Text>}
                      </View>
                      <Text style={styles.taskEmoji}>{t.emoji}</Text>
                      <Text style={[styles.taskText, active && styles.taskTextActive]}>{t.text}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* STEP 3 — Meet coach */}
          {step === 3 && (
            <View style={[styles.stepWrap, styles.stepCenter]}>
              <View style={styles.coachAvatar}>
                <Text style={{ fontSize: 44 }}>🤖</Text>
              </View>
              <Text style={styles.stepTitle}>Meet your{'\n'}<Text style={styles.stepTitleAccent}>AI Coach</Text></Text>
              <Text style={styles.stepSub}>
                {'Your coach knows your goals and tracks your progress every day. Ask anything — from motivation to morning routines.'}
              </Text>
              <View style={styles.coachFeatures}>
                {[
                  ['🎯', 'Knows your goals'],
                  ['📊', 'Tracks your stats'],
                  ['💬', 'Available 24/7'],
                  ['🧠', 'Remembers context'],
                ].map(([e, l]) => (
                  <View key={l} style={styles.coachFeatureRow}>
                    <Text style={styles.coachFeatureEmoji}>{e}</Text>
                    <Text style={styles.coachFeatureText}>{l}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

        </Animated.View>
      </KeyboardAvoidingView>

      {/* CTA button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.cta, !canAdvance && styles.ctaDisabled]}
          onPress={next}
          disabled={!canAdvance}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={canAdvance ? [colors.terra, '#d4823a'] : ['#555', '#444']}
            style={styles.ctaGrad}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          >
            <Text style={styles.ctaText}>
              {step === totalSteps - 1 ? "Let's go 🚀" : 'Continue'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        {step > 0 && (
          <TouchableOpacity onPress={() => animateToStep(step - 1)} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1 },
  blob:    { position: 'absolute', borderRadius: 200 },
  blobTL:  { top: -80, left: -80, width: 260, height: 260, backgroundColor: 'rgba(201,105,74,0.18)' },
  blobBR:  { bottom: -60, right: -60, width: 220, height: 220, backgroundColor: 'rgba(107,114,168,0.18)' },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 60, paddingBottom: 8 },
  dot:      { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.2)' },
  dotActive: { width: 22, backgroundColor: colors.terra },
  dotDone:   { backgroundColor: 'rgba(255,255,255,0.5)' },

  content:  { flex: 1, paddingHorizontal: 28 },
  stepWrap: { flex: 1, paddingTop: 16 },
  stepCenter: { alignItems: 'center' },

  stepEmoji: { fontSize: 40, marginBottom: 16 },
  stepTitle: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 42, color: 'rgba(255,255,255,0.92)',
    lineHeight: 50, marginBottom: 12,
  },
  stepTitleAccent: {
    fontFamily: 'CormorantGaramond_500Medium',
    color: '#e8a97a',
  },
  stepSub: { fontSize: 14, color: 'rgba(255,255,255,0.48)', lineHeight: 22, marginBottom: 28 },

  inputLabel: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.4)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 },
  nameInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.lg, paddingHorizontal: 18, paddingVertical: 16,
    fontSize: 22, color: '#fff',
    fontFamily: 'CormorantGaramond_400Regular',
  },

  goalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  goalPill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.full, paddingHorizontal: 16, paddingVertical: 11,
  },
  goalPillActive: { backgroundColor: 'rgba(201,105,74,0.25)', borderColor: colors.terra },
  goalEmoji: { fontSize: 18 },
  goalLabel: { fontSize: 14, color: 'rgba(255,255,255,0.6)', fontWeight: '500' },
  goalLabelActive: { color: '#e8a97a' },

  taskScroll: { flex: 1 },
  taskRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.lg, padding: 14, marginBottom: 10,
  },
  taskRowActive: { backgroundColor: 'rgba(107,143,113,0.2)', borderColor: colors.sage },
  taskCheck:       { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  taskCheckActive: { backgroundColor: colors.sage, borderColor: colors.sage },
  taskEmoji: { fontSize: 18 },
  taskText:       { flex: 1, fontSize: 13.5, color: 'rgba(255,255,255,0.6)', fontWeight: '500' },
  taskTextActive: { color: 'rgba(255,255,255,0.92)' },

  coachAvatar: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 2, borderColor: 'rgba(232,169,122,0.4)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  coachFeatures: { width: '100%', marginTop: 16, gap: 12 },
  coachFeatureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: radius.md, padding: 14,
  },
  coachFeatureEmoji: { fontSize: 20 },
  coachFeatureText:  { fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },

  footer: { padding: 24, paddingBottom: 40 },
  cta:    { borderRadius: radius.lg, overflow: 'hidden' },
  ctaDisabled: { opacity: 0.4 },
  ctaGrad: { paddingVertical: 16, alignItems: 'center' },
  ctaText: { fontSize: 16, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  backBtn: { alignItems: 'center', paddingTop: 14 },
  backText: { fontSize: 13, color: 'rgba(255,255,255,0.35)' },
});
