// app/payment.tsx
import { useAuth } from '@/context/AuthContext'; // ← adjust path if needed
import { APIURL, SITE_NAME } from '@/siteconfig/config';
import { useStripe } from '@stripe/stripe-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function Payment() {
  const { amount = '0', emi_id, due_date } = useLocalSearchParams();
  const { token } = useAuth();  // ← get the auth token

  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const [loading, setLoading] = useState(true);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'success' | 'error'>('error');

  const showCustomAlert = (title: string, message: string, type: 'success' | 'error') => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const fetchPaymentIntent = async () => {
  
    try {
      const res = await fetch(`${APIURL}/create-payment-intent`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`,  // ← added token
        },
        body: JSON.stringify({
          amount: Number(amount),
          currency: 'inr',
          emi_id: emi_id || null,          // send EMI ID so backend can link it
          due_date: due_date || null,      // optional
        }),
      });

      const data = await res.json();
      

      if (!res.ok) {
        throw new Error(data.error || data.message || 'Failed to create payment intent');
      }

      setClientSecret(data.clientSecret);
    } catch (err: any) {
      console.log('anil2' , err.message);
      showCustomAlert('Error', err.message || 'Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!amount || Number(amount) <= 0) {
      showCustomAlert('Invalid Amount', 'No valid amount received', 'error');
      return;
    }
    fetchPaymentIntent();
  }, [amount, token]);  // ← token added to dependencies

  const handlePay = async () => {
    if (!clientSecret) return;

    const { error: initErr } = await initPaymentSheet({
      merchantDisplayName: SITE_NAME,
      paymentIntentClientSecret: clientSecret,
      defaultBillingDetails: {
      address: {
        country: 'IN'
      },
    },
    
    });

    if (initErr) {
      console.log('anil5' , initErr.message);
      showCustomAlert('Setup Failed', initErr.message || 'Please try again', 'error');
      return;
    }

    const { error } = await presentPaymentSheet();

    if (error) {
      if (error.code !== 'Canceled') {
        console.log('anil' , error.message);
        showCustomAlert('Payment Failed', error.message || 'Payment could not be completed', 'error');
      }
    } else {
      showCustomAlert('Payment Successful!', 'Thank you for your payment.', 'success');

      // No frontend update-emi call here → backend handles it via webhook or intent metadata

      setTimeout(() => {
        router.back();
      }, 1800);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Preparing payment...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Next Installment Payment</Text>
        <Text style={styles.amount}>₹{Number(amount).toLocaleString('en-IN')}</Text>
        {due_date && (
          <Text style={styles.subtitle}>
            Due on: {new Date(due_date as string).toLocaleDateString('en-IN')}
          </Text>
        )}
        <Text style={styles.subtitle}>Secure payment powered by Stripe</Text>

        <TouchableOpacity
          style={[
            styles.payButton,
            !clientSecret && styles.payButtonDisabled,
          ]}
          onPress={handlePay}
          disabled={!clientSecret || loading}
          activeOpacity={0.85}
        >
          <Text style={styles.payButtonText}>
            Pay ₹{Number(amount).toLocaleString('en-IN')} Now
          </Text>
        </TouchableOpacity>

        <Text style={styles.securityNote}>
          Your payment information is secure and encrypted
        </Text>
      </View>

      {/* Custom Alert Modal */}
      <Modal
        transparent
        visible={alertVisible}
        animationType="fade"
        onRequestClose={() => setAlertVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              alertType === 'success' ? styles.modalSuccess : styles.modalError,
            ]}
          >
            <Text style={styles.modalTitle}>{alertTitle}</Text>
            <Text style={styles.modalMessage}>{alertMessage}</Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setAlertVisible(false);
                if (alertType === 'success') {
                  router.back();
                }
              }}
            >
              <Text style={styles.modalButtonText}>
                {alertType === 'success' ? 'Continue' : 'OK'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    padding: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  amount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#6366f1',
    marginVertical: 16,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    marginBottom: 32,
  },
  payButton: {
    backgroundColor: '#6366f1',
    borderRadius: 16,
    paddingVertical: 18,
    width: '100%',
    alignItems: 'center',
    marginVertical: 16,
  },
  payButtonDisabled: {
    backgroundColor: '#cbd5e1',
    opacity: 0.7,
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  securityNote: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 24,
    textAlign: 'center',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 28,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  modalSuccess: {
    borderTopWidth: 6,
    borderTopColor: '#10b981',
  },
  modalError: {
    borderTopWidth: 6,
    borderTopColor: '#ef4444',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  modalButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});