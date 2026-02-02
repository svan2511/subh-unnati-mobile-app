import { APIURL } from '@/siteconfig/config';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function Index() {
  const { logout, token } = useAuth();
  const router = useRouter();

  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useEffect(() => {
  //   fetchDashboard();
  // }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();  // refetch on focus
    }, [])  // empty deps — runs every focus
  );

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${APIURL}/member/dashboard`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token || ''}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          return;
        }
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      if (!json.status || !json.data?.data) {
        throw new Error('Invalid response format');
      }

      setDashboard(json.data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (loading) {
    return (
      <LinearGradient colors={['#f9f9ff', '#f0f2ff']} style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </LinearGradient>
    );
  }

  if (error || !dashboard) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#dc2626', fontSize: 17, fontWeight: '600', textAlign: 'center' }}>
          {error || 'Could not load dashboard'}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDashboard}>
          <Text style={{ color: 'white', fontWeight: '600', fontSize: 15 }}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const d = dashboard;

  const disbAmount = d.disb_amount ? `₹ ${Number(d.disb_amount).toLocaleString('en-IN')}` : '₹ 0';
  const disbDate = d.disb_date ? new Date(d.disb_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  const nextAmount = d.next_emi_amount ? `₹ ${Number(d.next_emi_amount).toLocaleString('en-IN')}` : '—';
  const nextDue = d.due_date ? new Date(d.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  const paid = Number(d.paid_emi || 0);
  const pending = Number(d.pending_emi || 0);
  const partial = Number(d.partial_paid_emi || 0);
  const total = Number(d.total_emi || paid + pending + partial);

  const hasNextDue = !!d.due_date && pending > 0;

  const lastPaidAmount = d.last_paid_amount ? `₹ ${Number(d.last_paid_amount).toLocaleString('en-IN')}` : 'Nill';
  const lastPaidDate = d.last_paid_on ? new Date(d.last_paid_on).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  return (
    <LinearGradient colors={['#fafcff', '#f3f6ff']} style={styles.gradientBg}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome {d.name?.split(' ')[0] || 'Member'}</Text>
          <Text style={styles.subGreeting}>{d.center}</Text>
        </View>

        <View style={styles.cardContainer}>
          {/* Disbursement */}
          <View style={[styles.card, styles.primaryCard]}>
            <View style={styles.cardHeader}>
              <Ionicons name="cash-outline" size={22} color="#4f46e5" />
              <Text style={styles.cardTitle}>Disbursed Amount</Text>
            </View>
            <Text style={styles.cardBigValue}>{disbAmount}</Text>
            <Text style={styles.cardSubtitle}>Disbursed on {disbDate}</Text>
          </View>

          {/* Total Installments */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="layers-outline" size={22} color="#4f46e5" />
              <Text style={styles.cardTitle}>Total Installments</Text>
            </View>
            <Text style={styles.cardBigValue}>{total}</Text>
            <Text style={styles.cardSubtitle}>
              Paid <Text style={{ color: '#059669' }}>{paid}</Text> • Pending <Text style={{ color: '#dc2626' }}>{pending}</Text>
              {partial > 0 && <> • Partial <Text style={{ color: '#d97706' }}>{partial}</Text></>}
            </Text>
          </View>

           {/* Last Payment */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              {d.last_paid_status && <Ionicons name="checkmark-circle" size={22} color="#059669" />}
              <Text style={styles.cardTitle}>Last Payment</Text>
            </View>
            <Text style={d.last_paid_status ? styles.cardBigValueSuccess : ''}>{lastPaidAmount}</Text>
            {d.last_paid_status && <Text style={styles.cardSubtitle}>
              Paid on {lastPaidDate}
              {d.last_paid_status === 1 && ' • Full'}
              {d.last_paid_status === 2 && ' • Partial'}
            </Text>}
          </View>

          {/* Next Installment */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="time-outline" size={22} color="#4f46e5" />
              <Text style={styles.cardTitle}>Next Due</Text>
            </View>
            <Text style={styles.cardBigValue}>{nextAmount}</Text>
            <Text style={[styles.cardSubtitle, pending > 0 && styles.dangerText]}>
              Due {nextDue}
              {d.due_date && new Date(d.due_date) < new Date() && ' • Overdue'}
            </Text>

          {hasNextDue && (() => {
      // Convert due_date string to Date object (assuming format like "2025-12-21")
      const dueDate = new Date(d.due_date);
      const today = new Date();

      // Remove time part from both dates (compare only year/month/day)
      today.setHours(0, 0, 0, 0);
      dueDate.setHours(0, 0, 0, 0);

      // Show button only if due date is today or in the past
      const isDueOrOverdue = dueDate <= today;

      return isDueOrOverdue ? (
        <TouchableOpacity
          style={styles.payNowButton}
          onPress={() => {
            router.push({
              pathname: '/payment',
              params: {
                amount: d.monthly_inst,
                emi_id: d.emi_id,
                due_date: d.due_date,
              },
            });
          }}
        >
          <Text style={styles.payNowButtonText}>
            Pay Now – EMI #{d.emi_display_id || d.emi_id}
            {dueDate < today && ' (Overdue)'}
          </Text>
        </TouchableOpacity>
      ) : (
        // Optional: show a disabled/future message instead of nothing
        <View style={[styles.payNowButton, { backgroundColor: '#9ca3af', opacity: 0.7 }]}>
          <Text style={styles.payNowButtonText}>
            Next due on {new Date(d.due_date).toLocaleDateString('en-IN',{
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
          </Text>
        </View>
      );
    })()}
          </View>

         
        </View>

        {/* <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="white" style={{ marginRight: 6 }} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity> */}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBg: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: '500',
  },

  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 22,          // pehle 24 tha
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 14,          // pehle 15 tha
    color: '#6b7280',
    fontWeight: '500',
  },

  cardContainer: {
    gap: 14,
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 18,           // thoda kam padding
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  primaryCard: {
    borderColor: '#c7d2fe',
    backgroundColor: '#f8f9ff',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,          // pehle 17 tha
    fontWeight: '600',
    color: '#1f2937',
  },
  cardBigValue: {
    fontSize: 26,          // pehle 30 tha → ab chhota
    fontWeight: '700',
    color: '#4f46e5',
    marginVertical: 4,
  },
  cardBigValueSuccess: {
    fontSize: 26,
    fontWeight: '700',
    color: '#059669',
    marginVertical: 4,
  },
  cardSubtitle: {
    fontSize: 13,          // pehle 14 tha
    color: '#6b7280',
    fontWeight: '500',
  },
  dangerText: {
    color: '#dc2626',
    fontWeight: '600',
  },

  payNowButton: {
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: 14,
    alignItems: 'center',
  },
  payNowButtonText: {
    color: 'white',
    fontSize: 14,          // pehle 15 tha
    fontWeight: '600',
  },

  logoutButton: {
    marginTop: 28,
    backgroundColor: '#dc2626',
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },

  retryButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 24,
    marginTop: 16,
  },
});