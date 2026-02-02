import { Ionicons } from '@expo/vector-icons';
import { StripeProvider } from '@stripe/stripe-react-native'; // ← import here
import { Redirect, Tabs } from 'expo-router'; // ← add Slot if needed
import { useAuth } from '../../context/AuthContext';

// Option A: Hardcode publishable key (only for testing!)
const PUBLISHABLE_KEY = 'pk_test_bywMlI2747DialSHBpBu7wDe'; 

// Option B (better): Load from env or backend (recommended for production)
// You can use expo-constants or fetch it once
// const PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

export default function TabsLayout() {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return <Redirect href="/loginscreen" />;
  }

  return (
    <StripeProvider
      publishableKey={PUBLISHABLE_KEY}
      // merchantIdentifier="merchant.com.yourappname"   // required only if using Apple Pay
      // urlScheme="yourapp"                             // required for 3D Secure redirect (iOS)
    >
      <Tabs screenOptions={{ headerShown: false }}>
        <Tabs.Screen
          name="index"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="flash-outline" color={color} size={size} />
            ),
          }}
        />

        <Tabs.Screen
          name="emiscreen"
          options={{
            title: "Installments",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cash-outline" color={color} size={size} />
            ),
          }}
        />
       
        <Tabs.Screen
          name="profilescreen"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people-outline" color={color} size={size} />
            ),
          }}
        />
      </Tabs>
    </StripeProvider>
  );
}