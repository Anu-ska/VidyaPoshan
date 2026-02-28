import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, Alert } from 'react-native';
import {
  TextInput,
  Button,
  Text,
  ActivityIndicator,
} from 'react-native-paper';
import apiClient from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function AttendanceScreen() {
  const [beneficiariesPresent, setBeneficiariesPresent] = useState('');
  const [beneficiariesAbsent, setBeneficiariesAbsent] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!beneficiariesPresent) {
      Alert.alert('Error', 'Please enter beneficiaries present');
      return;
    }

    setLoading(true);
    try {
      const centerId = await SecureStore.getItemAsync('centerId');
      await apiClient.recordAttendance({
        center_id: centerId,
        date: new Date().toISOString().split('T')[0],
        beneficiaries_present: parseInt(beneficiariesPresent),
        beneficiaries_absent: parseInt(beneficiariesAbsent || '0'),
        notes,
      });

      Alert.alert('Success', 'Attendance recorded successfully');
      setBeneficiariesPresent('');
      setBeneficiariesAbsent('');
      setNotes('');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to record attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          Daily Attendance
        </Text>

        <Text variant="bodyMedium" style={styles.date}>
          {new Date().toDateString()}
        </Text>

        <TextInput
          label="Beneficiaries Present *"
          value={beneficiariesPresent}
          onChangeText={setBeneficiariesPresent}
          keyboardType="numeric"
          mode="outlined"
          style={styles.input}
        />

        <TextInput
          label="Beneficiaries Absent"
          value={beneficiariesAbsent}
          onChangeText={setBeneficiariesAbsent}
          keyboardType="numeric"
          mode="outlined"
          style={styles.input}
        />

        <TextInput
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          mode="outlined"
          multiline
          numberOfLines={3}
          style={styles.input}
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          disabled={loading}
          loading={loading}
          style={styles.submitButton}
          contentStyle={styles.buttonContent}
        >
          Record Attendance
        </Button>

        <View style={styles.infoBox}>
          <Text variant="labelSmall" style={styles.infoText}>
            Attendance is recorded on a daily basis at your center. Ensure accurate data entry for compliance and reporting purposes.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    marginBottom: 12,
    color: '#1f2937',
  },
  date: {
    marginBottom: 24,
    color: '#6b7280',
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  submitButton: {
    marginTop: 12,
    backgroundColor: '#22c55e',
  },
  buttonContent: {
    paddingVertical: 8,
  },
  infoBox: {
    marginTop: 24,
    padding: 12,
    backgroundColor: '#e0f2fe',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0284c7',
  },
  infoText: {
    color: '#0c4a6e',
    lineHeight: 18,
  },
});
