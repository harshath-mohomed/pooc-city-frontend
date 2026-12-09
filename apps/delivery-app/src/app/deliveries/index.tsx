import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { deliveries, statusLabel } from '../../mock';
import { colors } from '../../theme';

type Tab = 'active' | 'completed';

export default function Deliveries() {
  const [tab, setTab] = useState<Tab>('active');
  const data = deliveries.filter((d) =>
    tab === 'active' ? d.status !== 'delivered' : d.status === 'delivered',
  );

  return (
    <View style={styles.screen}>
      <View style={styles.tabs}>
        {(['active', 'completed'] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tab, tab === t && styles.tabOn]}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextOn]}>
              {t === 'active' ? 'Active' : 'Completed'}
            </Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={data}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No deliveries here.</Text>}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/deliveries/[id]', params: { id: item.id } }} asChild>
            <Pressable style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.code}>Order {item.orderCode}</Text>
                <Text style={styles.chip}>{statusLabel[item.status]}</Text>
              </View>
              <Text style={styles.customer}>{item.customer}</Text>
              <Text style={styles.meta}>
                {item.address}, {item.distanceKm} km from the store
              </Text>
              <Text style={styles.cod}>COD {item.cod}</Text>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  tabs: { flexDirection: 'row', backgroundColor: colors.white },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: colors.border },
  tabOn: { borderBottomColor: colors.blue },
  tabText: { color: colors.grey, fontSize: 15 },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  list: { padding: 16, gap: 12 },
  empty: { textAlign: 'center', color: colors.grey, marginTop: 32 },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 16, fontWeight: '700', color: colors.text },
  chip: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.blue,
    backgroundColor: colors.blueTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  customer: { fontSize: 15, color: colors.text, marginTop: 4 },
  meta: { fontSize: 13, color: colors.grey },
  cod: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 6 },
});
