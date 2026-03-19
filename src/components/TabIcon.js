import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

const TABS = {
  Home:    '⌂',
  Tasks:   '✓',
  Coach:   '✦',
  Journal: '✎',
  Profile: '◉',
};

export default function TabIcon({ name, focused }) {
  const scale = useRef(new Animated.Value(1)).current;
  const bg    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: focused ? 1.12 : 1, tension:200, friction:8, useNativeDriver:true }),
      Animated.timing(bg,    { toValue: focused ? 1 : 0, duration:180, useNativeDriver:false }),
    ]).start();
  }, [focused]);

  return (
    <View style={st.wrap}>
      <Animated.View style={[
        st.box,
        { transform:[{scale}],
          backgroundColor: bg.interpolate({ inputRange:[0,1], outputRange:['transparent', colors.terraLight] }) },
      ]}>
        <Text style={[st.icon, { color: focused ? colors.terra : colors.textLight }]}>{TABS[name] || '●'}</Text>
      </Animated.View>
      {focused && <View style={st.dot}/>}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { alignItems:'center', gap:3 },
  box:  { width:38, height:30, borderRadius:10, alignItems:'center', justifyContent:'center' },
  icon: { fontSize:17 },
  dot:  { width:4, height:4, borderRadius:2, backgroundColor:colors.terra },
});
