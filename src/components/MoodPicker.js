import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

export const MOODS = [
  { emoji:'😔', label:'Rough',   value:1 },
  { emoji:'😕', label:'Low',     value:2 },
  { emoji:'😐', label:'Neutral', value:3 },
  { emoji:'🙂', label:'Good',    value:4 },
  { emoji:'😄', label:'Great',   value:5 },
];

export default function MoodPicker({ selected, onSelect, compact=false }) {
  return (
    <View style={[st.row, compact && st.rowCompact]}>
      {MOODS.map(m => {
        const active = selected?.value === m.value;
        return (
          <TouchableOpacity key={m.value} style={[st.pill, active && st.pillOn, compact && st.pillSm]} onPress={() => onSelect(m)} activeOpacity={0.75}>
            <Text style={[st.emoji, compact && st.emojiSm]}>{m.emoji}</Text>
            {!compact && <Text style={[st.lbl, active && st.lblOn]}>{m.label}</Text>}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  row:      { flexDirection:'row', gap:8 },
  rowCompact:{ gap:5 },
  pill:     { flex:1, alignItems:'center', paddingVertical:11, borderRadius:radius.md, backgroundColor:colors.bg, borderWidth:1.5, borderColor:colors.border },
  pillOn:   { backgroundColor:colors.terraLight, borderColor:colors.terra },
  pillSm:   { paddingVertical:7 },
  emoji:    { fontSize:22, marginBottom:4 },
  emojiSm:  { fontSize:20, marginBottom:0 },
  lbl:      { fontSize:10, fontFamily:'DM_Sans_500Medium', color:colors.textMuted },
  lblOn:    { color:colors.terra },
});
