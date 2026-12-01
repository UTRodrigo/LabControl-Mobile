
import { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';

import {
  getUsers,
  updateUserRole,
} from '../services/users';

import type { User } from '../services/auth';

export default function UsersScreen() {
  const { user, token } = useAuth();
  const isAdmin = user?.rol === 'ADMIN';

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token || !isAdmin) return;

    let active = true;

    getUsers(token)
      .then((data) => {
        if (active) {
          setUsers(data);
          setError('');
        }
      })
      .catch((error) => {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : 'No fue posible consultar los usuarios.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, isAdmin, refreshKey]);

  const filteredUsers = users.filter((item) => {
    const text = [
      item.nombre,
      item.matricula,
    ].join(' ').toLowerCase();

    return text.includes(search.trim().toLowerCase());
  });

  const handleRefresh = () => {
    setError('');
    setRefreshing(true);
    setRefreshKey((previous) => previous + 1);
  };

  const handleChangeRole = (targetUser: User) => {
    if (
      !token ||
      !isAdmin ||
      targetUser.id === user?.id ||
      busy
    ) {
      return;
    }

    const newRole =
      targetUser.rol === 'USER' ? 'ADMIN' : 'USER';

    Alert.alert(
      'Confirmar cambio de rol',
      `¿Cambiar el rol de ${targetUser.nombre} a ${newRole}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              setBusy(true);
              setSuccess('');

              await updateUserRole(
                token,
                targetUser.id,
                newRole
              );

              setSuccess('Rol actualizado correctamente.');

              handleRefresh();
            } catch (error) {
              Alert.alert(
                'Error',
                error instanceof Error
                  ? error.message
                  : 'No fue posible actualizar el rol.'
              );
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.restricted}>
          <Text style={styles.title}>
            Acceso restringido
          </Text>

          <Text style={styles.subtitle}>
            Esta sección es exclusiva para administradores.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace('/')}
          >
            <Text style={styles.buttonText}>
              Volver al inicio
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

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
        data={loading || error ? [] : filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListHeaderComponent={
          <View>
            <Text style={styles.tag}>ADMINISTRACIÓN</Text>

            <Text style={styles.title}>
              Gestión de usuarios
            </Text>

            <Text style={styles.subtitle}>
              Consulta los usuarios registrados y
              administra sus roles.
            </Text>

            <View style={styles.searchCard}>
              <Text style={styles.searchLabel}>
                Buscar usuario
              </Text>

              <TextInput
                style={styles.input}
                value={search}
                onChangeText={setSearch}
                placeholder="Nombre o matrícula..."
                placeholderTextColor={Colors.textSecondary}
                autoCapitalize="none"
              />
            </View>

            {!!success && (
              <View style={styles.successMessage}>
                <Text style={styles.successText}>
                  {success}
                </Text>
              </View>
            )}

            {!loading && !error && (
              <Text style={styles.count}>
                {filteredUsers.length} usuario(s) encontrado(s)
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>
                {item.nombre}
              </Text>

              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>
                  {item.rol}
                </Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              {item.id === user?.id && (
                <Text style={styles.currentUser}>
                  Tu cuenta
                </Text>
              )}

              <Text style={styles.label}>Matrícula</Text>
              <Text style={styles.value}>
                {item.matricula}
              </Text>

              <Text style={styles.label}>Correo</Text>
              <Text style={styles.value}>{item.email}</Text>

              <Text style={styles.label}>Estado</Text>

              <Text
                style={[
                  styles.status,
                  {
                    color: item.activo
                      ? Colors.success
                      : Colors.error,
                  },
                ]}
              >
                {item.activo ? 'Activo' : 'Inactivo'}
              </Text>

              {item.id !== user?.id && (
                <Pressable
                  style={styles.roleButton}
                  disabled={busy || refreshing}
                  onPress={() => handleChangeRole(item)}
                >
                  <Text style={styles.roleButtonText}>
                    {item.rol === 'USER'
                      ? 'Cambiar a ADMIN'
                      : 'Cambiar a USER'}
                  </Text>
                </Pressable>
              )}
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
            <Text style={styles.empty}>
              No se encontraron usuarios.
            </Text>
          )
        }
      />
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
    backgroundColor: Colors.primary,
    padding: 20,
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
    color: Colors.success,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  title: {
    color: Colors.primary,
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 5,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
  },
  searchCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 15,
  },
  searchLabel: {
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    color: Colors.text,
  },
  count: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginVertical: 20,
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    padding: 15,
    backgroundColor: '#EDF2F8',
  },
  name: {
    color: Colors.primary,
    fontSize: 17,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  roleBadge: {
    backgroundColor: Colors.surface,
    padding: 6,
    borderRadius: 5,
  },
  roleText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardBody: {
    padding: 18,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
    marginBottom: 4,
  },
  value: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  status: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  currentUser: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  roleButton: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 13,
    alignItems: 'center',
  },
  roleButtonText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: 14,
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
    marginTop: 15,
  },
  successText: {
    color: Colors.success,
    fontWeight: '600',
  },
  loader: {
    marginVertical: 35,
  },
  empty: {
    color: Colors.textSecondary,
    textAlign: 'center',
    marginVertical: 25,
  },
  error: {
    color: Colors.error,
    textAlign: 'center',
    marginVertical: 25,
  },
  restricted: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
  },
});
