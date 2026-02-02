import { APIURL } from '@/siteconfig/config';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, Chip } from 'react-native-paper';
import { useAuth } from '../context/AuthContext'; // adjust path if needed

const { width } = Dimensions.get('window');

export default function InstallmentsScreen() {
  const { token, logout } = useAuth();

  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect(() => {
  //   fetchInstallments();
  // }, []);

   useFocusEffect(
      useCallback(() => {
        fetchInstallments();  // refetch on focus
      }, [])  // empty deps — runs every focus
    );

  const fetchInstallments = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${APIURL}/member/emis`, {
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
        throw new Error('Failed to fetch installments');
      }

      const json = await response.json();

      // Your exact response structure: json.data.emis
      const emisList = json?.data?.emis || [];

      // Map to match your existing card expectations
      const formatted = emisList.map(emi => {
        const isPaid = emi.status === 1 ;
        const isPartial = emi.status === 2;
        const isOverdue = emi.status === 0 && emi.due_date && new Date(emi.due_date) < new Date();
        const showNumber = emi && parseInt(emi.inst_name.replace('INSTALL_', ''), 10);

        return {
          id: emi.id.toString(),
          number: showNumber,
          dueDate: emi.due_date || '—',
          inst_amount_shown: Number(emi.inst_amount || 0),
          amount: (isPaid || isPartial ) && emi.paid_amount ? Number(emi.paid_amount) : Number(emi.inst_amount || 0),
          remain_amount : emi.remain_amount ? emi.remain_amount : 0,
          status: isPaid ? 'Full paid' : isPartial ? 'Partial' : isOverdue ? 'Overdue' : 'Due',
        };
      });

      setInstallments(formatted);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Full paid':
        return { bg: '#e8f5e9', text: '#2e7d32', icon: 'checkmark-circle' };
      case 'Overdue':
        return { bg: '#ffebee', text: '#c62828', icon: 'alert-circle' };
      case 'Due':
        return { bg: '#fff3e0', text: '#e65100', icon: 'time-outline' };
      case 'Partial':
        return { bg: '#fff3e0', text: '#e65100', icon: 'hourglass' };
      default:
        return { bg: '#f5f5f5', text: '#616161', icon: 'help-circle' };
    }
  };

  const renderItem = ({ item }) => {
    const statusStyle = getStatusStyle(item.status);

    return (
      <Card style={styles.card}>
        <View style={styles.row}>
          {/* Installment # */}
          <View style={styles.colNumber}>
            <Text style={styles.label}>Number</Text>
            <Text style={styles.number}>#{item.number}</Text>
          </View>

          {/* Due Date */}
          <View style={styles.col}>
            <Text style={styles.label}>Due Date</Text>
            <Text style={styles.value} numberOfLines={1} ellipsizeMode="clip">
              {item.dueDate !== '—'
                ? new Date(item.dueDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—'}
            </Text>
          </View>

          {/* Amount */}
          <View style={styles.col}>
            <Text style={styles.label}>Amount</Text>
             <Text style={styles.value}>₹{item.inst_amount_shown}</Text>
            {item.remain_amount > 0 && <Text style={[styles.value , styles.green]}>₹{item.amount.toLocaleString()}</Text>  }
             {item.remain_amount > 0 && <Text style={[styles.value , styles.red]}>₹{item.remain_amount.toLocaleString()}</Text> }
          </View>

          

          {/* Status */}
          <View style={styles.col}>
            <Text style={styles.label}>Status</Text>
            <Chip
              mode="flat"
              style={[styles.chip, { backgroundColor: statusStyle.bg }]}
              textStyle={[styles.chipText, { color: statusStyle.text }]}
              compact
              icon={() => (
                <Ionicons name={statusStyle.icon} size={13} color={statusStyle.text} />
              )}
            >
              {item.status}
            </Chip>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <LinearGradient colors={['#f9fbff', '#e8eeff']} style={styles.container}>
      <Text style={styles.title}>Installments History</Text>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#3f51b5" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={{ color: '#c62828', fontSize: 16, textAlign: 'center', marginBottom: 16 }}>
            {error}
          </Text>
          <TouchableOpacity onPress={fetchInstallments}>
            <Text style={{ color: '#3f51b5', fontSize: 15, fontWeight: '600' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : installments.length === 0 ? (
        <View style={styles.centered}>
          <Text style={{ color: '#64748b', fontSize: 16, textAlign: 'center' }}>
            No installments found
          </Text>
        </View>
      ) : (
        <FlatList
          data={installments}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </LinearGradient>
  );
}

// ────────────────────────────────────────────────
// ALL STYLES REMAIN 100% UNCHANGED — copied exactly as you had
// ────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginTop: 50,
    marginBottom: 20,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  green: {
    color: "green",
  },
  red: {
    color: "red",
  },
  card: {
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: 'white',
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  colNumber: {
    width: 50,
    alignItems: 'center',
  },
  number: {
    fontSize: 15,
    fontWeight: '800',
    color: '#3f51b5',
  },
  col: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  label: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 6,
    fontWeight: '500',
    textAlign: 'center',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    textAlign: 'center',
  },
  chip: {
    height: 32,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});