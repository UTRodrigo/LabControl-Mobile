
import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';

interface AssignmentFormProps {
  mode: 'assign' | 'release';
  title: string;
  subtitle: string;
  onAssign?: (payload: {
    materia: string;
    horasUso: number;
  }) => Promise<void>;
  onRelease?: (payload: {
    reporteFalla: boolean;
    descripcionFalla: string;
  }) => Promise<void>;
  onClose: () => void;
}

export default function AssignmentForm({
  mode,
  title,
  subtitle,
  onAssign,
  onRelease,
  onClose,
}: AssignmentFormProps) {
  const [materia, setMateria] = useState('');
  const [horasUso, setHorasUso] = useState('1');

  const [reporteFalla, setReporteFalla] = useState(false);
  const [descripcionFalla, setDescripcionFalla] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isAssigning = mode === 'assign';

  const handleSubmit = async () => {
    setError('');

    const hours = Number(horasUso);

    if (isAssigning) {
      if (!materia.trim()) {
        setError('Ingresa el nombre de la materia.');
        return;
      }

      if (!Number.isInteger(hours) || hours <= 0) {
        setError('Ingresa una cantidad válida de horas.');
        return;
      }
    } else if (reporteFalla && !descripcionFalla.trim()) {
      setError('Describe la falla del equipo.');
      return;
    }

    try {
      setSaving(true);

      if (isAssigning && onAssign) {
        await onAssign({
          materia: materia.trim(),
          horasUso: hours,
        });
      } else if (!isAssigning && onRelease) {
        await onRelease({
          reporteFalla,
          descripcionFalla: reporteFalla
            ? descripcionFalla.trim()
            : '',
        });
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No fue posible completar la operación.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={() => {
        if (!saving) onClose();
      }}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>LabControl</Text>

          <Pressable onPress={onClose} disabled={saving}>
            <Text style={styles.closeText}>Cerrar</Text>
          </Pressable>
        </View>

        <View style={styles.accentLine} />

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            {isAssigning
              ? 'Asignar computadora'
              : 'Liberar computadora'}
          </Text>

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View style={styles.form}>
            {isAssigning ? (
              <>
                <Text style={styles.label}>Materia</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Ej. Desarrollo Web Integral"
                  placeholderTextColor={Colors.textSecondary}
                  value={materia}
                  onChangeText={setMateria}
                  editable={!saving}
                />

                <Text style={styles.label}>
                  Horas de uso
                </Text>

                <TextInput
                  style={styles.input}
                  value={horasUso}
                  onChangeText={setHorasUso}
                  keyboardType="number-pad"
                  editable={!saving}
                />
              </>
            ) : (
              <>
                <Text style={styles.subtitle}>
                  Confirma que has terminado de utilizar
                  la computadora.
                </Text>

                <Pressable
                  style={styles.checkboxRow}
                  onPress={() => setReporteFalla(!reporteFalla)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: reporteFalla }}
                  disabled={saving}
                >
                  <View
                    style={[
                      styles.checkbox,
                      reporteFalla && styles.checkboxChecked,
                    ]}
                  >
                    {reporteFalla && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>

                  <Text style={styles.label}>
                    Reportar falla del equipo
                  </Text>
                </Pressable>

                {reporteFalla && (
                  <>
                    <Text style={styles.label}>
                      Descripción de la falla
                    </Text>

                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={descripcionFalla}
                      onChangeText={setDescripcionFalla}
                      placeholder="Describe el problema encontrado..."
                      placeholderTextColor={Colors.textSecondary}
                      multiline
                      editable={!saving}
                    />
                  </>
                )}
              </>
            )}

            {!!error && (
              <Text style={styles.error}>{error}</Text>
            )}

            <View style={styles.actions}>
              <Pressable
                style={styles.cancelButton}
                onPress={onClose}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.saveButton,
                  !isAssigning && {
                    backgroundColor: Colors.secondary,
                  },
                ]}
                onPress={handleSubmit}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.saveText}>
                    {isAssigning ? 'Asignar' : 'Liberar'}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    padding: 20,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 25,
    fontWeight: 'bold',
  },
  closeText: {
    color: Colors.white,
    fontWeight: '600',
  },
  accentLine: {
    height: 4,
    backgroundColor: Colors.secondary,
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 20,
  },
  summary: {
    padding: 16,
    backgroundColor: Colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
    borderRadius: 8,
    marginBottom: 20,
  },
  summaryTitle: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 5,
  },
  form: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 18,
  },
  label: {
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 18,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  error: {
    backgroundColor: '#FFF1F2',
    color: Colors.error,
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  cancelText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  saveText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
});
