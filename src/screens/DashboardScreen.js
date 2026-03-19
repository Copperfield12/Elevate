import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, Animated, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useApp  } from '../context/AppContext';
import MoodPicker  from '../components/MoodPicker';
import AnimatedNumber from '../components/AnimatedNumber';
import MoodChart from '../components/MoodChart';
import StreakCelebration, { getMilestone } from '../components/StreakCelebration';
import BreathingScreen from './BreathingScreen';
import { loadMoodLog } from '../storage';
import { colors, font, radius, shadow } from '../theme';

/* ── small helpers ─────────────────────────────────────────────── */
function Tag({ label, bg, color }) {
  return (
    <View style={[st.tag, { backgroundColor: bg }]}>
      <Text style={[st.tagTxt, { color }]}>{label}</Text>
    </View>
  );
}

function DashCard({ style, blobColor, delay = 0, children }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue:1, delay, tension:70, friction:10, useNativeDriver:true }).start();
  }, []);
  return (
    <Animated.View style={[
      st.card, style,
      { opacity: anim, transform:[{ translateY: anim.interpolate({ inputRange:[0,1], outputRange:[24,0] }) }] },
    ]}>
      <View style={[st.blob, { backgroundColor: blobColor }]} />
      {children}
    </Animated.View>
  );
}

/* ── main screen ───────────────────────────────────────────────── */
export default function DashboardScreen() {
  const { user }   = useAuth();
  const { tasks, streak, todayMood, growthScore, logMood, checkin, refreshScore } = useApp();

  const [moodModal,     setMoodModal]     = useState(false);
  const [pendingMood,   setPendingMood]   = useState(null);
  const [showBanner,    setShowBanner]    = useState(false);
  const [bannerMsg,     setBannerMsg]     = useState('');
  const [refreshing,    setRefreshing]    = useState(false);
  const [celebration,   setCelebration]   = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [moodLog,       setMoodLog]       = useState({});

  const bannerY  = useRef(new Animated.Value(-60)).current;
  const greetAnim= useRef(new Animated.Value(0)).current;

  const firstName = user?.name?.split(' ')[0] || 'there';
  const score     = growthScore.score ?? 0;
  const done      = tasks.filter(t => t.done).length;
  const total     = tasks.length || 1;
  const pct       = Math.round((done / total) * 100);
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const scoreTag = score > 60 ? ['↑ On track',   '#e6f5ec', '#3a8a58']
                 : score > 30 ? ['~ Keep going',  colors.goldLight, colors.gold]
                 :              ['↓ Needs work',  '#fce8e8', '#c03030'];

  useEffect(() => {
    Animated.spring(greetAnim, { toValue:1, tension:60, friction:10, useNativeDriver:true }).start();
    loadMoodLog().then(setMoodLog);
  }, []);

  function flash(msg) {
    setBannerMsg(msg);
    setShowBanner(true);
    Animated.sequence([
      Animated.spring(bannerY, { toValue:0, tension:80, friction:10, useNativeDriver:true }),
      Animated.delay(2800),
      Animated.timing(bannerY, { toValue:-60, duration:280, useNativeDriver:true }),
    ]).start(() => setShowBanner(false));
  }

  async function handleCheckin() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const s = await checkin();
    if (getMilestone(s.current)) {
      setTimeout(() => setCelebration(true), 400);
    } else {
      flash('🔥 ' + s.current + '-day streak! Keep it up.');
    }
  }

  async function confirmMood() {
    if (!pendingMood) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await logMood(pendingMood.emoji, pendingMood.label, pendingMood.value);
    const newLog = await loadMoodLog();
    setMoodLog(newLog);
    setMoodModal(false);
    setPendingMood(null);
    flash(pendingMood.emoji + ' Mood logged — score updated!');
  }

  async function onRefresh() {
    setRefreshing(true);
    await refreshScore();
    const newLog = await loadMoodLog();
    setMoodLog(newLog);
    setRefreshing(false);
  }

  /* ── breathing overlay ── */
  if (showBreathing) {
    return <BreathingScreen onClose={() => setShowBreathing(false)} />;
  }

  return (
    <View style={{ flex:1, backgroundColor:colors.bg }}>

      {/* Banner */}
      {showBanner && (
        <Animated.View style={[st.banner, { transform:[{ translateY: bannerY }] }]}>
          <Text style={st.bannerTxt}>{bannerMsg}</Text>
        </Animated.View>
      )}

      <ScrollView
        style={st.root}
        contentContainerStyle={st.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.terra} />}
      >
        {/* Greeting */}
        <Animated.View style={{ opacity:greetAnim, transform:[{ translateY: greetAnim.interpolate({ inputRange:[0,1], outputRange:[16,0] }) }] }}>
          <Text style={st.greeting}>{greeting}, {firstName} 👋</Text>
          <Text style={st.sub}>Here is your growth overview for today.</Text>
        </Animated.View>

        {/* Quick actions row */}
        <View style={st.quickRow}>
          <TouchableOpacity style={st.quickBtn} onPress={() => setShowBreathing(true)} activeOpacity={0.8}>
            <Text style={st.quickEmoji}>🫁</Text>
            <Text style={st.quickLbl}>Breathe</Text>
          </TouchableOpacity>
          {!todayMood && (
            <TouchableOpacity style={[st.quickBtn, st.quickBtnPrimary]} onPress={() => setMoodModal(true)} activeOpacity={0.8}>
              <Text style={st.quickEmoji}>💭</Text>
              <Text style={[st.quickLbl, { color: colors.terra }]}>Log Mood</Text>
            </TouchableOpacity>
          )}
          {!streak.checkedInToday && (
            <TouchableOpacity style={[st.quickBtn, st.quickBtnStreak]} onPress={handleCheckin} activeOpacity={0.8}>
              <Text style={st.quickEmoji}>🔥</Text>
              <Text style={[st.quickLbl, { color: colors.streak }]}>Check In</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Stat cards grid */}
        <View style={st.grid}>

          {/* Growth Score */}
          <DashCard style={st.cardGrowth} blobColor="rgba(201,105,74,0.14)" delay={0}>
            <View style={st.cardTop}>
              <Text style={st.cardLbl}>Growth Score</Text>
              <View style={[st.iconBox, { backgroundColor:colors.terraLight }]}>
                <Text style={{ color:colors.terra, fontSize:13, fontWeight:'700' }}>↗</Text>
              </View>
            </View>
            <AnimatedNumber value={score} style={[st.bigNum, { color:colors.terra }]} />
            <Tag label={scoreTag[0]} bg={scoreTag[1]} color={scoreTag[2]} />
            <View style={st.barRow}>
              <View style={st.barTrack}>
                <LinearGradient colors={[colors.terra,'#e8a97a',colors.gold]}
                  style={[st.barFill, { width:score+'%' }]} start={{x:0,y:0}} end={{x:1,y:0}} />
              </View>
              <Text style={st.barLbl}>{score}/100</Text>
            </View>
            <View style={st.breakdown}>
              {[['Tasks',  growthScore.breakdown?.tasks??0,   colors.sage],
                ['Streak', growthScore.breakdown?.streak??0,  colors.streak],
                ['Mood',   growthScore.breakdown?.mood??0,    colors.indigo],
                ['Journal',growthScore.breakdown?.journal??0, colors.gold],
              ].map(([lbl,val,clr]) => (
                <View key={lbl} style={st.bdItem}>
                  <Text style={[st.bdVal, { color:clr }]}>{val}</Text>
                  <Text style={st.bdLbl}>{lbl}</Text>
                </View>
              ))}
            </View>
          </DashCard>

          {/* Day Streak */}
          <DashCard style={st.cardStreak} blobColor="rgba(224,122,58,0.18)" delay={80}>
            <View style={st.cardTop}>
              <Text style={st.cardLbl}>Day Streak</Text>
              <View style={[st.iconBox, { backgroundColor:colors.streakLight }]}>
                <Text style={{ fontSize:15 }}>🔥</Text>
              </View>
            </View>
            <AnimatedNumber value={streak.current??0} style={[st.bigNum, { color:colors.streak }]} />
            <Tag label="days in a row" bg={colors.streakLight} color={colors.streak} />
            <View style={st.pipRow}>
              {Array.from({ length:10 }, (_,i) => (
                <View key={i} style={[st.pip, i < Math.min(streak.current??0,10) ? st.pipOn : st.pipOff]} />
              ))}
            </View>
            <Text style={st.bestTxt}>Best: <Text style={{ color:colors.streak, fontFamily:font.sansMed }}>{streak.best??0} days</Text></Text>
            {streak.checkedInToday
              ? <Text style={st.checkedTxt}>✓ Checked in today</Text>
              : <TouchableOpacity style={st.checkinBtn} onPress={handleCheckin} activeOpacity={0.85}>
                  <Text style={st.checkinTxt}>Check in today ✓</Text>
                </TouchableOpacity>
            }
          </DashCard>

          {/* Tasks */}
          <DashCard style={st.cardTasks} blobColor="rgba(107,143,113,0.16)" delay={160}>
            <View style={st.cardTop}>
              <Text style={st.cardLbl}>Tasks Done</Text>
              <View style={[st.iconBox, { backgroundColor:colors.sageLight }]}>
                <Text style={{ color:colors.sage, fontSize:14, fontWeight:'700' }}>✓</Text>
              </View>
            </View>
            <Text style={[st.bigNum, { color:colors.sage }]}>{done}</Text>
            <Tag label={'of '+total+' tasks'} bg={colors.sageLight} color={colors.sage} />
            <View style={st.segRow}>
              {Array.from({ length:total }, (_,i) => (
                <View key={i} style={[st.seg, i < done ? st.segOn : st.segOff]} />
              ))}
            </View>
            <View style={st.progTrack}>
              <LinearGradient colors={[colors.sage,'#9ac49f']}
                style={[st.progFill, { width:pct+'%' }]} start={{x:0,y:0}} end={{x:1,y:0}} />
            </View>
            <Text style={[st.taskFoot, { color:colors.sage }]}>{pct}% complete</Text>
          </DashCard>

          {/* Mood */}
          <DashCard style={st.cardMood} blobColor="rgba(107,114,168,0.18)" delay={240}>
            <View style={st.cardTop}>
              <Text style={st.cardLbl}>Mood Today</Text>
              <View style={[st.iconBox, { backgroundColor:colors.indigoLight }]}>
                <Text style={{ fontSize:16 }}>{todayMood?.emoji??'💭'}</Text>
              </View>
            </View>
            {todayMood ? (
              <>
                <Text style={[st.bigNum, { color:colors.indigo }]}>{todayMood.emoji}</Text>
                <Tag label={todayMood.label} bg={colors.indigoLight} color={colors.indigo} />
                <View style={st.stressBars}>
                  {[12,15,18,21,24,24,24,24,24,24].map((h,i) => (
                    <View key={i} style={[st.sb, { height:h }, i < todayMood.value*2 ? st.sbOn : st.sbOff]} />
                  ))}
                </View>
                <View style={st.stressLbls}>
                  <Text style={st.stressLbl}>Low</Text>
                  <Text style={st.stressLbl}>High</Text>
                </View>
                <TouchableOpacity onPress={() => setMoodModal(true)}>
                  <Text style={st.updateMood}>Update ›</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={[st.bigNum, { color:colors.textMuted, fontSize:34 }]}>—</Text>
                <Tag label="Not logged" bg={colors.indigoLight} color={colors.indigo} />
                <TouchableOpacity style={st.logMoodBtn} onPress={() => setMoodModal(true)} activeOpacity={0.8}>
                  <Text style={st.logMoodTxt}>Log mood now</Text>
                </TouchableOpacity>
              </>
            )}
          </DashCard>

        </View>

        {/* 7-day mood chart */}
        <View style={{ marginTop: 16 }}>
          <MoodChart moodLog={moodLog} />
        </View>

      </ScrollView>

      {/* Mood modal */}
      <Modal visible={moodModal} transparent animationType="slide">
        <View style={st.modalOverlay}>
          <View style={st.modalCard}>
            <View style={st.modalHandle} />
            <Text style={st.modalTitle}>How are you feeling?</Text>
            <Text style={st.modalSub}>Logging your mood updates your growth score and daily check-in.</Text>
            <MoodPicker selected={pendingMood||todayMood} onSelect={setPendingMood} />
            <View style={st.modalBtns}>
              <TouchableOpacity style={st.modalCancel} onPress={() => { setMoodModal(false); setPendingMood(null); }}>
                <Text style={st.modalCancelTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[st.modalConfirm, !pendingMood && { opacity:0.45 }]}
                onPress={confirmMood} disabled={!pendingMood}
              >
                <LinearGradient colors={[colors.terra,'#d4823a']} style={st.modalConfirmGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
                  <Text style={st.modalConfirmTxt}>Save mood</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Streak celebration */}
      <StreakCelebration
        visible={celebration}
        streakCount={streak.current??0}
        onClose={() => setCelebration(false)}
      />
    </View>
  );
}

const st = StyleSheet.create({
  root:   { flex:1, backgroundColor:colors.bg },
  scroll: { padding:16, paddingBottom:40 },

  banner:    { position:'absolute', top:0, left:0, right:0, zIndex:99, backgroundColor:colors.dark, margin:12, borderRadius:radius.lg, padding:14, alignItems:'center', ...shadow.md },
  bannerTxt: { fontSize:13.5, color:'#e8ddd5', fontFamily:font.sansMed },

  greeting: { fontFamily:font.serif, fontSize:28, color:colors.text, marginBottom:4, marginTop:8 },
  sub:      { fontSize:13, color:colors.textMuted, marginBottom:16 },

  quickRow: { flexDirection:'row', gap:10, marginBottom:18 },
  quickBtn: { flex:1, alignItems:'center', backgroundColor:colors.card, borderRadius:radius.lg, paddingVertical:12, borderWidth:1, borderColor:colors.border, gap:4, ...shadow.xs },
  quickBtnPrimary: { borderColor:colors.terraMid, backgroundColor:colors.terraLight },
  quickBtnStreak:  { borderColor:colors.streakLight, backgroundColor:'#fff8f2' },
  quickEmoji: { fontSize:20 },
  quickLbl:   { fontSize:11, fontFamily:font.sansMed, color:colors.textMuted },

  grid: { flexDirection:'row', flexWrap:'wrap', gap:14 },
  card: { width:'47.5%', borderRadius:radius.lg, padding:16, position:'relative', overflow:'hidden', borderWidth:1, ...shadow.sm },
  blob: { position:'absolute', top:-30, right:-30, width:100, height:100, borderRadius:50 },

  cardGrowth: { backgroundColor:'#fff', borderColor:'#f0e0d6' },
  cardStreak: { backgroundColor:'#fff', borderColor:'#f0e0ce' },
  cardTasks:  { backgroundColor:'#fff', borderColor:'#d4e8d6' },
  cardMood:   { backgroundColor:'#fff', borderColor:'#d4d6ec' },

  cardTop: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:8 },
  cardLbl: { fontSize:9, fontFamily:font.sansMed, letterSpacing:1.2, textTransform:'uppercase', color:colors.textMuted },
  iconBox: { width:28, height:28, borderRadius:7, alignItems:'center', justifyContent:'center' },

  bigNum: { fontFamily:font.serifLight, fontSize:44, lineHeight:50, marginBottom:6 },

  tag:    { alignSelf:'flex-start', borderRadius:radius.full, paddingHorizontal:8, paddingVertical:3, marginBottom:10 },
  tagTxt: { fontSize:10, fontFamily:font.sansMed },

  barRow:   { flexDirection:'row', alignItems:'center', gap:8, marginBottom:8 },
  barTrack: { flex:1, height:5, backgroundColor:colors.terraLight, borderRadius:99, overflow:'hidden' },
  barFill:  { height:'100%', borderRadius:99 },
  barLbl:   { fontSize:10, color:colors.textMuted },

  breakdown: { flexDirection:'row', justifyContent:'space-between', borderTopWidth:1, borderTopColor:colors.border, paddingTop:8, marginTop:2 },
  bdItem: { alignItems:'center' },
  bdVal:  { fontSize:13, fontFamily:font.sansMed, lineHeight:16 },
  bdLbl:  { fontSize:9, color:colors.textMuted, marginTop:1 },

  pipRow: { flexDirection:'row', flexWrap:'wrap', gap:4, marginBottom:8 },
  pip:    { width:15, height:15, borderRadius:4 },
  pipOn:  { backgroundColor:colors.streak },
  pipOff: { backgroundColor:'#f5ede4' },
  bestTxt:    { fontSize:10, color:colors.textMuted, marginBottom:8 },
  checkinBtn: { backgroundColor:colors.streak, borderRadius:radius.sm, paddingVertical:8, alignItems:'center' },
  checkinTxt: { color:'#fff', fontSize:11, fontFamily:font.sansMed },
  checkedTxt: { fontSize:11, color:colors.sage, fontFamily:font.sansMed },

  segRow:    { flexDirection:'row', flexWrap:'wrap', gap:3, marginBottom:8 },
  seg:       { flex:1, minWidth:8, height:7, borderRadius:2 },
  segOn:     { backgroundColor:colors.sage },
  segOff:    { backgroundColor:colors.sageLight },
  progTrack: { height:4, backgroundColor:colors.sageLight, borderRadius:99, overflow:'hidden', marginBottom:4 },
  progFill:  { height:'100%', borderRadius:99 },
  taskFoot:  { fontSize:10, fontFamily:font.sansMed },

  stressBars: { flexDirection:'row', alignItems:'flex-end', gap:4, marginBottom:4 },
  sb:         { width:7, borderRadius:2 },
  sbOn:       { backgroundColor:colors.indigo },
  sbOff:      { backgroundColor:colors.indigoLight },
  stressLbls: { flexDirection:'row', justifyContent:'space-between', marginBottom:6 },
  stressLbl:  { fontSize:9, color:colors.textMuted },
  updateMood: { fontSize:11, color:colors.indigo, fontFamily:font.sansMed },
  logMoodBtn: { backgroundColor:colors.indigoLight, borderRadius:radius.sm, paddingVertical:8, alignItems:'center', marginTop:8 },
  logMoodTxt: { fontSize:11, color:colors.indigo, fontFamily:font.sansMed },

  modalOverlay: { flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end' },
  modalCard:    { backgroundColor:colors.card, borderTopLeftRadius:28, borderTopRightRadius:28, padding:24, paddingBottom:44 },
  modalHandle:  { width:36, height:4, backgroundColor:colors.border, borderRadius:2, alignSelf:'center', marginBottom:20 },
  modalTitle:   { fontFamily:font.serif, fontSize:26, color:colors.text, marginBottom:6 },
  modalSub:     { fontSize:13, color:colors.textMuted, marginBottom:20, lineHeight:19 },
  modalBtns:    { flexDirection:'row', gap:12, marginTop:20 },
  modalCancel:  { flex:1, paddingVertical:13, borderRadius:radius.md, borderWidth:1.5, borderColor:colors.border, alignItems:'center' },
  modalCancelTxt: { fontSize:14, color:colors.textMuted, fontFamily:font.sansMed },
  modalConfirm:   { flex:1, borderRadius:radius.md, overflow:'hidden' },
  modalConfirmGrad: { paddingVertical:14, alignItems:'center' },
  modalConfirmTxt:  { fontSize:14, color:'#fff', fontFamily:font.sansMed },
});
