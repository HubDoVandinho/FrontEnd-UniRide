import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme';

export function Btn({ label, onPress, variant = 'primary', loading, disabled, style }) {
  const bg = { primary: '#cc00ff', white: '#ffffff', ghost: 'transparent', danger: 'rgba(255,107,138,0.15)' };
  const tc = { primary: '#fff', white: '#7700cc', ghost: '#fff', danger: '#ff6b8a' };
  const border = variant === 'ghost' ? { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)' } : {};
  return (
    <TouchableOpacity onPress={onPress} disabled={loading || disabled} activeOpacity={0.8}
      style={[styles.btn, { backgroundColor: bg[variant], opacity: loading || disabled ? 0.6 : 1 }, border, style]}>
      {loading
        ? <ActivityIndicator color={tc[variant]} size="small" />
        : <Text style={[styles.btnText, { color: tc[variant] }]}>{label}</Text>}
    </TouchableOpacity>
  );
}

export function Field({ label, error, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      {label && <Text style={styles.label}>{label.toUpperCase()}</Text>}
      <TextInput
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        placeholderTextColor="rgba(255,255,255,0.35)"
        style={[styles.input, focused && styles.inputFocused, error && styles.inputError]}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export function Row({ children }) {
  return <View style={{ flexDirection: 'row', gap: 12 }}>{children}</View>;
}

export function GlassCard({ children, style }) {
  return <View style={[styles.glass, style]}>{children}</View>;
}

export function StepBar({ total, current }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', marginVertical: 16 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={{
          height: 4, borderRadius: 2,
          width: i === current ? 32 : 20,
          backgroundColor: i < current ? colors.success : i === current ? colors.accent : 'rgba(255,255,255,0.2)',
        }} />
      ))}
    </View>
  );
}

export function BackBtn({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingBottom: 20 }}>
      <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' }}>← Voltar</Text>
    </TouchableOpacity>
  );
}

export function ErroBanner({ msg, onClose }) {
  if (!msg) return null;
  return (
    <View style={styles.erroBanner}>
      <Text style={{ color: colors.error, fontSize: 13, flex: 1, lineHeight: 18 }}>⚠️ {msg}</Text>
      <TouchableOpacity onPress={onClose}>
        <Text style={{ color: colors.error, fontSize: 18 }}>×</Text>
      </TouchableOpacity>
    </View>
  );
}

export function SelectField({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const selected = options.find(o => o.v === value);
  return (
    <View style={styles.fieldWrap}>
      {label && <Text style={styles.label}>{label.toUpperCase()}</Text>}
      <TouchableOpacity style={styles.input} onPress={() => setOpen(!open)}>
        <Text style={{ color: colors.text, fontSize: 14 }}>{selected?.l || 'Selecione'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={styles.dropdown}>
          {options.map(o => (
            <TouchableOpacity key={o.v} style={styles.dropdownItem} onPress={() => { onChange(o.v); setOpen(false); }}>
              <Text style={{ color: colors.text, fontSize: 14 }}>{o.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { width: '100%', borderRadius: radius.pill, paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 15, fontWeight: '700' },
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '500', color: colors.label, marginBottom: 6, letterSpacing: 1 },
  input: { backgroundColor: colors.inputBg, borderWidth: 1.5, borderColor: colors.glassBorder, borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: 16, color: colors.text, fontSize: 14 },
  inputFocused: { borderColor: 'rgba(204,0,255,0.7)', backgroundColor: colors.inputFocus },
  inputError: { borderColor: colors.error },
  errorText: { fontSize: 11, color: colors.error, marginTop: 4, paddingLeft: 4 },
  glass: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.xl, padding: spacing.lg, width: '100%' },
  erroBanner: { backgroundColor: 'rgba(255,107,138,0.15)', borderWidth: 1, borderColor: 'rgba(255,107,138,0.4)', borderRadius: radius.md, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  dropdown: { backgroundColor: '#2d0060', borderWidth: 1, borderColor: colors.glassBorder, borderRadius: radius.md, marginTop: 4 },
  dropdownItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
});
