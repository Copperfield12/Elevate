import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Alert, Animated, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import EmptyState from '../components/EmptyState';
import { colors, spacing, radius, shadow } from '../theme';

function TaskRow({ task, index, onToggle, onDelete }) {
  const a = useRef(new Animated.Value(0)).current;
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(a, { toValue:1, delay:index*45, tension:80, friction:10, useNativeDriver:true }).start();
  }, []);

  async function tap() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(s, { toValue:0.93, tension:300, friction:5, useNativeDriver:true }),
      Animated.spring(s, { toValue:1,    tension:300, friction:5, useNativeDriver:true }),
    ]).start();
    onToggle(task.id);
  }

  return (
    <Animated.View style={{ opacity:a, transform:[{ translateX: a.interpolate({inputRange:[0,1],outputRange:[-24,0]}) }, {scale:s}] }}>
      <TouchableOpacity style={[st.row, task.done && st.rowDone]} onPress={tap} onLongPress={() => {
        Alert.alert('Delete task', '"'+task.text+'"', [
          {text:'Cancel',style:'cancel'},
          {text:'Delete',style:'destructive',onPress:()=>onDelete(task.id)},
        ]);
      }} activeOpacity={0.78}>
        <View style={[st.check, task.done && st.checkOn]}>
          {task.done && <Text style={st.checkMark}>✓</Text>}
        </View>
        <View style={{flex:1}}>
          <Text style={[st.rowTxt, task.done && st.rowTxtDone]}>{task.text}</Text>
          <Text style={st.rowSub}>{task.done ? '✓ Completed today' : 'Pending'}</Text>
        </View>
        {!task.done && <Text style={st.arrow}>›</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function TasksScreen() {
  const { tasks, toggleTask, addTask, deleteTask } = useApp();
  const [adding,  setAdding]  = useState(false);
  const [newTxt,  setNewTxt]  = useState('');
  const addA = useRef(new Animated.Value(0)).current;

  const done  = tasks.filter(t=>t.done).length;
  const total = tasks.length;
  const pct   = total ? Math.round((done/total)*100) : 0;

  function openAdd() {
    setAdding(true);
    Animated.spring(addA, { toValue:1, tension:80, friction:10, useNativeDriver:true }).start();
  }
  function closeAdd() {
    Animated.timing(addA, { toValue:0, duration:200, useNativeDriver:true }).start(() => { setAdding(false); setNewTxt(''); });
  }
  async function submit() {
    if (!newTxt.trim()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await addTask(newTxt); closeAdd();
  }

  if (total === 0) return <EmptyState emoji="✅" title="No tasks yet" subtitle="Add your first daily habit and start building momentum." ctaLabel="Add a task" onCta={openAdd}/>;

  const pending   = tasks.filter(t=>!t.done);
  const completed = tasks.filter(t=>t.done);

  return (
    <View style={st.root}>
      <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>

        {/* Progress card */}
        <View style={st.progCard}>
          <View style={st.progTop}>
            <View>
              <Text style={st.progNum}>{done}<Text style={st.progNumSub}> / {total}</Text></Text>
              <Text style={st.progLbl}>tasks completed today</Text>
            </View>
            <Text style={[st.progPct, {color: pct>=100?colors.sage : pct>50?colors.gold:colors.terra}]}>{pct}%</Text>
          </View>
          <View style={st.track}>
            <LinearGradient
              colors={pct>=100?[colors.sage,'#9ac49f']:[colors.terra,'#e8a97a']}
              style={[st.fill, {width:Math.max(pct,2)+'%'}]}
              start={{x:0,y:0}} end={{x:1,y:0}}
            />
          </View>
          {pct>=100 && <Text style={st.allDone}>🎉 Perfect day! All tasks done.</Text>}
        </View>

        {pending.length>0 && <Text style={st.secLbl}>To do</Text>}
        {pending.map((t,i) => <TaskRow key={t.id} task={t} index={i} onToggle={toggleTask} onDelete={deleteTask}/>)}

        {completed.length>0 && (
          <>
            <Text style={st.secLbl}>Completed</Text>
            {completed.map((t,i) => <TaskRow key={t.id} task={t} index={i} onToggle={toggleTask} onDelete={deleteTask}/>)}
          </>
        )}
        <Text style={st.hint}>Long-press a task to delete it</Text>
      </ScrollView>

      {/* Bottom add panel */}
      {adding && (
        <Animated.View style={[st.addPanel, { opacity:addA, transform:[{translateY: addA.interpolate({inputRange:[0,1],outputRange:[60,0]})}] }]}>
          <TextInput style={st.addInput} value={newTxt} onChangeText={setNewTxt} placeholder="What do you want to achieve?" placeholderTextColor={colors.textMuted} autoFocus returnKeyType="done" onSubmitEditing={submit}/>
          <View style={st.addBtns}>
            <TouchableOpacity style={st.addCancel} onPress={closeAdd}><Text style={st.addCancelTxt}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={[st.addSubmit,!newTxt.trim()&&{opacity:0.45}]} onPress={submit} disabled={!newTxt.trim()}>
              <LinearGradient colors={[colors.terra,'#d4823a']} style={st.addSubmitGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
                <Text style={st.addSubmitTxt}>Add Task</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {!adding && (
        <View style={st.fabWrap}>
          <TouchableOpacity style={st.fab} onPress={openAdd} activeOpacity={0.88}>
            <LinearGradient colors={[colors.terra,'#d4823a']} style={st.fabGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Text style={st.fabTxt}>+ Add Task</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  root:   { flex:1, backgroundColor:colors.bg },
  scroll: { padding:spacing.md, paddingBottom:110 },

  progCard: { backgroundColor:colors.card, borderRadius:radius.lg, padding:20, marginBottom:22, borderWidth:1, borderColor:colors.border, ...shadow.sm },
  progTop:  { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 },
  progNum:  { fontFamily:'CormorantGaramond_500Medium', fontSize:36, color:colors.text, lineHeight:40 },
  progNumSub: { fontFamily:'CormorantGaramond_300Light', fontSize:22, color:colors.textMuted },
  progLbl:  { fontSize:12, color:colors.textMuted, marginTop:2 },
  progPct:  { fontFamily:'CormorantGaramond_300Light', fontSize:38, lineHeight:42 },
  track:    { height:7, backgroundColor:colors.terraLight, borderRadius:99, overflow:'hidden' },
  fill:     { height:'100%', borderRadius:99 },
  allDone:  { fontSize:13, color:colors.sage, fontFamily:'DM_Sans_500Medium', marginTop:10, textAlign:'center' },

  secLbl: { fontSize:10, fontFamily:'DM_Sans_500Medium', letterSpacing:1.2, textTransform:'uppercase', color:colors.textMuted, marginBottom:10, marginTop:4 },
  row:     { flexDirection:'row', alignItems:'center', gap:12, backgroundColor:colors.card, borderRadius:radius.lg, padding:16, marginBottom:10, borderWidth:1, borderColor:colors.border, ...shadow.xs },
  rowDone: { opacity:0.62 },
  check:   { width:26, height:26, borderRadius:8, borderWidth:2, borderColor:colors.border, alignItems:'center', justifyContent:'center', flexShrink:0 },
  checkOn: { backgroundColor:colors.sage, borderColor:colors.sage },
  checkMark: { color:'#fff', fontSize:13, fontWeight:'700' },
  rowTxt:  { fontSize:14, fontFamily:'DM_Sans_500Medium', color:colors.text, marginBottom:2 },
  rowTxtDone: { textDecorationLine:'line-through', color:colors.textMuted },
  rowSub:  { fontSize:11, color:colors.textMuted },
  arrow:   { fontSize:20, color:colors.textMuted, opacity:0.4 },
  hint:    { fontSize:11, color:colors.textMuted, textAlign:'center', marginTop:12 },

  addPanel: { position:'absolute', bottom:0, left:0, right:0, backgroundColor:colors.card, borderTopWidth:1, borderTopColor:colors.border, padding:16, paddingBottom:Platform.OS==='ios'?36:18, ...shadow.md },
  addInput: { borderWidth:1.5, borderColor:colors.terra, borderRadius:radius.md, paddingHorizontal:14, paddingVertical:13, fontSize:14, color:colors.text, backgroundColor:colors.bg, marginBottom:12 },
  addBtns:  { flexDirection:'row', gap:10 },
  addCancel: { flex:1, paddingVertical:13, borderRadius:radius.md, borderWidth:1.5, borderColor:colors.border, alignItems:'center' },
  addCancelTxt: { fontSize:14, color:colors.textMuted, fontFamily:'DM_Sans_500Medium' },
  addSubmit: { flex:2, borderRadius:radius.md, overflow:'hidden' },
  addSubmitGrad: { paddingVertical:14, alignItems:'center' },
  addSubmitTxt: { color:'#fff', fontFamily:'DM_Sans_500Medium', fontSize:14 },

  fabWrap: { position:'absolute', bottom:Platform.OS==='ios'?32:20, left:20, right:20 },
  fab:     { borderRadius:radius.lg, overflow:'hidden', ...shadow.md },
  fabGrad: { paddingVertical:16, alignItems:'center' },
  fabTxt:  { color:'#fff', fontFamily:'DM_Sans_500Medium', fontSize:15, letterSpacing:0.3 },
});
