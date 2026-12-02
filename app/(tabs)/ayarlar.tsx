import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors, { Brand } from '@/constants/Colors';
import { EDGE_API_BASE, GATEWAY_API_BASE } from '@/services/api';

export default function AyarlarScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: palette.text }]}>Ayarlar & Hakkında</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Web karşılığı: /app/ayarlar
        </Text>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Çalışma Ortamı</Text>
          <Text style={[styles.row, { color: palette.muted }]}>Platform: {Platform.OS}</Text>
          <Text style={[styles.row, { color: palette.muted }]}>Tema: {scheme}</Text>
          <Text style={[styles.row, { color: palette.muted }]}>Edge API: {EDGE_API_BASE}</Text>
          <Text style={[styles.row, { color: palette.muted }]}>Gateway API: {GATEWAY_API_BASE}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Lisans ve Atıf</Text>
          <Text style={[styles.row, { color: palette.muted }]}>
            Bu uygulama özgün <Text style={{ color: Brand.primary, fontWeight: '700' }}>iettnext</Text> projesi
            temel alınarak MIT Lisansı (açık kaynak ve ücretsiz kullanım şartlarıyla) altında geliştirilmiştir.
          </Text>
          <Text style={[styles.row, { color: palette.muted }]}>
            istnext, İstanbul Büyükşehir Belediyesi (İBB) veya İETT&apos;nin resmi bir hizmeti değildir.
          </Text>
        </View>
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
  card: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  row: { fontSize: 13, lineHeight: 20 },
});

