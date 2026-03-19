import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { colors, radius, spacing, font, shadow } from '../theme';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [tab,      setTab]      = useState('login');
  const [lEmail,   setLEmail]   = useState('');
  const [lPass,    setLPass]    = useState('');
  const [lLoading, setLLoading] = useState(false);
  const [lError,   setLError]   = useState('');
  const [rName,    setRName]    = useState('');
  const [rEmail,   setREmail]   = useState('');
  const [rPass,    setRPass]    = useState('');
  const [rConfirm, setRConfirm] = useState('');
  const [rLoading, setRLoading] = useState(false);
  const [rError,   setRError]   = useState('');
  const [showLP,   setShowLP]   = useState(false);
  const [showRP,   setShowRP]   = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue:1, duration:600, useNativeDriver:true }).start();
  }, []);

  function switchTab(t) {
    setTab(t); setLError(''); setRError('');
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue:0, duration:120, useNativeDriver:true }),
      Animated.timing(fadeAnim, { toValue:1, duration:200, useNativeDriver:true }),
    ]).start();
  }

  async function handleLogin() {
    setLError('');
    if (!lEmail.includes('@'))   return setLError('Please enter a valid email.');
    if (lPass.length < 6)        return setLError('Password must be at least 6 characters.');
    setLLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const res = await login(lEmail.trim(), lPass);
    setLLoading(false);
    if (!res.ok) setLError(res.error);
  }

  async function handleRegister() {
    setRError('');
    if (!rName.trim())            return setRError('Please enter your name.');
    if (!rEmail.includes('@'))    return setRError('Please enter a valid email.');
    if (rPass.length < 6)         return setRError('Password must be at least 6 characters.');
    if (rPass !== rConfirm)       return setRError('Passwords do not match.');
    setRLoading(true);
    await new Promise(r => setTimeout(r, 500));
    await register(rName, rEmail.trim(), rPass);
    setRLoading(false);
  }

  function fillDemo() { setLEmail('demo@elevate.app'); setLPass('demo123'); setLError(''); }

  const isLogin = tab === 'login';

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <LinearGradient colors={[colors.dark, colors.darkMid, colors.darkDeep]} style={s.hero}>
          <View style={s.blobTL}/><View style={s.blobBR}/>
          <Text style={s.logo}>Elevate</Text>
          <Text style={s.logoSub}>PERSONAL GROWTH</Text>
          <Text style={s.tagline}>Grow into your{'\n'}<Text style={s.taglineAccent}>best self,</Text> every day.</Text>
          <View style={s.pills}>
            {[['74','Score'],['12','Streak'],['6/14','Tasks']].map(([v,l]) => (
              <View key={l} style={s.pill}>
                <Text style={s.pillVal}>{v}</Text>
                <Text style={s.pillLbl}>{l}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Form */}
        <Animated.View style={[s.card, { opacity: fadeAnim }]}>
          {/* Tabs */}
          <View style={s.tabs}>
            <TouchableOpacity style={[s.tab, isLogin && s.tabOn]} onPress={() => switchTab('login')}>
              <Text style={[s.tabTxt, isLogin && s.tabTxtOn]}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.tab, !isLogin && s.tabOn]} onPress={() => switchTab('register')}>
              <Text style={[s.tabTxt, !isLogin && s.tabTxtOn]}>Register</Text>
            </TouchableOpacity>
          </View>

          {isLogin ? (
            <View>
              <Text style={s.formTitle}>Welcome back</Text>
              <Text style={s.formSub}>Sign in to continue your growth journey.</Text>

              {/* Demo banner */}
              <TouchableOpacity style={s.demo} onPress={fillDemo} activeOpacity={0.8}>
                <View>
                  <Text style={s.demoTitle}>✦  Try the demo account</Text>
                  <Text style={s.demoCreds}>demo@elevate.app  ·  demo123</Text>
                </View>
                <View style={s.demoBtn}><Text style={s.demoBtnTxt}>Fill</Text></View>
              </TouchableOpacity>

              <Text style={s.lbl}>Email</Text>
              <TextInput style={s.input} value={lEmail} onChangeText={v=>{setLEmail(v);setLError('');}} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} returnKeyType="next"/>
              <Text style={s.lbl}>Password</Text>
              <View style={s.pwWrap}>
                <TextInput style={[s.input,{paddingRight:44}]} value={lPass} onChangeText={v=>{setLPass(v);setLError('');}} placeholder="Your password" secureTextEntry={!showLP} returnKeyType="done" onSubmitEditing={handleLogin}/>
                <TouchableOpacity style={s.eye} onPress={()=>setShowLP(p=>!p)}>
                  <Text style={s.eyeTxt}>{showLP?'🙈':'👁'}</Text>
                </TouchableOpacity>
              </View>
              {!!lError && <Text style={s.err}>{lError}</Text>}

              <TouchableOpacity style={s.cta} onPress={handleLogin} disabled={lLoading} activeOpacity={0.85}>
                <LinearGradient colors={[colors.terra,'#d4823a']} style={s.ctaGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
                  {lLoading ? <ActivityIndicator color="#fff"/> : <Text style={s.ctaTxt}>Sign In →</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={s.formTitle}>Start your journey</Text>
              <Text style={s.formSub}>Create your free account and meet your AI coach.</Text>

              {[
                ['Full Name', rName, setRName, 'Your name', false, 'words', 'next', false],
                ['Email',     rEmail, setREmail, 'you@example.com', false, 'none', 'next', false],
              ].map(([label, val, set, ph, sec, cap, ret]) => (
                <View key={label}>
                  <Text style={s.lbl}>{label}</Text>
                  <TextInput style={s.input} value={val} onChangeText={v=>{set(v);setRError('');}} placeholder={ph} secureTextEntry={sec} autoCapitalize={cap} returnKeyType={ret} autoCorrect={false}/>
                </View>
              ))}
              <Text style={s.lbl}>Password</Text>
              <View style={s.pwWrap}>
                <TextInput style={[s.input,{paddingRight:44}]} value={rPass} onChangeText={v=>{setRPass(v);setRError('');}} placeholder="Min 6 characters" secureTextEntry={!showRP} returnKeyType="next"/>
                <TouchableOpacity style={s.eye} onPress={()=>setShowRP(p=>!p)}><Text style={s.eyeTxt}>{showRP?'🙈':'👁'}</Text></TouchableOpacity>
              </View>
              <Text style={s.lbl}>Confirm Password</Text>
              <TextInput style={s.input} value={rConfirm} onChangeText={v=>{setRConfirm(v);setRError('');}} placeholder="Repeat your password" secureTextEntry returnKeyType="done" onSubmitEditing={handleRegister}/>
              {!!rError && <Text style={s.err}>{rError}</Text>}

              <TouchableOpacity style={s.cta} onPress={handleRegister} disabled={rLoading} activeOpacity={0.85}>
                <LinearGradient colors={[colors.terra,'#d4823a']} style={s.ctaGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
                  {rLoading ? <ActivityIndicator color="#fff"/> : <Text style={s.ctaTxt}>Create Account →</Text>}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
          <Text style={s.terms}>By continuing you agree to our Terms and Privacy Policy.</Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root:  { flex:1, backgroundColor: colors.dark },
  scroll:{ flexGrow:1 },

  hero:     { paddingHorizontal:28, paddingTop:64, paddingBottom:44, overflow:'hidden', position:'relative' },
  blobTL:   { position:'absolute', top:-70, left:-70, width:240, height:240, borderRadius:120, backgroundColor:'rgba(201,105,74,0.22)' },
  blobBR:   { position:'absolute', bottom:-50, right:-50, width:200, height:200, borderRadius:100, backgroundColor:'rgba(107,114,168,0.2)' },
  logo:     { fontFamily:'CormorantGaramond_600SemiBold', fontSize:42, color:'#e8a97a', letterSpacing:1 },
  logoSub:  { fontSize:10, letterSpacing:3, color:'rgba(255,255,255,0.3)', marginTop:2, marginBottom:22 },
  tagline:  { fontFamily:'CormorantGaramond_300Light', fontSize:34, color:'rgba(255,255,255,0.9)', lineHeight:44, marginBottom:28 },
  taglineAccent: { fontFamily:'CormorantGaramond_300Light_Italic', color:'#e8a97a' },
  pills:    { flexDirection:'row', gap:10 },
  pill:     { backgroundColor:'rgba(255,255,255,0.08)', borderWidth:1, borderColor:'rgba(255,255,255,0.12)', borderRadius:12, paddingHorizontal:16, paddingVertical:10 },
  pillVal:  { fontFamily:'CormorantGaramond_300Light', fontSize:22, color:'#e8a97a', lineHeight:26 },
  pillLbl:  { fontSize:9, color:'rgba(255,255,255,0.38)', letterSpacing:1, textTransform:'uppercase', marginTop:2 },

  card:  { backgroundColor:colors.card, margin:16, marginTop:-20, borderRadius:radius.xxl, padding:24, marginBottom:32, ...shadow.md },
  tabs:  { flexDirection:'row', backgroundColor:colors.border, borderRadius:radius.md, padding:3, marginBottom:24 },
  tab:   { flex:1, paddingVertical:10, alignItems:'center', borderRadius:radius.sm },
  tabOn: { backgroundColor:colors.card, ...shadow.xs },
  tabTxt:   { fontSize:13, fontFamily:'DM_Sans_500Medium', color:colors.textMuted },
  tabTxtOn: { color:colors.text },

  formTitle: { fontFamily:'CormorantGaramond_500Medium', fontSize:28, color:colors.text, marginBottom:4 },
  formSub:   { fontSize:13, color:colors.textMuted, marginBottom:20, lineHeight:20 },

  demo:      { flexDirection:'row', alignItems:'center', justifyContent:'space-between', backgroundColor:'rgba(201,105,74,0.07)', borderWidth:1.5, borderColor:colors.terraMid, borderStyle:'dashed', borderRadius:radius.md, padding:14, marginBottom:20 },
  demoTitle: { fontSize:12, fontFamily:'DM_Sans_500Medium', color:'#6a5248', marginBottom:3 },
  demoCreds: { fontSize:11, color:colors.textMuted },
  demoBtn:   { backgroundColor:colors.terra, borderRadius:radius.sm, paddingHorizontal:14, paddingVertical:8 },
  demoBtnTxt:{ fontSize:12, fontFamily:'DM_Sans_500Medium', color:'#fff' },

  lbl:   { fontSize:11, fontFamily:'DM_Sans_500Medium', color:colors.textMuted, letterSpacing:0.8, textTransform:'uppercase', marginBottom:7, marginTop:14 },
  input: { borderWidth:1.5, borderColor:colors.border, borderRadius:radius.md, paddingHorizontal:14, paddingVertical:13, fontSize:14, color:colors.text, backgroundColor:colors.bg },
  pwWrap:{ position:'relative' },
  eye:   { position:'absolute', right:12, top:0, bottom:0, justifyContent:'center', paddingHorizontal:4 },
  eyeTxt:{ fontSize:16 },
  err:   { fontSize:12, color:colors.error, marginTop:8 },

  cta:    { marginTop:22, borderRadius:radius.lg, overflow:'hidden' },
  ctaGrad:{ paddingVertical:15, alignItems:'center' },
  ctaTxt: { fontSize:15, fontFamily:'DM_Sans_500Medium', color:'#fff', letterSpacing:0.3 },
  terms:  { fontSize:11, color:colors.textMuted, textAlign:'center', marginTop:20, lineHeight:17 },
});
