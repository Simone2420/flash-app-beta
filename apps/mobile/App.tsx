import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { initializeDatabase } from './src/lib/db';

export default function App() {
  useEffect(() => {
    try {
      initializeDatabase();
    } catch (err) {
      console.error('Failed to initialize database:', err);
    }
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Local Flashcards Mobile</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0f19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#f3f4f6',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
