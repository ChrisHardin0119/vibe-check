import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Animated, Dimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, BorderRadius, vibeConfig, VibeTone } from '../constants/theme';
import { analyzeVibe, VibeResult } from '../constants/analyzer';

const { width } = Dimensions.get('window');

export default function Home() {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<VibeResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const handleAnalyze = () => {
    if (!inputText.trim() || inputText.trim().length < 3) return;
    const analysis = analyzeVibe(inputText.trim());
    setResult(analysis);
    setShowResult(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300);
  };

  const handleReset = () => {
    setInputText('');
    setResult(null);
    setShowResult(false);
  };

  const topTones = result ? result.tones.filter(t => t.score > 20).slice(0, 4) : [];
  const primaryConfig = result ? vibeConfig[result.primaryTone] : null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>vibe check</Text>
          <Text style={styles.tagline}>How does this actually come across?</Text>
        </View>

        {/* Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Paste or type what you're about to send:</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Hey, I was just wondering if maybe you could..."
            placeholderTextColor={Colors.textMuted}
            value={inputText}
            onChangeText={t => { setInputText(t); if (showResult) setShowResult(false); }}
            multiline
            maxLength={2000}
            textAlignVertical="top"
          />
          <View style={styles.inputFooter}>
            <Text style={styles.charCount}>{inputText.length}/2000</Text>
            <TouchableOpacity
              style={[styles.analyzeButton, (!inputText.trim() || inputText.trim().length < 3) && { opacity: 0.4 }]}
              onPress={handleAnalyze}
              disabled={!inputText.trim() || inputText.trim().length < 3}
            >
              <Feather name="zap" size={18} color={Colors.white} />
              <Text style={styles.analyzeText}>Check My Vibe</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Context chips */}
        {!showResult && (
          <View style={styles.contextSection}>
            <Text style={styles.contextLabel}>Try checking:</Text>
            <View style={styles.contextChips}>
              {[
                'Sorry to bother you but I was just wondering if maybe you could help me?',
                'Per my last email, the deliverables are overdue. Please advise.',
                'Hey! Just wanted to say thanks for everything — you\'re awesome!',
                'I NEED THIS DONE NOW. THIS IS UNACCEPTABLE.',
                'Hi, I noticed the report has some discrepancies. Could we schedule a quick call to discuss?',
                'Are you there?? Hello?? Why aren\'t you responding???',
              ].map((example, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.contextChip}
                  onPress={() => { setInputText(example); setShowResult(false); }}
                >
                  <Text style={styles.contextChipText} numberOfLines={1}>{example}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Results */}
        {showResult && result && primaryConfig && (
          <View style={styles.resultSection}>
            {/* Primary vibe */}
            <View style={[styles.primaryVibe, { borderColor: primaryConfig.color + '44' }]}>
              <Text style={styles.primaryEmoji}>{primaryConfig.emoji}</Text>
              <Text style={[styles.primaryLabel, { color: primaryConfig.color }]}>{primaryConfig.label}</Text>
              <Text style={styles.primarySubtext}>Primary vibe detected</Text>
            </View>

            {/* The Read */}
            <View style={styles.readCard}>
              <View style={styles.readHeader}>
                <Feather name="message-circle" size={18} color={Colors.primary} />
                <Text style={styles.readTitle}>The Read</Text>
              </View>
              <Text style={styles.readText}>{result.theRead}</Text>
            </View>

            {/* Tone Radar */}
            <View style={styles.radarCard}>
              <Text style={styles.cardTitle}>Tone Breakdown</Text>
              {topTones.map(({ tone, score }) => {
                const config = vibeConfig[tone];
                return (
                  <View key={tone} style={styles.toneRow}>
                    <Text style={styles.toneEmoji}>{config.emoji}</Text>
                    <Text style={styles.toneLabel}>{config.label}</Text>
                    <View style={styles.toneBarBg}>
                      <View style={[styles.toneBarFill, { width: `${score}%`, backgroundColor: config.color }]} />
                    </View>
                    <Text style={[styles.toneScore, { color: config.color }]}>{score}%</Text>
                  </View>
                );
              })}
            </View>

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <View style={styles.suggestionsCard}>
                <Text style={styles.cardTitle}>Quick Fixes</Text>
                {result.suggestions.map((tip, i) => (
                  <View key={i} style={styles.tipRow}>
                    <Feather name="arrow-right" size={14} color={Colors.primary} style={{ marginTop: 2 }} />
                    <Text style={styles.tipText}>{tip}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Rewrites */}
            {result.rewrites.length > 0 && (
              <View style={styles.rewritesCard}>
                <Text style={styles.cardTitle}>Alternative Versions</Text>
                {result.rewrites.map((rw, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.rewriteItem}
                    onPress={() => { setInputText(rw.text); setShowResult(false); }}
                  >
                    <Text style={styles.rewriteLabel}>{rw.label}</Text>
                    <Text style={styles.rewriteText}>{rw.text}</Text>
                    <Text style={styles.rewriteHint}>Tap to use this version</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{result.wordCount}</Text>
                <Text style={styles.statLabel}>words</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{result.exclamationCount}</Text>
                <Text style={styles.statLabel}>!!!</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{result.questionCount}</Text>
                <Text style={styles.statLabel}>???</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{Math.round(result.capsRatio * 100)}%</Text>
                <Text style={styles.statLabel}>CAPS</Text>
              </View>
            </View>

            {/* Reset */}
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Feather name="refresh-cw" size={16} color={Colors.primary} />
              <Text style={styles.resetText}>Check another message</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: Spacing.xxl * 2 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.md, alignItems: 'center' },
  logo: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.primary, letterSpacing: -1 },
  tagline: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.xs },
  inputSection: { paddingHorizontal: Spacing.lg },
  inputLabel: { color: Colors.textSecondary, fontSize: FontSize.sm, marginBottom: Spacing.sm, fontWeight: '500' },
  textInput: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, color: Colors.text, fontSize: FontSize.md, minHeight: 140, borderWidth: 1, borderColor: Colors.surfaceBorder, lineHeight: 22, ...Platform.select({ web: { outlineStyle: 'none' as any } }) },
  inputFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  charCount: { color: Colors.textMuted, fontSize: FontSize.xs },
  analyzeButton: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
  analyzeText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.md },
  contextSection: { paddingHorizontal: Spacing.lg, marginTop: Spacing.xl },
  contextLabel: { color: Colors.textMuted, fontSize: FontSize.sm, marginBottom: Spacing.sm },
  contextChips: { gap: Spacing.sm },
  contextChip: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.surfaceBorder },
  contextChipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  resultSection: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg },
  primaryVibe: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.xl, borderWidth: 2, marginBottom: Spacing.md },
  primaryEmoji: { fontSize: 48 },
  primaryLabel: { fontSize: FontSize.xxl, fontWeight: '800', marginTop: Spacing.sm },
  primarySubtext: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.xs },
  readCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.surfaceBorder },
  readHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  readTitle: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '700' },
  readText: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '500', lineHeight: 26, fontStyle: 'italic' },
  radarCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.surfaceBorder },
  cardTitle: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '700', marginBottom: Spacing.md },
  toneRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  toneEmoji: { fontSize: 16, width: 24 },
  toneLabel: { width: 90, color: Colors.textSecondary, fontSize: FontSize.sm },
  toneBarBg: { flex: 1, height: 8, backgroundColor: Colors.surfaceLight, borderRadius: 4, overflow: 'hidden', marginHorizontal: Spacing.sm },
  toneBarFill: { height: '100%', borderRadius: 4 },
  toneScore: { width: 40, textAlign: 'right', fontSize: FontSize.sm, fontWeight: '700' },
  suggestionsCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.surfaceBorder },
  tipRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  tipText: { flex: 1, color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20 },
  rewritesCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.surfaceBorder },
  rewriteItem: { backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.sm, padding: Spacing.md, marginBottom: Spacing.sm },
  rewriteLabel: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xs },
  rewriteText: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20 },
  rewriteHint: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: Spacing.sm, fontStyle: 'italic' },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  statItem: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.surfaceBorder },
  statValue: { color: Colors.text, fontSize: FontSize.xl, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  resetButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.lg },
  resetText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '600' },
});
