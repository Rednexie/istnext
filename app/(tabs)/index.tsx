import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors, { Brand } from '@/constants/Colors';
import { getDams, getHealth, getMainAnnouncements, type HealthResponse } from '@/services/api';

export default function HomeScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme];

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [damCount, setDamCount] = useState<number | null>(null);
  const [announcementCount, setAnnouncementCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [h, dams, anns] = await Promise.all([
        getHealth().catch(() => null),
        getDams().catch(() => []),
        getMainAnnouncements().catch(() => []),
      ]);
      setHealth(h);
      setDamCount(Array.isArray(dams) ? dams.length : 0);
      setAnnouncementCount(Array.isArray(anns) ? anns.length : 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        <Text style={[styles.eyebrow, { color: Brand.primary }]}>istnext • {Platform.OS.toUpperCase()}</Text>
        <Text style={[styles.title, { color: palette.text }]}>İstanbul Canlı Ulaşım Asistanı</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Web uygulaması (/app) ile birebir API eşleşmesine sahip React Native + Expo başlangıç şablonu.
        </Text>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>Sistem Durumu</Text>
            <Pressable onPress={loadSummary} style={[styles.badge, { borderColor: palette.border }]}>
              <Text style={{ color: Brand.primary, fontWeight: '600', fontSize: 12 }}>Yenile</Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color={Brand.primary} style={{ marginVertical: 16 }} />
          ) : error ? (
            <Text style={{ color: Brand.danger }}>{error}</Text>
          ) : (
            <View style={styles.metricsRow}>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: Brand.primary }]}>
                  {health?.status === 'healthy' ? 'Aktif' : 'Bilinmiyor'}
                </Text>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>API (/health)</Text>
              </View>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: palette.text }]}>
                  {damCount ?? '—'}
                </Text>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>Baraj (/dams)</Text>
              </View>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: palette.text }]}>
                  {announcementCount ?? '—'}
                </Text>
                <Text style={[styles.metricLabel, { color: palette.muted }]}>
                  Duyuru (/announcements/main)
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Ekran ↔ Web Eşleşmesi</Text>
          <Text style={[styles.item, { color: palette.muted }]}>• Ana Sayfa → /app (barajlar, duyurular, trafik)</Text>
          <Text style={[styles.item, { color: palette.muted }]}>• Yolculuk → /app/yolculuk (durak & hat sorgu)</Text>
          <Text style={[styles.item, { color: palette.muted }]}>• Araç → /app/arac & /app/arac/gorevler</Text>
          <Text style={[styles.item, { color: palette.muted }]}>• Keşfet → /app/kesfet (olaylar, garajlar, analiz)</Text>
          <Text style={[styles.item, { color: palette.muted }]}>• Ayarlar → /app/ayarlar (tema, bildirimler, lisans)</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, alignItems: 'center' },
  inner: { width: '100%', maxWidth: 720, gap: 16 },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  card: { borderWidth: 1, borderRadius: 20, padding: 18, gap: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 4 },
  metric: { flex: 1, gap: 4 },
  metricValue: { fontSize: 20, fontWeight: '800' },
  metricLabel: { fontSize: 12 },
  item: { fontSize: 13, lineHeight: 20 },
});
