import { Link } from 'expo-router';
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
import { getVehicle, type VehicleRecord } from '@/services/api';

export default function AracScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme];

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [vehicle, setVehicle] = useState<VehicleRecord | null>(null);

  const handleLookup = async () => {
    const clean = query.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setVehicle(null);
    try {
      const data = await getVehicle(clean);
      setVehicle(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Araç bulunamadı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: palette.text }]}>Araç Sorgu</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Web karşılığı: /app/arac — GET /api/v1/vehicles/:id
        </Text>

        <View style={styles.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleLookup}
            placeholder="Kapı kodu veya plaka (örn: A-001, C-1001)"
            placeholderTextColor={palette.muted}
            autoCapitalize="characters"
            style={[
              styles.input,
              { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
            ]}
          />
          <Pressable onPress={handleLookup} style={[styles.submitBtn, { backgroundColor: Brand.primary }]}>
            <Text style={styles.submitText}>Sorgula</Text>
          </Pressable>
        </View>

        <Link href="/arac/gorevler" asChild>
          <Pressable style={[styles.linkCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.linkTitle, { color: Brand.primary }]}>Araç Görevleri →</Text>
            <Text style={[styles.linkDesc, { color: palette.muted }]}>
              Web karşılığı: /app/arac/gorevler (günlük görev & doğrulama akışı)
            </Text>
          </Pressable>
        </Link>

        {loading && <ActivityIndicator color={Brand.primary} style={{ marginVertical: 16 }} />}
        {error && <Text style={{ color: Brand.danger }}>{error}</Text>}

        {vehicle && (
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              {vehicle.doorNo} • {vehicle.plate || 'Plaka yok'}
            </Text>
            <Text style={{ color: palette.muted }}>
              Model: {vehicle.specs?.model || 'Bilinmiyor'}
            </Text>
            <Text style={{ color: palette.muted }}>
              Hız: {vehicle.speed ?? 0} km/s • Son Konum: {vehicle.lat}, {vehicle.lng}
            </Text>
            <Text style={{ color: palette.muted }}>Zaman: {vehicle.time || '—'}</Text>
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
  searchRow: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  submitBtn: { borderRadius: 14, paddingHorizontal: 18, justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
  linkCard: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 4 },
  linkTitle: { fontSize: 15, fontWeight: '700' },
  linkDesc: { fontSize: 12 },
  card: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 6 },
  cardTitle: { fontSize: 17, fontWeight: '700' },
});

