import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, Image, Alert } from 'react-native';
import {
  Button,
  Text,
  Card,
  ActivityIndicator,
  FAB,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Camera from 'expo-camera';
import apiClient from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function PhotoVerificationScreen() {
  const [verifications, setVerifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [cameraPermission, setCameraPermission] = useState<any>(null);

  useEffect(() => {
    loadVerifications();
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    const permission = await Camera.requestCameraPermissionsAsync();
    setCameraPermission(permission.status === 'granted');
  };

  const loadVerifications = async () => {
    setLoading(true);
    try {
      const response = await apiClient.getVerifications('pending');
      setVerifications(response.data.slice(0, 10));
      setPendingCount(response.data.length);
    } catch (error) {
      console.error('Error loading verifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      uploadPhoto(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    if (!cameraPermission) {
      Alert.alert('Camera Permission Required', 'Please enable camera access');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      uploadPhoto(result.assets[0].uri);
    }
  };

  const uploadPhoto = async (photoUri: string) => {
    try {
      setLoading(true);
      const centerId = await SecureStore.getItemAsync('centerId');
      
      // Note: In production, implement proper file upload
      await apiClient.uploadPhoto(centerId!, {
        uri: photoUri,
        type: 'image/jpeg',
        name: 'meal-verification.jpg',
      });

      Alert.alert('Success', 'Photo uploaded successfully');
      loadVerifications();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to upload photo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text variant="titleMedium" style={styles.title}>
          Photo Verification
        </Text>
        <View style={styles.badge}>
          <Text variant="labelSmall" style={styles.badgeText}>
            Pending: {pendingCount}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#22c55e" />
        </View>
      ) : verifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons
            name="camera-off"
            size={48}
            color="#d1d5db"
          />
          <Text variant="bodyMedium" style={styles.emptyText}>
            No pending verifications
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {verifications.map((item) => (
            <Card key={item.id} style={styles.card}>
              <Card.Content>
                <View style={styles.cardHeader}>
                  <MaterialCommunityIcons
                    name="camera-check"
                    size={20}
                    color="#22c55e"
                  />
                  <Text variant="labelSmall" style={styles.status}>
                    {item.verification_status}
                  </Text>
                </View>
                <Text variant="bodySmall" style={styles.date}>
                  Uploaded at {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </Card.Content>
            </Card>
          ))}
        </View>
      )}

      <View style={styles.fabContainer}>
        <FAB
          icon="camera"
          label="Take Photo"
          onPress={handleTakePhoto}
          style={[styles.fab, styles.fabCamera]}
        />
        <FAB
          icon="folder-image"
          label="Choose Photo"
          onPress={handlePickImage}
          style={[styles.fab, styles.fabGallery]}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    color: '#1f2937',
  },
  badge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: '#991b1b',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 12,
    color: '#9ca3af',
  },
  list: {
    flex: 1,
    padding: 12,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  status: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  date: {
    color: '#9ca3af',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    gap: 12,
  },
  fab: {
    width: 56,
    height: 56,
  },
  fabCamera: {
    backgroundColor: '#22c55e',
  },
  fabGallery: {
    backgroundColor: '#0284c7',
  },
});
