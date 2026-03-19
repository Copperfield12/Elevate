import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useApp }  from '../context/AppContext';
import AnimatedNumber from '../components/AnimatedNumber';
import { colors, font, radius, shadow } from '../theme';

function MenuRow({ icon, label, value, onPress, danger, last }) {
  return (
    <TouchableOpacity style={[s.row, last && s.rowLast]} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <Text style={s.icon}>{icon}</Text>
      <Text style={[s.label, danger && { color: colors.error }]}>{label}</Text>
      {value ? <Text style={s.value}>{value}</Text> : onPress ? <Text style={s.arrow}>›</Text> : null}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout }   = useAuth();
  const { growthScore, streak, tasks, resetCoach, clearAll } = useApp();

  const firstName = user?.name?.split(' ')[0] || '';
  const initials  = (user?.name || '').split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase();
  const score     = growthScore.score ?? 0;

  const badge = score >= 70 ? { text: '🌟 Thriving',         color: colors.sage   }
              : score >= 40 ? { text: '🌱 Growing',           color: colors.gold   }
              :               { text: '💪 Getting started',   color: colors.terra  };

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        logout();
      }},
    ]);
  }

  function handleClearCoach() {
    Alert.alert('Clear Coach Memory', 'Conversation history will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', onPress: resetCoach },
    ]);
  }

  function handleClearAll() {
    Alert.alert('Clear All Data', 'This resets tasks, journal, streak and mood logs. Cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearAll },
    ]);
  }

  return (
    <ScrollView style={s.root} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={[colors.dark, colors.darkMid, colors.darkDeep]} style={s.header}>
        <LinearGradient colors={[colors.terra, '#d4823a']} style={s.avatar}>
          <Text style={s.avatarTxt}>{initials}</Text>
        </LinearGradient>
        <Text style={s.name}>{user?.name}</Text>
        <Text style={s.email}>{user?.email}</Text>
        <View style={[s.badge, { borderColor: badge.color + '55', backgroundColor: badge.color + '22' }]}>
          <Text style={[s.badgeTxt, { color: badge.color }]}>{badge.text}</Text>
        </View>
      </LinearGradient>

      <View style={s.statsRow}>
        {[
          ['Score',  score,                                    colors.terra  ],
          ['Streak', streak.current ?? 0,                      colors.streak ],
          ['Tasks',  tasks.filter(t=>t.done).length + '/' + tasks.length, colors.sage],
          ['Best',   streak.best ?? 0,                         colors.gold   ],
        ].map(([lbl, val, clr], i) => (
          <View key={lbl} style={[s.statBox, i < 3 && s.statBorder]}>
            {typeof val === 'number'
              ? <AnimatedNumber value={val} style={[s.statVal, { color: clr }]} />
              : <Text style={[s.statVal, { color: clr }]}>{val}</Text>}
            <Text style={s.statLbl}>{lbl}</Text>
          </View>
        ))}
      </View>

      <Text style={s.section}>Account</Text>
      <View style={s.card}>
        <MenuRow icon="👤" label="Edit Profile"  onPress={() => {}} />
        <MenuRow icon="🔔" label="Notifications" onPress={() => {}} />
        <MenuRow icon="🔒" label="Privacy"       onPress={() => {}} last />
      </View>

      <Text style={s.section}>App</Text>
      <View style={s.card}>
        <MenuRow icon="🌙" label="Appearance" value="Light" />
        <MenuRow icon="🌍" label="Language"   value="English" />
        <MenuRow icon="ℹ️"  label="Version"   value="1.0.0" last />
      </View>

      <Text style={s.section}>Data</Text>
      <View style={s.card}>
        <MenuRow icon="🧠" label="Clear coach memory" onPress={handleClearCoach} />
        <MenuRow icon="🗑"  label="Clear all data"     onPress={handleClearAll} danger />
        <MenuRow icon="↩"  label="Sign Out"            onPress={handleLogout}   danger last />
      </View>

      <Text style={s.footer}>Elevate · Personal Growth · v1.0.0</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingTop: 52, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 24 },
  avatar:    { width: 78, height: 78, borderRadius: 39, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatarTxt: { fontSize: 26, fontWeight: '700', color: '#fff' },
  name:  { fontFamily: font.serif, fontSize: 26, color: '#fff', marginBottom: 4 },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 14 },
  badge:    { borderWidth: 1, borderRadius: 99, paddingHorizontal: 16, paddingVertical: 6 },
  badgeTxt: { fontSize: 12, fontFamily: font.sansMed, fontWeight: '600' },
  statsRow: { flexDirection: 'row', margin: 16, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadow.sm },
  statBox:  { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statBorder: { borderRightWidth: 1, borderRightColor: colors.border },
  statVal: { fontFamily: font.serif, fontSize: 22, lineHeight: 26 },
  statLbl: { fontSize: 9, color: colors.textMuted, marginTop: 3, textTransform: 'uppercase', letterSpacing: 0.8 },
  section: { fontSize: 10, fontFamily: font.sansMed, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.textMuted, marginHorizontal: 16, marginBottom: 8, marginTop: 16 },
  card:    { marginHorizontal: 16, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadow.xs },
  row:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLast: { borderBottomWidth: 0 },
  icon:    { fontSize: 17, width: 26, marginRight: 12, textAlign: 'center' },
  label:   { flex: 1, fontSize: 14.5, color: colors.text },
  value:   { fontSize: 13, color: colors.textMuted },
  arrow:   { fontSize: 20, color: colors.textMuted, opacity: 0.4 },
  footer:  { textAlign: 'center', fontSize: 11, color: colors.textMuted, marginTop: 24, marginBottom: 40 },
});
