import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';

export default function HomeScreen() {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {
      Alert.alert('Error', 'No fue posible cerrar sesión.');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>LabControl</Text>
        <Text style={styles.subtitle}>
          Sistema de Control de Laboratorios
        </Text>
      </View>

      <View style={styles.accentLine} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.welcome}>
          Bienvenido, {user.nombre}
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Información de la sesión
          </Text>

          <Text style={styles.label}>Nombre</Text>
          <Text style={styles.value}>{user.nombre}</Text>

          <Text style={styles.label}>Correo electrónico</Text>
          <Text style={styles.value}>{user.email}</Text>

          <Text style={styles.label}>Matrícula</Text>
          <Text style={styles.value}>{user.matricula}</Text>

          <Text style={styles.label}>Rol</Text>
          <Text style={styles.role}>{user.rol}</Text>
        </View>

        <View style={styles.modules}>
          <Text style={styles.modulesTitle}>
            Módulos del sistema
          </Text>

          <Pressable
            style={styles.moduleCard}
            onPress={() => router.push('/computers')}
          >
            <Text style={styles.moduleTag}>
              INVENTARIO
            </Text>

            <Text style={styles.moduleTitle}>
              Computadoras
            </Text>

            <Text style={styles.moduleDescription}>
              Consulta los equipos, laboratorios y estados
              de disponibilidad.
            </Text>

            <Text style={styles.moduleLink}>
              Ver computadoras →
            </Text>
          </Pressable>

          <Pressable
            style={[styles.moduleCard, { marginTop: 15 }]}
            onPress={() => router.push('/equipment')}
          >
            <Text style={styles.moduleTag}>
              INVENTARIO
            </Text>

            <Text style={styles.moduleTitle}>
              Periféricos
            </Text>

            <Text style={styles.moduleDescription}>
              Consulta los equipos complementarios,
              sus características y estados.
            </Text>

            <Text style={styles.moduleLink}>
              Ver periféricos →
            </Text>
          </Pressable>


          <Pressable
            style={[styles.moduleCard, { marginTop: 15 }]}
            onPress={() => router.push('/assignments')}
          >
            <Text style={styles.moduleTag}>
              CONTROL DE LABORATORIOS
            </Text>

            <Text style={styles.moduleTitle}>
              {user.rol === 'ADMIN'
                ? 'Monitor de asignaciones'
                : 'Mi sesión activa'}
            </Text>

            <Text style={styles.moduleDescription}>
              {user.rol === 'ADMIN'
                ? 'Consulta y libera las estaciones ocupadas.'
                : 'Consulta tu computadora asignada y finaliza tu sesión de laboratorio.'}
            </Text>

            <Text style={styles.moduleLink}>
              Ver asignaciones →
            </Text>
          </Pressable>


          {user.rol === 'ADMIN' && (
            <Pressable
              style={[styles.moduleCard, { marginTop: 15 }]}
              onPress={() => router.push('/users')}
            >
              <Text style={styles.moduleTag}>
                ADMINISTRACIÓN
              </Text>

              <Text style={styles.moduleTitle}>
                Gestión de usuarios
              </Text>

              <Text style={styles.moduleDescription}>
                Consulta los usuarios registrados y administra
                sus roles dentro del sistema.
              </Text>

              <Text style={styles.moduleLink}>
                Ver usuarios →
              </Text>
            </Pressable>
          )}

        </View>

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>
            Cerrar sesión
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    padding: 25,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: Colors.white,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.white,
    marginTop: 5,
  },
  accentLine: {
    height: 5,
    backgroundColor: Colors.secondary,
  },
  content: {
    padding: 20,
  },
  welcome: {
    fontSize: 23,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 20,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    color: Colors.text,
    marginTop: 4,
  },
  role: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.success,
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: Colors.secondary,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },

  modules: {
    marginTop: 25,
  },
  modulesTitle: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  moduleCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopWidth: 4,
    borderTopColor: Colors.primary,
    borderRadius: 10,
    padding: 18,
  },
  moduleTag: {
    color: Colors.success,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  moduleTitle: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  moduleDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  moduleLink: {
    color: Colors.secondary,
    fontWeight: 'bold',
    marginTop: 15,
  },
});