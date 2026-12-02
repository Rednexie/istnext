import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors, { Brand } from '@/constants/Colors';
import {
  initVehicleTaskCaptcha,
  verifyVehicleTasks,
  type VehicleTaskControlResponse,
  type VehicleTaskTokenResponse,
} from '@/services/api';

export default function AracGorevlerScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme];

  const [doorCode, setDoorCode] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [session, setSession] = useState<VehicleTaskTokenResponse | null>(null);
  const [result, setResult] = useState<VehicleTaskControlResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInit = async () => {
    const clean = doorCode.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    setSession(null);
    setResult(null);
    try {
      const data = await initVehicleTaskCaptcha(clean);
      setSession(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Doğrulama oturumu başlatılamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!session?.token || !captchaCode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await verifyVehicleTasks(captchaCode.trim(), session.token);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Doğrulama başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: palette.text }]}>Araç Günlük Görevleri</Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Web karşılığı: /app/arac/gorevler — /vehicles/token/:id/ & /vehicles/control/:code/:token/
        </Text>

        <View style={styles.row}>
          <TextInput
            value={doorCode}
            onChangeText={setDoorCode}
            placeholder="Araç kapı kodu (4-6 karakter)"
            placeholderTextColor={palette.muted}
            autoCapitalize="characters"
            style={[
              styles.input,
              { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
            ]}
          />
          <Pressable onPress={handleInit} style={[styles.btn, { backgroundColor: Brand.primary }]}>
            <Text style={styles.btnText}>Kod Al</Text>
          </Pressable>
        </View>

        {session && (
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>Doğrulama Görseli</Text>
            <Image
              source={{
                uri: session.image.startsWith('data:')
                  ? session.image
                  : `data:image/png;base64,${session.image}`,
              }}
              style={styles.captchaImage}
              resizeMode="contain"
            />
            <View style={styles.row}>
              <TextInput
                value={captchaCode}
                onChangeText={setCaptchaCode}
                placeholder="6 haneli doğrulama kodu"
                placeholderTextColor={palette.muted}
                keyboardType="number-pad"
                maxLength={6}
                style={[
                  styles.input,
                  { backgroundColor: palette.background, borderColor: palette.border, color: palette.text },
                ]}
              />
              <Pressable onPress={handleVerify} style={[styles.btn, { backgroundColor: Brand.primary }]}>
                <Text style={styles.btnText}>Doğrula</Text>
              </Pressable>
            </View>
          </View>
        )}

        {loading && <ActivityIndicator color={Brand.primary} style={{ marginVertical: 16 }} />}
        {error && <Text style={{ color: Brand.danger }}>{error}</Text>}

        {result && (
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              Görevler ({result.task.length})
            </Text>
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
  row: { flexDirection: 'row', gap: 10 },
  input: { flex: 1, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  btn: { borderRadius: 14, paddingHorizontal: 18, justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  card: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  captchaImage: { width: '100%', height: 72, borderRadius: 10, backgroundColor: '#ffffff' },
  code: { fontFamily: 'SpaceMono', fontSize: 12 },
});

