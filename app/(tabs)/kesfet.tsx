import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors, { Brand } from '@/constants/Colors';
import {
  getAccidents,
  getFuelTotal,
  getGarages,
  getRidership,
  getRoughSurfaces,
} from '@/services/api';

type DatasetKey = 'garages' | 'accidents' | 'rough' | 'ridership' | 'fuel';

const DATASETS: { key: DatasetKey; label: string; endpoint: string }[] = [
  { key: 'garages', label: 'Garajlar', endpoint: '/api/v1/garages' },
  { key: 'accidents', label: 'Kazalar', endpoint: '/api/v1/incidents/accidents' },
  { key: 'rough', label: 'Bozuk Satıh', endpoint: '/api/v1/incidents/rough-surfaces' },
  { key: 'ridership', label: 'Yolculuk Verisi', endpoint: '/api/v1/analytics/ridership' },
  { key: 'fuel', label: 'Yakıt Toplam', endpoint: '/api/v1/analytics/fuel-total' },
];

export default function KesfetScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme];

  const [active, setActive] = useState<DatasetKey | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<unknown>(null);

  const loadDataset = async (key: DatasetKey) => {
    setActive(key);
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      let data: unknown;
      if (key === 'garages') data = await getGarages();
      else if (key === 'accidents') data = await getAccidents();
      else if (key === 'rough') data = await getRoughSurfaces();
      else if (key === 'ridership') data = await getRidership();
      else data = await getFuelTotal();

      setPreview(Array.isArray(data) ? { count: data.length, sample: data.slice(0, 3) } : data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: palette.text }]}>Keşfet & Açık Veri</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Web karşılığı: /app/kesfet — olaylar, garajlar ve İBB açık veri analizleri
        </Text>

        <View style={styles.grid}>
          {DATASETS.map((item) => (
            <Pressable
              key={item.key}
              onPress={() => loadDataset(item.key)}
              style={[
                styles.tile,
                {
                  backgroundColor: palette.card,
                  borderColor: active === item.key ? Brand.primary : palette.border,
                },
              ]}>
              <Text style={[styles.tileTitle, { color: palette.text }]}>{item.label}</Text>
              <Text style={[styles.tileEndpoint, { color: palette.muted }]}>{item.endpoint}</Text>
            </Pressable>
          ))}
        </View>

        {loading && <ActivityIndicator color={Brand.primary} style={{ marginVertical: 16 }} />}
        {error && <Text style={{ color: Brand.danger }}>{error}</Text>}

        {preview !== null && (
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>Önizleme</Text>
            <Text style={[styles.code, { color: palette.muted }]} selectable>
              {JSON.stringify(preview, null, 2)}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { minWidth: 150, flexGrow: 1, borderWidth: 1, borderRadius: 16, padding: 14, gap: 4 },
  tileTitle: { fontSize: 15, fontWeight: '700' },
  tileEndpoint: { fontSize: 11 },
  card: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  code: { fontFamily: 'SpaceMono', fontSize: 12 },
});

