import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from 'react-native';
import { TextInput, Button, Text, ActivityIndicator } from 'react-native-paper';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('center@apfood.gov.in');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.login(email, password);
      await SecureStore.setItemAsync('userId', response.user_id);
      await SecureStore.setItemAsync('userRole', response.role);
      // Navigation will be handled by parent component
    } catch (error: any) {
      Alert.alert('Login Failed', error.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <View style={styles.header}>
          <Text variant="headlineLarge" style={styles.title}>
            AP Food Distribution
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Center Staff Portal
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            placeholder="center@apfood.gov.in"
            style={styles.input}
            editable={!loading}
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            mode="outlined"
            placeholder="Enter password"
            style={styles.input}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            editable={!loading}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            disabled={loading}
            style={styles.loginButton}
            contentStyle={styles.buttonContent}
          >
            {loading ? <ActivityIndicator color="#fff" /> : 'Login'}
          </Button>

          <View style={styles.demoContainer}>
            <Text variant="bodySmall" style={styles.demoText}>
              Demo Credentials:
            </Text>
            <Text variant="bodySmall" style={styles.demoText}>
              Email: center@apfood.gov.in
            </Text>
            <Text variant="bodySmall" style={styles.demoText}>
              Password: center123
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    color: '#22c55e',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#6b7280',
  },
  form: {
    gap: 16,
  },
  input: {
    backgroundColor: '#fff',
  },
  loginButton: {
    marginTop: 8,
    backgroundColor: '#22c55e',
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  demoContainer: {
    marginTop: 24,
    padding: 12,
    backgroundColor: '#e0f2fe',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0284c7',
  },
  demoText: {
    color: '#0c4a6e',
    marginVertical: 2,
  },
});
