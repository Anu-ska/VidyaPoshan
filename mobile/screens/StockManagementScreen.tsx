import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  ActivityIndicator,
  FAB,
  Dialog,
  Portal,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import apiClient from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function StockManagementScreen() {
  const [stock, setStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadStock();
  }, []);

  const loadStock = async () => {
    setLoading(true);
    try {
      const centerId = await SecureStore.getItemAsync('centerId');
      if (centerId) {
        const response = await apiClient.getStock(centerId);
        setStock(response.data);
      }
    } catch (error) {
      console.error('Error loading stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordTransaction = async () => {
    if (!quantity) return;
    try {
      await apiClient.recordTransaction(selectedStock.id, {
        transaction_type: 'usage',
        quantity: parseInt(quantity),
        notes,
      });
      setDialogVisible(false);
      setQuantity('');
      setNotes('');
      loadStock();
    } catch (error) {
      console.error('Error recording transaction:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return '#ef4444';
      case 'low':
        return '#f59e0b';
      default:
        return '#22c55e';
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.content}>
          <Text variant="titleMedium" style={styles.title}>
            Inventory Items
          </Text>

          {stock.length === 0 ? (
            <Text variant="bodySmall" style={styles.emptyText}>
              No stock items
            </Text>
          ) : (
            stock.map((item) => (
              <Card key={item.id} style={styles.itemCard}>
                <Card.Content>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemInfo}>
                      <Text variant="titleSmall">{item.item_name}</Text>
                      <Text variant="labelSmall" style={styles.itemCode}>
                        {item.item_code}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusIndicator,
                        { backgroundColor: getStatusColor(item.status) },
                      ]}
                    />
                  </View>

                  <View style={styles.itemStats}>
                    <View style={styles.statItem}>
                      <Text variant="labelSmall" style={styles.label}>
                        On Hand
                      </Text>
                      <Text variant="titleSmall">
                        {item.quantity_on_hand} {item.unit_of_measure}
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text variant="labelSmall" style={styles.label}>
                        Reorder Level
                      </Text>
                      <Text variant="titleSmall">{item.reorder_level}</Text>
                    </View>
                  </View>

                  {item.expiry_date && (
                    <View style={styles.expirySection}>
                      <MaterialCommunityIcons
                        name="calendar-alert"
                        size={16}
                        color="#ef4444"
                      />
                      <Text variant="labelSmall" style={styles.expiryText}>
                        Expiry: {item.expiry_date}
                      </Text>
                    </View>
                  )}

                  <Button
                    mode="text"
                    onPress={() => {
                      setSelectedStock(item);
                      setDialogVisible(true);
                    }}
                    style={styles.actionButton}
                  >
                    Record Usage
                  </Button>
                </Card.Content>
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      <Portal>
        <Dialog
          visible={dialogVisible}
          onDismiss={() => setDialogVisible(false)}
        >
          <Dialog.Title>Record Stock Usage</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodySmall" style={styles.dialogLabel}>
              {selectedStock?.item_name}
            </Text>
            <TextInput
              label="Quantity Used"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              mode="outlined"
              style={styles.dialogInput}
            />
            <TextInput
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              mode="outlined"
              multiline
              numberOfLines={2}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button
              onPress={handleRecordTransaction}
              mode="contained"
              style={styles.submitBtn}
            >
              Submit
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  title: {
    marginBottom: 16,
    color: '#1f2937',
  },
  itemCard: {
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemCode: {
    color: '#9ca3af',
    marginTop: 2,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  itemStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  statItem: {
    flex: 1,
  },
  label: {
    color: '#9ca3af',
    marginBottom: 2,
  },
  expirySection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 4,
  },
  expiryText: {
    color: '#991b1b',
  },
  actionButton: {
    alignSelf: 'flex-start',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    paddingVertical: 24,
  },
  dialogLabel: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  dialogInput: {
    marginBottom: 12,
    backgroundColor: '#f9fafb',
  },
  submitBtn: {
    backgroundColor: '#22c55e',
  },
});
