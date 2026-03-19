import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, Animated,
  ScrollView, Dimensions, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useApp  } from '../context/AppContext';
import { colors, font, radius, shadow } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SW, height: SH } = Dimensions.get('window');

const QUICK_PROMPTS = [
  { text: 'How can I improve my score?', color: colors.terra,  bg: colors.terraLight },
  { text: 'Give me a morning routine',   color: colors.sage,   bg: colors.sageLight  },
  { text: 'What to focus on this week?', color: colors.gold,   bg: colors.goldLight  },
  { text: 'Help me manage my stress',    color: colors.indigo, bg: colors.indigoLight },
];

/* ─────────────────────────────────────────────
   COACH CHARACTER — SVG-style drawn with RN Views
────────────────────────────────────────────── */
function CoachCharacter({ talking, thinking, mood }) {
  // Animations
  const floatAnim  = useRef(new Animated.Value(0)).current;
  const blinkAnim  = useRef(new Animated.Value(1)).current;
  const mouthAnim  = useRef(new Animated.Value(0)).current;
  const glowAnim   = useRef(new Animated.Value(0.6)).current;
  const thinkAnim  = useRef(new Animated.Value(0)).current;

  // Float up/down
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue:  0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Blink every 3-4s
  useEffect(() => {
    function doBlink() {
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0.1, duration: 80,  useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1,   duration: 80,  useNativeDriver: true }),
      ]).start(() => setTimeout(doBlink, 2800 + Math.random() * 1800));
    }
    setTimeout(doBlink, 1200);
  }, []);

  // Mouth moves when talking
  useEffect(() => {
    if (talking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(mouthAnim, { toValue: 1, duration: 180, useNativeDriver: false }),
          Animated.timing(mouthAnim, { toValue: 0, duration: 180, useNativeDriver: false }),
        ])
      ).start();
    } else {
      mouthAnim.stopAnimation();
      Animated.timing(mouthAnim, { toValue: 0, duration: 100, useNativeDriver: false }).start();
    }
  }, [talking]);

  // Glow pulses when thinking
  useEffect(() => {
    if (thinking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1,   duration: 600, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.4, duration: 600, useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(thinkAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(thinkAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      glowAnim.stopAnimation();
      thinkAnim.stopAnimation();
      Animated.timing(glowAnim, { toValue: 0.6, duration: 400, useNativeDriver: true }).start();
      Animated.timing(thinkAnim, { toValue: 0,  duration: 300, useNativeDriver: true }).start();
    }
  }, [thinking]);

  const moodColor = mood === 'happy'   ? '#e8a97a'
                  : mood === 'focused' ? colors.indigo
                  : mood === 'calm'    ? colors.sage
                  : '#e8a97a';

  const mouthH = mouthAnim.interpolate({ inputRange:[0,1], outputRange:[6, 12] });
  const eyeH   = blinkAnim.interpolate({ inputRange:[0,1], outputRange:[1, 10] });

  return (
    <Animated.View style={[ch.wrap, { transform:[{ translateY: floatAnim }] }]}>
      {/* Glow ring behind character */}
      <Animated.View style={[ch.glow, { opacity: glowAnim, backgroundColor: moodColor + '30' }]} />
      <Animated.View style={[ch.glowInner, { opacity: glowAnim, backgroundColor: moodColor + '20' }]} />

      {/* Body — main orb */}
      <LinearGradient
        colors={['#3a3060', '#2b2050', '#1e1640']}
        style={ch.body}
        start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }}
      >
        {/* Face */}
        <View style={ch.face}>
          {/* Eyes */}
          <View style={ch.eyes}>
            <View style={ch.eyeWrap}>
              <Animated.View style={[ch.eye, { height: eyeH, backgroundColor: moodColor }]} />
              {/* Eye shine */}
              <View style={ch.eyeShine} />
            </View>
            <View style={ch.eyeWrap}>
              <Animated.View style={[ch.eye, { height: eyeH, backgroundColor: moodColor }]} />
              <View style={ch.eyeShine} />
            </View>
          </View>

          {/* Mouth */}
          <Animated.View style={[ch.mouth, { height: mouthH, backgroundColor: moodColor }]} />
        </View>

        {/* Highlight reflection */}
        <View style={ch.highlight} />

        {/* Energy particles orbiting */}
        <OrbitParticle delay={0}    color={moodColor} radius={68} />
        <OrbitParticle delay={1500} color={colors.indigo + 'aa'} radius={72} />
        <OrbitParticle delay={800}  color={colors.gold + 'aa'}   radius={64} />
      </LinearGradient>

      {/* Thinking dots */}
      {thinking && (
        <Animated.View style={[ch.thinkBubble, { opacity: thinkAnim }]}>
          {[0,1,2].map(i => (
            <Animated.View key={i} style={[
              ch.thinkDot,
              { opacity: thinkAnim, transform:[{ scale: thinkAnim }] },
            ]} />
          ))}
        </Animated.View>
      )}

      {/* Name badge */}
      <View style={[ch.badge, { borderColor: moodColor + '55', backgroundColor: moodColor + '18' }]}>
        <View style={[ch.badgeDot, { backgroundColor: moodColor }]} />
        <Text style={[ch.badgeTxt, { color: moodColor }]}>Aria · AI Coach</Text>
      </View>
    </Animated.View>
  );
}

function OrbitParticle({ delay, color, radius: r }) {
  const angle = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(angle, {
        toValue: 1, duration: 4000 + delay * 0.5,
        easing: Easing.linear, useNativeDriver: true,
      })
    ).start();
  }, []);
  const x = angle.interpolate({ inputRange:[0,1], outputRange:[0, Math.PI * 2] });
  // Simplified orbit using translation
  const tx = angle.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, r, 0, -r, 0],
  });
  const ty = angle.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [-r * 0.4, 0, r * 0.4, 0, -r * 0.4],
  });
  return (
    <Animated.View style={[
      ch.particle,
      { backgroundColor: color, transform:[{ translateX: tx }, { translateY: ty }] },
    ]} />
  );
}

const CHAR_SIZE = 140;
const ch = StyleSheet.create({
  wrap:      { alignItems:'center', width: CHAR_SIZE + 60 },
  glow:      { position:'absolute', width: CHAR_SIZE + 60, height: CHAR_SIZE + 60, borderRadius:(CHAR_SIZE+60)/2, top:-30, left:0 },
  glowInner: { position:'absolute', width: CHAR_SIZE + 100, height: CHAR_SIZE + 100, borderRadius:(CHAR_SIZE+100)/2, top:-50, left:-20 },

  body:      { width: CHAR_SIZE, height: CHAR_SIZE, borderRadius: CHAR_SIZE/2, alignItems:'center', justifyContent:'center', overflow:'hidden', borderWidth:2, borderColor:'rgba(255,255,255,0.15)' },
  highlight: { position:'absolute', top:14, left:22, width:36, height:20, borderRadius:18, backgroundColor:'rgba(255,255,255,0.12)' },

  face:  { alignItems:'center', gap:12 },
  eyes:  { flexDirection:'row', gap:16 },
  eyeWrap:{ width:22, height:12, alignItems:'center', justifyContent:'center', position:'relative' },
  eye:   { width:20, borderRadius:10, backgroundColor:'#e8a97a' },
  eyeShine: { position:'absolute', top:1, left:14, width:5, height:5, borderRadius:3, backgroundColor:'rgba(255,255,255,0.7)' },

  mouth: { width:28, borderRadius:14, backgroundColor:'#e8a97a' },

  particle: { position:'absolute', width:6, height:6, borderRadius:3 },

  thinkBubble: { position:'absolute', top:-14, right:-8, flexDirection:'row', gap:4, backgroundColor:'rgba(43,36,32,0.9)', borderRadius:12, padding:8, borderWidth:1, borderColor:'rgba(255,255,255,0.1)' },
  thinkDot:   { width:5, height:5, borderRadius:3, backgroundColor:'rgba(255,255,255,0.6)' },

  badge:     { marginTop:10, flexDirection:'row', alignItems:'center', gap:6, borderWidth:1, borderRadius:99, paddingHorizontal:10, paddingVertical:5 },
  badgeDot:  { width:6, height:6, borderRadius:3 },
  badgeTxt:  { fontSize:11, fontFamily:'DM_Sans_500Medium' },
});

/* ─────────────────────────────────────────────
   SPEECH BUBBLE — appears above character
────────────────────────────────────────────── */
function SpeechBubble({ text, visible }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: visible ? 1 : 0, tension:100, friction:10, useNativeDriver:true }).start();
  }, [visible]);
  if (!text) return null;
  return (
    <Animated.View style={[sb.wrap, { opacity:anim, transform:[{ scale:anim }, { translateY: anim.interpolate({ inputRange:[0,1], outputRange:[10,0] }) }] }]}>
      <Text style={sb.txt}>{text}</Text>
      <View style={sb.tail} />
    </Animated.View>
  );
}
const sb = StyleSheet.create({
  wrap: { backgroundColor:colors.card, borderRadius:radius.lg, borderBottomLeftRadius:4, padding:14, maxWidth: SW * 0.72, borderWidth:1, borderColor:colors.border, marginBottom:8, ...shadow.sm },
  txt:  { fontSize:14, color:colors.text, lineHeight:21, fontFamily:'DM_Sans_400Regular' },
  tail: { position:'absolute', bottom:-8, left:20, width:0, height:0, borderLeftWidth:8, borderRightWidth:8, borderTopWidth:8, borderLeftColor:'transparent', borderRightColor:'transparent', borderTopColor:colors.border },
});

/* ─────────────────────────────────────────────
   USER BUBBLE
────────────────────────────────────────────── */
function UserBubble({ text }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue:1, tension:100, friction:10, useNativeDriver:true }).start();
  }, []);
  return (
    <Animated.View style={[ub.wrap, { opacity:anim, transform:[{ scale:anim }, { translateX: anim.interpolate({ inputRange:[0,1], outputRange:[16,0] }) }] }]}>
      <LinearGradient colors={[colors.terra, '#d4823a']} style={ub.grad} start={{x:0,y:0}} end={{x:1,y:0}}>
        <Text style={ub.txt}>{text}</Text>
      </LinearGradient>
      <View style={ub.tail} />
    </Animated.View>
  );
}
const ub = StyleSheet.create({
  wrap: { alignSelf:'flex-end', maxWidth: SW * 0.72, marginBottom:8 },
  grad: { borderRadius:radius.lg, borderBottomRightRadius:4, padding:14 },
  txt:  { fontSize:14, color:'#fff', lineHeight:21, fontFamily:'DM_Sans_400Regular' },
  tail: { position:'absolute', bottom:-7, right:16, width:0, height:0, borderLeftWidth:8, borderRightWidth:8, borderTopWidth:8, borderLeftColor:'transparent', borderRightColor:'transparent', borderTopColor:'#d4823a' },
});

/* ─────────────────────────────────────────────
   MAIN SCREEN
────────────────────────────────────────────── */
export default function CoachScreen() {
  const { user }  = useAuth();
  const { tasks, streak, todayMood, growthScore, coachHistory, addCoachMessage, resetCoach } = useApp();

  const firstName = user?.name?.split(' ')[0] || 'there';
  const score     = growthScore.score ?? 0;
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem('elevate:goals').then(g => { if (g) setGoals(JSON.parse(g)); });
  }, []);

  // Build message list
  const initText = 'Hello, ' + firstName + '! I\'m Aria, your AI growth coach. Your score is ' + score + ' and you\'re on a ' + (streak.current||0) + '-day streak — let\'s keep that momentum going! How can I support you today?';

  const [messages,    setMessages]    = useState([
    { id:'g0', role:'ai', text: initText },
    ...coachHistory.map((m,i) => ({ id:'h'+i, role: m.role==='assistant'?'ai':'user', text: m.content })),
  ]);
  const [input,       setInput]       = useState('');
  const [loading,     setLoading]     = useState(false);
  const [showPrompts, setShowPrompts] = useState(coachHistory.length === 0);
  const [charTalking, setCharTalking] = useState(false);
  const [charThink,   setCharThink]   = useState(false);
  const [latestAiMsg, setLatestAiMsg] = useState(initText);
  const [showBubble,  setShowBubble]  = useState(true);

  const listRef  = useRef(null);
  const inputRef = useRef(null);
  const bubbleTimer = useRef(null);

  // Show bubble for latest AI message, hide after 8s
  useEffect(() => {
    clearTimeout(bubbleTimer.current);
    if (latestAiMsg) {
      setShowBubble(true);
      bubbleTimer.current = setTimeout(() => setShowBubble(false), 9000);
    }
    return () => clearTimeout(bubbleTimer.current);
  }, [latestAiMsg]);

  // Talking animation when new AI message arrives
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === 'ai') {
      setCharTalking(true);
      setLatestAiMsg(last.text);
      setShowBubble(true);
      // Talk for ~3 seconds then stop
      setTimeout(() => setCharTalking(false), 3200);
    }
  }, [messages.length]);

  function scrollToBottom() {
    setTimeout(() => listRef.current?.scrollToEnd({ animated:true }), 120);
  }

  async function send(overrideText) {
    const text = (overrideText || input).trim();
    if (!text || loading) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInput('');
    setShowPrompts(false);
    setShowBubble(false);

    const userMsg = { id: Date.now().toString(), role:'user', text };
    setMessages(prev => [...prev, userMsg]);
    await addCoachMessage('user', text);
    setLoading(true);
    setCharThink(true);
    scrollToBottom();

    const history = [...coachHistory, { role:'user', content:text }];
    const goalStr = goals.length ? 'User goals: ' + goals.join(', ') + '. ' : '';
    const sys = 'You are Aria, a warm and insightful personal growth coach in the Elevate app. ' +
      'User: ' + firstName + '. ' + goalStr +
      'Stats: Score ' + score + '/100, Tasks ' + tasks.filter(t=>t.done).length + '/' + tasks.length +
      ', Streak ' + (streak.current||0) + ' days, Mood: ' + (todayMood ? todayMood.label : 'not logged') + '. ' +
      'Persona: empathetic, encouraging, occasionally playful. Under 100 words, no bullet points, flowing prose. Use name occasionally.';

    try {
      const res  = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ model:'claude-sonnet-4-20250514', max_tokens:1000, system:sys, messages:history.slice(-20) }),
      });
      const data  = await res.json();
      const reply = data?.content?.[0]?.text || 'Something went wrong. Please try again.';
      await addCoachMessage('assistant', reply);
      setMessages(prev => [...prev, { id: Date.now()+'ai', role:'ai', text:reply }]);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      setMessages(prev => [...prev, { id:'err', role:'error', text:'Connection issue. Check your internet.' }]);
    }
    setLoading(false);
    setCharThink(false);
    scrollToBottom();
  }

  function renderItem({ item }) {
    if (item.role === 'user') return <UserBubble text={item.text} />;
    if (item.role === 'error') return (
      <View style={s.errBubble}><Text style={s.errTxt}>{item.text}</Text></View>
    );
    return null; // AI messages shown in speech bubble above character
  }

  const mood = score > 60 ? 'happy' : score > 30 ? 'focused' : 'calm';

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS==='ios'?'padding':'height'} keyboardVerticalOffset={88}>

      {/* Dark gradient background */}
      <LinearGradient colors={[colors.dark, colors.darkMid, '#1a1a2e']} style={s.bg}>

        {/* Stats bar */}
        <View style={s.statsBar}>
          {[
            [score+'', 'Score'],
            [(streak.current||0)+'🔥', 'Streak'],
            [tasks.filter(t=>t.done).length+'/'+tasks.length, 'Tasks'],
            [todayMood?.emoji??'—', 'Mood'],
          ].map(([val, lbl], i) => (
            <React.Fragment key={lbl}>
              {i > 0 && <View style={s.statDiv} />}
              <View style={s.statItem}>
                <Text style={s.statVal}>{val}</Text>
                <Text style={s.statLbl}>{lbl}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>
        <View style={s.scoreBar}>
          <LinearGradient colors={[colors.terra,'#e8a97a',colors.gold]} style={[s.scoreBarFill,{width:score+'%'}]} start={{x:0,y:0}} end={{x:1,y:0}} />
        </View>

        {/* Character + speech bubble area */}
        <View style={s.characterArea}>
          <SpeechBubble text={latestAiMsg} visible={showBubble && !!latestAiMsg} />
          <CoachCharacter talking={charTalking} thinking={charThink} mood={mood} />
        </View>

        {/* Tap character to re-show bubble */}
        <TouchableOpacity style={s.tapHint} onPress={() => setShowBubble(true)}>
          <Text style={s.tapHintTxt}>Tap to see last message</Text>
        </TouchableOpacity>

      </LinearGradient>

      {/* Chat history — user messages only (AI shown via bubble) */}
      <View style={s.chatWrap}>
        <FlatList
          ref={listRef}
          data={messages.filter(m => m.role === 'user' || m.role === 'error')}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={s.chatList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            messages.filter(m=>m.role==='user').length === 0
              ? <Text style={s.chatHint}>Your messages will appear here</Text>
              : null
          }
        />

        {/* Thinking indicator */}
        {loading && (
          <View style={s.thinkRow}>
            <View style={s.thinkDots}>
              {[0,1,2].map(i => <ThinkDot key={i} delay={i * 200} />)}
            </View>
            <Text style={s.thinkTxt}>Aria is thinking...</Text>
          </View>
        )}

        {/* Quick prompts */}
        {showPrompts && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.promptsBar} contentContainerStyle={s.promptsContent}>
            {QUICK_PROMPTS.map((p,i) => (
              <TouchableOpacity key={i} style={[s.chip, { backgroundColor:p.bg, borderColor:p.color+'55' }]} onPress={() => send(p.text)} activeOpacity={0.75}>
                <Text style={[s.chipTxt, { color:p.color }]}>{p.text}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Input bar */}
        <View style={s.inputBar}>
          <TouchableOpacity style={s.resetBtn} onPress={() => {
            resetCoach();
            setMessages([{ id:'g0', role:'ai', text:initText }]);
            setLatestAiMsg(initText);
            setShowBubble(true);
            setShowPrompts(true);
          }}>
            <Text style={s.resetTxt}>↺</Text>
          </TouchableOpacity>
          <TextInput
            ref={inputRef}
            style={s.input}
            value={input}
            onChangeText={setInput}
            placeholder="Talk to Aria..."
            placeholderTextColor="#bfaa9a"
            multiline
            maxLength={500}
            onFocus={() => setShowPrompts(false)}
          />
          <TouchableOpacity onPress={() => send()} disabled={loading || !input.trim()} activeOpacity={0.8}>
            <LinearGradient
              colors={input.trim()&&!loading ? [colors.terra,'#d4823a'] : [colors.border,colors.border]}
              style={s.sendBtn}
            >
              <Text style={[s.sendTxt, { color: input.trim()&&!loading ? '#fff' : colors.textMuted }]}>↑</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function ThinkDot({ delay }) {
  const anim = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(anim, { toValue:1,   duration:400, useNativeDriver:true }),
      Animated.timing(anim, { toValue:0.3, duration:400, useNativeDriver:true }),
    ])).start();
  }, []);
  return <Animated.View style={[s.thinkDot, { opacity:anim }]} />;
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor: colors.dark },
  bg:   { height: SH * 0.52 },

  statsBar: { flexDirection:'row', alignItems:'center', paddingHorizontal:20, paddingTop:12, paddingBottom:8 },
  statItem: { flex:1, alignItems:'center' },
  statVal:  { fontFamily:'CormorantGaramond_500Medium', fontSize:18, color:'#e8a97a', lineHeight:22 },
  statLbl:  { fontSize:9, color:'rgba(255,255,255,0.38)', textTransform:'uppercase', letterSpacing:0.8, marginTop:2 },
  statDiv:  { width:1, height:24, backgroundColor:'rgba(255,255,255,0.1)' },
  scoreBar: { height:3, marginHorizontal:20, backgroundColor:'rgba(255,255,255,0.08)', borderRadius:99, overflow:'hidden', marginBottom:0 },
  scoreBarFill: { height:'100%', borderRadius:99 },

  characterArea: { flex:1, alignItems:'center', justifyContent:'flex-end', paddingBottom:12, paddingHorizontal:16 },

  tapHint:    { alignItems:'center', paddingBottom:10 },
  tapHintTxt: { fontSize:10, color:'rgba(255,255,255,0.2)', letterSpacing:0.5 },

  chatWrap: { flex:1, backgroundColor:colors.bg, borderTopLeftRadius:24, borderTopRightRadius:24, overflow:'hidden' },
  chatList: { padding:16, paddingBottom:8 },
  chatHint: { textAlign:'center', fontSize:12, color:colors.textMuted, paddingTop:8, paddingBottom:4 },

  errBubble: { alignSelf:'flex-start', backgroundColor:colors.errorLight, borderWidth:1, borderColor:'#f0c8bb', borderRadius:12, padding:12, marginBottom:8, maxWidth:'85%' },
  errTxt:    { fontSize:12, color:colors.error },

  thinkRow:  { flexDirection:'row', alignItems:'center', gap:10, paddingHorizontal:16, paddingVertical:8 },
  thinkDots: { flexDirection:'row', gap:5, backgroundColor:colors.chatAi, borderRadius:14, padding:10 },
  thinkDot:  { width:6, height:6, borderRadius:3, backgroundColor:colors.terraMid },
  thinkTxt:  { fontSize:12, color:colors.textMuted },

  promptsBar:    { maxHeight:48, borderTopWidth:1, borderTopColor:colors.border },
  promptsContent:{ paddingHorizontal:14, paddingVertical:8, gap:8, alignItems:'center' },
  chip:          { borderWidth:1, borderRadius:radius.full, paddingHorizontal:14, paddingVertical:6 },
  chipTxt:       { fontSize:12, fontFamily:'DM_Sans_500Medium' },

  inputBar:  { flexDirection:'row', alignItems:'flex-end', gap:8, padding:12, paddingBottom:Platform.OS==='ios'?28:12, borderTopWidth:1, borderTopColor:colors.border, backgroundColor:colors.card },
  resetBtn:  { width:38, height:38, borderRadius:12, backgroundColor:colors.terraLight, alignItems:'center', justifyContent:'center' },
  resetTxt:  { fontSize:18, color:colors.terra },
  input:     { flex:1, borderWidth:1.5, borderColor:colors.border, borderRadius:14, paddingHorizontal:14, paddingVertical:10, fontSize:14, color:colors.text, backgroundColor:colors.bg, maxHeight:100, lineHeight:20 },
  sendBtn:   { width:40, height:40, borderRadius:12, alignItems:'center', justifyContent:'center' },
  sendTxt:   { fontSize:18, fontWeight:'700' },
});
