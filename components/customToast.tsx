import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface CustomToastProps {
  visible: boolean;
  message: string;
  type: 'success' | 'error';
}

export default function CustomToast({
  visible,
  message,
  type = 'success',
}: CustomToastProps) {
  if (!visible) return null;

  return (
    <View
      style={[
        styles.toastContainer,
        type === 'success' ? styles.toastSuccess : styles.toastError,
      ]}
    >
      <Ionicons
        name={type === 'success' ? 'checkmark-circle' : 'alert-circle'}
        size={24}
        color="white"
      />
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 999,
  },
  toastSuccess: {
    backgroundColor: '#10b981', // emerald-500
  },
  toastError: {
    backgroundColor: '#ef4444', // red-500
  },
  toastText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
    flex: 1,
  },
});