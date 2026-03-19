import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useApp }    from '../context/AppContext';
import MoodPicker    from '../components/MoodPicker';
import EmptyState    from '../components/EmptyState';
import { loadJournal, saveJournalEntry, deleteJournalEntry } from '../storage';
import { colors, spacing, radius, shadow } from '../theme';

export default function JournalScreen() {
  const { todayMood } = useApp();
  const [entries,   setEntries]   = useState([]);
  const [text,      setText]      = useState('');
  const [mood,      setMood]      = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [savedMsg,  setSavedMsg]  = useState(false);
  const [mode,      setMode]      = useState('write'); // 'write' | 'entries'
  const saveAnim = useRef(new Animated.Value(1)).current;

  const today    = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const todayKey = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadJournal().then(e => {
      setEntries(e);
      const todayEntry = e.find(en => en.id === todayKey);
      if (todayEntry) { setText(todayEntry.text); setMood(todayEntry.mood || null); }
    });
    if (todayMood && !mood) setMood(todayMood);
  }, []);

  async function handleSave() {
    if (!text.trim()) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(true);
    Animated.sequence([
      Animated.timing(saveAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.spring(saveAnim, { toValue: 1, tension: 200, friction: 8, useNativeDriver: true }),
    ]).start();
    const entry = { id: todayKey, date: todayKey, dateLabel: today, text: text.trim(), mood };
    await saveJournalEntry(entry);
    const updated = await loadJournal();
    setEntries(updated);
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  }

  function confirmDelete(id) {
    Alert.alert('Delete entry', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteJournalEntry(id);
        const updated = await loadJournal();
        setEntries(updated);
        if (id === todayKey) { setText(''); setMood(null); }
      }},
    ]);
  }

  const pastEntries = entries.filter(e => e.id !== todayKey);

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Mode toggle */}
      <View style={s.modeToggle}>
        <TouchableOpacity style={[s.modeBtn, mode === 'write' && s.modeBtnActive]} onPress={() => setMode('write')}>
          <Text style={[s.modeBtnText, mode === 'write' && s.modeBtnTextActive]}>✎  Write</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.modeBtn, mode === 'entries' && s.modeBtnActive]} onPress={() => setMode('entries')}>
          <Text style={[s.modeBtnText, mode === 'entries' && s.modeBtnTextActive]}>📖  Entries {pastEntries.length > 0 ? '('+pastEntries.length+')' : ''}</Text>
        </TouchableOpacity>
      </View>

      {mode === 'write' ? (
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Date badge */}
          <View style={s.dateBadge}>
            <Text style={s.dateBadgeText}>{today}</Text>
          </View>

          {/* Mood picker */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>How are you feeling?</Text>
            <MoodPicker selected={mood} onSelect={setMood} />
          </View>

          {/* Text input */}
          <View style={s.textCard}>
            <TextInput
              style={s.textarea}
              value={text}
              onChangeText={setText}
              placeholder={"What's on your mind today?\n\nWrite freely — no judgment here."}
              placeholderTextColor="#c0b0a6"
              multiline
              textAlignVertical="top"
              autoCorrect
            />
          </View>

          {/* Save button */}
          <Animated.View style={{ transform: [{ scale: saveAnim }] }}>
            <TouchableOpacity
              style={[s.saveBtn, (!text.trim() || saving) && s.saveBtnDisabled]}
              onPress={handleSave}
              disabled={!text.trim() || saving}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={text.trim() ? [colors.terra,'#d4823a'] : [colors.border, colors.border]}
                style={s.saveBtnGrad} start={{x:0,y:0}} end={{x:1,y:0}}
              >
                <Text style={[s.saveBtnText, !text.trim() && { color: colors.textMuted }]}>
                  {savedMsg ? '✓ Saved!' : saving ? 'Saving...' : 'Save Entry'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {savedMsg && (
            <Text style={s.savedHint}>Your reflection has been saved.</Text>
          )}
        </ScrollView>
      ) : (
        /* Past entries list */
        pastEntries.length === 0 ? (
          <EmptyState
            emoji="📖"
            title="No past entries"
            subtitle={"Start writing today and you'll see your reflections here."}
            ctaLabel="Write today's entry"
            onCta={() => setMode('write')}
          />
        ) : (
          <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
            {pastEntries.map(e => (
              <TouchableOpacity
                key={e.id}
                style={s.entryCard}
                onLongPress={() => confirmDelete(e.id)}
                activeOpacity={0.8}
              >
                <View style={s.entryCardTop}>
                  <Text style={s.entryDate}>{e.dateLabel || e.date}</Text>
                  {e.mood && <Text style={{ fontSize: 18 }}>{e.mood.emoji}</Text>}
                </View>
                <Text style={s.entryPreview} numberOfLines={3}>{e.text}</Text>
              </TouchableOpacity>
            ))}
            <Text style={s.hint}>Long-press an entry to delete it</Text>
          </ScrollView>
        )
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: colors.bg },

  modeToggle: { flexDirection: 'row', backgroundColor: colors.border, margin: 16, borderRadius: radius.md, padding: 3 },
  modeBtn:    { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: radius.sm },
  modeBtnActive: { backgroundColor: colors.card, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.06, shadowRadius:4, elevation:2 },
  modeBtnText:   { fontSize: 13, fontWeight: '500', color: colors.textMuted },
  modeBtnTextActive: { color: colors.text },

  scroll:        { flex: 1 },
  scrollContent: { padding: spacing.md, paddingTop: 0, paddingBottom: 40 },

  dateBadge:     { backgroundColor: colors.terraLight, alignSelf: 'flex-start', borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 20 },
  dateBadgeText: { fontSize: 12, fontWeight: '600', color: colors.terra },

  section:      { marginBottom: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 12 },

  textCard:  { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: colors.border, marginBottom: 16, minHeight: 180, shadowColor:'#000', shadowOffset:{width:0,height:2}, shadowOpacity:0.05, shadowRadius:8, elevation:2 },
  textarea:  { fontSize: 15, color: colors.text, lineHeight: 24, flex: 1, minHeight: 150 },

  saveBtn:         { borderRadius: radius.lg, overflow: 'hidden', marginBottom: 8 },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnGrad:     { paddingVertical: 15, alignItems: 'center' },
  saveBtnText:     { color: '#fff', fontWeight: '700', fontSize: 15 },
  savedHint:       { fontSize: 12, color: colors.sage, textAlign: 'center' },

  entryCard:     { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, marginBottom: 12, borderWidth:1, borderColor: colors.border, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.04, shadowRadius:6, elevation:2 },
  entryCardTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  entryDate:     { fontSize: 12, fontWeight: '700', color: colors.terra },
  entryPreview:  { fontSize: 14, color: colors.textMuted, lineHeight: 21 },
  hint:          { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
});
