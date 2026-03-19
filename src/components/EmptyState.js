import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

export default function EmptyState({ emoji, title, subtitle, ctaLabel, onCta }) {
  return (
    <View style={st.wrap}>
      <Text style={st.emoji}>{emoji}</Text>
      <Text style={st.title}>{title}</Text>
      <Text style={st.sub}>{subtitle}</Text>
      {ctaLabel && onCta && (
        <TouchableOpacity style={st.btn} onPress={onCta} activeOpacity={0.8}>
          <Text style={st.btnTxt}>{ctaLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  wrap:  { flex:1, alignItems:'center', justifyContent:'center', padding:44 },
  emoji: { fontSize:56, marginBottom:20 },
  title: { fontFamily:'CormorantGaramond_500Medium', fontSize:24, color:colors.text, textAlign:'center', marginBottom:10 },
  sub:   { fontSize:14, color:colors.textMuted, textAlign:'center', lineHeight:22, marginBottom:28 },
  btn:   { backgroundColor:colors.terra, borderRadius:radius.lg, paddingHorizontal:26, paddingVertical:13 },
  btnTxt:{ color:'#fff', fontFamily:'DM_Sans_500Medium', fontSize:14 },
});
