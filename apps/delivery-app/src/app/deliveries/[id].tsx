import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { deliveries, statusLabel, type DeliveryStatus } from '../../mock';
import { colors } from '../../theme';

// Delivery detail (placeholder). The status changes only on the screen for now.
// In story G1 and G2 these buttons call the delivery API instead.
export default function DeliveryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const delivery = deliveries.find((d) => d.id === id);
  const [status, setStatus] = useState<DeliveryStatus | undefined>(delivery?.status);

  if (!delivery || !status) {
    return <Text style={styles.missing}>Delivery not found.</Text>;
  }

  const confirmDelivered = () =>
    Alert.alert(
      'Mark as delivered?',
      `Order ${delivery.orderCode} for ${delivery.customer}. Make sure you collected ${delivery.cod} in cash.`,
      [
        { text: 'Not yet', style: 'cancel' },
        {
          text: 'Yes, mark delivered',
          onPress: () => {
            setStatus('delivered');
            router.back();
          },
        },
      ],
    );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.chip}>{statusLabel[status]}</Text>

      <View style={styles.card}>
        <Text style={styles.name}>{delivery.customer}</Text>
        <Text style={styles.meta}>{delivery.phone}</Text>
        <Text style={styles.address}>{delivery.address}</Text>
        <Pressable
          style={styles.call}
          onPress={() => void Linking.openURL(`tel:${delivery.phone.replace(/\s/g, '')}`)}
        >
          <Text style={styles.callText}>Call</Text>
        </Pressable>
      </View>

      <View style={styles.dashed}>
        <Text style={styles.dashedText}>Navigate to address (Phase 2)</Text>
      </View>

      <Text style={styles.label}>Items</Text>
      <View style={styles.card}>
        {delivery.items.map((item) => (
          <Text key={item} style={styles.item}>
            {item}
          </Text>
        ))}
      </View>

      <View style={styles.cash}>
        <Text style={styles.cashLabel}>
          {status === 'out_for_delivery' ? 'Collect cash at the door' : 'Cash to collect'}
        </Text>
        <Text style={styles.cashValue}>{delivery.cod}</Text>
      </View>

      {status === 'assigned' && (
        <Pressable style={styles.primary} onPress={() => setStatus('out_for_delivery')}>
          <Text style={styles.primaryText}>Start Delivery</Text>
        </Pressable>
      )}
      {status === 'out_for_delivery' && (
        <>
          <Pressable style={styles.primary} onPress={confirmDelivered}>
            <Text style={styles.primaryText}>Mark Delivered</Text>
          </Pressable>
          <View style={styles.dashed}>
            <Text style={styles.dashedText}>Report failed delivery (Phase 2)</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  missing: { padding: 24, color: colors.grey },
  chip: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '600',
    color: colors.blue,
    backgroundColor: colors.blueTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, color: colors.grey },
  address: { fontSize: 15, color: colors.text, marginTop: 8 },
  call: {
    position: 'absolute',
    right: 16,
    top: 16,
    borderWidth: 1.5,
    borderColor: colors.blue,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  callText: { color: colors.blue, fontWeight: '700' },
  dashed: {
    borderWidth: 1.25,
    borderColor: colors.grey,
    borderStyle: 'dashed',
    borderRadius: 10,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashedText: { color: colors.grey, fontSize: 14 },
  label: { fontSize: 13, fontWeight: '600', color: colors.grey, marginTop: 4 },
  item: { fontSize: 15, color: colors.text, paddingVertical: 4 },
  cash: {
    backgroundColor: colors.blueTint,
    borderWidth: 1.25,
    borderColor: colors.blue,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cashLabel: { fontSize: 15, color: colors.text },
  cashValue: { fontSize: 20, fontWeight: '800', color: colors.text },
  primary: {
    backgroundColor: colors.blue,
    borderRadius: 12,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryText: { color: colors.white, fontSize: 18, fontWeight: '700' },
});
