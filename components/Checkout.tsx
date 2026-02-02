import { useStripe } from '@stripe/stripe-react-native';
import React, { useState } from 'react';
import { Alert, Button, View } from 'react-native';

export const Checkout = () => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);

    // Fetch client secret from Laravel backend
    try {
      const response = await fetch('https://your-laravel-api.com/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 10, currency: 'usd' }), // Adjust as needed
      });
      const { clientSecret } = await response.json();

      if (!clientSecret) throw new Error('No client secret');

      // Initialize PaymentSheet
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'Subh Unnati',
        paymentIntentClientSecret: clientSecret,
        allowsDelayedPaymentMethods: true, // For methods like bank transfers
      });

      if (initError) {
        Alert.alert('Error', initError.message);
        setLoading(false);
        return;
      }

      // Present PaymentSheet
      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        Alert.alert('Error', presentError.message);
      } else {
        Alert.alert('Success', 'Payment confirmed!');
        // Optionally, poll backend or use webhooks for confirmation
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <Button title="Pay Now" onPress={handlePayment} disabled={loading} />
    </View>
  );
};

export default Checkout;