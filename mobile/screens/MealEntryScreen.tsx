import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  ActivityIndicator,
  SegmentedButtons,
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import apiClient from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function MealEntryScreen() {
  const [mealDate, setMealDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [quantityPrepared, setQuantityPrepared] = useState('');
  const [quantityDistributed, setQuantityDistributed] = useState('');
  const [beneficiariesCount, setBeneficiariesCount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [mealType, setMealType] = useState('');
  const [recentEntries, setRecentEntries] = useState<any[]>([]);

  useEffect(() => {
    loadRecentEntries();
  }, []);

  const loadRecentEntries = async () => {
    try {
      const centerId = await SecureStore.getItemAsync('centerId');
      if (centerId) {
        const response = await apiClient.getMealEntries(centerId);
        setRecentEntries(response.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading recent entries:', error);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setMealDate(selectedDate);
    }
  };

  const handleSubmit = async () => {
    if (!quantityDistributed || !beneficiariesCount) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const centerId = await SecureStore.getItemAsync('centerId');
      await apiClient.createMealEntry({
        center_id: centerId,
        meal_date: mealDate.toISOString().split('T')[0],
        quantity_prepared: parseInt(quantityPrepared),
        quantity_distributed: parseInt(quantityDistributed),
        beneficiaries_count: parseInt(beneficiariesCount),
        remarks,
      });

      Alert.alert('Success', 'Meal entry recorded successfully');
      setQuantityPrepared('');
      setQuantityDistributed('');
      setBeneficiariesCount('');
      setRemarks('');
      loadRecentEntries();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to record meal entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.formSection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Record Meal Distribution
          </Text>

          <Button
            mode="outlined"
            onPress={() => setShowDatePicker(true)}
            style={styles.dateButton}
          >
            Date: {mealDate.toDateString()}
          </Button>

          {showDatePicker && (
            <DateTimePicker
              value={mealDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          <TextInput
            label="Quantity Prepared (Kg)"
            value={quantityPrepared}
            onChangeText={setQuantityPrepared}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Quantity Distributed (Kg) *"
            value={quantityDistributed}
            onChangeText={setQuantityDistributed}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Beneficiaries Count *"
            value={beneficiariesCount}
            onChangeText={setBeneficiariesCount}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Remarks"
            value={remarks}
            onChangeText={setRemarks}
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleSubmit}
            disabled={loading}
            style={styles.submitButton}
            loading={loading}
          >
            Submit Entry
          </Button>
        </View>

        <View style={styles.historySection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Recent Entries
          </Text>

          {recentEntries.length === 0 ? (
            <Text variant="bodySmall" style={styles.emptyText}>
              No entries yet
            </Text>
          ) : (
            recentEntries.map((entry) => (
              <Card key={entry.id} style={styles.entryCard}>
                <Card.Content>
                  <View style={styles.entryHeader}>
                    <Text variant="labelMedium">{entry.meal_date}</Text>
                    <Text
                      variant="labelSmall"
                      style={[
                        styles.statusBadge,
                        entry.status === 'verified'
                          ? styles.statusVerified
                          : styles.statusPending,
                      ]}
                    >
                      {entry.status}
                    </Text>
                  </View>
                  <Text variant="bodySmall">
                    Distributed: {entry.quantity_distributed}kg |
                    Beneficiaries: {entry.beneficiaries_count}
                  </Text>
                </Card.Content>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  formSection: {
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  sectionTitle: {
    marginBottom: 16,
    color: '#1f2937',
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#f9fafb',
  },
  dateButton: {
    marginBottom: 12,
  },
  submitButton: {
    marginTop: 8,
    backgroundColor: '#22c55e',
  },
  historySection: {
    padding: 16,
  },
  entryCard: {
    marginBottom: 8,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    color: '#fff',
  },
  statusVerified: {
    backgroundColor: '#22c55e',
  },
  statusPending: {
    backgroundColor: '#f59e0b',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    paddingVertical: 20,
  },
});
