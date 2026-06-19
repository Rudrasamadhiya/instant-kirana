/**
 * Gate.tsx — decides where a logged-in owner lands:
 *   no store yet           → StoreSetup (register the shop)
 *   pending / rejected     → VerificationPending (waiting screen)
 *   approved               → Tabs (normal dashboard)
 */
import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { storeApi } from '../api/client';
import { useApp } from '../store';
import { colors, font } from '../theme';

export default function Gate() {
  const nav = useNavigation<any>();
  const setStoreId = useApp(s => s.setStoreId);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await storeApi.get('/stores/me');
        if (!alive) return;
        if (data?.id) setStoreId(data.id);
        if (data?.status === 'approved') {
          nav.reset({ index: 0, routes: [{ name: 'Tabs' }] });
        } else {
          nav.reset({ index: 0, routes: [{ name: 'VerificationPending' }] });
        }
      } catch {
        // 404 → no store registered yet
        if (alive) nav.reset({ index: 0, routes: [{ name: 'StoreSetup' }] });
      }
    })();
    return () => { alive = false; };
  }, [nav, setStoreId]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.brand} size="large" />
      <Text style={{ marginTop: 12, color: colors.inkMid, fontFamily: font.bold }}>Loading your shop…</Text>
    </View>
  );
}
