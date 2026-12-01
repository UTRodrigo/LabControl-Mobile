
import { useEffect, useState } from 'react';

import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';

import {
  getAssignments,
  releaseAssignment,
} from '../services/assignments';

import type {
  Assignment,
  ReleaseAssignmentPayload,
} from '../types/assignment';

import AssignmentForm from '../components/AssignmentForm';

export default function AssignmentsScreen() {
  const { user, token } = useAuth();
  const isAdmin = user?.rol === 'ADMIN';

  const [assignments, setAssignments] = useState<Assignment[]>([]);

  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token) return;

    let active = true;
    let requesting = false;

    const loadAssignments = async () => {
      if (requesting) return;

      requesting = true;

      try {
        const data = await getAssignments(token);

        if (active) {
          setAssignments(data);
          setError('');
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : 'No fue posible consultar las asignaciones.'
          );
        }
      } finally {
        requesting = false;

        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    loadAssignments();

    const interval = isAdmin
      ? setInterval(loadAssignments, 15000)
      : null;

    return () => {
      active = false;

      if (interval !== null) {
        clearInterval(interval);
      }
    };
  }, [token, refreshKey, isAdmin]);

  const activeAssignments = assignments.filter(
    (item) => item.estatus === 'ASIGNADA'
  );

  const handleRefresh = () => {
    setError('');
    setRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  };

  const handleRelease = async (
    payload: ReleaseAssignmentPayload
  ) => {
    if (!token || !selectedAssignment) {
      throw new Error('No existe una sesión válida.');
    }

    await releaseAssignment(
      token,
      selectedAssignment.assignmentId,
      payload
    );

    setSelectedAssignment(null);

    setSuccess('Computadora liberada correctamente.');

    handleRefresh();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          LabControl
        </Text>

        <Pressable onPress={() => router.replace('/')}>
          <Text style={styles.backButton}>Inicio</Text>
        </Pressable>
      </View>

      <View style={styles.accentLine} />

      <FlatList
        data={loading || error ? [] : activeAssignments}
        keyExtractor={(item) => item.assignmentId.toString()}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListHeaderComponent={
          <View>
            <Text style={styles.tag}>
              CONTROL DE LABORATORIOS
            </Text>

            <Text style={styles.title}>
              {isAdmin
                ? 'Monitor de asignaciones'
                : 'Mi sesión activa'}
            </Text>

            <Text style={styles.subtitle}>
              {isAdmin
                ? 'Consulta y libera las estaciones ocupadas.'
                : 'Consulta y finaliza tus asignaciones activas.'}
            </Text>

            {!!success && (
              <View style={styles.successMessage}>
                <Text style={styles.successText}>
                  {success}
                </Text>
              </View>
            )}

            {!loading && !error && (
              <Text style={styles.count}>
                {activeAssignments.length} asignación(es) activa(s)
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.inventory}>{item.pc}</Text>

              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  ASIGNADA
                </Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              <Text style={styles.label}>Laboratorio</Text>
              <Text style={styles.value}>
                {item.laboratorio}
              </Text>

              <Text style={styles.label}>Usuario</Text>
              <Text style={styles.value}>{item.usuario}</Text>

              <Text style={styles.label}>Materia</Text>
              <Text style={styles.value}>
                {item.materia || 'No especificada'}
              </Text>

              <Text style={styles.label}>Horas de uso</Text>
              <Text style={styles.value}>
                {item.horasUso ?? 'No especificadas'}
              </Text>

              {!!item.inicio && (
                <>
                  <Text style={styles.label}>Inicio</Text>
                  <Text style={styles.value}>
                    {new Date(item.inicio).toLocaleString('es-MX')}
                  </Text>
                </>
              )}

              <Pressable
                style={styles.releaseButton}
                disabled={refreshing}
                onPress={() => {
                  setSuccess('');
                  setSelectedAssignment(item);
                }}
              >
                <Text style={styles.buttonText}>
                  {isAdmin &&
                  item.userId !== undefined &&
                  item.userId !== user?.id
                    ? 'Liberación forzada'
                    : 'Liberar equipo'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color={Colors.primary}
              style={styles.loader}
            />
          ) : error ? (
            <View>
              <Text style={styles.error}>{error}</Text>

              <Pressable
                style={styles.primaryButton}
                onPress={handleRefresh}
              >
                <Text style={styles.buttonText}>
                  Reintentar
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.subtitle}>
                No hay asignaciones activas.
              </Text>

              <Pressable
                style={styles.primaryButton}
                onPress={() => router.push('/computers')}
              >
                <Text style={styles.buttonText}>
                  Consultar computadoras
                </Text>
              </Pressable>
            </View>
          )
        }
      />

      {selectedAssignment && (
        <AssignmentForm
          mode="release"
          title={selectedAssignment.pc}
          subtitle={
            `${selectedAssignment.laboratorio} · ${selectedAssignment.usuario}`
          }
          onRelease={handleRelease}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: Colors.primary,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 25,
    fontWeight: 'bold',
  },
  backButton: {
    color: Colors.white,
    fontWeight: '600',
  },
  accentLine: {
    height: 4,
    backgroundColor: Colors.secondary,
  },
  listContent: {
    padding: 20,
    paddingBottom: 35,
    flexGrow: 1,
  },
  tag: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    color: Colors.success,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 20,
  },
  count: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginBottom: 15,
  },
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: '#EDF2F8',
    padding: 15,
  },
  inventory: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  badge: {
    backgroundColor: '#E7F7F5',
    borderRadius: 5,
    padding: 6,
  },
  badgeText: {
    color: Colors.success,
    fontWeight: 'bold',
    fontSize: 11,
  },
  cardBody: {
    padding: 18,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 12,
    marginBottom: 4,
  },
  value: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '500',
  },
  releaseButton: {
    backgroundColor: Colors.secondary,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 22,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  successMessage: {
    backgroundColor: '#E7F7F5',
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
    borderRadius: 6,
    padding: 12,
    marginBottom: 20,
  },
  successText: {
    color: Colors.success,
    fontWeight: '600',
  },
  emptyCard: {
    padding: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
  },
  error: {
    color: Colors.error,
    textAlign: 'center',
    marginVertical: 20,
  },
  loader: {
    marginVertical: 35,
  },
});
