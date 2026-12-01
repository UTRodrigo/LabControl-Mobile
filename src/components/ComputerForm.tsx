import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../constants/colors';

import type {
  Computer,
  CreateComputerPayload,
} from '../types/computer';

interface ComputerFormProps {
  computer: Computer | null;
  onSave: (payload: CreateComputerPayload) => Promise<void>;
  onClose: () => void;
}

export default function ComputerForm({
  computer,
  onSave,
  onClose,
}: ComputerFormProps) {
  const isEditing = !!computer;

  const [numeroInventario, setNumeroInventario] = useState(
    computer?.numeroInventario || ''
  );

  const [laboratorio, setLaboratorio] = useState(
    computer?.laboratorio || ''
  );

  const [especificaciones, setEspecificaciones] = useState(
    computer?.especificaciones || ''
  );

  const [perifericos, setPerifericos] = useState(
    computer?.perifericosIncluidos?.join(', ') || ''
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (
      !numeroInventario.trim() ||
      !laboratorio.trim() ||
      !especificaciones.trim()
    ) {
      setError('Completa todos los campos obligatorios.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await onSave({
        numeroInventario: numeroInventario.trim(),
        laboratorio: laboratorio.trim(),
        especificaciones: especificaciones.trim(),
        perifericosIncluidos: perifericos
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No fue posible guardar la computadora.'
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

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>
              {isEditing
                ? 'Editar computadora'
                : 'Registrar computadora'}
            </Text>

            <Text style={styles.subtitle}>
              Completa la información del equipo.
            </Text>

            <View style={styles.form}>
              <Text style={styles.label}>
                Número de inventario
              </Text>

              <TextInput
                style={[
                  styles.input,
                  isEditing && styles.readOnly,
                ]}
                value={numeroInventario}
                onChangeText={setNumeroInventario}
                placeholder="Ej. UTR-PC-25"
                placeholderTextColor={Colors.textSecondary}
                autoCapitalize="characters"
                editable={!isEditing && !saving}
              />

              <Text style={styles.label}>Laboratorio</Text>

              <TextInput
                style={styles.input}
                value={laboratorio}
                onChangeText={setLaboratorio}
                placeholder="Ej. Lab-A"
                placeholderTextColor={Colors.textSecondary}
                editable={!saving}
              />

              <Text style={styles.label}>
                Especificaciones
              </Text>

              <TextInput
                style={[styles.input, styles.textArea]}
                value={especificaciones}
                onChangeText={setEspecificaciones}
                placeholder="Core i7, 16GB RAM, SSD 512GB"
                placeholderTextColor={Colors.textSecondary}
                multiline
                editable={!saving}
              />

              <Text style={styles.label}>
                Periféricos incluidos
              </Text>

              <TextInput
                style={styles.input}
                value={perifericos}
                onChangeText={setPerifericos}
                placeholder="Monitor, Teclado, Mouse"
                placeholderTextColor={Colors.textSecondary}
                editable={!saving}
              />

              <Text style={styles.hint}>
                Separa cada periférico con una coma.
              </Text>

              {!!error && (
                <Text style={styles.error}>{error}</Text>
              )}

              <View style={styles.actions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={onClose}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={Colors.white} />
                  ) : (
                    <Text style={styles.saveText}>
                      Guardar
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardContainer: {
    flex: 1,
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
    color: Colors.primary,
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 25,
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
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 18,
    fontSize: 15,
  },
  readOnly: {
    backgroundColor: Colors.background,
    color: Colors.textSecondary,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  error: {
    color: Colors.error,
    backgroundColor: '#FFF1F2',
    padding: 12,
    borderRadius: 6,
    marginTop: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 25,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButton: {
    flex: 1,
    padding: 14,
    backgroundColor: Colors.primary,
    borderRadius: 8,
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