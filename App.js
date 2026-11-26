import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';

const ROWS = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

const OPS = ['+', '-', '×', '÷'];

function calc(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default: return b;
  }
}

export default function App() {
  const [display, setDisplay] = useState('0');
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [fresh, setFresh] = useState(true);

  const format = (n) => {
    if (!isFinite(n)) return 'Error';
    return String(parseFloat(n.toPrecision(12)));
  };

  const press = (k) => {
    if (display === 'Error' && k !== 'C') return;

    if (/\d/.test(k)) {
      setDisplay(fresh || display === '0' ? k : display + k);
      setFresh(false);
    } else if (k === '.') {
      if (fresh) { setDisplay('0.'); setFresh(false); }
      else if (!display.includes('.')) setDisplay(display + '.');
    } else if (k === 'C') {
      setDisplay('0'); setPrev(null); setOp(null); setFresh(true);
    } else if (k === '±') {
      if (display !== '0') setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
    } else if (k === '%') {
      setDisplay(format(parseFloat(display) / 100));
    } else if (OPS.includes(k)) {
      if (op && prev !== null && !fresh) {
        const r = calc(prev, parseFloat(display), op);
        setDisplay(format(r));
        setPrev(isFinite(r) ? r : null);
      } else {
        setPrev(parseFloat(display));
      }
      setOp(k);
      setFresh(true);
    } else if (k === '=') {
      if (op && prev !== null) {
        setDisplay(format(calc(prev, parseFloat(display), op)));
        setPrev(null); setOp(null); setFresh(true);
      }
    }
  };

  const colorOf = (k) =>
    OPS.includes(k) || k === '=' ? '#ff9500' : ['C', '±', '%'].includes(k) ? '#a5a5a5' : '#333';

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <View style={s.screen}>
        <Text style={s.display} numberOfLines={1} adjustsFontSizeToFit>{display}</Text>
      </View>
      {ROWS.map((row, i) => (
        <View key={i} style={s.row}>
          {row.map((k) => (
            <TouchableOpacity
              key={k}
              style={[s.btn, { backgroundColor: colorOf(k), flex: k === '0' ? 2 : 1 }]}
              onPress={() => press(k)}
            >
              <Text style={[s.btnText, { color: colorOf(k) === '#a5a5a5' ? '#000' : '#fff' }]}>{k}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 10, paddingTop: 50 },
  screen: { flex: 1, justifyContent: 'flex-end', alignItems: 'flex-end', padding: 15 },
  display: { color: '#fff', fontSize: 80, fontWeight: '300' },
  row: { flexDirection: 'row' },
  btn: { margin: 5, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center' },
  btnText: { fontSize: 32 },
});
