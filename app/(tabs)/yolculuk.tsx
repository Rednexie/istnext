import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors, { Brand } from '@/constants/Colors';
import { getLine, getLineVehicles, getStopArrivals, searchStops } from '@/services/api';

type Mode = 'line' | 'stop';

export default function YolculukScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme];

  const [mode, setMode] = useState<Mode>('line');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);

  const handleSearch = async () => {
    const clean = query.trim();
    if (!clean) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      if (mode === 'line') {
        const [line, vehicles] = await Promise.all([
          getLine(clean),
          getLineVehicles(clean).catch(() => []),
        ]);
        setResult({ line, activeVehicleCount: Array.isArray(vehicles) ? vehicles.length : 0 });
      } else if (/^\d+$/.test(clean)) {
        const arrivals = await getStopArrivals(clean);
        setResult({ stopCode: clean, arrivalsCount: Array.isArray(arrivals) ? arrivals.length : 0, arrivals: Array.isArray(arrivals) ? arrivals.slice(0, 5) : arrivals });
      } else {
        const matches = await searchStops(clean);
        setResult({ matchesCount: Array.isArray(matches) ? matches.length : 0, matches: Array.isArray(matches) ? matches.slice(0, 5) : matches });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sorgu başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: palette.text }]}>Yolculuk (Hat & Durak)</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Web karşılığı: /app/yolculuk — /api/v1/lines/* ve /api/v1/stops/*
        </Text>

        <View style={styles.toggleRow}>
          {(['line', 'stop'] as const).map((item) => {
            const active = mode === item;
            return (
              <Pressable
                key={item}
                onPress={() => setMode(item)}
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor: active ? Brand.primary : palette.card,
                    borderColor: palette.border,
                  },
                ]}>
                <Text style={{ color: active ? '#fff' : palette.text, fontWeight: '700' }}>
                  {item === 'line' ? 'Hat Sorgula' : 'Durak Sorgula'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            placeholder={mode === 'line' ? 'Hat kodu (örn: 500T, 15F)' : 'Durak kodu veya adı'}
            placeholderTextColor={palette.muted}
            style={[
              styles.input,
              { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
            ]}
          />
          <Pressable onPress={handleSearch} style={[styles.submitBtn, { backgroundColor: Brand.primary }]}>
            <Text style={styles.submitText}>Ara</Text>
          </Pressable>
        </View>

        {loading && <ActivityIndicator color={Brand.primary} style={{ marginVertical: 16 }} />}
        {error && <Text style={{ color: Brand.danger }}>{error}</Text>}

        {result !== null && (
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>API Yanıtı</Text>
            <Text style={[styles.code, { color: palette.muted }]} selectable>
              {JSON.stringify(result, null, 2)}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, alignItems: 'center' },
  inner: { width: '100%', maxWidth: 720, gap: 14 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 13 },
  toggleRow: { flexDirection: 'row', gap: 10 },
  toggleBtn: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 11, alignItems: 'center' },
  searchRow: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  submitBtn: { borderRadius: 14, paddingHorizontal: 20, justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
  card: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  code: { fontFamily: 'SpaceMono', fontSize: 12 },
});

