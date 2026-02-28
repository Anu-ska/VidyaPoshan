import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Text,
  Button,
  ActivityIndicator,
  Divider,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import apiClient from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function DashboardScreen({ navigation }: any) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [centerInfo, setCenterInfo] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const centerId = await SecureStore.getItemAsync('centerId');
      if (centerId) {
        const response = await apiClient.getCenter(centerId);
        setCenterInfo(response.data);

        // Get center stats
        const statsResponse = await apiClient.client.get(
          `/centers/${centerId}/stats`
        );
        setStats(statsResponse.data);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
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
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text variant="headlineSmall" style={styles.centerName}>
            {centerInfo?.name || 'Food Distribution Center'}
          </Text>
          <Text variant="bodySmall" style={styles.centerCode}>
            {centerInfo?.center_code}
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Card.Content>
              <View style={styles.statContent}>
                <MaterialCommunityIcons
                  name="account-group"
                  size={32}
                  color="#22c55e"
                />
                <Text variant="labelSmall" style={styles.statLabel}>
                  Beneficiaries
                </Text>
                <Text variant="headlineSmall" style={styles.statValue}>
                  {stats?.total_beneficiaries || 0}
                </Text>
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <View style={styles.statContent}>
                <MaterialCommunityIcons
                  name="calendar-check"
                  size={32}
                  color="#0284c7"
                />
                <Text variant="labelSmall" style={styles.statLabel}>
                  Last Distribution
                </Text>
                <Text variant="bodySmall" style={styles.statValue}>
                  {stats?.recent_distribution || 'N/A'}
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.actionsSection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Quick Actions
          </Text>

          <Button
            mode="contained"
            onPress={() => navigation.navigate('Meals')}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
            icon="food"
          >
            Record Meal Distribution
          </Button>

          <Button
            mode="contained-tonal"
            onPress={() => navigation.navigate('Attendance')}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
            icon="clipboard-list"
          >
            Mark Attendance
          </Button>

          <Button
            mode="contained-tonal"
            onPress={() => navigation.navigate('Stock')}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
            icon="package-multiple"
          >
            Update Stock
          </Button>

          <Button
            mode="contained-tonal"
            onPress={() => navigation.navigate('Verification')}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
            icon="camera"
          >
            Upload Photos
          </Button>
        </View>

        <View style={styles.statusSection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Center Status
          </Text>

          <View style={styles.statusItem}>
            <Text variant="bodyMedium">Stock Level</Text>
            <Text variant="bodySmall" style={styles.statusBadge}>
              {stats?.stock_status || 'adequate'}
            </Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.statusItem}>
            <Text variant="bodyMedium">District</Text>
            <Text variant="bodySmall">{centerInfo?.district}</Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.statusItem}>
            <Text variant="bodyMedium">Block</Text>
            <Text variant="bodySmall">{centerInfo?.block || 'N/A'}</Text>
          </View>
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
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#22c55e',
    padding: 20,
    paddingTop: 12,
  },
  centerName: {
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  centerCode: {
    color: '#e0f2fe',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    marginTop: -24,
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
  },
  statContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  statLabel: {
    color: '#6b7280',
    textAlign: 'center',
  },
  statValue: {
    color: '#22c55e',
    fontWeight: 'bold',
  },
  actionsSection: {
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 12,
    color: '#1f2937',
  },
  actionButton: {
    marginBottom: 8,
    borderRadius: 8,
  },
  actionButtonContent: {
    paddingVertical: 8,
  },
  statusSection: {
    marginHorizontal: 12,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
  },
  statusItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statusBadge: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  divider: {
    marginVertical: 8,
  },
});
