import { Stack } from "expo-router";
import { AuthProvider } from '../context/AuthContext'; // adjust path if needed

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="loginscreen" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </AuthProvider>
  );
}