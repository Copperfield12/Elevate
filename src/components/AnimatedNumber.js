import React, { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

export default function AnimatedNumber({ value, style, duration=900 }) {
  const [display, setDisplay] = useState(value);
  const anim = useRef(new Animated.Value(value)).current;
  const prev = useRef(value);

  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    anim.setValue(from);
    Animated.timing(anim, { toValue: value, duration, useNativeDriver: false }).start(() => anim.removeListener(id));
    return () => anim.removeListener(id);
  }, [value]);

  return <Animated.Text style={style}>{display}</Animated.Text>;
}
